import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const { createJiti } = createRequire(require.resolve("eslint/package.json"))("jiti");
const jiti = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
  fsCache: false,
  jsx: { runtime: "automatic" },
});
const { ProductImage, productVariants } = await jiti.import("../src/components/ProductImage/index.tsx");
const { ResponsiveImage } = await jiti.import("../src/components/ResponsiveImage/index.tsx");
const { imageDimensions, imageUrl, variantsFor } = await jiti.import("../src/components/ResponsiveImage/media.ts");
const catalog = require("../src/components/ProductImage/catalog-media.json");
const site = require("../src/components/ResponsiveImage/site-media.json");
const beer = "/assets/catalog/beer/beer1.png";
const renderProduct = (props) => renderToStaticMarkup(createElement(ProductImage, {
  alt: "Пиво", src: beer, sizes: "33vw", ...props,
}));

test("offscreen photos keep a native fallback without preloading the original", () => {
  const html = renderProduct();
  assert.match(html, /<source media="\(scripting: enabled\)" srcSet="data:image\/svg/);
  assert.match(html, /<img [^>]*alt="Пиво"/);
  assert.match(html, /loading="lazy"/);
  assert.match(html, /sizes="33vw"/);
  assert.match(html, /-320\.webp 320w/);
  assert.doesNotMatch(html, /rel="preload"|beer1\.png|_next\/image/);
});

test("first-screen images have an immediate high priority source", () => {
  const html = renderProduct({ loading: "eager", fetchPriority: "high" });
  assert.match(html, /loading="eager"/);
  assert.match(html, /fetchPriority="high"/i);
  assert.match(html, /-720\.webp 720w/);
  assert.doesNotMatch(html, /<source|data:image|_next\/image/);
});

test("each responsive set uses increasing widths and local WebP files", () => {
  for (const [manifest, getVariants] of [[catalog, productVariants], [site, variantsFor]]) {
    for (const key of Object.keys(manifest)) {
      const variants = getVariants(key);
      assert.ok(variants.length, key);
      let previous = 0;
      for (const { width, src } of variants) {
        assert.ok(width > previous, key);
        assert.match(src, /^\/assets\/.+\.webp$/);
        assert.equal(imageUrl(key, width, variants), src);
        previous = width;
      }
      assert.equal(imageUrl(key, previous + 1, variants), variants.at(-1).src);
    }
  }
});

test("supplier images use small thumbnails and keep the original gallery sources", () => {
  for (const name of ["indilight", "aleksandrov", "snacks-primebeef"]) {
    const sets = require(`../src/components/ProductImage/${name}-media.json`);
    for (const [key, photos] of Object.entries(sets)) {
      const variants = productVariants(key);
      assert.deepEqual(variants.slice(0, 2).map(item => item.width), [128, 192]);
      assert.deepEqual(variants.slice(2), photos);
    }
    const html = renderProduct({ src: Object.keys(sets)[0] });
    assert.doesNotMatch(html, /supabase\.co|_next\/image/);
    if (name === "snacks-primebeef") assert.match(html, /object-fit:contain/);
  }
  const original = Object.keys(catalog).find(key => key.includes("/supplier-2026-11-23/"));
  assert.equal(productVariants(original).at(-1).src, original);
});

test("new uploads retain Next resizing and temporary editor previews stay local", () => {
  assert.match(renderProduct({ src: "/uploads/new.jpeg" }), /_next\/image\?url=%2Fuploads%2Fnew.jpeg/);
  const preview = renderToStaticMarkup(createElement(ResponsiveImage, {
    alt: "", src: "blob:local-preview", width: 58, height: 46, sizes: "58px", loading: "eager",
  }));
  assert.match(preview, /src="blob:local-preview"/);
  assert.doesNotMatch(preview, /_next\/image|<source/);
});

test("contacts use one combined map with its original layout dimensions", () => {
  const key = "/assets/contacts/map";
  assert.deepEqual(imageDimensions(key), { width: 768, height: 768 });
  assert.equal(variantsFor(key).length, 1);
  assert.match(imageUrl(key, 768), /-768\.webp$/);
});
