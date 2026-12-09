'use client';

import { useEffect, useMemo, useState } from 'react';

interface BoardMemberCardProps {
  member: {
    name: string;
    descriptor?: string;
    organizationLines?: string[];
    imageSrc: string;
    imageAlt: string;
  };
  outlineText?: string;
}

const PLACEHOLDER_AVATAR = '/images/avatarimages.png';
const CARD_BACKGROUND = '/images/BoardMembersBackgroundnewbgremoved.webp';
const MAX_ORGANIZATION_LINES = 3;

function resolveMemberImageSrc(src: string): string {
  if (typeof window === 'undefined') {
    return src;
  }

  try {
    const url = new URL(src);

    if (url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
      return src;
    }

    const currentHostname = window.location.hostname;

    if (currentHostname === 'localhost' || currentHostname === '127.0.0.1') {
      return src;
    }

    url.hostname = currentHostname;
    return url.toString();
  } catch {
    return src;
  }
}

export default function BoardMemberCard({
  member,
  outlineText,
}: BoardMemberCardProps) {
  const resolvedSrc = useMemo(() => resolveMemberImageSrc(member.imageSrc), [member.imageSrc]);
  const [imageSrc, setImageSrc] = useState(resolvedSrc);
  const organizationLines = useMemo(
    () => (member.organizationLines ?? []).slice(0, MAX_ORGANIZATION_LINES),
    [member.organizationLines]
  );
  const hasOrganizationLines = organizationLines.length > 0;

  useEffect(() => {
    setImageSrc(resolvedSrc);
  }, [resolvedSrc]);

  return (
    <article
      className="group relative aspect-[3/4] w-full overflow-hidden rounded-tl-none rounded-tr-[14px] rounded-br-[14px] rounded-bl-[14px] bg-transparent md:rounded-tr-[16px] md:rounded-br-[16px] md:rounded-bl-[16px] lg:rounded-tr-[18px] lg:rounded-br-[18px] lg:rounded-bl-[18px]"
      style={{ containerType: 'inline-size' }}
    >
      {/* Full chrome asset — curve comes from the image, not card radius */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={CARD_BACKGROUND}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-fill"
      />

      {/* Vertical outline watermark — between chrome and portrait */}
      {outlineText ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[-10%] top-[38%] z-[1] origin-center -translate-y-1/2 -rotate-90 select-none whitespace-nowrap text-[clamp(2.2rem,17cqi,3.5rem)] font-semibold leading-none tracking-[0.08em] text-transparent"
          style={{ WebkitTextStroke: '0.75px rgba(255, 255, 255, 0.5)' }}
        >
          {outlineText}
        </span>
      ) : null}

      {/* Portrait — inset from top so green chrome stays visible above the head */}
      <div className="absolute inset-x-0 bottom-0 top-[7%] z-[2] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={member.imageAlt}
          className="h-full w-full object-cover object-top"
          onError={() => {
            if (imageSrc !== PLACEHOLDER_AVATAR) {
              setImageSrc(PLACEHOLDER_AVATAR);
            }
          }}
        />
      </div>

      {/* Bottom fade for name readability */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-[3] bg-[linear-gradient(180deg,rgba(4,32,18,0)_0%,rgba(4,32,18,0.42)_34%,rgba(4,32,18,0.88)_72%,#042012_100%)] ${
          hasOrganizationLines ? 'h-[54%]' : 'h-[46%]'
        }`}
      />

      {/* Name + role + organization */}
      <div className="absolute inset-x-0 bottom-0 z-[4] translate-y-0 px-4 pb-4 pt-8 transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:-translate-y-1 md:px-5 md:pb-5 lg:px-[1.15rem] lg:pb-6">
        <h3 className="max-w-[92%] text-[13px] font-bold leading-[1.18] text-white md:text-[15px] lg:text-[16px] xl:text-[17px]">
          {member.name}
        </h3>

        {member.descriptor ? (
          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#A1DF0A] md:mt-2 md:text-[11px] lg:text-[12px]">
            {member.descriptor}
          </p>
        ) : null}

        {hasOrganizationLines ? (
          <div className="mt-2 max-w-[95%] md:mt-2.5">
            {organizationLines.map((line, index) => (
              <p
                key={`${line}-${index}`}
                className="text-[9px] font-medium leading-[1.35] text-white/72 md:text-[10px] lg:text-[11px]"
              >
                {line}
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
