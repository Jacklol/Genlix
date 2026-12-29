"use client";

import { ResponsiveImage } from ".";
import styles from "./HeroImage.module.css";

// Keep the eager img out of prefetched Server Component payloads (including
// the meat catalog's loading UI). Initial HTML still gets its priority hint.
export function HeroImage({ src }: { src: string }) {
  return (
    <div className={styles.art} aria-hidden="true">
      <ResponsiveImage src={src} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" />
    </div>
  );
}
