/**
 * The "seconds pls" mark: a small bowl with a contented smile and two curls of
 * steam (two, for seconds). It is drawn in the current text colour, so it
 * follows whatever it sits on. The smile is cut out of the bowl with a mask.
 */
export default function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" className={className}>
      <mask id="logo-smile" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
        <rect width="32" height="32" fill="#fff" />
        <path d="M12.6 19.4q3.4 2.9 6.8 0" stroke="#000" strokeWidth="1.7" strokeLinecap="round" />
      </mask>

      {/* Steam */}
      <path
        d="M12.4 4.2c-1.9 1.7 1.9 3.3 0 5.4M19.6 4.2c-1.9 1.7 1.9 3.3 0 5.4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Bowl, with a thin rim line above it */}
      <path d="M4.5 12.4h23" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M5.6 15.2h20.8a10.4 10.4 0 0 1-20.8 0Z" fill="currentColor" mask="url(#logo-smile)" />
      {/* Foot */}
      <path d="M12.2 28.6h7.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
