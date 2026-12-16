import { Link } from "react-router-dom";
import Button from "./Button";
import { ArrowLeft } from "./icons";

// TODO: replace with a real address before launch.
export const CONTACT_EMAIL = "revenant.labs.company@gmail.com";
export const LAST_UPDATED = "December 16, 2026";

export function List({ children }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-[#6E726A]">
      {children}
    </ul>
  );
}

export function Term({ children }) {
  return <strong className="font-medium text-[#ece8df]">{children}</strong>;
}

export function InlineLink({ to, children }) {
  return (
    <Link
      to={to}
      className="text-[#B3E378] underline-offset-4 transition-colors hover:underline"
    >
      {children}
    </Link>
  );
}

export function ContactLink() {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className="text-[#B3E378] underline-offset-4 transition-colors hover:underline"
    >
      {CONTACT_EMAIL}
    </a>
  );
}

/**
 * sections: [{ id, title, label?, content }]
 * related:  [{ to, label }] shown as buttons at the bottom
 */
export default function InfoPage({
  eyebrow,
  title,
  intro,
  showUpdated = false,
  sections,
  related = [],
}) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-10 sm:py-14">
      <header className="flex flex-col gap-5">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6E726A] transition-colors hover:text-[#B3E378]"
        >
          <ArrowLeft size={14} />
          Back to Explore
        </Link>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B3E378]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A3A89F]">{intro}</p>
          {showUpdated && (
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">
              Last updated {LAST_UPDATED}
            </p>
          )}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start">
        <nav
          aria-label="On this page"
          className="hidden flex-col gap-3 lg:sticky lg:top-24 lg:flex"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">
            On this page
          </p>
          <ul className="flex flex-col gap-2">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="text-sm text-[#A3A89F] transition-colors hover:text-[#B3E378]"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-6">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="flex scroll-mt-24 flex-col gap-4 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-8"
            >
              <div>
                {section.label && (
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B3E378]">
                    {section.label}
                  </p>
                )}
                <h2 className="font-serif text-2xl text-[#ece8df]">{section.title}</h2>
              </div>
              <div className="flex flex-col gap-4 text-sm leading-7 text-[#A3A89F]">
                {section.content}
              </div>
            </section>
          ))}

          {related.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {related.map((item) => (
                <Button key={item.to} filled={false} to={item.to}>
                  {item.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}