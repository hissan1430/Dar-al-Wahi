import { Check } from 'lucide-react';
import {
  CARD_PALETTES,
  CardPaletteId,
  CardTextureMode,
  DARK_PALETTE_IDS,
  LIGHT_PALETTE_IDS,
} from '../utils/printCardEngine';

interface CardPalettePickerProps {
  palette: CardPaletteId;
  onChangePalette: (id: CardPaletteId) => void;
  texture: CardTextureMode;
  onChangeTexture: (mode: CardTextureMode) => void;
}

const TEXTURE_OPTIONS: Array<{ id: CardTextureMode; label: string }> = [
  { id: 'smooth', label: 'Smooth' },
  { id: 'subtle', label: 'Subtle' },
  { id: 'film', label: 'Film Grain' },
];

export function CardPalettePicker({
  palette,
  onChangePalette,
  texture,
  onChangeTexture,
}: CardPalettePickerProps) {
  const activePalette = CARD_PALETTES[palette];

  const renderSwatch = (id: CardPaletteId) => {
    const p = CARD_PALETTES[id];
    const isActive = palette === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => onChangePalette(id)}
        title={`${p.label} — ${p.description}`}
        aria-label={`${p.label}: ${p.description}`}
        aria-pressed={isActive}
        className={`group relative h-8 w-full rounded-[2px] border transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1816] ${
          isActive
            ? 'border-[#1A1816] ring-1 ring-[#1A1816] ring-offset-1 ring-offset-white'
            : p.isDark
              ? 'border-black/25 hover:border-[#1A1816]'
              : 'border-[#CFC7B9] hover:border-[#1A1816]'
        }`}
        style={{ background: p.swatchGradient }}
      >
        {isActive && (
          <span
            className={`absolute inset-0 flex items-center justify-center ${
              p.isDark ? 'text-white' : 'text-[#1A1816]'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
            Color Palette
          </span>
          <span className="font-sans text-[11px] font-semibold text-[#1A1816] truncate">
            {activePalette.label}
          </span>
        </div>

        {/* Deep & Atmospheric (12) */}
        <div className="space-y-1.5">
          <span className="block font-sans text-[10px] text-[#7D756A]">
            Deep &amp; Atmospheric
          </span>
          <div className="grid grid-cols-6 gap-1.5">
            {DARK_PALETTE_IDS.map(renderSwatch)}
          </div>
        </div>

        {/* Paper & Stone (4) */}
        <div className="space-y-1.5 pt-0.5">
          <span className="block font-sans text-[10px] text-[#7D756A]">
            Paper &amp; Stone
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {LIGHT_PALETTE_IDS.map(renderSwatch)}
          </div>
        </div>

        <p className="font-sans text-[11px] text-[#736B60] leading-snug">
          {activePalette.description}
        </p>
      </div>

      {/* Surface Texture Finish */}
      <div className="space-y-1.5 pt-2 border-t border-[#F0ECE4]">
        <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B645A]">
          Surface Finish
        </span>
        <div className="grid grid-cols-3 gap-1">
          {TEXTURE_OPTIONS.map((opt) => {
            const active = texture === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTexture(opt.id)}
                className={`py-1.5 px-2 font-sans text-xs font-semibold border rounded-[2px] transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1A1816] text-white border-[#1A1816]'
                    : 'bg-[#FAF8F4] text-[#1A1816] border-[#E4DFD6] hover:border-[#8C8478]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
