import Button from "../../../components/Button";
import { Ghost } from "../../../components/icons";

export default function NotFoundView({
  title = "Nothing is buried here",
  message = "This page doesn’t exist, has been moved, or belongs to a private or hidden graveyard that only its owner can open.",
}) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 px-5 py-20 text-center sm:py-28">
      <div
        aria-hidden="true"
        className="flex h-44 w-32 flex-col items-center justify-center gap-3 rounded-t-[4rem] border border-[#232823] bg-[#0D0F0D]"
      >
        <Ghost size={22} className="text-[#6E726A]" />
        <span className="font-serif text-4xl text-[#ece8df]">404</span>
      </div>

      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B3E378]">
          Page not found
        </p>
        <h1 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df] sm:text-5xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#A3A89F]">
          {message}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button to="/">Back to Explore</Button>
        <Button filled={false} to="/dashboard">
          Go to your dashboard
        </Button>
      </div>
    </main>
  );
}