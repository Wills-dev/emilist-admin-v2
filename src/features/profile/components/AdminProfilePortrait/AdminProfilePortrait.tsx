'use client';
import Image from 'next/image';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { isPublicUploadImageUrl } from '@/config/publicUploadImages';
export function AdminProfilePortrait({
  src,
  name,
}: {
  src?: string;
  name: string;
}) {
  const [failed, setFailed] = useState<string>();
  return (
    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-dashed border-neutral-300 bg-neutral-50 text-center text-neutral-400">
      {src && isPublicUploadImageUrl(src) && src !== failed ? (
        <Image
          src={src}
          alt={`${name} profile portrait`}
          fill
          sizes="(min-width: 1024px) 40vw, 90vw"
          className="object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        <div role="img" aria-label="Profile portrait not supplied">
          <ImageOff className="mx-auto size-8" />
          <p className="mt-3 text-[10px]">Profile portrait not supplied</p>
        </div>
      )}
    </div>
  );
}
