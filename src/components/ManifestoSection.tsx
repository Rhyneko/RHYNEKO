export function ManifestoSection() {
  return (
    <section id="ethos" className="py-12 lg:py-16 border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="bg-[#111216] border border-white/10 rounded-xl p-8 lg:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-mono text-[#3B82F6] uppercase tracking-widest mb-2.5">
              Found Through Sound
            </p>
            <h2 className="font-display font-bold text-3xl lg:text-4xl text-white leading-tight">
              Somewhere, someone gets your sound.
            </h2>
          </div>

          <p className="text-sm text-zinc-400 leading-relaxed max-w-[40ch]">
            No algorithms. No follower counts. Just two strangers trading music
            across the world.
          </p>
        </div>
      </div>
    </section>
  );
}
