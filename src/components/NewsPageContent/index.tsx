"use client";

import { useId, useState } from "react";
import { ResponsiveImage } from "@/components/ResponsiveImage";

import {
  featuredNewsArticle as defaultFeaturedArticle,
  NEWS_PAGE_SIZE,
  newsArticles as defaultArticles,
  newsFilters,
  type NewsArticle,
  type NewsFilterId,
} from "@/lib/news";

import styles from "@/app/news/news.module.css";

type NewsPageContentProps = {
  articles?: NewsArticle[];
  featuredArticle?: NewsArticle;
};

export function NewsPageContent({
  articles = defaultArticles,
  featuredArticle = defaultFeaturedArticle,
}: NewsPageContentProps = {}) {
  const panelId = useId();
  const [activeFilter, setActiveFilter] = useState<NewsFilterId>("all");
  const [visibleCount, setVisibleCount] = useState(NEWS_PAGE_SIZE);
  const filteredArticles =
    activeFilter === "all"
      ? articles.filter((article) => article.slug !== featuredArticle?.slug)
      : articles.filter((article) => article.category === activeFilter);
  const visibleArticles = filteredArticles.slice(0, visibleCount);
  const hasMore = visibleCount < filteredArticles.length;
  const showFeatured = activeFilter === "all" && featuredArticle !== undefined;

  const handleFilterChange = (filterId: NewsFilterId) => {
    setActiveFilter(filterId);
    setVisibleCount(NEWS_PAGE_SIZE);
  };

  return (
    <>
      <div className={styles.filters} role="tablist" aria-label="Категории материалов">
        {newsFilters.map((filter) => {
          const isActive = activeFilter === filter.id;

          return (
            <button
              aria-controls={panelId}
              aria-selected={isActive}
              className={`${styles.filterButton} ${isActive ? styles.filterButtonActive : ""}`}
              id={`${panelId}-${filter.id}`}
              key={filter.id}
              role="tab"
              type="button"
              onClick={() => handleFilterChange(filter.id)}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {showFeatured ? (
        <article className={styles.featured}>
          <div className={styles.featuredMedia} aria-hidden="true">
            <ResponsiveImage alt="" src={featuredArticle.image} fill loading="eager" fetchPriority="high"
              sizes="(max-width: 920px) calc(100vw - 32px), (max-width: 1856px) 66vw, 1174px" />
          </div>

          <div className={styles.featuredPanel}>
            <p className={styles.featuredLabel}>{featuredArticle.tag}</p>
            <h2 className={styles.featuredTitle}>{featuredArticle.title}</h2>
            <p className={styles.featuredDescription}>{featuredArticle.description}</p>
            <a className={styles.featuredButton} href={featuredArticle.href}>
              Читать
            </a>
          </div>
        </article>
      ) : null}

      <div
        className={`${styles.grid} ${showFeatured ? "" : styles.gridNoFeatured}`}
        id={panelId}
        role="tabpanel"
        aria-labelledby={`${panelId}-${activeFilter}`}
      >
        {visibleArticles.length > 0 ? (
          visibleArticles.map((article) => (
            <article className={styles.card} key={article.slug}>
              <a
                className={styles.cardMediaLink}
                href={article.href}
                aria-label={article.title}
              >
                <div className={styles.cardMedia} aria-hidden="true">
                  <ResponsiveImage alt="" src={article.image} fill
                    sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 920px) 48vw, (max-width: 1856px) 32vw, 574px" />
                </div>
              </a>

              <div className={styles.cardBody}>
                <div className={styles.cardMeta}>
                  <span className={styles.cardTag}>{article.tag}</span>
                  <time className={styles.cardDate} dateTime={article.dateTime}>
                    {article.date}
                  </time>
                </div>

                <h2 className={styles.cardTitle}>
                  <a className={styles.cardTitleLink} href={article.href}>
                    {article.title}
                  </a>
                </h2>

                <p className={styles.cardDescription}>{article.description}</p>

                <a className={styles.cardLink} href={article.href}>
                  Читать статью
                </a>
              </div>
            </article>
          ))
        ) : (
          <p className={styles.emptyState}>В этой категории пока нет материалов.</p>
        )}
      </div>

      {hasMore ? (
        <div className={styles.loadMoreWrap}>
          <button
            className={styles.loadMoreButton}
            type="button"
            onClick={() => setVisibleCount((count) => count + NEWS_PAGE_SIZE)}
          >
            Показать еще
          </button>
        </div>
      ) : null}
    </>
  );
}
