import type { BoardMember, ManagementBoardPage } from '../types';
import { fetchStrapi, unwrapCollection, unwrapSingleEntity, withLocaleFallback } from './client';

function buildManagementBoardPageQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('populate[pagehero][populate][backgroundImage]', 'true');
  params.set('populate[pagehero][populate][Breadcrumb]', 'true');
  params.set('populate[LabelMemberBoard][populate]', '*');
  params.set('populate[LabelInAttendance][populate]', '*');
  params.set('populate[ErrorMessage]', 'true');

  return params.toString();
}

function buildBoardMembersQuery(locale: string, memberType: BoardMember['MemberType']): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('filters[MemberType][$eq]', memberType);
  params.set('filters[IsActive][$eq]', 'true');
  params.set('sort[0]', 'DisplayOrder:asc');
  params.set('sort[1]', 'FullName:asc');
  params.set('populate[ProfileImage]', 'true');
  params.set('populate[OrganizationLines]', 'true');

  return params.toString();
}

async function fetchManagementBoardPage(locale: string): Promise<ManagementBoardPage | null> {
  const queryString = buildManagementBoardPageQuery(locale);
  const url = queryString
    ? `/api/management-board-page?${queryString}`
    : '/api/management-board-page';
  const response = await fetchStrapi<unknown>(url);
  return unwrapSingleEntity<ManagementBoardPage>(response);
}

async function fetchBoardMembers(
  locale: string,
  memberType: BoardMember['MemberType']
): Promise<BoardMember[]> {
  const queryString = buildBoardMembersQuery(locale, memberType);
  const response = await fetchStrapi<unknown>(`/api/board-members?${queryString}`);
  return unwrapCollection<BoardMember>(response);
}

export async function getManagementBoardPage(
  locale: string = 'en'
): Promise<ManagementBoardPage | null> {
  return withLocaleFallback({
    locale,
    label: 'management board page',
    fetcher: fetchManagementBoardPage,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

async function getLocalizedBoardMembers(locale: string): Promise<BoardMember[]> {
  const [english, localized] = await Promise.allSettled([
    fetchBoardMembers('en', 'Member Board'),
    fetchBoardMembers(locale, 'Member Board'),
  ]);

  if (english.status === 'rejected') {
    console.error('Error fetching English board members:', english.reason);
  }
  if (localized.status === 'rejected') {
    console.error(`Error fetching board members (${locale}):`, localized.reason);
  }

  if (english.status === 'rejected') {
    return localized.status === 'fulfilled' ? localized.value : [];
  }

  const translations = localized.status === 'fulfilled' ? localized.value : [];
  const byDocumentId = new Map(
    translations
      .filter((member) => member.documentId)
      .map((member) => [member.documentId, member])
  );

  return english.value.map((member) => {
    const translation =
      byDocumentId.get(member.documentId) ||
      (member.slug ? translations.find((item) => item.slug === member.slug) : undefined);

    if (!translation) return member;

    return {
      ...member,
      ...translation,
      ProfileImage: translation.ProfileImage || member.ProfileImage,
      ImageAlt: translation.ImageAlt || member.ImageAlt,
      DisplayOrder: member.DisplayOrder,
    };
  });
}

export async function getBoardMembers(
  memberType: BoardMember['MemberType'],
  locale: string = 'en'
): Promise<BoardMember[]> {
  if (memberType === 'Member Board' && locale && locale !== 'en') {
    return getLocalizedBoardMembers(locale);
  }

  return withLocaleFallback({
    locale,
    label: `board members (${memberType})`,
    fetcher: (activeLocale) => fetchBoardMembers(activeLocale, memberType),
    hasValue: (value) => value.length > 0,
    emptyValue: [],
  });
}

export { buildBoardMembersQuery, buildManagementBoardPageQuery };
