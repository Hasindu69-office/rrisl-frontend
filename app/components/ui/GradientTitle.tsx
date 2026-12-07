import React from 'react';

interface GradientTitleProps {
  part1: string | React.ReactNode;
  part2: string | React.ReactNode;
  part1Color?: 'dark-green' | 'white' | 'custom';
  customPart1Color?: string;
  lineBreak?: boolean;
  className?: string;
  style?: React.CSSProperties;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'custom';
  customSize?: string;
  align?: 'left' | 'center' | 'right';
  gradientFrom?: string;
  gradientTo?: string;
}

const sizeClasses = {
  sm: 'text-heading md:text-heading-lg',
  md: 'text-heading-lg md:text-display lg:text-display-lg',
  lg: 'text-display md:text-display-lg',
  xl: 'text-display-lg md:text-[3.5rem] md:leading-[1.1]',
  custom: '',
};

const colorClasses = {
  'dark-green': 'text-[#0F3F1D]',
  'white': 'text-white',
  'custom': '',
};

export default function GradientTitle({
  part1,
  part2,
  part1Color = 'dark-green',
  customPart1Color,
  lineBreak = true,
  className = '',
  style,
  size = 'md',
  customSize,
  align = 'left',
  gradientFrom = '#20C997',
  gradientTo = '#A1DF0A',
}: GradientTitleProps) {
  const sizeClass = size === 'custom' && customSize ? '' : sizeClasses[size];
  const fontSizeStyle = size === 'custom' && customSize ? { fontSize: customSize } : {};

  const part1ColorClass = part1Color === 'custom' && customPart1Color
    ? ''
    : colorClasses[part1Color];
  const part1ColorStyle = part1Color === 'custom' && customPart1Color
    ? { color: customPart1Color }
    : {};

  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[align];
  const hasPart2 = part2 !== null && part2 !== undefined && part2 !== '';
  const shouldPreservePartSpacing =
    !lineBreak && hasPart2 && typeof part1 === 'string' && /\s$/.test(part1);
  const renderedPart1 =
    typeof part1 === 'string' && shouldPreservePartSpacing
      ? part1.replace(/\s+$/, '')
      : part1;

  return (
    <h2
      className={`font-semibold ${sizeClass} ${alignClass} ${className}`}
      style={{ ...fontSizeStyle, ...style }}
    >
      {part1 && (
        <>
          <span
            className={part1ColorClass}
            style={part1ColorStyle}
          >
            {renderedPart1}
          </span>
          {shouldPreservePartSpacing && ' '}
          {lineBreak && hasPart2 && <br />}
        </>
      )}
      {hasPart2 ? (
        <span
          className="bg-gradient-to-r bg-clip-text text-transparent"
          style={{
            backgroundImage: `linear-gradient(to right, ${gradientFrom}, ${gradientTo})`,
          }}
        >
          {part2}
        </span>
      ) : null}
    </h2>
  );
}

