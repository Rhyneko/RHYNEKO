export function AboutCreatorSection() {
  return (
    <section id="about" className="py-12 lg:py-16 border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="bg-[#111216] border border-white/10 rounded-xl p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <p className="text-xs font-mono text-[#3B82F6] uppercase tracking-widest mb-2">
              About the Creator
            </p>
            <h2 className="font-display font-bold text-3xl lg:text-4xl text-white tracking-tight leading-tight mb-4">
              Built from a genuine love for music discovery.
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-[56ch]">
              RHYNEKO was created by a 20-year-old creator whose passion for
              music runs beyond explanation. She loves when people recommend her
              good music—even songs or albums she may have been skeptical about
              at first, only to end up loving them. What began as a fun website
              she saw real potential in continues to grow through community
              feedback and support.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#070709] border border-white/10 rounded-lg p-5">
              <p className="text-xs font-mono text-[#3B82F6] tabular-nums mb-1.5">
                50% · PLATFORM &amp; APP
              </p>
              <h3 className="font-display font-semibold text-base text-white mb-2">
                Growing RHYNEKO
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Half of all donations and support go directly toward expanding
                the website, refining features from user advice, and developing
                RHYNEKO into a full mobile app.
              </p>
            </div>

            <div className="bg-[#070709] border border-white/10 rounded-lg p-5">
              <p className="text-xs font-mono text-[#3B82F6] tabular-nums mb-1.5">
                50% · SEASONAL GIVING
              </p>
              <h3 className="font-display font-semibold text-base text-white mb-2">
                Jordan Amoure Foundation
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                The other half funds the seasonal Jordan Amoure Foundation,
                dedicated to providing holiday meals for individuals and families
                who may not have financial resources or family nearby.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
