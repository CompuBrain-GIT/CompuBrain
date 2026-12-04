import { images, type ImageKey } from '@/data/images.generated';

interface Props {
  image: ImageKey;
  alt: string;
  /** `sizes` attribute — describe the rendered width at each breakpoint */
  sizes: string;
  /** true only for the LCP image: eager load + high fetch priority */
  priority?: boolean;
  className?: string;
  title?: string;
}

/** <picture> with AVIF + WebP sources, explicit dimensions (no CLS) and lazy loading by default. */
export function ResponsiveImage({ image, alt, sizes, priority = false, className, title }: Props) {
  const asset = images[image];
  const set = (ext: string) => asset.widths.map((w) => `${asset.base}-${w}w.${ext} ${w}w`).join(', ');
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={`${asset.base}-${asset.width}w.webp`}
        alt={alt}
        title={title}
        width={asset.width}
        height={asset.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  );
}

export const imageUrl = (image: ImageKey) => {
  const a = images[image];
  return `${a.base}-${a.width}w.webp`;
};
