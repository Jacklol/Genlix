"use client";

import { useCallback, useState } from "react";

// One observer for the entire grid. Stop observing once a photo is requested,
// including when its card is removed by a filter or a route change.
const callbacks = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | undefined;

export function useNearViewport<T extends Element>() {
  const [near, setNear] = useState(false);
  const observe = useCallback((node: T | null) => {
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setNear(true));
      return () => cancelAnimationFrame(frame);
    }
    observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        callbacks.get(entry.target)?.();
        observer?.unobserve(entry.target);
        callbacks.delete(entry.target);
      }
    }, { rootMargin: "160px 0px" });
    callbacks.set(node, () => setNear(true));
    observer.observe(node);
    return () => {
      observer?.unobserve(node);
      callbacks.delete(node);
    };
  }, []);
  return { near, observe: near ? undefined : observe };
}
