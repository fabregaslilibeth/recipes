"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { addRecipe, errorCode } from "@/lib/admin";
import {
  checkPhotoUrl,
  draftToRecipe,
  emptyDraft,
  emptyStep,
  slugify,
  type DraftErrors,
  type RecipeDraft,
  type StepDraft,
} from "@/lib/recipe-draft";

type Props = { categories: { slug: string; name: string }[]; starterSlugs: string[] };

const TAKEN = "A recipe with this title already exists. Change the title a little.";
const BROKEN = "This photo does not load. Check the link.";

const control =
  "w-full scroll-mt-32 rounded-[10px] border border-ink/50 bg-paper px-3.5 py-2.5 text-base placeholder:text-muted focus:border-accent aria-invalid:border-accent aria-invalid:border-2";
const small = "rounded-full border border-ink/40 px-3 py-1.5 text-sm font-semibold hover:border-ink disabled:opacity-35";

/** The id that ties a field to its message, e.g. "steps.0.text" to "field-steps-0-text". */
const fieldId = (name: string) => `field-${name.replaceAll(".", "-")}`;

/** Fields share these props so labels, hints and errors are always connected. */
function Field({
  name,
  label,
  hint,
  error,
  className = "",
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby": string; className: string }) => ReactNode;
}) {
  const id = fieldId(name);
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": `${id}-help`, className: control })}
      <p id={`${id}-help`} className={`mt-1.5 text-sm ${error ? "font-semibold text-accent" : "text-muted"}`}>
        {error || hint}
      </p>
    </div>
  );
}

function PhotoPreview({ src, onResult }: { src: string; onResult: (src: string, loaded: boolean) => void }) {
  const url = src.trim();
  if (!url || checkPhotoUrl(url)) return null;
  return (
    // The link can be from any host, so this skips next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={url}
      src={url}
      alt="Preview"
      onLoad={() => onResult(url, true)}
      onError={() => onResult(url, false)}
      className="mt-3 max-h-72 w-full rounded-[10px] bg-cream object-cover"
    />
  );
}

function Band({ title, tone, children }: { title: string; tone: string; children: ReactNode }) {
  return (
    <section className={`px-[var(--gutter)] py-12 ${tone}`}>
      <div className="mx-auto max-w-3xl">
        <h2 className="display mb-7 text-[clamp(1.9rem,3.5vw,2.75rem)]">{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default function RecipeForm({ categories, starterSlugs }: Props) {
  const nextKey = useRef(1);
  const [draft, setDraft] = useState<RecipeDraft>(emptyDraft);
  // React keys for the steps, kept in the same order as draft.steps.
  const [stepKeys, setStepKeys] = useState([0]);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [broken, setBroken] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");
  const [saved, setSaved] = useState<{ slug: string; title: string } | null>(null);
  const savedHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!saved) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    savedHeading.current?.focus({ preventScroll: true });
  }, [saved]);

  type TextField = Exclude<keyof RecipeDraft, "steps">;

  function clearError(name: string) {
    setErrors((current) => {
      if (!(name in current)) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function set(name: TextField, value: string) {
    setDraft((current) => ({ ...current, [name]: value }));
    clearError(name);
  }

  function setStep(index: number, name: keyof StepDraft, value: string) {
    setDraft((current) => ({
      ...current,
      steps: current.steps.map((step, i) => (i === index ? { ...step, [name]: value } : step)),
    }));
    clearError(`steps.${index}.${name}`);
  }

  /** Step errors are stored by position, so they are dropped when positions change. */
  function dropStepErrors() {
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([name]) => !name.startsWith("steps."))));
  }

  function addStep() {
    const key = nextKey.current++;
    setDraft((current) => ({ ...current, steps: [...current.steps, emptyStep()] }));
    setStepKeys((keys) => [...keys, key]);
  }

  function removeStep(index: number) {
    setDraft((current) => ({ ...current, steps: current.steps.filter((_, i) => i !== index) }));
    setStepKeys((keys) => keys.filter((_, i) => i !== index));
    dropStepErrors();
  }

  function moveStep(index: number, by: -1 | 1) {
    const swap = <T,>(items: T[]) => {
      const next = [...items];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    };
    setDraft((current) => ({ ...current, steps: swap(current.steps) }));
    setStepKeys(swap);
    dropStepErrors();
  }

  function notePhoto(url: string, loaded: boolean) {
    setBroken((urls) => {
      const others = urls.filter((other) => other !== url);
      return loaded ? others : [...others, url];
    });
  }

  /** The message under a photo field: a failed check, or a preview that did not load. */
  const photoError = (name: string, value: string) => errors[name] || (broken.includes(value.trim()) ? BROKEN : "");

  function showErrors(found: DraftErrors) {
    setErrors(found);
    const first = Object.keys(found)[0];
    document.getElementById(fieldId(first))?.focus();
  }

  async function submit() {
    if (saving) return;
    setFailure("");

    const { recipe, errors: found } = draftToRecipe(draft, new Date().toISOString());
    if (!found.title && starterSlugs.includes(slugify(draft.title))) found.title = TAKEN;
    if (!found.image && broken.includes(draft.image.trim())) found.image = BROKEN;
    draft.steps.forEach((step, index) => {
      if (broken.includes(step.image.trim())) found[`steps.${index}.image`] ??= BROKEN;
    });
    if (!recipe || Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    setSaving(true);
    try {
      if ((await addRecipe(recipe)) === "taken") showErrors({ title: TAKEN });
      else setSaved({ slug: recipe.slug, title: recipe.title });
    } catch (error) {
      console.warn("[admin] recipe was not saved:", error);
      setFailure(
        errorCode(error) === "permission-denied"
          ? "Firebase refused to save this. Check that you are signed in with the admin account. Your recipe is still here."
          : "We could not confirm the save. Check your connection and try again. Your recipe is still here. If the title then shows as taken, the first try worked.",
      );
    } finally {
      setSaving(false);
    }
  }

  function startAgain() {
    setDraft(emptyDraft());
    setStepKeys([nextKey.current++]);
    setErrors({});
    setBroken([]);
    setSaved(null);
  }

  if (saved) {
    return (
      <section className="mx-auto min-h-[45vh] max-w-xl px-[var(--gutter)] py-16 text-center">
        <h2 ref={savedHeading} tabIndex={-1} className="display text-[clamp(2rem,4vw,3rem)] outline-none">
          {saved.title} is saved.
        </h2>
        <p className="mt-4 text-lg">It shows on the site within a few minutes.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={startAgain} className="pill bg-ink text-paper hover:bg-accent">
            Add another
          </button>
          <Link
            href={`/recipes/${saved.slug}`}
            prefetch={false}
            className="pill border border-ink hover:bg-ink hover:text-paper"
          >
            View recipe
          </Link>
        </div>
      </section>
    );
  }

  const slug = slugify(draft.title);
  const errorCount = Object.keys(errors).length;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <Band title="The basics" tone="bg-paper">
        <div className="grid gap-5 sm:grid-cols-6">
          <Field name="title" label="Title" className="sm:col-span-4" error={errors.title} hint={slug ? `Web address: /recipes/${slug}` : "The web address comes from this."}>
            {(props) => <input {...props} value={draft.title} onChange={(e) => set("title", e.target.value)} />}
          </Field>
          <Field name="category" label="Category" className="sm:col-span-2" error={errors.category}>
            {(props) => (
              <select {...props} value={draft.category} onChange={(e) => set("category", e.target.value)}>
                <option value="">Choose one</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field name="intro" label="Intro" className="sm:col-span-6" error={errors.intro} hint="A sentence or two, shown at the top of the recipe.">
            {(props) => <textarea {...props} rows={3} value={draft.intro} onChange={(e) => set("intro", e.target.value)} />}
          </Field>
          <Field name="prepMinutes" label="Prep (minutes)" className="sm:col-span-2" error={errors.prepMinutes}>
            {(props) => <input {...props} inputMode="numeric" value={draft.prepMinutes} onChange={(e) => set("prepMinutes", e.target.value)} />}
          </Field>
          <Field name="cookMinutes" label="Cook (minutes)" className="sm:col-span-2" error={errors.cookMinutes} hint="0 if there is no cooking.">
            {(props) => <input {...props} inputMode="numeric" value={draft.cookMinutes} onChange={(e) => set("cookMinutes", e.target.value)} />}
          </Field>
          <Field name="serves" label="Serves" className="sm:col-span-2" error={errors.serves} hint={'"4", or "18 cookies".'}>
            {(props) => <input {...props} value={draft.serves} onChange={(e) => set("serves", e.target.value)} />}
          </Field>
        </div>
      </Band>

      <Band title="Photo" tone="bg-cream">
        <div className="grid gap-5">
          <div>
            <Field name="image" label="Photo link" error={photoError("image", draft.image)} hint="On Unsplash, right-click a photo and choose Copy image address.">
              {(props) => <input {...props} type="url" placeholder="https://" value={draft.image} onChange={(e) => set("image", e.target.value)} />}
            </Field>
            <PhotoPreview src={draft.image} onResult={notePhoto} />
          </div>
          <Field name="imageAlt" label="What the photo shows (optional)" hint="Read out to people who cannot see it. Left empty, the title is used.">
            {(props) => <input {...props} value={draft.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} />}
          </Field>
        </div>
      </Band>

      <Band title="Ingredients" tone="bg-paper">
        <Field name="ingredients" label="One per line" error={errors.ingredients} hint="You can paste a whole list. Dashes and bullets at the start are removed.">
          {(props) => (
            <textarea {...props} rows={9} placeholder={"400 g spaghetti\n4 cloves garlic, sliced"} value={draft.ingredients} onChange={(e) => set("ingredients", e.target.value)} />
          )}
        </Field>
      </Band>

      <Band title="Method" tone="bg-rose">
        <ol className="grid gap-5">
          {draft.steps.map((step, index) => {
            const name = `steps.${index}`;
            const last = draft.steps.length - 1;
            return (
              <li key={stepKeys[index]} className="rounded-[10px] bg-paper p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-bold">Step {index + 1}</h3>
                  <div className="flex gap-2">
                    <button type="button" className={small} disabled={index === 0} aria-label={`Move step ${index + 1} up`} onClick={() => moveStep(index, -1)}>
                      Up
                    </button>
                    <button type="button" className={small} disabled={index === last} aria-label={`Move step ${index + 1} down`} onClick={() => moveStep(index, 1)}>
                      Down
                    </button>
                    <button type="button" className={small} disabled={last === 0} aria-label={`Remove step ${index + 1}`} onClick={() => removeStep(index)}>
                      Remove
                    </button>
                  </div>
                </div>
                <div className="grid gap-4">
                  <Field name={`${name}.text`} label="What to do" error={errors[`${name}.text`]}>
                    {(props) => <textarea {...props} rows={2} value={step.text} onChange={(e) => setStep(index, "text", e.target.value)} />}
                  </Field>
                  <Field name={`${name}.note`} label="Note (optional)">
                    {(props) => <input {...props} value={step.note} onChange={(e) => setStep(index, "note", e.target.value)} />}
                  </Field>
                  <div>
                    <Field name={`${name}.image`} label="Photo link (optional)" error={photoError(`${name}.image`, step.image)}>
                      {(props) => <input {...props} type="url" placeholder="https://" value={step.image} onChange={(e) => setStep(index, "image", e.target.value)} />}
                    </Field>
                    <PhotoPreview src={step.image} onResult={notePhoto} />
                  </div>
                  {step.image.trim() ? (
                    <Field name={`${name}.imageAlt`} label="What the photo shows (optional)">
                      {(props) => <input {...props} value={step.imageAlt} onChange={(e) => setStep(index, "imageAlt", e.target.value)} />}
                    </Field>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={addStep} className="pill mt-5 border border-ink hover:bg-ink hover:text-paper">
          Add a step
        </button>
      </Band>

      <div className="bg-sun px-[var(--gutter)] py-10 text-center">
        <button type="submit" disabled={saving} className="pill bg-ink text-paper hover:bg-accent disabled:opacity-60">
          {saving ? "Saving…" : "Save recipe"}
        </button>
        <p role="alert" className="mx-auto mt-4 max-w-xl font-semibold">
          {failure || (errorCount > 0 ? `${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} fixing above.` : "")}
        </p>
      </div>
    </form>
  );
}
