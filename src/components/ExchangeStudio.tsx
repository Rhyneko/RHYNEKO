import { type User } from 'firebase/auth';
import {
  Bookmark,
  Check,
  Disc3,
  ExternalLink,
  Heart,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Send,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ARCHIVAL_TRANSMISSIONS } from '../data/archivalTransmissions';
import { SendDropInput } from '../services/exchangeService';
import {
  buildExternalListenLinks,
  searchMusicCatalog,
} from '../services/musicSearch';
import {
  BLUEPRINT_LIMITS,
  DropKind,
  ExchangeRecord,
  MusicCatalogItem,
  PlayableSound,
} from '../types/music';
import { SleeveArtwork } from './SleeveArtwork';

interface ExchangeStudioProps {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  onSignIn: () => Promise<void>;
  onExecuteExchange: (input: SendDropInput) => Promise<ExchangeRecord>;
  onResonate: (exchange: ExchangeRecord) => Promise<void>;
  onToggleSave: (exchange: ExchangeRecord) => Promise<void>;
  activeSoundId: string | null;
  isPlaying: boolean;
  onPlaySound: (sound: PlayableSound) => void;
}

export function ExchangeStudio({
  user,
  authReady,
  isSigningIn,
  onSignIn,
  onExecuteExchange,
  onResonate,
  onToggleSave,
  activeSoundId,
  isPlaying,
  onPlaySound,
}: ExchangeStudioProps) {
  const [kind, setKind] = useState<DropKind>('song');
  const [entryMode, setEntryMode] = useState<'search' | 'manual'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MusicCatalogItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [selectedItem, setSelectedItem] = useState<MusicCatalogItem | null>(
    null,
  );

  const [manualTitle, setManualTitle] = useState('');
  const [manualArtist, setManualArtist] = useState('');
  const [manualAlbum, setManualAlbum] = useState('');
  const [manualYear, setManualYear] = useState('');
  const [manualGenre, setManualGenre] = useState('');
  const [manualUrl, setManualUrl] = useState('');

  const [originCity, setOriginCity] = useState('');
  const [moodNote, setMoodNote] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [latestExchange, setLatestExchange] = useState<ExchangeRecord | null>(
    null,
  );
  const [sampleExchange, setSampleExchange] = useState<ExchangeRecord | null>(
    null,
  );

  const searchAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (entryMode !== 'search') return;
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setSearchError('');
      return;
    }

    const timer = window.setTimeout(async () => {
      searchAbortRef.current?.abort();
      const controller = new AbortController();
      searchAbortRef.current = controller;
      setIsSearching(true);
      setSearchError('');

      try {
        const items = await searchMusicCatalog(
          trimmed,
          kind,
          controller.signal,
        );
        setSearchResults(items);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setSearchError('Search offline. Switch to manual entry.');
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchQuery, kind, entryMode]);

  const activeDraftReady =
    entryMode === 'search'
      ? Boolean(selectedItem)
      : manualTitle.trim().length > 0 && manualArtist.trim().length > 0;

  async function handleTradeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError('');

    const payload: SendDropInput =
      entryMode === 'search' && selectedItem
        ? {
            kind: selectedItem.kind,
            title: selectedItem.title,
            artist: selectedItem.artist,
            albumTitle: selectedItem.albumTitle,
            releaseYear: selectedItem.releaseYear,
            genre: selectedItem.genre,
            originCity: originCity.trim() || 'Somewhere',
            moodNote: moodNote.trim(),
            artworkUrl: selectedItem.artworkUrl,
            previewUrl: selectedItem.previewUrl,
            externalUrl: selectedItem.externalUrl,
          }
        : {
            kind,
            title: manualTitle.trim(),
            artist: manualArtist.trim(),
            albumTitle:
              manualAlbum.trim() ||
              (kind === 'album' ? manualTitle.trim() : ''),
            releaseYear: manualYear.trim(),
            genre: manualGenre.trim() || 'Independent',
            originCity: originCity.trim() || 'Somewhere',
            moodNote: moodNote.trim(),
            artworkUrl: '',
            previewUrl: '',
            externalUrl: manualUrl.trim(),
          };

    if (!payload.title || !payload.artist) {
      setSubmitError('Pick a track or enter title + artist.');
      return;
    }

    if (!user) {
      const seed =
        ARCHIVAL_TRANSMISSIONS[
          Math.floor(Math.random() * ARCHIVAL_TRANSMISSIONS.length)
        ];
      setSampleExchange({
        id: `sample_${Date.now()}`,
        ownerUid: 'visitor',
        sentDropId: 'sample_sent',
        sentKind: payload.kind,
        sentTitle: payload.title,
        sentArtist: payload.artist,
        sentArtworkUrl: payload.artworkUrl,
        receivedDropId: seed.id,
        receivedKind: seed.kind,
        receivedTitle: seed.title,
        receivedArtist: seed.artist,
        receivedAlbumTitle: seed.albumTitle,
        receivedReleaseYear: seed.releaseYear,
        receivedGenre: seed.genre,
        receivedOriginCity: seed.originCity,
        receivedMoodNote: seed.moodNote,
        receivedArtworkUrl: seed.artworkUrl,
        receivedPreviewUrl: seed.previewUrl,
        receivedExternalUrl: seed.externalUrl,
        resonated: false,
        savedToShelf: false,
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const record = await onExecuteExchange(payload);
      setLatestExchange(record);
      setSelectedItem(null);
      setSearchQuery('');
      setSearchResults([]);
      setManualTitle('');
      setManualArtist('');
      setManualAlbum('');
      setManualYear('');
      setManualGenre('');
      setManualUrl('');
      setMoodNote('');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Trade failed. Try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const displayedReveal = user ? latestExchange : sampleExchange;

  function renderRevealPanel() {
    if (!displayedReveal) {
      return (
        <div className="h-full flex flex-col justify-between bg-[#111216] border border-white/10 rounded-xl p-6 lg:p-8">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
            <span>RECEIVE MUSIC</span>
            <Disc3 className="w-4 h-4 text-[#3B82F6]" aria-hidden="true" />
          </div>

          <div className="my-auto py-10">
            <h3 className="font-display font-semibold text-2xl lg:text-3xl text-white leading-tight mb-2">
              Your received music appears here.
            </h3>
            <p className="text-sm text-zinc-400 max-w-[34ch]">
              Send one song or album on the left to receive a stranger’s pick.
            </p>
          </div>

          <div className="pt-4 border-t border-white/10 text-xs text-zinc-500">
            No names or profiles shown.
          </div>
        </div>
      );
    }

    const playable: PlayableSound = {
      id: displayedReveal.receivedDropId,
      kind: displayedReveal.receivedKind,
      title: displayedReveal.receivedTitle,
      artist: displayedReveal.receivedArtist,
      albumTitle: displayedReveal.receivedAlbumTitle,
      releaseYear: displayedReveal.receivedReleaseYear,
      genre: displayedReveal.receivedGenre,
      originCity: displayedReveal.receivedOriginCity,
      moodNote: displayedReveal.receivedMoodNote,
      artworkUrl: displayedReveal.receivedArtworkUrl,
      previewUrl: displayedReveal.receivedPreviewUrl,
      externalUrl: displayedReveal.receivedExternalUrl,
    };

    const isThisPlaying =
      activeSoundId === displayedReveal.receivedDropId && isPlaying;
    const links = buildExternalListenLinks(
      displayedReveal.receivedTitle,
      displayedReveal.receivedArtist,
      displayedReveal.receivedExternalUrl,
    );

    return (
      <motion.div
        key={displayedReveal.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="h-full flex flex-col justify-between bg-[#111216] border border-[#1D4ED8]/60 rounded-xl p-6 lg:p-8"
      >
        <div>
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10 mb-6">
            <span className="text-xs font-mono text-[#3B82F6]">
              {user ? 'MUSIC RECEIVED' : 'SAMPLE MUSIC'}
            </span>
            <span className="text-xs text-zinc-400 truncate">
              For {displayedReveal.sentTitle}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <SleeveArtwork
              src={displayedReveal.receivedArtworkUrl}
              title={displayedReveal.receivedTitle}
              artist={displayedReveal.receivedArtist}
              className="w-32 h-32 sm:w-36 sm:h-36 shrink-0 rounded-lg border border-white/15"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 mb-2">
                <span className="capitalize">
                  {displayedReveal.receivedKind}
                </span>
                {displayedReveal.receivedReleaseYear && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {displayedReveal.receivedReleaseYear}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{displayedReveal.receivedGenre}</span>
                {displayedReveal.receivedOriginCity && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{displayedReveal.receivedOriginCity}</span>
                  </>
                )}
              </div>

              <h3 className="font-display font-bold text-2xl sm:text-3xl text-white leading-tight mb-1">
                {displayedReveal.receivedTitle}
              </h3>
              <p className="text-sm font-medium text-zinc-300">
                {displayedReveal.receivedArtist}
              </p>
            </div>
          </div>

          {displayedReveal.receivedMoodNote && (
            <div className="mt-6 py-4 border-t border-b border-white/10">
              <p className="text-sm text-zinc-200 leading-relaxed">
                “{displayedReveal.receivedMoodNote}”
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPlaySound(playable)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white text-[#070709] rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isThisPlaying ? (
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

            <a
              href={links.spotify}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border border-white/15 text-zinc-200 rounded-lg hover:border-[#2563EB] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Spotify</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <a
              href={links.appleMusic}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border border-white/15 text-zinc-200 rounded-lg hover:border-[#2563EB] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Apple Music</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            {links.hasOtherDirect && (
              <a
                href={links.direct}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border border-white/15 text-zinc-200 rounded-lg hover:border-white/40 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>Link</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={displayedReveal.resonated}
                onClick={() => onResonate(displayedReveal)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  displayedReveal.resonated
                    ? 'border-[#2563EB] bg-[#1D4ED8]/20 text-[#93C5FD] cursor-default'
                    : 'border-white/15 text-zinc-200 hover:border-[#2563EB] hover:text-white cursor-pointer'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    displayedReveal.resonated ? 'fill-current' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {displayedReveal.resonated ? 'Resonated' : 'Resonate'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(displayedReveal)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  displayedReveal.savedToShelf
                    ? 'border-white bg-white text-[#070709]'
                    : 'border-white/15 text-zinc-200 hover:border-white/40'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    displayedReveal.savedToShelf ? 'fill-current' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>{displayedReveal.savedToShelf ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="text-xs font-semibold text-[#3B82F6] hover:text-[#60A5FA] underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Sign in to save trades
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <section id="exchange" className="py-12 lg:py-16">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-mono text-[#3B82F6] uppercase tracking-widest mb-1.5">
              Exchange
            </p>
            <h2 className="font-display font-bold text-3xl lg:text-4xl text-white tracking-tight">
              Send Music, Receive Music
            </h2>
          </div>

          {authReady && !user && (
            <div className="flex flex-wrap items-center gap-3 border border-white/10 bg-[#111216] rounded-lg px-4 py-2.5">
              <span className="text-xs text-zinc-400">
                Sign in to save your trades (never shown to strangers)
              </span>
              <button
                type="button"
                onClick={onSignIn}
                disabled={isSigningIn}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#1D4ED8] text-white rounded-md hover:bg-[#2563EB] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isSigningIn ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <form
            onSubmit={handleTradeSubmit}
            className="lg:col-span-6 bg-[#111216] border border-white/10 rounded-xl p-6 lg:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10 mb-5">
                <div
                  role="group"
                  aria-label="Choose format"
                  className="inline-flex items-center p-1 bg-[#070709] border border-white/10 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setKind('song');
                      setSelectedItem(null);
                    }}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      kind === 'song'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Song
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setKind('album');
                      setSelectedItem(null);
                    }}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      kind === 'album'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Album
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setEntryMode((m) => (m === 'search' ? 'manual' : 'search'))
                  }
                  className="text-xs font-medium text-zinc-400 hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  {entryMode === 'search' ? 'Manual entry' : 'Search catalog'}
                </button>
              </div>

              {entryMode === 'search' ? (
                <div className="mb-5">
                  <label
                    htmlFor="catalog-search"
                    className="block text-xs font-medium text-zinc-300 mb-2"
                  >
                    Pick a {kind}
                  </label>

                  {selectedItem ? (
                    <div className="flex items-center justify-between gap-4 p-3 bg-[#070709] border border-[#1D4ED8]/50 rounded-lg">
                      <div className="flex items-center gap-3 min-w-0">
                        <SleeveArtwork
                          src={selectedItem.artworkUrl}
                          title={selectedItem.title}
                          artist={selectedItem.artist}
                          className="w-12 h-12 shrink-0 rounded-md border border-white/10"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {selectedItem.title}
                          </p>
                          <p className="text-xs text-zinc-400 truncate">
                            {selectedItem.artist}
                            {selectedItem.releaseYear
                              ? ` · ${selectedItem.releaseYear}`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedItem(null)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Swap</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="relative">
                        <Search
                          className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="catalog-search"
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={
                            kind === 'album'
                              ? 'Search album or artist...'
                              : 'Search song or artist...'
                          }
                          className="w-full h-11 pl-10 pr-10 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                        />
                        {isSearching && (
                          <Loader2
                            className="w-4 h-4 text-[#3B82F6] animate-spin absolute right-3.5 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      {searchError && (
                        <p className="text-xs text-amber-400 mt-2">
                          {searchError}
                        </p>
                      )}

                      {searchResults.length > 0 && (
                        <ul
                          aria-label="Search results"
                          className="mt-2 max-h-56 overflow-y-auto bg-[#070709] border border-white/10 rounded-lg divide-y divide-white/10"
                        >
                          {searchResults.map((item) => (
                            <li key={item.catalogId}>
                              <button
                                type="button"
                                onClick={() => setSelectedItem(item)}
                                className="w-full flex items-center gap-3 p-2.5 text-left hover:bg-[#171920] transition-colors cursor-pointer"
                              >
                                <SleeveArtwork
                                  src={item.artworkUrl}
                                  title={item.title}
                                  artist={item.artist}
                                  className="w-10 h-10 shrink-0 rounded-md border border-white/10"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-white truncate">
                                    {item.title}
                                  </p>
                                  <p className="text-xs text-zinc-400 truncate">
                                    {item.artist} · {item.genre}
                                  </p>
                                </div>
                                <Check
                                  className="w-4 h-4 text-zinc-600 shrink-0"
                                  aria-hidden="true"
                                />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
                  <div>
                    <label
                      htmlFor="manual-title"
                      className="block text-xs font-medium text-zinc-300 mb-1"
                    >
                      Title *
                    </label>
                    <input
                      id="manual-title"
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.titleMaxLength}
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      placeholder="Track or album"
                      className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="manual-artist"
                      className="block text-xs font-medium text-zinc-300 mb-1"
                    >
                      Artist *
                    </label>
                    <input
                      id="manual-artist"
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.artistMaxLength}
                      value={manualArtist}
                      onChange={(e) => setManualArtist(e.target.value)}
                      placeholder="Artist name"
                      className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="manual-genre"
                      className="block text-xs font-medium text-zinc-300 mb-1"
                    >
                      Genre
                    </label>
                    <input
                      id="manual-genre"
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.genreMaxLength}
                      value={manualGenre}
                      onChange={(e) => setManualGenre(e.target.value)}
                      placeholder="e.g. Electronic"
                      className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="manual-year"
                      className="block text-xs font-medium text-zinc-300 mb-1"
                    >
                      Year
                    </label>
                    <input
                      id="manual-year"
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.releaseYearMaxLength}
                      value={manualYear}
                      onChange={(e) => setManualYear(e.target.value)}
                      placeholder="2024"
                      className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  {kind === 'song' && (
                    <div>
                      <label
                        htmlFor="manual-album"
                        className="block text-xs font-medium text-zinc-300 mb-1"
                      >
                        Album
                      </label>
                      <input
                        id="manual-album"
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.albumTitleMaxLength}
                        value={manualAlbum}
                        onChange={(e) => setManualAlbum(e.target.value)}
                        placeholder="Optional"
                        className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  )}
                  <div className={kind === 'album' ? 'sm:col-span-2' : ''}>
                    <label
                      htmlFor="manual-url"
                      className="block text-xs font-medium text-zinc-300 mb-1"
                    >
                      Link
                    </label>
                    <input
                      id="manual-url"
                      type="url"
                      maxLength={BLUEPRINT_LIMITS.urlMaxLength}
                      value={manualUrl}
                      onChange={(e) => setManualUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="origin-city"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    State/Country (optional)
                  </label>
                  <input
                    id="origin-city"
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.originCityMaxLength}
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    placeholder="e.g. Texas, Japan"
                    className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="mood-note"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Short note
                    </label>
                    <span className="text-xs font-mono text-zinc-500 tabular-nums">
                      {moodNote.length}/{BLUEPRINT_LIMITS.moodNoteMaxLength}
                    </span>
                  </div>
                  <input
                    id="mood-note"
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.moodNoteMaxLength}
                    value={moodNote}
                    onChange={(e) => setMoodNote(e.target.value)}
                    placeholder="Late night drive..."
                    className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10">
              {submitError && (
                <p className="text-xs text-red-400 mb-3" role="alert">
                  {submitError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-zinc-500">
                  {user ? 'Anonymous music exchange' : 'Sample preview'}
                </span>
                <button
                  type="submit"
                  disabled={!activeDraftReady || isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold bg-[#1D4ED8] text-white rounded-lg hover:bg-[#2563EB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="w-3.5 h-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Send &amp; Receive</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          <div className="lg:col-span-6">{renderRevealPanel()}</div>
        </div>
      </div>
    </section>
  );
}
