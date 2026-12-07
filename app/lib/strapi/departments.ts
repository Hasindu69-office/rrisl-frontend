import type { DepartmentSingleTypePage } from '../types';
import { fetchStrapi, unwrapSingleEntity, withLocaleFallback } from './client';

type DepartmentFieldSet = Set<string>;

function buildDepartmentBaseQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('populate', '*');

  return params.toString();
}

function buildDepartmentQuery(locale: string, availableFields?: DepartmentFieldSet): string {
  const params = new URLSearchParams();
  const hasField = (field: string) => !availableFields || availableFields.has(field);
  const setPopulate = (field: string, key: string, value: string = 'true') => {
    if (hasField(field)) {
      params.set(key, value);
    }
  };

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  setPopulate('pagehero', 'populate[pagehero][populate][backgroundImage]');
  setPopulate('pagehero', 'populate[pagehero][populate][Breadcrumb]');
  setPopulate('introductionsection', 'populate[introductionsection][populate][sectionheader]');
  setPopulate('introductionsection', 'populate[introductionsection][populate][points][populate][icon]');
  setPopulate('introductionsection', 'populate[introductionsection][populate][videothumbnail]');
  setPopulate('introductionsection', 'populate[introductionsection][populate][backgroundimage]');
  setPopulate('introductionsection', 'populate[introductionsection][populate][featureimage]');
  setPopulate('servicesection', 'populate[servicesection][populate][sectionheader]');
  setPopulate('servicesection', 'populate[servicesection][populate][servicecards][populate][icon]');
  setPopulate('servicesection', 'populate[servicesection][populate][servicecards][populate][image]');
  setPopulate('servicesection', 'populate[servicesection][populate][servicegroups][populate][images]');
  setPopulate(
    'servicesection',
    'populate[servicesection][populate][servicegroups][populate][items][populate][images]'
  );
  setPopulate(
    'servicesection',
    'populate[servicesection][populate][servicegroups][populate][items][populate][details]'
  );
  setPopulate('researchstaffsection', 'populate[researchstaffsection][populate][sectionheader]');
  setPopulate('researchstaffsection', 'populate[researchstaffsection][populate][staff][populate][email]');
  setPopulate('researchstaffsection', 'populate[researchstaffsection][populate][staff][populate][paragraph]');
  setPopulate('researchstaffsection', 'populate[researchstaffsection][populate][staff][populate][portrait]');
  setPopulate(
    'researchstaffsection',
    'populate[researchstaffsection][populate][technicalstaffgroups][populate][members]'
  );
  setPopulate(
    'researchhighlightssection',
    'populate[researchhighlightssection][populate][researchhighlightcards][populate][image]'
  );
  setPopulate('currentresearchprojectsection', 'populate[currentresearchprojectsection][populate][sectionheader]');
  setPopulate(
    'currentresearchprojectsection',
    'populate[currentresearchprojectsection][populate][researchprojects][populate][image]'
  );
  setPopulate(
    'currentresearchprojectsection',
    'populate[currentresearchprojectsection][populate][researchprojects][populate][galleryimages]'
  );
  setPopulate('publicationssection', 'populate[publicationssection][populate][rightimage]');
  setPopulate('publicationssection', 'populate[publicationssection][populate][publications][populate][points]');
  setPopulate('achievementssection', 'populate[achievementssection][populate][rightimage]');
  setPopulate('achievementssection', 'populate[achievementssection][populate][categories][populate][points]');
  setPopulate('recommendationsection', 'populate[recommendationsection][populate][sectionheader]');
  setPopulate(
    'recommendationsection',
    'populate[recommendationsection][populate][recommendationgroups][populate][items]'
  );

  return params.toString();
}

function buildDepartmentHomepageProjectsQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('populate[currentresearchprojectsection][populate][sectionheader]', 'true');
  params.set(
    'populate[currentresearchprojectsection][populate][researchprojects][populate][image]',
    'true'
  );
  params.set(
    'populate[currentresearchprojectsection][populate][researchprojects][populate][galleryimages]',
    'true'
  );

  return params.toString();
}

function buildDepartmentServicesSummaryQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('populate[servicesection][populate][sectionheader]', 'true');
  params.set('populate[servicesection][populate][servicecards]', 'true');
  params.set(
    'populate[servicesection][populate][servicegroups][populate][items][populate][details]',
    'true'
  );

  return params.toString();
}

function getDepartmentApiSlug(slug: string): string {
  return `${slug}-department`;
}

async function fetchDepartmentPage(
  slug: string,
  locale: string
): Promise<DepartmentSingleTypePage | null> {
  const apiSlug = getDepartmentApiSlug(slug);
  const baseQueryString = buildDepartmentBaseQuery(locale);
  const baseUrl = baseQueryString ? `/api/${apiSlug}?${baseQueryString}` : `/api/${apiSlug}`;
  const baseResponse = await fetchStrapi<unknown>(baseUrl);
  const basePage = unwrapSingleEntity<DepartmentSingleTypePage>(baseResponse);

  if (basePage?.slug && basePage.slug !== slug && basePage.slug !== apiSlug) {
    return null;
  }

  if (!basePage) {
    return null;
  }

  const availableFields = new Set(Object.keys(basePage));
  const queryString = buildDepartmentQuery(locale, availableFields);
  const url = queryString ? `/api/${apiSlug}?${queryString}` : `/api/${apiSlug}`;
  const response = await fetchStrapi<unknown>(url);
  const page = unwrapSingleEntity<DepartmentSingleTypePage>(response) ?? basePage;

  if (page?.slug && page.slug !== slug && page.slug !== apiSlug) {
    return null;
  }

  return page;
}

export async function getDepartmentPage(
  slug: string,
  locale: string = 'en'
): Promise<DepartmentSingleTypePage | null> {
  return withLocaleFallback({
    locale,
    label: `${slug} department page`,
    fetcher: (currentLocale) => fetchDepartmentPage(slug, currentLocale),
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

async function fetchDepartmentHomepageCurrentProjects(
  slug: string,
  locale: string
): Promise<DepartmentSingleTypePage | null> {
  const apiSlug = getDepartmentApiSlug(slug);
  const baseQueryString = buildDepartmentBaseQuery(locale);
  const baseUrl = baseQueryString ? `/api/${apiSlug}?${baseQueryString}` : `/api/${apiSlug}`;
  const baseResponse = await fetchStrapi<unknown>(baseUrl);
  const basePage = unwrapSingleEntity<DepartmentSingleTypePage>(baseResponse);

  if (!basePage) {
    return null;
  }

  if (basePage.slug && basePage.slug !== slug && basePage.slug !== apiSlug) {
    return null;
  }

  if (!Object.prototype.hasOwnProperty.call(basePage, 'currentresearchprojectsection')) {
    return basePage;
  }

  const queryString = buildDepartmentHomepageProjectsQuery(locale);
  const url = queryString ? `/api/${apiSlug}?${queryString}` : `/api/${apiSlug}`;
  const response = await fetchStrapi<unknown>(url);
  const page = unwrapSingleEntity<DepartmentSingleTypePage>(response) ?? basePage;

  if (page.slug && page.slug !== slug && page.slug !== apiSlug) {
    return null;
  }

  return page;
}

export async function getDepartmentHomepageCurrentProjects(
  slug: string,
  locale: string = 'en'
): Promise<DepartmentSingleTypePage | null> {
  return withLocaleFallback({
    locale,
    label: `${slug} department homepage current projects`,
    fetcher: (currentLocale) => fetchDepartmentHomepageCurrentProjects(slug, currentLocale),
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

async function fetchDepartmentServicesSummary(
  slug: string,
  locale: string
): Promise<DepartmentSingleTypePage | null> {
  const apiSlug = getDepartmentApiSlug(slug);
  const baseQueryString = buildDepartmentBaseQuery(locale);
  const baseUrl = baseQueryString ? `/api/${apiSlug}?${baseQueryString}` : `/api/${apiSlug}`;
  const baseResponse = await fetchStrapi<unknown>(baseUrl);
  const basePage = unwrapSingleEntity<DepartmentSingleTypePage>(baseResponse);

  if (!basePage) {
    return null;
  }

  if (basePage.slug && basePage.slug !== slug && basePage.slug !== apiSlug) {
    return null;
  }

  if (!Object.prototype.hasOwnProperty.call(basePage, 'servicesection')) {
    return basePage;
  }

  const queryString = buildDepartmentServicesSummaryQuery(locale);
  const url = queryString ? `/api/${apiSlug}?${queryString}` : `/api/${apiSlug}`;
  const response = await fetchStrapi<unknown>(url);
  const page = unwrapSingleEntity<DepartmentSingleTypePage>(response) ?? basePage;

  if (page.slug && page.slug !== slug && page.slug !== apiSlug) {
    return null;
  }

  return page;
}

export async function getDepartmentServicesSummary(
  slug: string,
  locale: string = 'en'
): Promise<DepartmentSingleTypePage | null> {
  return withLocaleFallback({
    locale,
    label: `${slug} department services summary`,
    fetcher: (currentLocale) => fetchDepartmentServicesSummary(slug, currentLocale),
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export {
  buildDepartmentBaseQuery,
  buildDepartmentHomepageProjectsQuery,
  buildDepartmentQuery,
  buildDepartmentServicesSummaryQuery,
  getDepartmentApiSlug,
};
