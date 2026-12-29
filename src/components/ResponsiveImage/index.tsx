import { getImageProps, type ImageProps } from "next/image";
import type { Ref } from "react";
import { DeferredImage } from "./DeferredImage";
import { imageDimensions, imageUrl, variantsFor, type Variant } from "./media";

export type ResponsiveImageProps = Pick<ImageProps,
  "alt" | "className" | "draggable" | "fill" | "width" | "height" | "style" | "onLoad" | "onError" | "fetchPriority"
> & {
  src: string;
  sizes: string;
  variants?: Variant[];
  enabled?: boolean;
} & (
  | { loading: "eager"; ref?: Ref<HTMLImageElement> }
  | { loading?: "lazy"; ref?: never }
);

export function ResponsiveImage({ src, alt, sizes, loading = "lazy", enabled, ref, variants = variantsFor(src), ...options }: ResponsiveImageProps) {
  // New uploads still use Next's responsive loader. Static assets have already
  // been resized at build time, avoiding any per-visitor server processing.
  const { props } = getImageProps({
    ...(!options.fill && imageDimensions(src)),
    ...options,
    src: imageUrl(src, 720, variants),
    alt, sizes, loading,
    unoptimized: variants.length > 0 || src.startsWith("blob:"),
  });
  const image = variants.length ? {
    ...props, sizes, srcSet: variants.map(item => `${item.src} ${item.width}w`).join(", "),
  } : props;
  if (loading === "lazy") return <DeferredImage {...image} alt={alt} enabled={enabled} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...image} alt={alt} ref={ref} />;
}
