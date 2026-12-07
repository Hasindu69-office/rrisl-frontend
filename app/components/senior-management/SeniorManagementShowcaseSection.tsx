'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import type { SeniorManagementShowcaseItem } from '@/app/lib/senior-management/pageData';
import styles from './SeniorManagementShowcaseSection.module.css';

interface SeniorManagementShowcaseSectionProps {
  items: SeniorManagementShowcaseItem[];
}

const PLACEHOLDER_AVATAR = '/images/avatarimages.png';

type PanelTone = 'outer' | 'mid' | 'center';

function getPanelTone(index: number, total: number): PanelTone {
  if (total <= 1) {
    return 'center';
  }

  const centerIndex = Math.floor((total - 1) / 2);
  const distance = Math.abs(index - centerIndex);

  if (distance === 0) {
    return 'center';
  }

  if (distance === 1) {
    return 'mid';
  }

  return 'outer';
}

function getToneClass(tone: PanelTone): string {
  if (tone === 'center') {
    return styles.toneCenter;
  }

  if (tone === 'mid') {
    return styles.toneMid;
  }

  return styles.toneOuter;
}

/** Design rhythm: tall, short, tall, short, tall (first / middle / last elevated). */
function isTallPanel(index: number, total: number): boolean {
  if (total <= 2) {
    return true;
  }

  const centerIndex = Math.floor((total - 1) / 2);
  return index === 0 || index === total - 1 || index === centerIndex;
}

export default function SeniorManagementShowcaseSection({
  items,
}: SeniorManagementShowcaseSectionProps) {
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setImageErrors({});
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  const centerIndex = Math.floor((items.length - 1) / 2);

  return (
    <section className={styles.section} aria-label="Senior management team">
      <div className={styles.track}>
        {items.map((item, index) => {
          const tone = getPanelTone(index, items.length);
          const isCenter = index === centerIndex;
          const isTall = isTallPanel(index, items.length);
          // Center stays farthest forward; neighbors step back by distance.
          const stackOrder = items.length - Math.abs(index - centerIndex);
          const resolvedImageSrc = imageErrors[item.id]
            ? PLACEHOLDER_AVATAR
            : item.imageSrc;
          const useUnoptimizedImage = isLocalhostAssetUrl(resolvedImageSrc);

          return (
            <article
              key={item.id}
              className={[
                styles.slot,
                isTall ? styles.slotTall : styles.slotShort,
                isCenter ? styles.slotCenter : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ zIndex: stackOrder }}
            >
              <div className={styles.panel}>
                <div
                  className={`${styles.panelBg} ${getToneClass(tone)}`}
                  aria-hidden="true"
                />

                <div className={styles.content}>
                  <div className={styles.textBlock}>
                    <h3 className={styles.name}>{item.name}</h3>
                    <span className={styles.divider} aria-hidden="true" />
                    <p className={styles.role}>{item.role}</p>
                  </div>
                </div>
              </div>

              <div
                className={[
                  styles.portrait,
                  isCenter ? styles.portraitCenter : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <Image
                  src={resolvedImageSrc}
                  alt={item.imageAlt}
                  fill
                  priority={isCenter}
                  className={styles.portraitImage}
                  unoptimized={useUnoptimizedImage}
                  sizes={
                    isCenter
                      ? '(max-width: 767px) 260px, (max-width: 1279px) 320px, 400px'
                      : '(max-width: 767px) 260px, (max-width: 1279px) 280px, 380px'
                  }
                  onError={() => {
                    if (!imageErrors[item.id]) {
                      setImageErrors((current) => ({
                        ...current,
                        [item.id]: true,
                      }));
                    }
                  }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
