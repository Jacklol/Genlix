import siteMedia from "./site-media.json";

export type Variant = { src: string; width: number };
export type PhotoSet = { id: string; widths: number[]; original?: number };
const sitePhotos: Record<string, (PhotoSet & { height: number }) | undefined> = siteMedia;

export function variantsFor(src: string, set: PhotoSet | undefined = sitePhotos[src]): Variant[] {
  return set?.widths.map(width => ({
    width,
    src: width === set.original ? src : `/assets/responsive/${set.id}-${width}.webp`,
  })) ?? [];
}

export function imageUrl(src: string, width: number, variants = variantsFor(src)) {
  return (variants.find(item => item.width >= width) ?? variants.at(-1))?.src ?? src;
}

export function imageDimensions(src: string) {
  const set = sitePhotos[src];
  return set && { width: set.widths.at(-1), height: set.height };
}
