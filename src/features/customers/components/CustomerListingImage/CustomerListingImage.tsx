'use client';
import Image from 'next/image';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { isPublicUploadImageUrl } from '@/config/publicUploadImages';
export function CustomerListingImage({
  src,
  name,
}: {
  src?: string;
  name: string;
}) {
  const [failed, setFailed] = useState<string>();
  return (
    <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded bg-neutral-100 text-neutral-400">
      {src && isPublicUploadImageUrl(src) && failed !== src ? (
        <Image
          src={src}
          alt={name}
          width={28}
          height={28}
          className="size-7 object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        <ImageOff aria-label="Product image unavailable" className="size-3.5" />
      )}
    </span>
  );
}
