import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CategoryCatalogSection } from "@/components/CategoryCatalog/Section";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SubscribeSection } from "@/components/SubscribeSection";
import type { CatalogQuery } from "@/lib/catalog/filter-engine";
import homeStyles from "@/app/home.module.css";
import heroStyles from "../beer/beer.module.css";
import styles from "./snacks.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Снеки — каталог Genlix",
  description: "Бородинские гренки и хлебные сухарики оптом для магазинов и заведений.",
};

export default function SnacksPage({ searchParams }: { searchParams: Promise<CatalogQuery> }) {
  return (
    <main className={homeStyles.page}>
      <Header activeLink="Каталог" static />
      <Breadcrumbs items={[
        { label: "Главная", href: "/" },
        { label: "Каталог", href: "/#catalog" },
        { label: "Снеки" },
      ]} />
      <CategoryCatalogSection
        category="snacks"
        searchParams={searchParams}
        heroClassName={`${heroStyles.hero} ${styles.hero}`}
        heroTitleId="snacks-title"
        hero={
          <div className={heroStyles.heroInner}>
            <h1 id="snacks-title">Гренки и сухарики</h1>
            <p className={heroStyles.heroLead}>Снеки оптом для магазинов и заведений.</p>
          </div>
        }
      />
      <SubscribeSection />
      <Footer />
    </main>
  );
}
