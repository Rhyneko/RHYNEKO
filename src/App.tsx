import { Analytics } from '@vercel/analytics/react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useMemo, useState } from 'react';
import { AboutCreatorSection } from './components/AboutCreatorSection';
import { DonorWallSection } from './components/DonorWallSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExchangeStudio } from './components/ExchangeStudio';
import { GlobalCrateSection } from './components/GlobalCrateSection';
import { HeroSection } from './components/HeroSection';
import { ListeningBar } from './components/ListeningBar';
import { ManifestoSection } from './components/ManifestoSection';
import { SupportAndDonateSection } from './components/SupportAndDonateSection';
import { TopBar } from './components/TopBar';
import { YourShelfSection } from './components/YourShelfSection';
import { auth, signInAnonymouslyKey, signOutVault } from './firebase';
import {
  archiveUserDrop,
  executeOneForOneExchange,
  SendDropInput,
  sendAnonymousResonance,
  subscribeToAvailablePool,
  subscribeToUserExchanges,
  subscribeToUserSentDrops,
  toggleShelfBookmark,
} from './services/exchangeService';
import { Drop, ExchangeRecord, PlayableSound } from './types/music';

function RhynekoApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [livePool, setLivePool] = useState<Drop[]>([]);
  const [exchanges, setExchanges] = useState<ExchangeRecord[]>([]);
  const [sentDrops, setSentDrops] = useState<Drop[]>([]);
  const [loadingShelf, setLoadingShelf] = useState(false);
  const [shelfError, setShelfError] = useState('');

  const [activeSound, setActiveSound] = useState<PlayableSound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) {
      setLivePool([]);
      setExchanges([]);
      setSentDrops([]);
      setLoadingShelf(false);
      setShelfError('');
      return;
    }

    setLoadingShelf(true);
    setShelfError('');

    const unsubPool = subscribeToAvailablePool(
      uid,
      (items) => setLivePool(items),
      (err) => console.error('Pool subscription error:', err),
    );

    const unsubExchanges = subscribeToUserExchanges(
      uid,
      (items) => {
        setExchanges(items);
        setLoadingShelf(false);
      },
      (err) => {
        setShelfError('Unable to load your private exchange shelf.');
        setLoadingShelf(false);
        console.error('Exchanges subscription error:', err);
      },
    );

    const unsubSent = subscribeToUserSentDrops(
      uid,
      (items) => setSentDrops(items),
      (err) => console.error('Sent drops subscription error:', err),
    );

    return () => {
      unsubPool();
      unsubExchanges();
      unsubSent();
    };
  }, [authReady, uid]);

  const alreadyReceivedIds = useMemo(
    () => new Set(exchanges.map((ex) => ex.receivedDropId)),
    [exchanges],
  );

  async function handleSignIn() {
    setIsSigningIn(true);
    try {
      await signInAnonymouslyKey();
    } catch (err) {
      console.error('Sign-in failed:', err);
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    await signOutVault();
  }

  function handlePlaySound(sound: PlayableSound) {
    if (activeSound?.id === sound.id) {
      setIsPlaying((prev) => !prev);
      return;
    }
    setActiveSound(sound);
    setIsPlaying(Boolean(sound.previewUrl));
  }

  async function handleExecuteExchange(input: SendDropInput) {
    if (!uid) {
      throw new Error('Please sign in before trading.');
    }
    return executeOneForOneExchange(uid, input, alreadyReceivedIds);
  }

  async function handleResonate(exchange: ExchangeRecord) {
    const matchedLiveDrop = livePool.find(
      (d) => d.id === exchange.receivedDropId,
    );
    await sendAnonymousResonance(exchange, matchedLiveDrop?.resonances);
  }

  async function handleToggleSave(exchange: ExchangeRecord) {
    await toggleShelfBookmark(exchange.id, !exchange.savedToShelf);
  }

  async function handleArchiveDrop(dropId: string) {
    await archiveUserDrop(dropId);
  }

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      <TopBar onSendClick={() => scrollToSection('exchange')} />

      <main>
        <HeroSection
          onStartExchange={() => scrollToSection('exchange')}
          onAuditionCrate={() => scrollToSection('crate')}
          activeSoundId={activeSound?.id ?? null}
          isPlaying={isPlaying}
          onPlaySound={handlePlaySound}
        />

        <ExchangeStudio
          user={user}
          authReady={authReady}
          isSigningIn={isSigningIn}
          onSignIn={handleSignIn}
          onExecuteExchange={handleExecuteExchange}
          onResonate={handleResonate}
          onToggleSave={handleToggleSave}
          activeSoundId={activeSound?.id ?? null}
          isPlaying={isPlaying}
          onPlaySound={handlePlaySound}
        />

        <GlobalCrateSection
          activeSoundId={activeSound?.id ?? null}
          isPlaying={isPlaying}
          onPlaySound={handlePlaySound}
        />

        <YourShelfSection
          user={user}
          authReady={authReady}
          isSigningIn={isSigningIn}
          onSignIn={handleSignIn}
          exchanges={exchanges}
          sentDrops={sentDrops}
          loadingShelf={loadingShelf}
          shelfError={shelfError}
          activeSoundId={activeSound?.id ?? null}
          isPlaying={isPlaying}
          onPlaySound={handlePlaySound}
          onResonate={handleResonate}
          onToggleSave={handleToggleSave}
          onArchiveDrop={handleArchiveDrop}
        />

        <ManifestoSection />

        <SupportAndDonateSection
          user={user}
          authReady={authReady}
          isSigningIn={isSigningIn}
          onSignIn={handleSignIn}
        />

        <DonorWallSection user={user} authReady={authReady} />

        <AboutCreatorSection />
      </main>

      <footer
        className={`border-t border-white/10 bg-[#070709] py-8 ${
          activeSound ? 'pb-24' : ''
        }`}
      >
        <div className="max-w-[1240px] mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-display text-base font-bold tracking-wider text-white">
              RHYNEKO
            </span>
            <span className="text-xs text-zinc-500">Found Through Sound</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
            <a href="#exchange" className="hover:text-white">
              Exchange
            </a>
            <a href="#crate" className="hover:text-white">
              Creator&apos;s Choice
            </a>
            <a href="#shelf" className="hover:text-white">
              Shelf
            </a>
            <a href="#support" className="hover:text-white">
              Support
            </a>
            <a href="#supporters" className="hover:text-white">
              Supporters
            </a>
            <a href="#about" className="hover:text-white">
              About
            </a>
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="text-zinc-400 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </footer>

      <ListeningBar
        sound={activeSound}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        onClose={() => {
          setIsPlaying(false);
          setActiveSound(null);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RhynekoApp />
      <Analytics />
    </ErrorBoundary>
  );
}
