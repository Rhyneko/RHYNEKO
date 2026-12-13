interface TopBarProps {
  onSendClick: () => void;
}

export function TopBar({ onSendClick }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#070709]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-wider text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          RHYNEKO
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400"
        >
          <a
            href="#exchange"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Exchange
          </a>
          <a
            href="#crate"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Creator&apos;s Choice
          </a>
          <a
            href="#shelf"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Shelf
          </a>
          <a
            href="#support"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Support
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onSendClick}
            className="px-4 py-2 text-xs font-semibold bg-white text-[#070709] rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Send Music
          </button>
        </div>
      </div>
    </header>
  );
}
