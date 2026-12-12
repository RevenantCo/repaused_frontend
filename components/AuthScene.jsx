import { Tombstone } from "lucide-react";
import { Flower, Ghost } from "./icons";

/**
 * Decorative graveyard panel shown beside the auth forms.
 *
 * It is hidden below the `lg` breakpoint, so smaller screens get the form on
 * its own while larger ones get the same two-column card the sign-in page uses.
 *
 * @param {Object} props
 * @param {string} [props.eyebrow]      Small mono label above the title.
 * @param {React.ReactNode} [props.title]
 * @param {string} [props.description]
 */
export default function AuthScene({
  eyebrow = "Rest in progress",
  title = (
    <>
      Welcome back,
      <br />
      wanderer.
    </>
  ),
  description = "Your unfinished projects kept a candle burning. Come see what is still waiting for you.",
}) {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#101310] p-10 lg:flex">
      <div
        aria-hidden="true"
        className="absolute bg-[url('/night_sky.gif')] inset-0 bg-cover bg-center bg-no-repeat blur-[2px] opacity-30"
      />
      <div
        aria-hidden="true"
        className="absolute right-8 top-8 size-16 rounded-full bg-[#ece8df] shadow-[0_0_60px_22px_rgba(236,232,223,0.16)]"
      >
        <span className="absolute left-3 top-4 size-3 rounded-full bg-[#d8d4ca]" />
        <span className="absolute left-8 top-9 size-2 rounded-full bg-[#d8d4ca]" />
        <span className="absolute left-5 top-10 size-1.5 rounded-full bg-[#d8d4ca]" />
      </div>

      <div className="relative my-auto">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E9A55B]">
          {eyebrow}
        </p>
        <h2 className="mt-3 font-serif text-4xl leading-[1.05] tracking-[-1px] text-[#ece8df]">
          {title}
        </h2>
        <p className="mt-4 max-w-xs text-sm leading-6 text-[#A3A89F]">
          {description}
        </p>
      </div>

      <div aria-hidden="true" className="relative mt-10 h-28">
        <Ghost
          size={44}
          className="absolute animate-pulse bottom-14 left-10 -rotate-6 text-[#ece8df]/85 drop-shadow-[0_0_20px_rgba(236,232,223,0.25)]"
        />
        <div className="absolute inset-x-0 bottom-0 h-px bg-[#232823]" />
        <div className="absolute inset-x-0 bottom-0 flex translate-y-1/2 items-end justify-around text-[#363C36]">
          <Flower size={16} className="mb-2 text-[#B85C55]" />
          <Tombstone size={28} />
          <Tombstone size={42} className="text-[#4A524A]" />
          <Tombstone size={26} className="mb-1 text-[#4A524A]" />
          <Flower size={13} className="mb-1 text-[#B85C55]/80" />
        </div>
      </div>
    </aside>
  );
}
