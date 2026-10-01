import { cx } from "../ui";

/**
 * A photograph from /public/photos (two widths, WebP with a JPEG fallback; see photos/CREDITS.txt).
 * `sizes` says how wide it shows, so phones fetch the 1200 px file and large screens the 2400 px one.
 */
export function Photo({ name, alt, sizes = "100vw", className, imgClassName, eager = false }: {
  name: string;
  alt: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const set = (ext: string) => `/photos/${name}-1200.${ext} 1200w, /photos/${name}-2400.${ext} 2400w`;
  return (
    <picture className={className}>
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img src={`/photos/${name}-1200.jpg`} srcSet={set("jpg")} sizes={sizes} alt={alt}
        loading={eager ? "eager" : "lazy"} decoding="async" className={cx("h-full w-full object-cover", imgClassName)} />
    </picture>
  );
}
