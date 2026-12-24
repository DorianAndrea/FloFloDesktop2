import { useId } from "react";

export default function LegalContent({ content }) {
  const documentId = useId();

  const getSectionId = (index) =>
    `legal-section-${documentId}-${index}`;

  const blocks = content
    .trim()
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  const headings = blocks
    .map((block, index) => ({
      block,
      index,
    }))
    .filter(({ block }) =>
      /^\d+\.\s+[^\n]+$/.test(block)
    );

  return (
    <div className="text-gray-700 leading-relaxed">

      {headings.length > 0 && (
        <nav
          aria-label="Índice del documento legal"
          className="bg-purple-50 rounded-2xl p-5 md:p-6 mb-8"
        >
          <h2 className="text-lg font-bold text-purple-800 mb-4">
            Índice del documento
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {headings.map(({ block, index }) => (
              <a
                key={index}
                href={`#${getSectionId(index)}`}
                className="text-sm text-purple-700 hover:underline"
              >
                {block}
              </a>
            ))}
          </div>
        </nav>
      )}

      <div className="space-y-4">
        {blocks.map((block, index) => {
          const isHeading =
            /^\d+\.\s+[^\n]+$/.test(block);

          if (isHeading) {
            return (
              <h2
                key={index}
                id={getSectionId(index)}
                className="text-lg font-bold text-purple-800 border-b border-purple-100 pb-3 pt-6 scroll-mt-32"
              >
                {block}
              </h2>
            );
          }

          if (block.startsWith("- ")) {
            const items = block
              .split(/\n(?=- )/)
              .map((item) =>
                item
                  .replace(/^-\s*/, "")
                  .replace(/\s+/g, " ")
                  .trim()
              );

            return (
              <ul
                key={index}
                className="list-disc pl-6 space-y-2"
              >
                {items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            );
          }

          if (
            block.startsWith("Titular:") ||
            block.startsWith("Correo electrónico:")
          ) {
            return (
              <div
                key={index}
                className="bg-gray-50 rounded-xl p-4 whitespace-pre-line break-words"
              >
                {block}
              </div>
            );
          }

          return (
            <p
              key={index}
              className="text-base leading-7 break-words"
            >
              {block.replace(/\s*\n\s*/g, " ")}
            </p>
          );
        })}
      </div>
    </div>
  );
}