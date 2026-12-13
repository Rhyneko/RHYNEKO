export type DropKind = 'song' | 'album';
export type DropStatus = 'available' | 'archived';

/**
 * Limits synchronized directly with firebase-blueprint.json
 */
export const BLUEPRINT_LIMITS = {
  idMaxLength: 128,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  titleMinLength: 1,
  titleMaxLength: 140,
  artistMinLength: 1,
  artistMaxLength: 120,
  albumTitleMaxLength: 140,
  releaseYearMaxLength: 10,
  genreMinLength: 1,
  genreMaxLength: 60,
  originCityMaxLength: 80,
  moodNoteMaxLength: 200,
  urlMaxLength: 500,
} as const;

export interface Drop {
  id: string;
  senderUid: string;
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
  status: DropStatus;
  timesExchanged: number;
  resonances: number;
  createdAtMs: number;
  updatedAtMs: number;
  isArchiveSeed?: boolean;
}

export interface ExchangeRecord {
  id: string;
  ownerUid: string;
  sentDropId: string;
  sentKind: DropKind;
  sentTitle: string;
  sentArtist: string;
  sentArtworkUrl: string;
  receivedDropId: string;
  receivedKind: DropKind;
  receivedTitle: string;
  receivedArtist: string;
  receivedAlbumTitle: string;
  receivedReleaseYear: string;
  receivedGenre: string;
  receivedOriginCity: string;
  receivedMoodNote: string;
  receivedArtworkUrl: string;
  receivedPreviewUrl: string;
  receivedExternalUrl: string;
  resonated: boolean;
  savedToShelf: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface MusicCatalogItem {
  catalogId: string;
  kind: DropKind;
  title: string;
  artist: string;
  albumTitle: string;
  releaseYear: string;
  genre: string;
  artworkUrl: string;
  previewUrl: string;
  externalUrl: string;
}

export interface PlayableSound {
  id: string;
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
