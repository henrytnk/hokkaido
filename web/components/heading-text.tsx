/** The mincho font draws the ordinal signs like a plain letter, so they borrow the gothic one. */
export function HeadingText({ children }: { children?: string }) {
  return (children ?? "").split(/([\u00ba\u00aa])/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="font-sans">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
