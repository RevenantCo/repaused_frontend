import { Logo } from "./icons";

export default function Footer() {
  return (
    <footer className="p-12 flex sm:flex-row flex-col gap-2 justify-between border-t border-t-[#232823]">
      <div className="flex flex-col gap-2">
        <a
          href="/"
          className="flex gap-2 italic font-[instrument-serif] text-2xl items-center"
        >
          <Logo className={"text-[#B3E378]"} size={24} />
          RePaused
        </a>
        <p className="text-[#6E726A] text-sm">
          Made by developers who start too many things.
        </p>
      </div>
      <div className="flex gap-2 items-center">
        <a href='/how' className="text-sm text-[#6E726A] hover:text-white sm:block hidden">How it works</a>
        <a href='/guidelines' className="text-sm text-[#6E726A] hover:text-white">Guidelines</a>
        <a href='https://github.com/RevenantCo' className="text-sm text-[#6E726A] hover:text-white">Github</a>
        <a href='/privacy' className="text-sm text-[#6E726A] hover:text-white">Privacy</a>
      </div>
    </footer>
  );
}
