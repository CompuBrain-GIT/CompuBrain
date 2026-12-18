import { images, type ImageKey } from '@/data/images.generated';
import { withBase } from '@/lib/base-path';

interface Props {
  image: ImageKey;
  alt: string;
  /** `sizes` attribute — describe the rendered width at each breakpoint */
  sizes: string;
  /** true only for the LCP image: eager load + high fetch priority */
  priority?: boolean;
  className?: string;
  title?: string;
  /** override the default (lazy unless `priority`), e.g. to fetch a carousel's next slide ahead of time */
  loading?: 'eager' | 'lazy';
  onError?: () => void;
}

/** <picture> with AVIF + WebP sources, explicit dimensions (no CLS) and lazy loading by default. */
export function ResponsiveImage({ image, alt, sizes, priority = false, className, title, loading, onError }: Props) {
  const asset = images[image];
  const base = withBase(asset.base);
  const set = (ext: string) => asset.widths.map((w) => `${base}-${w}w.${ext} ${w}w`).join(', ');
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={`${base}-${asset.width}w.webp`}
        alt={alt}
        title={title}
        width={asset.width}
        height={asset.height}
        loading={loading ?? (priority ? 'eager' : 'lazy')}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onError={onError}
      />
    </picture>
  );
}

export const imageUrl = (image: ImageKey) => {
  const a = images[image];
  return `${withBase(a.base)}-${a.width}w.webp`;
};
