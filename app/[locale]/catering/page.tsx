import { getCateringPageData } from '@/lib/data';
import CateringPageClient from '@/components/catering/CateringPageClient';

export default async function CateringPage() {
  const { hero, description, features } = await getCateringPageData();

  return (
    <CateringPageClient
      initialHero={hero}
      initialDescription={description}
      initialFeatures={features}
    />
  );
}
