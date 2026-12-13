import { Disc3 } from 'lucide-react';
import { useState } from 'react';

interface SleeveArtworkProps {
  src?: string;
  title: string;
  artist: string;
  className?: string;
}

const SLEEVE_SURFACES = [
  'bg-gradient-to-br from-[#0F172A] to-[#090B10] text-zinc-200',
  'bg-gradient-to-br from-[#172554] to-[#090A0F] text-zinc-100',
  'bg-gradient-to-br from-[#18181B] to-[#09090B] text-zinc-200',
  'bg-gradient-to-br from-[#1E293B] to-[#0B0D14] text-zinc-100',
];

function pickSurface(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return SLEEVE_SURFACES[Math.abs(hash) % SLEEVE_SURFACES.length];
}

export function SleeveArtwork({
  src,
  title,
  artist,
  className = '',
}: SleeveArtworkProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  const surface = pickSurface(`${title}:${artist}`);

  if (showImage) {
    return (
      <div className={`relative overflow-hidden bg-zinc-900 ${className}`}>
        <img
          src={src}
          alt={`${title} by ${artist}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-4 select-none ${surface} ${className}`}
      aria-label={`${title} by ${artist}`}
    >
      <div className="flex items-center justify-between opacity-60">
        <span className="text-[10px] font-mono tracking-widest uppercase">
          RHYNEKO
        </span>
        <Disc3 className="w-4 h-4 text-[#3B82F6] shrink-0" aria-hidden="true" />
      </div>
      <div className="my-auto py-2">
        <p className="font-display font-semibold text-base leading-tight line-clamp-2 text-white">
          {title}
        </p>
        <p className="text-xs text-zinc-400 mt-1 truncate">{artist}</p>
      </div>
      <div className="w-8 h-0.5 bg-[#1D4ED8]" />
    </div>
  );
}
