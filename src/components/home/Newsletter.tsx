import Photo from "@/components/Photo";
import { COLORS, morphSection } from "@/lib/palette";
import NewsletterForm from "./NewsletterForm";

const photo = (id: string) => `https://images.unsplash.com/photo-${id}`;

const HALF = "(min-width: 56rem) 48vw, 46vw";
const QUARTER = "(min-width: 56rem) 24vw, 46vw";

/** Photos around the sign-up card. `area` is a grid slot defined in globals.css. */
const TILES = [
  { area: "m-left", src: photo("1504754524776-8f4f37790ca0"), alt: "A brunch table covered with plates, seen from above", sizes: QUARTER },
  { area: "m-top", src: photo("1512621776951-a57141f2eefd"), alt: "A colourful vegetable bowl", sizes: HALF },
  { area: "m-right-a", src: photo("1488477181946-6428a0291777"), alt: "Strawberry desserts in glass jars", sizes: QUARTER },
  { area: "m-right-b", src: photo("1570197788417-0e82375c9371"), alt: "Scoops of orange ice cream", sizes: QUARTER },
  { area: "m-bottom-a", src: photo("1528735602780-2552fd46c7af"), alt: "Grilled sandwiches cut into triangles", sizes: HALF },
  { area: "m-bottom-b", src: photo("1464305795204-6f5bbfc7fb81"), alt: "Small berry tarts with lattice tops", sizes: QUARTER },
];

export default function Newsletter() {
  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      {...morphSection(COLORS.paper)}
      className="morph-section px-[var(--gutter)] py-16 lg:py-24"
    >
      <div className="mosaic">
        {TILES.map((tile) => (
          <div key={tile.area} className={tile.area}>
            <Photo src={tile.src} alt={tile.alt} sizes={tile.sizes} />
          </div>
        ))}

        {/* The card keeps its own colours whatever the page behind it is doing. */}
        <div className="mosaic-card flex flex-col items-center justify-center bg-cream px-6 py-10 text-center text-ink">
          <p className="label">One email, every Sunday</p>
          <h2 id="newsletter-heading" className="display mt-4 text-[clamp(2rem,3.6vw,3.25rem)]">
            Get the next recipe first.
          </h2>
          <p className="mt-4 max-w-md text-[0.95rem] text-ink/80">
            New recipes, seasonal swaps and the odd kitchen shortcut. Nothing else.
          </p>
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
