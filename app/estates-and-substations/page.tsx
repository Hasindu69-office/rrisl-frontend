import EstatesResearchSlider from '../components/estates/EstatesResearchSlider';
import DepartmentAnimatedSection from '../components/department/DepartmentAnimatedSection';
import GradientTag from '../components/ui/GradientTag';
import GradientTitle from '../components/ui/GradientTitle';
import PageHero from '../components/shared/PageHero';
import { getEstateAndSubstationsPage, getEstateSubstations } from '../lib/strapi';
import { mapEstateLandingPageData } from '../lib/estates/pageData';

interface EstatesAndSubstationsPageProps {
  searchParams: Promise<{ locale?: string }>;
}

export default async function EstatesAndSubstationsPage({
  searchParams,
}: EstatesAndSubstationsPageProps) {
  const params = await searchParams;
  const locale = params.locale || 'en';
  const [page, estates] = await Promise.all([
    getEstateAndSubstationsPage(locale),
    getEstateSubstations(locale),
  ]);
  const pageData = mapEstateLandingPageData(page, estates);

  return (
    <div className="min-h-screen bg-[#F6F8F3]">
      <PageHero
        title={pageData.hero.title}
        breadcrumbItems={pageData.hero.breadcrumbItems}
        backgroundImage={pageData.hero.backgroundImage}
        backgroundImageAlt={pageData.hero.backgroundImageAlt}
        locale={locale}
      />

      <section className="relative mb-16 overflow-hidden bg-white md:mb-24">
        <div
          className="absolute left-[-6%] top-1/2 hidden aspect-square w-[52vw] max-w-full -translate-y-1/2 bg-cover bg-center bg-no-repeat lg:block"
          style={{
            backgroundImage:
              "url('/images/estateandsubstationsbgimage.webp')",
            filter: 'blur(20px)',
          }}
          aria-hidden="true"
        />

        <div className="relative px-4 py-10 md:px-6 md:py-14 lg:px-36 lg:py-12">
          <div className="mx-auto w-full max-w-[1480px]">
            <DepartmentAnimatedSection className="pt-2 lg:pt-0">
              <div className="w-full lg:ml-[48%] lg:max-w-[620px]" data-department-reveal>
                <div className="flex flex-col items-start gap-4">
                  <GradientTag
                    text={pageData.section.eyebrow}
                    className="inline-block"
                    padding="px-4 py-1.5"
                  />

                  <GradientTitle
                    part1={pageData.section.titlePart1}
                    part2={pageData.section.titlePart2}
                    lineBreak={false}
                    align="left"
                    size="custom"
                    className="max-w-full text-heading-lg tracking-[-0.02em] md:text-display lg:text-display-lg"
                  />
                </div>
              </div>

              <div className="mt-8 w-full lg:ml-[10%] lg:w-[80%]" data-department-reveal>
                <EstatesResearchSlider
                  slides={pageData.slides}
                  readMoreLabel={pageData.readMoreButtonLabel}
                  locale={locale}
                />
              </div>
            </DepartmentAnimatedSection>
          </div>
        </div>
      </section>
    </div>
  );
}
