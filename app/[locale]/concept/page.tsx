import { getConceptPageData } from '@/lib/data';
import ConceptPageClient from '@/components/concept/ConceptPageClient';

export default async function ConceptPage() {
  const { hero, story, carbon, valuesHeader, values } = await getConceptPageData();

  return (
    <ConceptPageClient
      initialHero={hero}
      initialStory={story}
      initialCarbon={carbon}
      initialValuesHeader={valuesHeader}
      initialValues={values}
    />
  );
}
