import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { ARCHIVAL_TRANSMISSIONS } from '../data/archivalTransmissions';
import { PlayableSound } from '../types/music';
import { SleeveArtwork } from './SleeveArtwork';

interface HeroSectionProps {
  onStartExchange: () => void;
  onAuditionCrate: () => void;
  activeSoundId: string | null;
  isPlaying: boolean;
  onPlaySound: (sound: PlayableSound) => void;
}

export function HeroSection({
  onStartExchange,
  onAuditionCrate,
  activeSoundId,
  isPlaying,
  onPlaySound,
}: HeroSectionProps) {
  const featuredCovers = [
    ARCHIVAL_TRANSMISSIONS[0],
    ARCHIVAL_TRANSMISSIONS[1],
    ARCHIVAL_TRANSMISSIONS[4],
    ARCHIVAL_TRANSMISSIONS[2],
  ];

  return (
    <section id="top" className="pt-10 pb-12 lg:pt-14 lg:pb-16">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-mono tracking-widest text-[#3B82F6] uppercase mb-4">
                Found Through Sound
              </p>
              <h1
                className="font-display font-bold text-white tracking-tight leading-[1.02] mb-5"
                style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)' }}
              >
                Send Music, Receive Music.
              </h1>
              <p className="text-base text-zinc-400 leading-relaxed max-w-[42ch] mb-8 tracking-[0.01em]">
                Trade one song or album with a stranger anywhere in the world.
                No profiles. No followers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button
                type="button"
                onClick={onStartExchange}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#1D4ED8] text-white rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
              >
                <span>Send Music</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onAuditionCrate}
                className="px-5 py-3 text-sm font-medium text-zinc-200 border border-white/15 rounded-lg hover:border-white/40 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Creator&apos;s Choice
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full rounded-xl border border-white/10 bg-[#111216] p-4 grid grid-cols-2 gap-3.5">
              {featuredCovers.map((item) => {
                const active = activeSoundId === item.id && isPlaying;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onPlaySound({
                        id: item.id,
                        kind: item.kind,
                        title: item.title,
                        artist: item.artist,
                        albumTitle: item.albumTitle,
                        releaseYear: item.releaseYear,
                        genre: item.genre,
                        originCity: item.originCity,
                        moodNote: item.moodNote,
                        artworkUrl: item.artworkUrl,
                        previewUrl: item.previewUrl,
                        externalUrl: item.externalUrl,
                      })
                    }
                    aria-label={
                      active ? `Pause ${item.title}` : `Play ${item.title}`
                    }
                    className="group relative aspect-square overflow-hidden rounded-lg border border-white/10 hover:border-[#2563EB] transition-colors text-left cursor-pointer"
                  >
                    <SleeveArtwork
                      src={item.artworkUrl}
                      title={item.title}
                      artist={item.artist}
                      className="w-full h-full"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-zinc-300 truncate">
                          {item.artist}
                        </p>
                      </div>
                      <span className="w-7 h-7 rounded-md bg-[#070709]/90 border border-white/15 flex items-center justify-center text-white group-hover:bg-[#1D4ED8] transition-colors shrink-0">
                        {active ? (
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-10 lg:mt-14 border-t border-b border-white/10 grid grid-cols-2 lg:grid-cols-4 divide-x divide-white/10">
          <div className="py-5 pr-4">
            <p className="text-xs font-mono text-[#3B82F6] tabular-nums mb-1">
              01
            </p>
            <p className="text-sm font-semibold text-white">Zero Identity</p>
            <p className="text-xs text-zinc-400 mt-0.5">No names or profiles</p>
          </div>
          <div className="py-5 px-4 sm:px-6">
            <p className="text-xs font-mono text-[#3B82F6] tabular-nums mb-1">
              02
            </p>
            <p className="text-sm font-semibold text-white">1-for-1 Trade</p>
            <p className="text-xs text-zinc-400 mt-0.5">
              Send music, receive music
            </p>
          </div>
          <div className="py-5 pr-4 lg:px-6 border-t lg:border-t-0 border-white/10">
            <p className="text-xs font-mono text-[#3B82F6] tabular-nums mb-1">
              03
            </p>
            <p className="text-sm font-semibold text-white">Song or Album</p>
            <p className="text-xs text-zinc-400 mt-0.5">Any era, any genre</p>
          </div>
          <div className="py-5 pl-4 sm:pl-6 border-t lg:border-t-0 border-white/10">
            <p className="text-xs font-mono text-[#3B82F6] tabular-nums mb-1">
              04
            </p>
            <p className="text-sm font-semibold text-white">Instant Play</p>
            <p className="text-xs text-zinc-400 mt-0.5">Preview in browser</p>
          </div>
        </div>
      </div>
    </section>
  );
}
