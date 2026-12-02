'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { BadgeCheck, Star } from 'lucide-react';
export function ProfileSummaryCard({
  name,
  username,
  initials,
  avatarSrc,
  role,
  rating = '4.8',
  reviews = 51,
  href,
  verified = false,
  showRating = true,
  nameAsLink = false,
}: {
  name: string;
  username?: string;
  initials: string;
  avatarSrc?: string;
  role: string;
  rating?: string;
  reviews?: number;
  href?: string;
  verified?: boolean;
  showRating?: boolean;
  nameAsLink?: boolean;
}) {
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const filledStars = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-100 bg-gradient-to-br from-white to-neutral-50 p-3">
      <span
        aria-hidden="true"
        className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-semibold text-emerald-600"
      >
        {avatarSrc && failedAvatar !== avatarSrc ? (
          <Image
            src={avatarSrc}
            alt=""
            width={48}
            height={48}
            sizes="48px"
            className="size-12 rounded-full object-cover"
            onError={() => setFailedAvatar(avatarSrc)}
          />
        ) : (
          initials
        )}
        {verified && (
          <BadgeCheck className="absolute -top-1 -right-1 size-4 fill-indigo-500 text-white" />
        )}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {nameAsLink && href ? (
            <Link
              href={href}
              className="rounded text-xs font-medium text-[#4c554e] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              {name}
            </Link>
          ) : (
            <p className="text-xs font-medium text-[#4c554e]">{name}</p>
          )}
          <span className="rounded-full bg-slate-100 px-1.5 text-[9px] text-neutral-400">
            {role}
          </span>
        </div>
        {username &&
          (href ? (
            <Link
              href={href}
              className="text-[10px] break-all text-emerald-600 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              {username}
            </Link>
          ) : (
            <p className="text-[10px] break-all text-emerald-600">{username}</p>
          ))}
        {showRating && (
          <div
            aria-label={`${rating} out of 5, ${reviews} sample reviews`}
            className="mt-1 flex flex-wrap items-center gap-1"
          >
            <span aria-hidden="true" className="inline-flex text-orange-400">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={`size-3 ${i < filledStars ? 'fill-current' : 'fill-neutral-300 text-neutral-300'}`}
                />
              ))}
            </span>
            <span className="text-[8px] text-neutral-500">
              ({reviews} reviews)
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
