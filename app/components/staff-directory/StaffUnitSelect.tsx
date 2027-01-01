'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Building2, Check, ChevronDown } from 'lucide-react';

export interface StaffUnitOption {
  value: string;
  label: string;
  description?: string;
  count: number;
}

interface StaffUnitSelectProps {
  label: string;
  options: StaffUnitOption[];
  value: string;
  onChange: (value: string) => void;
}

const TYPE_AHEAD_RESET_MS = 600;

export default function StaffUnitSelect({ label, options, value, onChange }: StaffUnitSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const id = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    listRef.current?.focus({ preventScroll: true });

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [isOpen]);

  // Scroll only the list, never the page.
  useEffect(() => {
    const list = listRef.current;
    const option = list?.children[activeIndex] as HTMLElement | undefined;

    if (!isOpen || !list || !option) {
      return;
    }

    if (option.offsetTop < list.scrollTop) {
      list.scrollTop = option.offsetTop;
    } else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [activeIndex, isOpen]);

  const open = () => {
    setActiveIndex(selectedIndex);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const choose = (index: number) => {
    onChange(options[index].value);
    close();
  };

  const findByTyping = (key: string, now: number) => {
    const text = (now - typed.current.at < TYPE_AHEAD_RESET_MS ? typed.current.text : '') + key.toLowerCase();
    typed.current = { text, at: now };
    const match = options.findIndex((option) => option.label.toLowerCase().startsWith(text));

    if (match >= 0) {
      setActiveIndex(match);
    }
  };

  const handleListKeyDown = (event: React.KeyboardEvent) => {
    const last = options.length - 1;

    switch (event.key) {
      case 'ArrowDown':
        setActiveIndex((index) => Math.min(index + 1, last));
        break;
      case 'ArrowUp':
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case 'Home':
        setActiveIndex(0);
        break;
      case 'End':
        setActiveIndex(last);
        break;
      case 'Enter':
      case ' ':
        choose(activeIndex);
        break;
      case 'Escape':
        close();
        break;
      case 'Tab':
        setIsOpen(false);
        return;
      default:
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) {
          return;
        }
        findByTyping(event.key, event.timeStamp);
    }

    event.preventDefault();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-list` : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            open();
          }
        }}
        className={`flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-full pl-1 pr-4 text-left outline-none transition-colors hover:bg-[#F5F8F1] focus-visible:ring-2 focus-visible:ring-[#2E7D32] ${
          isOpen ? 'bg-[#F5F8F1]' : ''
        }`}
      >
        <span
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
            value ? 'bg-[#2E7D32] text-white' : 'bg-[#F1F8EB] text-[#1F6D31]'
          }`}
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <span id={`${id}-label`} className="sr-only">
          {label}
        </span>
        <span
          id={`${id}-value`}
          className="min-w-0 flex-1 truncate text-base text-[#16311F] lg:text-sm"
        >
          {selected.label}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#2E7D32] transition-transform duration-200 motion-reduce:transition-none ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div className="absolute inset-x-0 top-full z-10 mt-3 overflow-hidden rounded-[24px] border border-[#E1EBDD] bg-white p-2 shadow-[0_18px_46px_rgba(15,63,29,0.18)]">
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={`${id}-label`}
            aria-activedescendant={`${id}-option-${activeIndex}`}
            onKeyDown={handleListKeyDown}
            className="relative max-h-[min(360px,50dvh)] overflow-y-auto overscroll-contain outline-none [scrollbar-color:#C8D1C1_transparent] [scrollbar-width:thin]"
          >
            {options.map((option, index) => {
              const isSelected = index === selectedIndex;

              return (
                <li
                  key={option.value || 'all'}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => choose(index)}
                  onPointerMove={() => setActiveIndex(index)}
                  className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[16px] px-3 py-2.5 ${
                    index === activeIndex ? 'bg-[#EEF7EA]' : ''
                  }`}
                >
                  <Check
                    className={`h-4 w-4 shrink-0 text-[#2E7D32] ${isSelected ? '' : 'invisible'}`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-body-sm text-[#16311F] ${isSelected ? 'font-semibold' : 'font-medium'}`}
                    >
                      {option.label}
                    </span>
                    {option.description ? (
                      <span className="block text-caption text-[#5B6470]">{option.description}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 rounded-full border border-[#D6E5CF] bg-white px-2.5 py-0.5 text-caption font-semibold tabular-nums text-[#1E6B2F]">
                    {option.count}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
