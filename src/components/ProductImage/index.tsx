import { ResponsiveImage, type ResponsiveImageProps } from "@/components/ResponsiveImage";
import { variantsFor, type PhotoSet, type Variant } from "@/components/ResponsiveImage/media";

import catalogMedia from "./catalog-media.json";
import indilightMedia from "./indilight-media.json";
import aleksandrovMedia from "./aleksandrov-media.json";
import snacksPrimebeefMedia from "./snacks-primebeef-media.json";

const prepared: Record<string, PhotoSet | undefined> = catalogMedia;
const supplierPhotos: Record<string, Variant[] | undefined> = {
  ...indilightMedia,
  ...aleksandrovMedia,
  ...snacksPrimebeefMedia,
};

export function productVariants(src: string) {
  const variants = variantsFor(src, prepared[src]);
  const supplier = supplierPhotos[src];
  return supplier ? [...variants, ...supplier] : variants;
}

export function ProductImage({ src, alt, ...props }: ResponsiveImageProps) {
  const packaged = Object.hasOwn(snacksPrimebeefMedia, src);
  return (
    <ResponsiveImage
      {...props}
      src={src}
      alt={alt}
      fill
      variants={productVariants(src)}
      style={packaged ? { objectFit: "contain", backgroundColor: "#fff" } : props.style}
    />
  );
}
