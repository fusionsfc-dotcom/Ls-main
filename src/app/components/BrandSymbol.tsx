// Select motion in the page, since external SVGs can miss the user's motion preference.
export function BrandSymbol({ alt = '', size = 40, lazy = false }: {
  alt?: string;
  size?: number;
  lazy?: boolean;
}) {
  return <picture className="block shrink-0">
    <source media="screen and (prefers-reduced-motion: no-preference)" srcSet="/images/brand-v1/1215_01_ls-motion.svg" />
    <img src="/images/brand-v1/ls-symbol-20261027.svg?v=2" alt={alt}
      loading={lazy ? 'lazy' : 'eager'} width={size} height={size} />
  </picture>;
}
