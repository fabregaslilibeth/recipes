"use client";

import { addDoc, collection, serverTimestamp } from "firebase/firestore/lite";
import { useId, useState } from "react";
import Arrow from "@/components/Arrow";
import { isValidEmail } from "@/lib/email";
import { COLLECTIONS, db } from "@/lib/firebase";
import { withTimeout } from "@/lib/timeout";

/** After this long without an answer the form reports an error instead of waiting. */
const SAVE_TIMEOUT_MS = 8000;

type Status = "idle" | "invalid" | "saving" | "done" | "error";

const MESSAGES: Record<Status, string> = {
  idle: "",
  invalid: "Please enter a valid email address.",
  saving: "Adding you to the list…",
  done: "You are on the list. See you on Sunday.",
  error: "We could not save that just now. Please try again in a little while.",
};

/** Saves a sign-up to the `recipeSubscribers` collection. */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const fieldId = useId();
  const messageId = useId();

  async function submit() {
    if (status === "saving") return;

    const value = email.trim().toLowerCase();
    if (!isValidEmail(value)) {
      setStatus("invalid");
      return;
    }

    setStatus("saving");
    try {
      if (!db) throw new Error("Firebase is not configured");
      await withTimeout(
        addDoc(collection(db, COLLECTIONS.subscribers), {
          email: value,
          source: "landing",
          createdAt: serverTimestamp(),
        }),
        SAVE_TIMEOUT_MS,
      );
      setEmail("");
      setStatus("done");
    } catch (error) {
      // Most likely the Firestore rules do not allow the write yet (see README).
      console.warn("[newsletter] sign-up was not saved:", error);
      setStatus("error");
    }
  }

  return (
    <form
      noValidate
      className="mt-8 w-full max-w-[30rem] text-left"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <label htmlFor={fieldId} className="text-[0.8rem] font-semibold">
        Email address
      </label>
      <div className="flex items-end gap-3">
        <input
          id={fieldId}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          aria-invalid={status === "invalid"}
          aria-describedby={messageId}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "saving") setStatus("idle");
          }}
          className="h-11 min-w-0 flex-1 border-b-2 border-ink bg-transparent text-lg outline-none placeholder:text-ink/35 focus:border-accent focus:shadow-[0_2px_0_var(--color-accent)]"
        />
        <button
          type="submit"
          aria-label="Sign up"
          disabled={status === "saving"}
          className="grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-ink hover:text-cream disabled:opacity-50"
        >
          <Arrow className="size-5" />
        </button>
      </div>
      <p id={messageId} role="status" className="mt-3 min-h-[1.3rem] text-center text-[0.85rem] font-medium">
        {MESSAGES[status]}
      </p>
    </form>
  );
}
