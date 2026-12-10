import { getDepartmentHomepageCurrentProjects } from '@/app/lib/strapi';
import { mapHomeResearchSection } from '@/app/lib/home/currentResearchSection';
import type { CurrentResearchSection } from '@/app/lib/types';
import ResearchSection from './ResearchSection';

interface HomeResearchBlockProps {
  locale: string;
  departmentSlugs: string[];
  currentResearchSection?: CurrentResearchSection | null;
}

export default async function HomeResearchBlock({
  locale,
  departmentSlugs,
  currentResearchSection,
}: HomeResearchBlockProps) {
  const [departmentCurrentProjectPages, fallbackDepartmentCurrentProjectPages] = await Promise.all([
    Promise.all(
      departmentSlugs.map((slug) => getDepartmentHomepageCurrentProjects(slug, locale))
    ),
    locale !== 'en'
      ? Promise.all(
          departmentSlugs.map((slug) => getDepartmentHomepageCurrentProjects(slug, 'en'))
        )
      : Promise.resolve(Array(departmentSlugs.length).fill(null)),
  ]);

  const researchSection = mapHomeResearchSection(
    currentResearchSection,
    departmentSlugs.map((slug, index) => ({
      slug,
      page: departmentCurrentProjectPages[index],
      fallbackPage: fallbackDepartmentCurrentProjectPages[index],
    }))
  );

  return researchSection ? <ResearchSection section={researchSection} /> : null;
}
