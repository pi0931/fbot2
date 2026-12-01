interface ChevronStripProps {
  accentColor?: string;
  bgColor?: string;
  count?: number;
  direction?: 'right' | 'left';
}

export function ChevronStrip({
  accentColor = '#FAFAFA',
  bgColor = '#0A0A0C',
  count = 36,
  direction = 'right',
}: ChevronStripProps) {
  const items = Array.from({ length: count });

  return (
    <div
      className="w-full overflow-hidden border-y border-white/10 select-none"
      style={{ backgroundColor: bgColor }}
      aria-hidden="true"
    >
      <div className="flex w-max animate-fbot-chevron py-2">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-2 pr-2">
            {items.map((_, idx) => (
              <svg
                key={idx}
                width="14"
                height="16"
                viewBox="0 0 14 16"
                fill="none"
                className={direction === 'left' ? 'rotate-180' : ''}
              >
                <path
                  d="M2 1.5L9.5 8L2 14.5H6L13.5 8L6 1.5H2Z"
                  fill={accentColor}
                  fillOpacity={idx % 4 === 0 ? 0.95 : 0.35}
                />
              </svg>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
