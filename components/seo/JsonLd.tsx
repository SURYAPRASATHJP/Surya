/**
 * Renders a JSON-LD structured-data block.
 *
 * `dangerouslySetInnerHTML` is required here - a <script> body is not a React
 * text node, so this is the documented Next.js pattern for JSON-LD. It is safe
 * because the input is our own object serialised with JSON.stringify, never a
 * raw string, and `<` is escaped below so a string value can never break out
 * of the script element.
 */
export function JsonLd({ schema }: { schema: object }) {
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
