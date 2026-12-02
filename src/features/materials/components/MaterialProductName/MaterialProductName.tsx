import { MaterialProductThumbnail } from '@/features/materials/components/MaterialProductThumbnail/MaterialProductThumbnail';
export function MaterialProductName({
  name,
  image,
}: {
  name: string;
  image?: string;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <MaterialProductThumbnail name={name} src={image} />
      <span className="truncate text-slate-950" title={name}>
        {name}
      </span>
    </span>
  );
}
