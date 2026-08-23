import { Hero } from "@/components/home/hero";
import { CategoriesSection } from "@/components/home/categories-section";
import { ProductsSection } from "@/components/home/products-section";
import { Benefits } from "@/components/home/benefits";
import { BrandsMarquee } from "@/components/home/brands-marquee";
import { StatsSection } from "@/components/home/stats-section";
import { Testimonials } from "@/components/home/testimonials";
import { CTASection } from "@/components/home/cta-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProductsSection
        eyebrow="Tanlangan"
        title="Tavsiya etilgan mahsulotlar"
        description="Eng ko'p sotiladigan va sifatli mahsulotlarimiz"
        filters={{ featured: true, limit: 8 }}
      />
      <CategoriesSection />
      <ProductsSection
        eyebrow="Trend"
        title="Mashhur mahsulotlar"
        description="Mijozlarimiz eng ko'p tanlagan mahsulotlar"
        filters={{ popular: true, limit: 8, sort: "popular" }}
        viewAllHref="/products?sort=popular"
      />
      <Benefits />
      <ProductsSection
        eyebrow="Yangi"
        title="Yangi kelimlar"
        description="Katalogimizga yaqinda qo'shilgan mahsulotlar"
        filters={{ limit: 8, sort: "newest" }}
        viewAllHref="/products?sort=newest"
      />
      <ProductsSection
        eyebrow="Chegirmalar"
        title="Maxsus takliflar"
        description="Cheklangan vaqt uchun chegirmadagi mahsulotlar"
        filters={{ discount: true, limit: 8, sort: "price_asc" }}
        viewAllHref="/products?discount=true"
      />
      <BrandsMarquee />
      <StatsSection />
      <Testimonials />
      <CTASection />
    </>
  );
}
