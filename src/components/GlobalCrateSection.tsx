import { ExternalLink, Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { ARCHIVAL_TRANSMISSIONS } from '../data/archivalTransmissions';
import { buildExternalListenLinks } from '../services/musicSearch';
import { DropKind, PlayableSound } from '../types/music';
import { SleeveArtwork } from './SleeveArtwork';

interface GlobalCrateSectionProps {
  activeSoundId: string | null;
  isPlaying: boolean;
  onPlaySound: (sound: PlayableSound) => void;
}

export function GlobalCrateSection({
  activeSoundId,
  isPlaying,
  onPlaySound,
}: GlobalCrateSectionProps) {
  const [filter, setFilter] = useState<'all' | DropKind>('all');

  const visible = ARCHIVAL_TRANSMISSIONS.filter((d) =>
    filter === 'all' ? true : d.kind === filter,
  );

  return (
    <section id="crate" className="py-12 lg:py-16 border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono text-[#3B82F6] uppercase tracking-widest mb-1.5">
              Creator&apos;s Choice
            </p>
            <h2 className="font-display font-bold text-3xl lg:text-4xl text-white tracking-tight">
              Starter Crate
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter creator's choice"
            className="inline-flex items-center p-1 bg-[#111216] border border-white/10 rounded-lg self-start"
          >
            {(['all', 'song', 'album'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab
                    ? 'bg-white text-[#070709]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab === 'all' ? 'All' : tab === 'song' ? 'Songs' : 'Albums'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((drop) => {
            const active = activeSoundId === drop.id && isPlaying;
            const links = buildExternalListenLinks(
              drop.title,
              drop.artist,
              drop.externalUrl,
            );
            return (
              <article
                key={drop.id}
                className="group flex flex-col justify-between bg-[#111216] border border-white/10 rounded-xl p-4 hover:border-[#1D4ED8] hover:-translate-y-0.5 transition-all duration-150"
              >
                <div>
                  <div className="relative aspect-square mb-3.5 overflow-hidden rounded-lg border border-white/10">
                    <SleeveArtwork
                      src={drop.artworkUrl}
                      title={drop.title}
                      artist={drop.artist}
                      className="w-full h-full"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onPlaySound({
                          id: drop.id,
                          kind: drop.kind,
                          title: drop.title,
                          artist: drop.artist,
                          albumTitle: drop.albumTitle,
                          releaseYear: drop.releaseYear,
                          genre: drop.genre,
                          originCity: drop.originCity,
                          moodNote: drop.moodNote,
                          artworkUrl: drop.artworkUrl,
                          previewUrl: drop.previewUrl,
                          externalUrl: drop.externalUrl,
                        })
                      }
                      aria-label={
                        active
                          ? `Pause ${drop.title}`
                          : `Play ${drop.title}`
                      }
                      className="absolute bottom-2.5 right-2.5 w-10 h-10 flex items-center justify-center rounded-lg bg-[#070709]/90 border border-white/15 text-white hover:bg-[#1D4ED8] hover:border-[#2563EB] transition-colors cursor-pointer"
                    >
                      {active ? (
                        <Pause className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-zinc-400 mb-1 truncate">
                    <span className="capitalize">{drop.kind}</span>
                    {drop.releaseYear ? ` · ${drop.releaseYear}` : ''}
                  </p>

                  <h3 className="font-display font-semibold text-lg text-white leading-snug line-clamp-1">
                    {drop.title}
                  </h3>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">
                    {drop.artist}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 space-y-2.5">
                  <p className="text-xs text-zinc-500 truncate">{drop.genre}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={links.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Listen to ${drop.title} on Spotify`}
                      className="inline-flex items-center justify-center gap-1 px-2 py-1.5 text-[11px] font-medium border border-white/15 text-zinc-200 rounded-md hover:border-[#2563EB] hover:text-white transition-colors whitespace-nowrap"
                    >
                      <span>Spotify</span>
                      <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                    </a>
                    <a
                      href={links.appleMusic}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Listen to ${drop.title} on Apple Music`}
                      className="inline-flex items-center justify-center gap-1 px-2 py-1.5 text-[11px] font-medium border border-white/15 text-zinc-200 rounded-md hover:border-[#2563EB] hover:text-white transition-colors whitespace-nowrap"
                    >
                      <span>Apple</span>
                      <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
