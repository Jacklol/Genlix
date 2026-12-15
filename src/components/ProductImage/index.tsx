import Image, { getImageProps } from "next/image";

import indilightMedia from "./indilight-media.json";
import aleksandrovMedia from "./aleksandrov-media.json";

type Props = {
  alt: string;
  className: string;
  src: string;
  sizes: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
};

const preparedPhotos: Record<string, { src: string; width: number }[] | undefined> = {
  ...indilightMedia,
  ...aleksandrovMedia,
};

export function ProductImage(props: Props) {
  const { alt, className, loading, priority, sizes, src } = props;
  const variants = preparedPhotos[src];
  if (!variants?.length) return <Image {...props} alt={alt} fill />;

  const { props: image } = getImageProps({
    alt,
    className,
    src: (variants[1] ?? variants[0]).src,
    fill: true,
    unoptimized: true,
    loading: priority ? "eager" : loading,
    fetchPriority: priority ? "high" : undefined,
  });
  const srcSet = variants.map(({ src, width }) => `${src} ${width}w`).join(", ");

  // The files already have the declared widths. Send them straight to the
  // browser so a cold request never needs the Next.js optimizer.
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img {...image} alt={alt} sizes={sizes} srcSet={srcSet} />;
}
