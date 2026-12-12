export const VERTICAL_CALLIGRAPHY_URL = '/assets/aistudio/IMG_4911_f5f0987b.png';
export const HORIZONTAL_CALLIGRAPHY_URL = '/assets/aistudio/IMG_4912_a0bae1b6.png';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'mark' | 'horizontal' | 'banner';
  showSubtitle?: boolean;
  theme?: 'dark' | 'light' | 'gold';
}

export function Logo({
  className = '',
  variant = 'horizontal',
  showSubtitle = true,
  theme = 'light',
}: LogoProps) {
  const isDarkInk = theme === 'dark';
  const imgFilterClass = isDarkInk ? 'brightness-0 opacity-90' : '';
  const textColor = isDarkInk ? '#222222' : theme === 'gold' ? '#B2A07A' : '#FFFFFF';
  const dividerColor = isDarkInk ? 'rgba(34, 34, 34, 0.2)' : 'rgba(178, 160, 122, 0.45)';

  // 1. Vertical calligraphy emblem only (teardrop دار الوحي mark)
  if (variant === 'mark') {
    return (
      <div
        className={`relative overflow-hidden inline-flex items-center justify-center shrink-0 select-none ${
          className || 'w-6 h-10'
        }`}
      >
        <img
          src={VERTICAL_CALLIGRAPHY_URL}
          alt="Dār al-Waḥī Calligraphy Emblem"
          className={`h-[104%] w-auto max-w-none object-contain ${imgFilterClass}`}
          draggable={false}
        />
      </div>
    );
  }

  // 2. Wide horizontal Thuluth calligraphy banner (for Editorial Masthead)
  if (variant === 'banner') {
    return (
      <div
        className={`relative overflow-hidden inline-flex items-center justify-start shrink-0 select-none h-[58px] sm:h-[72px] w-[166px] sm:w-[206px] ${className}`}
      >
        <img
          src={HORIZONTAL_CALLIGRAPHY_URL}
          alt="دار الوحي — Dār al-Waḥī Calligraphy"
          className={`w-[192px] sm:w-[238px] max-w-none h-auto -ml-[13px] sm:-ml-[16px] ${imgFilterClass}`}
          draggable={false}
        />
      </div>
    );
  }

  // 3. Full heritage lockup pairing both calligraphies (used in Footer)
  if (variant === 'full') {
    return (
      <div className={`inline-flex items-center gap-4 select-none ${className}`}>
        <div className="relative overflow-hidden w-9 h-14 sm:w-10 sm:h-16 flex items-center justify-center shrink-0">
          <img
            src={VERTICAL_CALLIGRAPHY_URL}
            alt="Dār al-Waḥī Vertical Emblem"
            className={`h-[104%] w-auto max-w-none object-contain ${imgFilterClass}`}
            draggable={false}
          />
        </div>

        <span
          className="h-12 w-px shrink-0"
          style={{ backgroundColor: dividerColor }}
          aria-hidden="true"
        />

        <div className="flex flex-col items-start gap-1">
          <div className="relative overflow-hidden h-[42px] sm:h-[48px] w-[124px] sm:w-[144px] flex items-center justify-start">
            <img
              src={HORIZONTAL_CALLIGRAPHY_URL}
              alt="دار الوحي Calligraphy"
              className={`w-[144px] sm:w-[166px] max-w-none h-auto -ml-[10px] sm:-ml-[11px] ${imgFilterClass}`}
              draggable={false}
            />
          </div>
          <span className="font-brand font-bold text-[19px] sm:text-[21px] tracking-normal leading-none text-[#B2A07A]">
            Dār al-Waḥī
          </span>
        </div>
      </div>
    );
  }

  // 4. Default compact horizontal navbar lockup (Vertical emblem + Wordmark + Horizontal calligraphy)
  return (
    <div className={`inline-flex items-center gap-2 sm:gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <div className="relative overflow-hidden w-6 h-10 sm:w-7 sm:h-11 flex items-center justify-center shrink-0">
        <img
          src={VERTICAL_CALLIGRAPHY_URL}
          alt=""
          aria-hidden="true"
          className={`h-[104%] w-auto max-w-none object-contain ${imgFilterClass}`}
          draggable={false}
        />
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <span
          className="font-brand font-bold text-[19px] sm:text-[21px] tracking-normal leading-none"
          style={{ color: textColor }}
        >
          Dār al-Waḥī
        </span>
        {showSubtitle && (
          <>
            <span
              className="h-4 w-px shrink-0 hidden sm:inline-block"
              style={{ backgroundColor: dividerColor }}
              aria-hidden="true"
            />
            <div className="relative overflow-hidden h-8 w-[84px] hidden sm:flex items-center justify-center shrink-0">
              <img
                src={HORIZONTAL_CALLIGRAPHY_URL}
                alt="دار الوحي"
                className={`w-[98px] max-w-none h-auto ${imgFilterClass}`}
                draggable={false}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
