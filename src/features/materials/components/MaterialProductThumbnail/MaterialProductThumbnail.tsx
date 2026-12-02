'use client';
import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import { isMaterialProductImageUrl } from '@/config/materialProductImages';

export function MaterialProductThumbnail({
  name,
  src,
}: {
  name: string;
  src?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (src && failedSrc !== src && isMaterialProductImageUrl(src))
    return (
      <Image
        src={src}
        alt={`${name} product image`}
        width={28}
        height={28}
        sizes="28px"
        onError={() => setFailedSrc(src)}
        className="size-7 shrink-0 rounded object-cover"
      />
    );
  return (
    <span
      role="img"
      aria-label={`${name} image unavailable`}
      title="Product image unavailable"
      className="flex size-7 shrink-0 items-center justify-center rounded bg-stone-100 text-stone-400"
    >
      <ImageOff aria-hidden="true" className="size-4" />
    </span>
  );
}
