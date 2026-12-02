'use client';
import Image from 'next/image';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, ImageOff } from 'lucide-react';
import { isMaterialProductImageUrl } from '@/config/materialProductImages';

export function MaterialProductGallery({
  name,
  images,
}: {
  name: string;
  images: readonly string[];
}) {
  const [index, setIndex] = useState(0);
  const [failedSources, setFailedSources] = useState<readonly string[]>([]);
  const items = images.filter(isMaterialProductImageUrl);
  const safeIndex = index < items.length ? index : 0;
  const src = items[safeIndex];
  return (
    <section
      aria-label="Product gallery"
      className="min-w-0 border-b border-slate-100 pb-3"
    >
      <div className="relative flex aspect-[2.6/1] min-h-40 w-full items-center justify-center overflow-hidden rounded-xl border-8 border-neutral-100 bg-stone-50">
        {src && !failedSources.includes(src) ? (
          <Image
            src={src}
            alt={`${name} image ${safeIndex + 1}`}
            fill
            sizes="(min-width: 1200px) 55vw, 100vw"
            className="object-cover"
            onError={() =>
              setFailedSources((current) =>
                current.includes(src) ? current : [...current, src],
              )
            }
          />
        ) : (
          <div
            role="img"
            aria-label={`${name} image unavailable`}
            className="p-4 text-center text-stone-500"
          >
            <ImageOff aria-hidden="true" className="mx-auto mb-2 size-8" />
            <p className="text-xs">Product image unavailable</p>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 py-2">
        <button
          type="button"
          aria-label="Previous product image"
          disabled={items.length < 2}
          onClick={() =>
            setIndex((safeIndex + items.length - 1) % items.length)
          }
          className="rounded p-2 text-neutral-500 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-40"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
        </button>
        <button
          type="button"
          aria-label="Next product image"
          disabled={items.length < 2}
          onClick={() => setIndex((safeIndex + 1) % items.length)}
          className="rounded p-2 text-neutral-500 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-40"
        >
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </button>
        <span
          aria-live="polite"
          className="ml-auto text-[10px] text-neutral-500"
        >
          {items.length
            ? `${safeIndex + 1} of ${items.length}`
            : 'No images supplied'}
        </span>
      </div>
      <p className="text-[10px] text-neutral-500">Attachments unavailable.</p>
    </section>
  );
}
