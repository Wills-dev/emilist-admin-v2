'use client';
import Image from 'next/image';
import { useState } from 'react';
import { isPublicUploadImageUrl } from '@/config/publicUploadImages';
export function CustomerPortrait({
  src,
  initials,
}: {
  src?: string;
  initials: string;
}) {
  const [failed, setFailed] = useState<string>();
  return (
    <span className="flex size-18 items-center justify-center overflow-hidden rounded-full bg-emerald-50 text-xl text-emerald-800">
      {src && isPublicUploadImageUrl(src) && failed !== src ? (
        <Image
          src={src}
          alt="Customer portrait"
          width={72}
          height={72}
          className="size-18 object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        initials
      )}
    </span>
  );
}
