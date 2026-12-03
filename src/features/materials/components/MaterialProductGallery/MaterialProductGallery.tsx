import { RemoteImageGallery } from '@/components/organisms/RemoteImageGallery/RemoteImageGallery';
export function MaterialProductGallery({
  name,
  images,
}: {
  name: string;
  images: readonly string[];
}) {
  return <RemoteImageGallery name={name} images={images} />;
}
