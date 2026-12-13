import { DropKind, MusicCatalogItem } from '../types/music';

interface ITunesResult {
  wrapperType?: string;
  kind?: string;
  trackId?: number;
  collectionId?: number;
  trackName?: string;
  collectionName?: string;
  artistName?: string;
  primaryGenreName?: string;
  releaseDate?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackViewUrl?: string;
  collectionViewUrl?: string;
}

export function sanitizeSafeUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export async function searchMusicCatalog(
  queryText: string,
  kind: DropKind,
  signal?: AbortSignal,
): Promise<MusicCatalogItem[]> {
  const clean = queryText.trim();
  if (clean.length < 2) return [];

  const entity = kind === 'album' ? 'album' : 'song';
  const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(clean)}&entity=${entity}&limit=10`;

  const response = await fetch(endpoint, { signal });
  if (!response.ok) {
    throw new Error(`Catalog lookup returned status ${response.status}`);
  }

  const data = (await response.json()) as { results?: ITunesResult[] };
  const rows = Array.isArray(data.results) ? data.results : [];

  return rows
    .map((item): MusicCatalogItem | null => {
      const title =
        kind === 'album'
          ? item.collectionName || item.trackName || ''
          : item.trackName || item.collectionName || '';
      const artist = item.artistName || '';
      if (!title || !artist) return null;

      const rawArt = item.artworkUrl100 || '';
      const highResArt = rawArt
        ? rawArt.replace('100x100bb', '600x600bb')
        : '';

      const year = item.releaseDate ? item.releaseDate.slice(0, 4) : '';
      const idNum =
        kind === 'album'
          ? item.collectionId || item.trackId || Math.random()
          : item.trackId || item.collectionId || Math.random();

      return {
        catalogId: `${kind}_${String(idNum)}`,
        kind,
        title: title.slice(0, 140),
        artist: artist.slice(0, 120),
        albumTitle: (item.collectionName || title).slice(0, 140),
        releaseYear: year.slice(0, 10),
        genre: (item.primaryGenreName || 'Independent').slice(0, 60),
        artworkUrl: sanitizeSafeUrl(highResArt),
        previewUrl: sanitizeSafeUrl(item.previewUrl),
        externalUrl: sanitizeSafeUrl(item.trackViewUrl || item.collectionViewUrl),
      };
    })
    .filter((item): item is MusicCatalogItem => item !== null);
}

export function buildExternalListenLinks(title: string, artist: string, directUrl?: string) {
  const query = encodeURIComponent(`${artist} ${title}`.trim());
  const safeDirect = sanitizeSafeUrl(directUrl);
  let hostname = '';
  if (safeDirect) {
    try {
      hostname = new URL(safeDirect).hostname.toLowerCase();
    } catch {
      hostname = '';
    }
  }

  const isSpotifyDirect = hostname.includes('spotify.com');
  const isAppleDirect =
    hostname.includes('music.apple.com') || hostname.includes('itunes.apple.com');

  return {
    direct: safeDirect,
    spotify: isSpotifyDirect
      ? safeDirect
      : `https://open.spotify.com/search/${query}`,
    appleMusic: isAppleDirect
      ? safeDirect
      : `https://music.apple.com/search?term=${query}`,
    hasOtherDirect: Boolean(safeDirect && !isSpotifyDirect && !isAppleDirect),
  };
}

