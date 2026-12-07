'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, Mail, Phone, Search, UserRound, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GradientTag from '../ui/GradientTag';
import GradientTitle from '../ui/GradientTitle';
import Button from '../ui/Button';
import type {
  ServicesCtaViewModel,
  ServicesSectionViewModel,
} from '@/app/lib/services/pageData';
import type {
  DepartmentServicesDirectoryDepartmentViewModel,
  DepartmentServicesDirectoryViewModel,
} from '@/app/lib/services/departmentServicesDirectory';

const REVEAL_EASE = 'power3.out';
const ALL_FILTER = 'all';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  section: ServicesSectionViewModel;
  directory: DepartmentServicesDirectoryViewModel;
  cta: ServicesCtaViewModel;
}

type DirectoryRow = {
  id: string;
  departmentSlug: string;
  departmentName: string;
  title: string;
  description?: string;
  contact: string;
  href: string;
};

function buildDirectoryRows(
  departments: DepartmentServicesDirectoryDepartmentViewModel[]
): DirectoryRow[] {
  const rows: DirectoryRow[] = [];

  departments.forEach((department) => {
    department.groups.forEach((group) => {
      if (!group.contact?.trim()) {
        return;
      }

      rows.push({
        id: `${department.slug}-${group.key}`,
        departmentSlug: department.slug,
        departmentName: department.name,
        title: group.title,
        description: group.description,
        contact: group.contact,
        href: group.href,
      });
    });
  });

  return rows;
}

function ContactMeta({ contact }: { contact: string }) {
  const hasEmail = /@/.test(contact);
  const hasPhone = /\+?\d[\d\s()-]{6,}/.test(contact);
  const Icon = hasEmail ? Mail : hasPhone ? Phone : UserRound;

  return (
    <div className="flex min-w-0 items-start gap-2 text-[13px] leading-[1.45] text-[#405144] md:text-[14px]">
      <Icon
        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E7D32]"
        strokeWidth={2.2}
        aria-hidden="true"
      />
      <p className="min-w-0 line-clamp-2 whitespace-pre-line">{contact}</p>
    </div>
  );
}

function normalizeSearchValue(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function rowMatchesQuery(row: DirectoryRow, query: string): boolean {
  if (!query) {
    return true;
  }

  const haystack = normalizeSearchValue(
    [row.title, row.description || '', row.departmentName, row.contact].join(' ')
  );

  return haystack.includes(query);
}

function DepartmentFilterChips({
  departments,
  activeSlug,
  onSelect,
  serviceCountLabel,
  searchQuery,
  onSearchChange,
}: {
  departments: DepartmentServicesDirectoryDepartmentViewModel[];
  activeSlug: string;
  onSelect: (slug: string) => void;
  serviceCountLabel: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}) {
  return (
    <div className="sticky top-0 z-30 -mx-4 bg-white px-4 pb-3 pt-3 shadow-[0_12px_28px_rgba(15,63,29,0.1)] md:mx-0 md:rounded-[18px] md:border md:border-[#DCE9D5] md:px-4 md:pt-3.5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F7464]"
          strokeWidth={2.2}
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search services, departments, or contacts"
          aria-label="Search services"
          className="w-full rounded-[14px] border border-[#DCE9D5] bg-[#F7FBF4] py-2.5 pl-10 pr-10 text-[14px] text-[#173C22] outline-none transition placeholder:text-[#7A8B7F] focus:border-[#2E7D32] focus:bg-white focus:ring-2 focus:ring-[#2E7D32]/18"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#5F7464] transition hover:bg-[#EAF4E5] hover:text-[#0F3F1D]"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="location-details-scroll mt-3 flex gap-2 overflow-x-auto overscroll-x-contain pb-0.5 pr-1">
        <button
          type="button"
          onClick={() => onSelect(ALL_FILTER)}
          aria-pressed={activeSlug === ALL_FILTER}
          className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32] focus-visible:ring-offset-2 ${
            activeSlug === ALL_FILTER
              ? 'bg-[#123B20] text-white shadow-[0_10px_24px_rgba(15,63,29,0.18)]'
              : 'border border-[#DDEAD7] bg-[#F7FBF4] text-[#173C22] hover:border-[#B9DDA9] hover:bg-white'
          }`}
        >
          All departments
        </button>

        {departments.map((department) => {
          const isActive = activeSlug === department.slug;

          return (
            <button
              key={department.slug}
              type="button"
              onClick={() => onSelect(department.slug)}
              aria-pressed={isActive}
              className={`max-w-[220px] shrink-0 cursor-pointer truncate rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32] focus-visible:ring-offset-2 ${
                isActive
                  ? 'bg-[#123B20] text-white shadow-[0_10px_24px_rgba(15,63,29,0.18)]'
                  : 'border border-[#DDEAD7] bg-[#F7FBF4] text-[#173C22] hover:border-[#B9DDA9] hover:bg-white'
              }`}
            >
              {department.name}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-end justify-between gap-3 border-t border-[#E7EFE2] pt-2.5">
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#4B8B52]">
          Department services
        </p>
        <p className="text-[13px] tabular-nums text-[#66756C]">{serviceCountLabel}</p>
      </div>
    </div>
  );
}

function ServiceDirectoryRow({ row, index }: { row: DirectoryRow; index: number }) {
  return (
    <Link
      href={row.href}
      data-services-row
      className="group grid grid-cols-1 gap-3.5 border-b border-[#E4EEE0] px-3.5 py-4 transition-colors duration-200 last:border-b-0 hover:bg-[#F4F9F0] focus:outline-none focus-visible:bg-[#F4F9F0] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2E7D32] sm:px-4 md:grid-cols-[minmax(210px,250px)_minmax(0,1.15fr)_minmax(0,1fr)_auto] md:items-center md:gap-5 md:px-5 md:py-4"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#123B20] text-[12px] font-bold tabular-nums text-[#A1DF0A] shadow-[0_8px_18px_rgba(15,63,29,0.14)] transition duration-200 group-hover:bg-[#2E7D32]"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="min-w-0 pt-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B7C70]">
            Department
          </p>
          <p className="mt-0.5 line-clamp-2 text-[14px] font-semibold leading-[1.35] text-[#173C22] md:text-[15px]">
            {row.departmentName}
          </p>
        </div>
      </div>

      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold leading-[1.35] text-[#0F3F1D] transition-colors group-hover:text-[#2E7D32] md:text-[16px]">
          {row.title}
        </h3>
        {row.description ? (
          <p className="mt-1 line-clamp-2 text-[13px] leading-[1.5] text-[#4A5B50] md:text-[14px]">
            {row.description}
          </p>
        ) : null}
      </div>

      <div className="min-w-0">
        <ContactMeta contact={row.contact} />
      </div>

      <span className="inline-flex items-center gap-1 self-start text-[13px] font-semibold text-[#2E7D32] md:self-center">
        View
        <ChevronRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
          strokeWidth={2.4}
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

export default function ServicesSection({ section, directory, cta }: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const directoryRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const [activeDepartment, setActiveDepartment] = useState(ALL_FILTER);
  const [searchQuery, setSearchQuery] = useState('');

  const rows = useMemo(
    () => buildDirectoryRows(directory.departments),
    [directory.departments]
  );

  const normalizedQuery = useMemo(
    () => normalizeSearchValue(searchQuery),
    [searchQuery]
  );

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchesDepartment =
        activeDepartment === ALL_FILTER || row.departmentSlug === activeDepartment;

      return matchesDepartment && rowMatchesQuery(row, normalizedQuery);
    });
  }, [activeDepartment, normalizedQuery, rows]);

  const serviceCountLabel = useMemo(() => {
    const count = filteredRows.length;
    if (normalizedQuery) {
      return `${count} result${count === 1 ? '' : 's'}`;
    }
    return `${count} service${count === 1 ? '' : 's'}`;
  }, [filteredRows.length, normalizedQuery]);

  useLayoutEffect(() => {
    if (
      typeof window === 'undefined' ||
      !sectionRef.current ||
      !introRef.current ||
      !directoryRef.current ||
      !ctaRef.current
    ) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const sectionNode = sectionRef.current;
    const introNode = introRef.current;
    const directoryNode = directoryRef.current;
    const ctaNode = ctaRef.current;
    const rowNodes = gsap.utils.toArray<HTMLElement>('[data-services-row]', directoryNode);

    const context = gsap.context(() => {
      gsap.set(introNode, { autoAlpha: 0, y: 20 });
      gsap.set(ctaNode, { autoAlpha: 0, y: 20 });

      if (rowNodes.length > 0) {
        gsap.set(rowNodes, { autoAlpha: 0, y: 14 });
      }

      ScrollTrigger.create({
        trigger: introNode,
        start: 'top 84%',
        once: true,
        onEnter: () => {
          gsap.to(introNode, {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: REVEAL_EASE,
            clearProps: 'opacity,visibility,transform',
          });
        },
      });

      if (rowNodes.length > 0) {
        ScrollTrigger.create({
          trigger: directoryNode,
          start: 'top 86%',
          once: true,
          onEnter: () => {
            gsap.to(rowNodes, {
              autoAlpha: 1,
              y: 0,
              duration: 0.55,
              ease: REVEAL_EASE,
              stagger: 0.035,
              clearProps: 'opacity,visibility,transform',
            });
          },
        });
      }

      ScrollTrigger.create({
        trigger: ctaNode,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.to(ctaNode, {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: REVEAL_EASE,
            clearProps: 'opacity,visibility,transform',
          });
        },
      });

      ScrollTrigger.refresh();
    }, sectionNode);

    return () => context.revert();
  }, [filteredRows.length, directory.departments.length]);

  useEffect(() => {
    if (activeDepartment === ALL_FILTER) {
      return;
    }

    const stillVisible = directory.departments.some(
      (department) => department.slug === activeDepartment
    );

    if (!stillVisible) {
      setActiveDepartment(ALL_FILTER);
    }
  }, [activeDepartment, directory.departments]);

  return (
    <section
      ref={sectionRef}
      className="bg-[#F6F8F3] px-4 pb-20 pt-12 md:px-6 md:pb-24 md:pt-16 lg:px-36 lg:pb-28 lg:pt-16"
    >
      <div className="mx-auto w-full max-w-[1480px]">
        <div ref={introRef} className="max-w-[920px]">
          <GradientTag
            text={section.eyebrow}
            className="mb-4 md:mb-5"
            backgroundColor="#ffffff"
            padding="px-7 py-1.5"
          />

          <GradientTitle
            part1={section.title.part1}
            part2={section.title.part2}
            size="custom"
            className="max-w-[820px] text-heading-lg md:text-display lg:text-display-lg"
            align={section.title.align}
          />

          <p className="mt-4 max-w-[820px] text-justify text-body text-[#26362B] md:mt-5 md:text-body-lg">
            {section.description}
          </p>
        </div>

        <div ref={directoryRef} className="mt-8 md:mt-10">
          {directory.departments.length > 0 ? (
            <>
              <DepartmentFilterChips
                departments={directory.departments}
                activeSlug={activeDepartment}
                onSelect={setActiveDepartment}
                serviceCountLabel={serviceCountLabel}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />

              <div className="relative z-0 mt-3 overflow-hidden rounded-[18px] border border-[#DCE9D5] bg-white shadow-[0_14px_36px_rgba(15,63,29,0.05)] md:mt-4 md:rounded-[22px]">
                {filteredRows.length > 0 ? (
                  filteredRows.map((row, index) => (
                    <ServiceDirectoryRow key={row.id} row={row} index={index} />
                  ))
                ) : (
                  <div className="px-5 py-10 text-center">
                    <p className="text-body-sm text-[#66756C]">
                      {normalizedQuery
                        ? `No services match “${searchQuery.trim()}”.`
                        : 'No services found for this department filter.'}
                    </p>
                    {normalizedQuery ? (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="mt-3 cursor-pointer text-[13px] font-semibold text-[#2E7D32] underline-offset-2 hover:underline"
                      >
                        Clear search
                      </button>
                    ) : null}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-[18px] border border-dashed border-[#D5E4CE] bg-[#FBFDF9] px-5 py-12 text-center md:rounded-[22px]">
              <p className="text-body-sm text-[#66756C] md:text-body">
                Department services will appear here once they are published.
              </p>
            </div>
          )}
        </div>

        <div
          ref={ctaRef}
          className="mt-10 overflow-hidden rounded-[22px] bg-[linear-gradient(135deg,#0F3F1D_0%,#2E7D32_100%)] p-5 shadow-[0_18px_44px_rgba(15,63,29,0.16)] md:mt-12 md:rounded-[24px] md:p-7 lg:p-8"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-8">
            <div className="max-w-[720px]">
              <h3 className="text-heading font-semibold text-white md:text-heading-lg">
                {cta.title}
              </h3>
              <p className="mt-2 text-body-sm text-white/82 md:mt-3 md:text-body">
                {cta.description}
              </p>
            </div>

            <Link href={cta.url} className="shrink-0">
              <Button
                variant="outline"
                size="md"
                className="border-[#2E7D32] bg-white text-[#2E7D32] shadow-md hover:bg-[#2E7D32] hover:text-white"
              >
                <span className="inline-flex items-center gap-2">
                  {cta.buttonLabel}
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
                </span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
