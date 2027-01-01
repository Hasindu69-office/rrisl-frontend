'use client';

import { useMemo, useRef, useState } from 'react';
import { MapPin, Phone, Search, X } from 'lucide-react';
import Button from '../ui/Button';
import StaffUnitSelect from './StaffUnitSelect';
import type { StaffDirectoryEntry, StaffDirectoryGroup } from '@/app/lib/staff-directory/pageData';
import type { StaffDirectoryLabels } from './staffDirectoryLabels';

interface StaffDirectorySectionProps {
  groups: StaffDirectoryGroup[];
  labels: StaffDirectoryLabels;
  emptyMessage: { title: string; description: string };
}

/** Ignores case, dots and repeated spaces, so "rm baddevidana" finds "R.M. Baddevidana". */
function normalize(value: string): string {
  return value.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();
}

function matches(member: StaffDirectoryEntry, query: string): boolean {
  const text = normalize(`${member.name} ${member.designation} ${member.qualifications}`);

  if (query.split(' ').every((word) => text.includes(word))) {
    return true;
  }

  const digits = query.replace(/[\s-]/g, '');
  return /^\d+$/.test(digits) && member.phone.replace(/\D/g, '').includes(digits);
}

function formatPhone(phone: string): string {
  return /^\d{10}$/.test(phone) ? phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3') : phone;
}

function MessagePanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-[#DDE6D7] bg-[linear-gradient(135deg,#F7FBF6_0%,#EEF7EF_100%)] px-6 py-14 text-center">
      <h2 className="text-heading font-semibold text-[#0F3F1D]">{title}</h2>
      <p className="mt-3 text-body text-[#5B6470]">{description}</p>
      {children}
    </div>
  );
}

function StaffTable({ group, labels }: { group: StaffDirectoryGroup; labels: StaffDirectoryLabels }) {
  const headingId = `staff-unit-${group.id}`;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="text-heading-sm font-semibold text-[#0F3F1D] md:text-heading">
        {group.name}
      </h2>
      {group.location ? (
        <p className="mt-1 flex items-center gap-1.5 text-body-sm text-[#5B6470]">
          <MapPin className="h-4 w-4 shrink-0 text-[#2E7D32]" aria-hidden="true" />
          {group.location}
        </p>
      ) : null}

      {/* Explicit roles keep table semantics when rows become blocks on small screens. */}
      <table
        role="table"
        aria-labelledby={headingId}
        className="mt-4 block w-full border-t-2 border-[#2E7D32] text-left md:table md:table-fixed"
      >
        <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
          <tr role="row" className="bg-[#F3F8F1] text-body-sm text-[#0F3F1D]">
            <th role="columnheader" scope="col" className="px-4 py-3 font-semibold md:w-[42%]">
              {labels.name}
            </th>
            <th role="columnheader" scope="col" className="px-4 py-3 font-semibold md:w-[36%]">
              {labels.designation}
            </th>
            <th role="columnheader" scope="col" className="px-4 py-3 font-semibold md:w-[22%]">
              {labels.contact}
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {group.members.map((member) => (
            <tr
              key={member.id}
              role="row"
              className="block border-b border-[#DDE6D7] py-3 md:table-row md:py-0 md:hover:bg-[#F7FBF6]"
            >
              <td role="cell" className="block break-words md:table-cell md:px-4 md:py-3 md:align-top">
                <span className="text-body font-semibold text-[#1F2937]">{member.name}</span>
                {member.qualifications ? (
                  <span className="block text-body-sm text-[#5B6470]">{member.qualifications}</span>
                ) : null}
              </td>
              <td
                role="cell"
                className="mt-1 block break-words text-body-sm text-[#374151] md:table-cell md:px-4 md:py-3 md:align-top md:text-body"
              >
                {member.designation}
              </td>
              <td role="cell" className="block md:table-cell md:px-4 md:py-1.5 md:align-top">
                {member.phone ? (
                  <a
                    href={`tel:${member.phone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm font-medium tabular-nums text-[#256629] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32] md:min-h-9"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {formatPhone(member.phone)}
                  </a>
                ) : (
                  <span className="inline-flex min-h-9 items-center text-[#5B6470]">
                    <span aria-hidden="true">—</span>
                    <span className="sr-only">{labels.noPhone}</span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function StaffDirectorySection({
  groups,
  labels,
  emptyMessage,
}: StaffDirectorySectionProps) {
  const [search, setSearch] = useState('');
  const [unitId, setUnitId] = useState('');
  const filterTopRef = useRef<HTMLDivElement>(null);

  const visibleGroups = useMemo(() => {
    const query = normalize(search);

    return groups
      .filter((group) => !unitId || group.id === unitId)
      .map((group) => ({
        ...group,
        members: query ? group.members.filter((member) => matches(member, query)) : group.members,
      }))
      .filter((group) => group.members.length > 0);
  }, [groups, search, unitId]);

  const unitOptions = useMemo(
    () => [
      {
        value: '',
        label: labels.allDepartments,
        count: groups.reduce((total, group) => total + group.members.length, 0),
      },
      ...groups.map((group) => ({
        value: group.id,
        label: group.name,
        description: group.location,
        count: group.members.length,
      })),
    ],
    [groups, labels.allDepartments]
  );

  const hasFilters = Boolean(search.trim() || unitId);
  const resultCount = visibleGroups.reduce((total, group) => total + group.members.length, 0);

  // The bar can be used while stuck far down the list, so bring the new results into view.
  const applyFilters = (nextSearch: string, nextUnitId: string) => {
    setSearch(nextSearch);
    setUnitId(nextUnitId);

    const filterTop = filterTopRef.current;
    if (filterTop && filterTop.getBoundingClientRect().top < 0) {
      filterTop.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  };

  const focusSearch = () =>
    document.getElementById('staff-search')?.focus({ preventScroll: true });

  const clearFilters = () => {
    applyFilters('', '');
    focusSearch();
  };

  return (
    // Bottom padding leaves room for the site footer, which overlaps the page.
    <div className="px-4 pb-72 pt-10 md:px-6 md:pt-14 lg:px-8 lg:pb-84">
      <div className="mx-auto w-full max-w-[1200px]">
        {groups.length === 0 ? (
          <MessagePanel title={emptyMessage.title} description={emptyMessage.description} />
        ) : (
          <>
            <div ref={filterTopRef} />
            {/* "contents" lets the bar stick for the whole list below lg; from lg it shares a row with the count. */}
            <div className="contents lg:flex lg:items-center lg:justify-between lg:gap-6">
              <div className="sticky top-0 z-40 -mx-4 border-b border-[#EFF2EB] bg-white/95 px-4 py-2 backdrop-blur-sm md:-mx-6 md:px-6 lg:relative lg:top-auto lg:mx-0 lg:w-full lg:max-w-[820px] lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                {/* Same gradient outline as GradientTag. */}
                <div
                  role="search"
                  className="rounded-[26px] bg-gradient-to-r from-[#20C997] to-[#A1DF0A] p-[2px] shadow-[0_8px_24px_rgba(15,63,29,0.06)] md:rounded-full"
                >
                  <div className="grid rounded-[24px] bg-white p-1 md:grid-cols-2 md:gap-1 md:rounded-full">
                    <div className="flex h-11 items-center gap-2.5 rounded-full pl-1 pr-1 transition-colors focus-within:bg-[#F5F8F1] focus-within:ring-2 focus-within:ring-[#2E7D32] hover:bg-[#F5F8F1]">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2E7D32] text-white">
                        <Search className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <label htmlFor="staff-search" className="sr-only">
                        {labels.search}
                      </label>
                      {/* 16px on phones: iOS zooms the page when a smaller input is focused. */}
                      <input
                        id="staff-search"
                        type="search"
                        value={search}
                        onChange={(event) => applyFilters(event.target.value, unitId)}
                        placeholder={labels.searchHint}
                        maxLength={100}
                        autoComplete="off"
                        className="h-full min-w-0 flex-1 truncate bg-transparent text-base text-[#16311F] outline-none placeholder:text-[#5B6470] lg:text-sm [&::-webkit-search-cancel-button]:hidden"
                      />
                      {search ? (
                        <button
                          type="button"
                          aria-label={labels.clearSearch}
                          onClick={() => {
                            applyFilters('', unitId);
                            focusSearch();
                          }}
                          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#1F6D31] outline-none transition-colors hover:bg-[#E3EFDC] focus-visible:ring-2 focus-visible:ring-[#2E7D32]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                    <StaffUnitSelect
                      label={labels.department}
                      options={unitOptions}
                      value={unitId}
                      onChange={(nextUnitId) => applyFilters(search, nextUnitId)}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex min-h-11 flex-wrap items-center gap-x-2 lg:mt-0 lg:shrink-0 lg:flex-row-reverse">
                <p
                  role="status"
                  className="rounded-full bg-[#F5F8F1] px-4 py-1.5 text-body-sm font-medium text-[#1E6B2F]"
                >
                  {labels.results}: {resultCount}
                </p>
                {hasFilters && resultCount > 0 ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-body-sm font-semibold text-[#2E7D32] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#2E7D32]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    {labels.clear}
                  </button>
                ) : null}
              </div>
            </div>

            <div className="mt-6 space-y-12 lg:mt-8">
              {visibleGroups.length > 0 ? (
                visibleGroups.map((group) => <StaffTable key={group.id} group={group} labels={labels} />)
              ) : (
                <MessagePanel title={labels.noResultsTitle} description={labels.noResultsText}>
                  <Button type="button" onClick={clearFilters} className="mt-6">
                    {labels.clear}
                  </Button>
                </MessagePanel>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
