import type { CSSProperties } from 'react';
import type { SaasEntry } from '@/types/content';
import { saasHref } from '@/data/saas/catalog';
import { productBrand, productTheme } from '@/config/product-brands';
import { RevealCard } from './RevealCard';

export function ProductCard({ product, headingLevel = 3 }: { product: SaasEntry; headingLevel?: 2 | 3 }) {
  const brand = productBrand(product.slug);
  return (
    <RevealCard
      href={saasHref(product.slug)}
      name={product.name}
      summary={product.summary}
      facts={[
        { label: 'Category', values: [product.category] },
        { label: 'Built for', values: [product.audience] },
      ]}
      cta="View product"
      headingLevel={headingLevel}
      brand={{ logo: brand.logo, style: productTheme(product.slug) as CSSProperties | undefined }}
    />
  );
}
