import { getEstateSubstations, getHomepageResearchNetworkLocations } from '@/app/lib/strapi';
import { mapHomeResearchNetworkSection } from '@/app/lib/home/researchNetworkSection';
import type { HomeResearchNetworkSection } from '@/app/lib/types';
import ResearchNetworkSection from './ResearchNetworkSection';

interface HomeResearchNetworkBlockProps {
  locale: string;
  researchNetworkSection?: HomeResearchNetworkSection | null;
}

export default async function HomeResearchNetworkBlock({
  locale,
  researchNetworkSection,
}: HomeResearchNetworkBlockProps) {
  const [researchNetworkLocations, localizedEstateSubstations, fallbackEstateSubstations] =
    await Promise.all([
      getHomepageResearchNetworkLocations(locale),
      getEstateSubstations(locale),
      locale !== 'en' ? getEstateSubstations('en') : Promise.resolve([]),
    ]);

  const section = mapHomeResearchNetworkSection(
    researchNetworkSection,
    researchNetworkLocations,
    localizedEstateSubstations,
    fallbackEstateSubstations
  );

  return <ResearchNetworkSection section={section} />;
}
