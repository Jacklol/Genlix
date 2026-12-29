"use client";

import { useState, type CSSProperties } from "react";
import { ProductPhotoPlaceholder } from "@/components/ProductPhotoPlaceholder";
import { ProductImage } from "@/components/ProductImage";

import styles from "./ProductDetailGallery.module.css";

type ProductDetailGalleryProps = {
  images: string[];
  title: string;
};

export function ProductDetailGallery({ images, title }: ProductDetailGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const activeImage = selectedImage && images.includes(selectedImage) ? selectedImage : images[0];
  const thumbnails = images.slice(0, 4);
  const hasThumbnails = images.length > 1;
  const mainSizes = hasThumbnails
    ? "(max-width: 920px) calc(100vw - 32px), (max-width: 1100px) 85vw, (max-width: 1856px) 46vw, 825px"
    : "(max-width: 1100px) calc(100vw - 32px), (max-width: 1856px) 55vw, 985px";

  const thumbnail = (image: string, index: number) => (
    <button
      type="button"
      className={`${styles.thumbButton} ${activeImage === image ? styles.thumbButtonActive : ""}`}
      aria-label={`Показать фото ${index + 1}`}
      aria-pressed={activeImage === image}
      onClick={() => setSelectedImage(image)}
      key={`${image}-${index}`}
    >
      <ProductImage
        alt=""
        className={styles.thumbImage}
        loading="lazy"
        sizes={image === images[0] ? mainSizes : "(max-width: 600px) 22vw, (max-width: 920px) 140px, clamp(84px, 8vw, 140px)"}
        src={image}
      />
    </button>
  );

  return (
    <div
      className={`${styles.gallery} ${hasThumbnails ? "" : styles.singleGallery}`}
      style={{ "--thumbnail-count": thumbnails.length } as CSSProperties}
    >
      {hasThumbnails ? (
        <div className={styles.thumbsColumn} role="group" aria-label="Фотографии товара">
          {thumbnails.map(thumbnail)}
        </div>
      ) : null}

      <div className={styles.mainPhoto}>
        {activeImage ? (
          <ProductImage
            alt={`${title} — фото ${images.indexOf(activeImage) + 1}`}
            className={styles.mainImage}
            loading="eager"
            fetchPriority="high"
            sizes={mainSizes}
            src={activeImage}
          />
        ) : (
          <ProductPhotoPlaceholder />
        )}
      </div>

      {images.length > 4 ? (
        <div className={styles.morePhotos}>
          <button
            type="button"
            className={styles.moreButton}
            aria-expanded={showAllPhotos}
            onClick={() => setShowAllPhotos((current) => !current)}
          >
            {showAllPhotos ? "Скрыть дополнительные фото" : `Ещё фото: ${images.length - 4}`}
          </button>
          {showAllPhotos ? (
            <div className={styles.additionalPhotos} role="group" aria-label="Дополнительные фотографии товара">
              {images.slice(4).map((image, index) => thumbnail(image, index + 4))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
