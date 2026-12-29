"use client";

import type { ComponentPropsWithoutRef } from "react";
import { useNearViewport } from "./useNearViewport";

type Props = ComponentPropsWithoutRef<"img"> & { alt: string; enabled?: boolean };

export function DeferredImage({ alt, enabled = true, ...image }: Props) {
  const { near, observe } = useNearViewport<HTMLImageElement>();
  // The actual img and its alt/size are present in the server HTML. Browsers
  // without scripting (or this media query) fall back to native lazy loading.
  const blank = `data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='${image.width || 1}'%20height='${image.height || 1}'/%3E`;
  return (
    <picture style={{ display: "contents" }}>
      {!near && <source media="(scripting: enabled)" srcSet={blank} />}
      <img {...image} alt={alt} loading="lazy" decoding="async" ref={enabled ? observe : undefined} />
    </picture>
  );
}
