/**
 * Placeholder body for routes that are planned but not built yet.
 *
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.description]
 */
export default function PagePlaceholder({ title, description }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-10 py-20">
      <div className="flex max-w-xl flex-col items-center gap-4 text-center">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#e9a55b]">
          Coming soon
        </span>
        <h1 className="font-serif text-4xl font-normal tracking-[-1px] text-[#ece8df]">
          {title}
        </h1>
        {description && (
          <p className="text-sm leading-5 text-[#a5a89f]">{description}</p>
        )}
      </div>
    </main>
  );
}
