import { ExternalLink, Pause, Play, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { buildExternalListenLinks } from '../services/musicSearch';
import { PlayableSound } from '../types/music';
import { SleeveArtwork } from './SleeveArtwork';

interface ListeningBarProps {
  sound: PlayableSound | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onClose: () => void;
}

export function ListeningBar({
  sound,
  isPlaying,
  onTogglePlay,
  onClose,
}: ListeningBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    setProgress(0);
    setAudioError(false);
  }, [sound?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !sound?.previewUrl) return;

    if (isPlaying) {
      audio.play().catch(() => {
        setAudioError(true);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, sound?.id, sound?.previewUrl]);

  if (!sound) return null;

  const links = buildExternalListenLinks(
    sound.title,
    sound.artist,
    sound.externalUrl,
  );
  const hasPreview = Boolean(sound.previewUrl) && !audioError;

  return (
    <aside
      aria-label="Audio preview player"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#0D0F14]/95 backdrop-blur-md text-white border-t border-white/15"
    >
      {hasPreview && (
        <div className="h-0.5 w-full bg-white/10">
          <div
            className="h-full bg-[#2563EB] transition-transform duration-150 origin-left"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      )}

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <SleeveArtwork
            src={sound.artworkUrl}
            title={sound.title}
            artist={sound.artist}
            className="w-10 h-10 shrink-0 rounded-md border border-white/15"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {sound.title}
            </p>
            <p className="text-xs text-zinc-400 truncate">
              {sound.artist}
              {sound.originCity ? ` · ${sound.originCity}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {hasPreview ? (
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-white text-[#070709] rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Play</span>
                </>
              )}
            </button>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-zinc-400 whitespace-nowrap">
              <Volume2 className="w-3.5 h-3.5 text-[#3B82F6]" aria-hidden="true" />
              <span>Full stream</span>
            </span>
          )}

          <a
            href={links.spotify}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Listen to ${sound.title} on Spotify`}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Spotify</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>

          <a
            href={links.appleMusic}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Listen to ${sound.title} on Apple Music`}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium border border-white/15 text-zinc-200 rounded-lg hover:border-white/40 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">Apple</span>
            <span className="hidden sm:inline">Apple Music</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>

          {links.hasOtherDirect && (
            <a
              href={links.direct}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${sound.title} link`}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-white/15 text-zinc-200 rounded-lg hover:border-white/40 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Link</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close player"
            className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {sound.previewUrl && (
        <audio
          ref={audioRef}
          src={sound.previewUrl}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            if (el.duration > 0) {
              setProgress(Math.min(1, el.currentTime / el.duration));
            }
          }}
          onEnded={() => {
            setProgress(0);
            if (isPlaying) onTogglePlay();
          }}
          onError={() => setAudioError(true)}
        />
      )}
    </aside>
  );
}
