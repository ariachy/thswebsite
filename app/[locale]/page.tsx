import {
  HeroCarousel,
  TaglineBar,
  ConceptTeaser,
  FeaturedItems,
  WhyUsSection,
  DeliverySection,
  FindUsSection,
} from '@/components/home';

export default function HomePage() {
  return (
    <>
      {/* Hero Carousel - Full screen with brand colors */}
      <HeroCarousel />
      
      {/* Tagline Bar - Colorful on light green background */}
      <TaglineBar />
      
      {/* Concept Teaser - Image grid + text */}
      <ConceptTeaser />
      
      {/* Featured Items - Horizontal carousel like Maida */}
      <FeaturedItems />
      
      {/* Why Us - 4 USPs on dark background */}
      <WhyUsSection />
      
      {/* Delivery Section - Uber Eats with floating badges */}
      <DeliverySection />
      
      {/* Find Us - Google Maps + contact info */}
      <FindUsSection />
    </>
  );
}
