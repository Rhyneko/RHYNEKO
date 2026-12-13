import { type User } from 'firebase/auth';
import {
  Archive,
  Bookmark,
  ExternalLink,
  Heart,
  Pause,
  Play,
} from 'lucide-react';
import { useState } from 'react';
import { buildExternalListenLinks } from '../services/musicSearch';
import { Drop, ExchangeRecord, PlayableSound } from '../types/music';
import { SleeveArtwork } from './SleeveArtwork';

interface YourShelfSectionProps {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  onSignIn: () => Promise<void>;
  exchanges: ExchangeRecord[];
  sentDrops: Drop[];
  loadingShelf: boolean;
  shelfError: string;
  activeSoundId: string | null;
  isPlaying: boolean;
  onPlaySound: (sound: PlayableSound) => void;
  onResonate: (exchange: ExchangeRecord) => Promise<void>;
  onToggleSave: (exchange: ExchangeRecord) => Promise<void>;
  onArchiveDrop: (dropId: string) => Promise<void>;
}

export function YourShelfSection({
  user,
  authReady,
  isSigningIn,
  onSignIn,
  exchanges,
  sentDrops,
  loadingShelf,
  shelfError,
  activeSoundId,
  isPlaying,
  onPlaySound,
  onResonate,
  onToggleSave,
  onArchiveDrop,
}: YourShelfSectionProps) {
  const [tab, setTab] = useState<'received' | 'saved' | 'sent'>('received');

  const filteredExchanges =
    tab === 'saved' ? exchanges.filter((e) => e.savedToShelf) : exchanges;

  return (
    <section id="shelf" className="py-12 lg:py-16 border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono text-[#3B82F6] uppercase tracking-widest mb-1.5">
              Saved
            </p>
            <h2 className="font-display font-bold text-3xl lg:text-4xl text-white tracking-tight">
              Your Shelf
            </h2>
          </div>

          {user && (
            <div
              role="group"
              aria-label="Shelf tabs"
              className="inline-flex items-center p-1 bg-[#111216] border border-white/10 rounded-lg self-start"
            >
              <button
                type="button"
                onClick={() => setTab('received')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'received'
                    ? 'bg-white text-[#070709]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Received ({exchanges.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('saved')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'saved'
                    ? 'bg-white text-[#070709]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Saved ({exchanges.filter((e) => e.savedToShelf).length})
              </button>
              <button
                type="button"
                onClick={() => setTab('sent')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === 'sent'
                    ? 'bg-white text-[#070709]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Sent ({sentDrops.length})
              </button>
            </div>
          )}
        </div>

        {!authReady ? (
          <div className="border border-white/10 bg-[#111216] rounded-xl p-8 text-sm text-zinc-400">
            Loading...
          </div>
        ) : !user ? (
          <div className="border border-white/10 bg-[#111216] rounded-xl p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-display font-semibold text-xl text-white mb-1">
                Keep your music trades
              </h3>
              <p className="text-sm text-zinc-400 max-w-[44ch]">
                Sign in to save the songs and albums strangers send you. Your
                name is never shown.
              </p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="px-5 py-2.5 text-xs font-semibold bg-[#1D4ED8] text-white rounded-lg hover:bg-[#2563EB] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
            >
              {isSigningIn ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        ) : shelfError ? (
          <div className="border border-red-900/60 bg-[#111216] rounded-xl p-6 text-sm text-red-400">
            {shelfError}
          </div>
        ) : loadingShelf ? (
          <div className="border border-white/10 bg-[#111216] rounded-xl p-8 text-sm text-zinc-400">
            Loading shelf...
          </div>
        ) : tab === 'sent' ? (
          sentDrops.length === 0 ? (
            <div className="border border-white/10 bg-[#111216] rounded-xl p-8 text-sm text-zinc-400">
              No drops sent yet.
            </div>
          ) : (
            <div className="border border-white/10 bg-[#111216] rounded-xl divide-y divide-white/10">
              {sentDrops.map((drop) => (
                <div
                  key={drop.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <SleeveArtwork
                      src={drop.artworkUrl}
                      title={drop.title}
                      artist={drop.artist}
                      className="w-12 h-12 shrink-0 rounded-lg border border-white/10"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-zinc-400 mb-0.5">
                        <span className="capitalize">{drop.kind}</span>
                        {drop.originCity ? ` · ${drop.originCity}` : ''}
                        {' · '}
                        {drop.status === 'archived' ? 'Withdrawn' : 'Live'}
                      </p>
                      <p className="font-display font-semibold text-lg text-white truncate">
                        {drop.title}
                      </p>
                      <p className="text-xs text-zinc-400 truncate">
                        {drop.artist}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <div className="text-xs text-zinc-400 tabular-nums">
                      <span>{drop.timesExchanged} trades</span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#60A5FA]">
                        {drop.resonances} resonated
                      </span>
                    </div>
                    {drop.status === 'available' && (
                      <button
                        type="button"
                        onClick={() => onArchiveDrop(drop.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-white/15 text-zinc-300 rounded-lg hover:border-white/40 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Withdraw</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : filteredExchanges.length === 0 ? (
          <div className="border border-white/10 bg-[#111216] rounded-xl p-8 text-sm text-zinc-400">
            {tab === 'saved'
              ? 'Nothing saved yet.'
              : 'No music received yet. Send one above.'}
          </div>
        ) : (
          <div className="border border-white/10 bg-[#111216] rounded-xl divide-y divide-white/10">
            {filteredExchanges.map((ex) => {
              const active =
                activeSoundId === ex.receivedDropId && isPlaying;
              const links = buildExternalListenLinks(
                ex.receivedTitle,
                ex.receivedArtist,
                ex.receivedExternalUrl,
              );

              return (
                <article
                  key={ex.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <SleeveArtwork
                      src={ex.receivedArtworkUrl}
                      title={ex.receivedTitle}
                      artist={ex.receivedArtist}
                      className="w-16 h-16 shrink-0 rounded-lg border border-white/10"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-zinc-400 mb-0.5">
                        <span className="capitalize">{ex.receivedKind}</span>
                        {ex.receivedReleaseYear
                          ? ` · ${ex.receivedReleaseYear}`
                          : ''}
                        {' · '}
                        <span>{ex.receivedGenre}</span>
                        {ex.receivedOriginCity
                          ? ` · ${ex.receivedOriginCity}`
                          : ''}
                      </p>
                      <h3 className="font-display font-semibold text-xl text-white leading-tight">
                        {ex.receivedTitle}
                      </h3>
                      <p className="text-xs text-zinc-300 mt-0.5">
                        {ex.receivedArtist}
                      </p>
                      {ex.receivedMoodNote && (
                        <p className="text-xs text-zinc-400 mt-2">
                          “{ex.receivedMoodNote}”
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onPlaySound({
                          id: ex.receivedDropId,
                          kind: ex.receivedKind,
                          title: ex.receivedTitle,
                          artist: ex.receivedArtist,
                          albumTitle: ex.receivedAlbumTitle,
                          releaseYear: ex.receivedReleaseYear,
                          genre: ex.receivedGenre,
                          originCity: ex.receivedOriginCity,
                          moodNote: ex.receivedMoodNote,
                          artworkUrl: ex.receivedArtworkUrl,
                          previewUrl: ex.receivedPreviewUrl,
                          externalUrl: ex.receivedExternalUrl,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-[#070709] rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {active ? (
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

                    <button
                      type="button"
                      disabled={ex.resonated}
                      onClick={() => onResonate(ex)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        ex.resonated
                          ? 'border-[#2563EB] bg-[#1D4ED8]/20 text-[#93C5FD] cursor-default'
                          : 'border-white/15 text-zinc-300 hover:border-[#2563EB] hover:text-white cursor-pointer'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          ex.resonated ? 'fill-current' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span>{ex.resonated ? 'Resonated' : 'Resonate'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSave(ex)}
                      aria-label={
                        ex.savedToShelf ? 'Remove from saved' : 'Save to shelf'
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        ex.savedToShelf
                          ? 'border-white bg-white text-[#070709]'
                          : 'border-white/15 text-zinc-300 hover:border-white/40'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          ex.savedToShelf ? 'fill-current' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span>{ex.savedToShelf ? 'Saved' : 'Save'}</span>
                    </button>

                    <a
                      href={links.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Listen to ${ex.receivedTitle} on Spotify`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-white/15 text-zinc-300 rounded-lg hover:border-[#2563EB] hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Spotify</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>

                    <a
                      href={links.appleMusic}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Listen to ${ex.receivedTitle} on Apple Music`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-white/15 text-zinc-300 rounded-lg hover:border-[#2563EB] hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Apple Music</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>

                    {links.hasOtherDirect && (
                      <a
                        href={links.direct}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${ex.receivedTitle} link`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-white/15 text-zinc-300 rounded-lg hover:border-white/40 hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Link</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
