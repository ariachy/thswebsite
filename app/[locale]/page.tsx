import { getHomepageData } from '@/lib/data';
import HeroCarousel from '@/components/home/HeroCarousel';
import TaglineBar from '@/components/home/TaglineBar';
import ConceptTeaser from '@/components/home/ConceptTeaser';
import FeaturedItems from '@/components/home/FeaturedItems';
import WhyUsSection from '@/components/home/WhyUsSection';
import DeliverySection from '@/components/home/DeliverySection';
import FindUsSection from '@/components/home/FindUsSection';

export default async function HomePage() {
  const data = await getHomepageData();

  return (
    <>
      {/* Hero Carousel - Full screen with brand colors */}
      <HeroCarousel initialSlides={data.heroSlides} />

      {/* Tagline Bar - Colorful on light green background */}
      <TaglineBar initialData={data.tagline} />

      {/* Concept Teaser - Image grid + text */}
      <ConceptTeaser initialData={data.conceptTeaser} />

      {/* Featured Items - Horizontal carousel */}
      <FeaturedItems initialItems={data.featuredItems} />

      {/* Why Us - 4 USPs on dark background */}
      <WhyUsSection initialFeatures={data.whyUsFeatures} />

      {/* Delivery Section - Uber Eats with floating badges */}
      <DeliverySection
        initialSettings={data.settings}
        initialHours={data.hoursData}
        initialContent={data.deliveryContent}
        initialFeatures={data.deliveryFeatures}
      />

      {/* Find Us - Google Maps + contact info */}
      <FindUsSection
        initialSettings={data.settings}
        initialHours={data.hoursData}
      />
    </>
  );
}
