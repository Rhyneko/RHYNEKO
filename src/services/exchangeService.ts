import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ARCHIVAL_TRANSMISSIONS } from '../data/archivalTransmissions';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BLUEPRINT_LIMITS,
  Drop,
  DropKind,
  ExchangeRecord,
} from '../types/music';
import { sanitizeSafeUrl } from './musicSearch';

export interface SendDropInput {
  kind: DropKind;
  title: string;
  artist: string;
  albumTitle: string;
  releaseYear: string;
  genre: string;
  originCity: string;
  moodNote: string;
  artworkUrl: string;
  previewUrl: string;
  externalUrl: string;
}

function clampStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function makeSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${Date.now()}_${rand}`.slice(0, BLUEPRINT_LIMITS.idMaxLength);
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number') return ts;
  return Date.now();
}

function mapDropDoc(id: string, data: Record<string, unknown>): Drop {
  return {
    id,
    senderUid: String(data.senderUid || ''),
    kind: data.kind === 'album' ? 'album' : 'song',
    title: String(data.title || ''),
    artist: String(data.artist || ''),
    albumTitle: String(data.albumTitle || ''),
    releaseYear: String(data.releaseYear || ''),
    genre: String(data.genre || 'Music'),
    originCity: String(data.originCity || ''),
    moodNote: String(data.moodNote || ''),
    artworkUrl: sanitizeSafeUrl(String(data.artworkUrl || '')),
    previewUrl: sanitizeSafeUrl(String(data.previewUrl || '')),
    externalUrl: sanitizeSafeUrl(String(data.externalUrl || '')),
    status: data.status === 'archived' ? 'archived' : 'available',
    timesExchanged: Number(data.timesExchanged || 0),
    resonances: Number(data.resonances || 0),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

function mapExchangeDoc(id: string, data: Record<string, unknown>): ExchangeRecord {
  return {
    id,
    ownerUid: String(data.ownerUid || ''),
    sentDropId: String(data.sentDropId || ''),
    sentKind: data.sentKind === 'album' ? 'album' : 'song',
    sentTitle: String(data.sentTitle || ''),
    sentArtist: String(data.sentArtist || ''),
    sentArtworkUrl: sanitizeSafeUrl(String(data.sentArtworkUrl || '')),
    receivedDropId: String(data.receivedDropId || ''),
    receivedKind: data.receivedKind === 'album' ? 'album' : 'song',
    receivedTitle: String(data.receivedTitle || ''),
    receivedArtist: String(data.receivedArtist || ''),
    receivedAlbumTitle: String(data.receivedAlbumTitle || ''),
    receivedReleaseYear: String(data.receivedReleaseYear || ''),
    receivedGenre: String(data.receivedGenre || 'Music'),
    receivedOriginCity: String(data.receivedOriginCity || ''),
    receivedMoodNote: String(data.receivedMoodNote || ''),
    receivedArtworkUrl: sanitizeSafeUrl(String(data.receivedArtworkUrl || '')),
    receivedPreviewUrl: sanitizeSafeUrl(String(data.receivedPreviewUrl || '')),
    receivedExternalUrl: sanitizeSafeUrl(String(data.receivedExternalUrl || '')),
    resonated: Boolean(data.resonated),
    savedToShelf: Boolean(data.savedToShelf),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

export function subscribeToAvailablePool(
  uid: string,
  onData: (drops: Drop[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'drops';
  const q = query(
    collection(db, path),
    where('status', '==', 'available'),
    limit(30),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDropDoc(d.id, d.data() as Record<string, unknown>))
        .filter((d) => d.senderUid !== uid)
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeToUserSentDrops(
  uid: string,
  onData: (drops: Drop[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'drops';
  const q = query(
    collection(db, path),
    where('senderUid', '==', uid),
    limit(40),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDropDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeToUserExchanges(
  uid: string,
  onData: (exchanges: ExchangeRecord[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'exchanges';
  const q = query(
    collection(db, path),
    where('ownerUid', '==', uid),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapExchangeDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function executeOneForOneExchange(
  uid: string,
  input: SendDropInput,
  alreadyReceivedIds: Set<string>,
): Promise<ExchangeRecord> {
  const title = clampStr(input.title, BLUEPRINT_LIMITS.titleMaxLength);
  const artist = clampStr(input.artist, BLUEPRINT_LIMITS.artistMaxLength);
  if (!title || !artist) {
    throw new Error('Please provide both a title and artist name.');
  }

  const genre =
    clampStr(input.genre, BLUEPRINT_LIMITS.genreMaxLength) || 'Independent';
  const albumTitle = clampStr(
    input.albumTitle || (input.kind === 'album' ? title : ''),
    BLUEPRINT_LIMITS.albumTitleMaxLength,
  );
  const releaseYear = clampStr(
    input.releaseYear,
    BLUEPRINT_LIMITS.releaseYearMaxLength,
  );
  const originCity = clampStr(
    input.originCity,
    BLUEPRINT_LIMITS.originCityMaxLength,
  );
  const moodNote = clampStr(input.moodNote, BLUEPRINT_LIMITS.moodNoteMaxLength);
  const artworkUrl = clampStr(
    sanitizeSafeUrl(input.artworkUrl),
    BLUEPRINT_LIMITS.urlMaxLength,
  );
  const previewUrl = clampStr(
    sanitizeSafeUrl(input.previewUrl),
    BLUEPRINT_LIMITS.urlMaxLength,
  );
  const externalUrl = clampStr(
    sanitizeSafeUrl(input.externalUrl),
    BLUEPRINT_LIMITS.urlMaxLength,
  );

  let strangerPool: Drop[] = [];
  try {
    const poolQ = query(
      collection(db, 'drops'),
      where('status', '==', 'available'),
      limit(30),
    );
    const snap = await getDocs(poolQ);
    strangerPool = snap.docs
      .map((d) => mapDropDoc(d.id, d.data() as Record<string, unknown>))
      .filter((d) => d.senderUid !== uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'drops');
  }

  // Prioritize unseen stranger drops with fewest exchanges first
  const unseenLive = strangerPool.filter((d) => !alreadyReceivedIds.has(d.id));
  const liveCandidates = unseenLive.length > 0 ? unseenLive : strangerPool;

  let matchedDrop: Drop;
  let matchedIsLive = false;

  if (liveCandidates.length > 0) {
    const sorted = [...liveCandidates].sort(
      (a, b) => a.timesExchanged - b.timesExchanged,
    );
    const lowestTier = sorted[0].timesExchanged;
    const tierPool = sorted.filter((d) => d.timesExchanged <= lowestTier + 1);
    matchedDrop = tierPool[Math.floor(Math.random() * tierPool.length)];
    matchedIsLive = true;
  } else {
    const unseenArchive = ARCHIVAL_TRANSMISSIONS.filter(
      (d) => !alreadyReceivedIds.has(d.id),
    );
    const archivePool =
      unseenArchive.length > 0 ? unseenArchive : ARCHIVAL_TRANSMISSIONS;
    matchedDrop = archivePool[Math.floor(Math.random() * archivePool.length)];
  }

  const sentDropId = makeSafeId('drop');
  const exchangeId = makeSafeId('ex');

  const batch = writeBatch(db);
  const sentDropRef = doc(db, 'drops', sentDropId);
  batch.set(sentDropRef, {
    senderUid: uid,
    kind: input.kind,
    title,
    artist,
    albumTitle,
    releaseYear,
    genre,
    originCity,
    moodNote,
    artworkUrl,
    previewUrl,
    externalUrl,
    status: 'available',
    timesExchanged: 0,
    resonances: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (matchedIsLive) {
    const matchedRef = doc(db, 'drops', matchedDrop.id);
    batch.update(matchedRef, {
      timesExchanged: matchedDrop.timesExchanged + 1,
      updatedAt: serverTimestamp(),
    });
  }

  const exchangeRef = doc(db, 'exchanges', exchangeId);
  batch.set(exchangeRef, {
    ownerUid: uid,
    sentDropId,
    sentKind: input.kind,
    sentTitle: title,
    sentArtist: artist,
    sentArtworkUrl: artworkUrl,
    receivedDropId: matchedDrop.id,
    receivedKind: matchedDrop.kind,
    receivedTitle: matchedDrop.title,
    receivedArtist: matchedDrop.artist,
    receivedAlbumTitle: matchedDrop.albumTitle,
    receivedReleaseYear: matchedDrop.releaseYear,
    receivedGenre: matchedDrop.genre,
    receivedOriginCity: matchedDrop.originCity,
    receivedMoodNote: matchedDrop.moodNote,
    receivedArtworkUrl: matchedDrop.artworkUrl,
    receivedPreviewUrl: matchedDrop.previewUrl,
    receivedExternalUrl: matchedDrop.externalUrl,
    resonated: false,
    savedToShelf: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `exchanges/${exchangeId}`);
  }

  const now = Date.now();
  return {
    id: exchangeId,
    ownerUid: uid,
    sentDropId,
    sentKind: input.kind,
    sentTitle: title,
    sentArtist: artist,
    sentArtworkUrl: artworkUrl,
    receivedDropId: matchedDrop.id,
    receivedKind: matchedDrop.kind,
    receivedTitle: matchedDrop.title,
    receivedArtist: matchedDrop.artist,
    receivedAlbumTitle: matchedDrop.albumTitle,
    receivedReleaseYear: matchedDrop.releaseYear,
    receivedGenre: matchedDrop.genre,
    receivedOriginCity: matchedDrop.originCity,
    receivedMoodNote: matchedDrop.moodNote,
    receivedArtworkUrl: matchedDrop.artworkUrl,
    receivedPreviewUrl: matchedDrop.previewUrl,
    receivedExternalUrl: matchedDrop.externalUrl,
    resonated: false,
    savedToShelf: false,
    createdAtMs: now,
    updatedAtMs: now,
  };
}

export async function sendAnonymousResonance(
  exchange: ExchangeRecord,
  currentDropResonances?: number,
): Promise<void> {
  if (exchange.resonated) return;

  const isArchive = exchange.receivedDropId.startsWith('archive_');
  const batch = writeBatch(db);

  batch.update(doc(db, 'exchanges', exchange.id), {
    resonated: true,
    updatedAt: serverTimestamp(),
  });

  if (!isArchive && typeof currentDropResonances === 'number') {
    batch.update(doc(db, 'drops', exchange.receivedDropId), {
      resonances: currentDropResonances + 1,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `exchanges/${exchange.id}`,
    );
  }
}

export async function toggleShelfBookmark(
  exchangeId: string,
  nextSaved: boolean,
): Promise<void> {
  const path = `exchanges/${exchangeId}`;
  try {
    await updateDoc(doc(db, 'exchanges', exchangeId), {
      savedToShelf: nextSaved,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function archiveUserDrop(dropId: string): Promise<void> {
  const path = `drops/${dropId}`;
  try {
    await updateDoc(doc(db, 'drops', dropId), {
      status: 'archived',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
