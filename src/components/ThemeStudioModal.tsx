import {
  ATMOSPHERE_LIST,
  ATMOSPHERE_PALETTES,
  CURATED_ACCENT_SWATCHES,
  DEFAULT_THEME_CONFIG,
  SURFACE_OPTIONS,
} from '../data/themes';
import type { AtmosphereId, ProseFontSize, SurfaceStyle, ThemeConfig } from '../types';
import {
  CheckMarkIcon,
  GlassSurfaceIcon,
  MinimalGridIcon,
  PaperSheetIcon,
  ResetLoopIcon,
} from './CustomIcons';
import { ModalShell } from './ModalShell';

interface ThemeStudioModalProps {
  isOpen: boolean;
  config: ThemeConfig;
  onChange: (next: ThemeConfig) => void;
  onClose: () => void;
}

export function ThemeStudioModal({
  isOpen,
  config,
  onChange,
  onClose,
}: ThemeStudioModalProps) {
  const activePalette = ATMOSPHERE_PALETTES[config.atmosphere];
  const effectiveAccent = config.customAccent || activePalette.defaultAccent;

  const update = (patch: Partial<ThemeConfig>) => {
    onChange({ ...config, ...patch });
  };

  const handleSelectAtmosphere = (atmosphere: AtmosphereId) => {
    update({ atmosphere });
  };

  const handleSelectSurface = (surface: SurfaceStyle) => {
    update({ surface });
  };

  const handleSelectFontSize = (fontSize: ProseFontSize) => {
    update({ fontSize });
  };

  return (
    <ModalShell
      isOpen={isOpen}
      title="ปรับแต่งบรรยากาศและธีม"
      subtitle="เลือกแสงเงา พื้นผิว Liquid Glass สีเน้น และขนาดตัวอักษรที่สบายตาที่สุด"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-6">
        {/* 1. 6 ATMOSPHERIC THEMES */}
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-[var(--ink-primary)]">
              บรรยากาศและแสงเงา (6 ธีม)
            </h3>
            <span className="text-[12px] text-[var(--ink-muted)]">
              กำลังใช้: {activePalette.name}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {ATMOSPHERE_LIST.map((item) => {
              const active = config.atmosphere === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectAtmosphere(item.id)}
                  aria-pressed={active}
                  className={`glass-interactive group relative flex flex-col overflow-hidden rounded-[18px] text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    active
                      ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] shadow-sm'
                      : 'sanctuary-subtle hover:border-[var(--border-strong)]'
                  }`}
                >
                  {/* Real photographic theme thumbnail preview with gradient fallback */}
                  <div
                    className="relative h-20 w-full overflow-hidden sm:h-[84px]"
                    style={{
                      background: `linear-gradient(135deg, ${item.swatchPreview[0]}, ${item.swatchPreview[1]}, ${item.swatchPreview[2]})`,
                    }}
                  >
                    <img
                      src={item.imagePath}
                      alt={`ตัวอย่างพื้นหลังธีม${item.name}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10"
                      aria-hidden="true"
                    />
                    {active && (
                      <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm">
                        <CheckMarkIcon className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>

                  <div className="w-full px-3 py-2.5">
                    <p className="text-[14px] font-semibold text-[var(--ink-primary)]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[var(--ink-secondary)]">
                      {item.shortLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="h-px w-full bg-[var(--border-hairline)]" />

        {/* 2. 3 SURFACE MATERIALS (Liquid Glass / Warm Paper / Minimal) */}
        <section>
          <h3 className="mb-3 text-[14px] font-semibold text-[var(--ink-primary)]">
            พื้นผิวและมิติแสงเงา
          </h3>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SURFACE_OPTIONS.map((opt) => {
              const active = config.surface === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectSurface(opt.id)}
                  aria-pressed={active}
                  className={`flex min-h-[72px] flex-col items-start justify-between rounded-[18px] p-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    active
                      ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'sanctuary-subtle hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--ink-primary)]">
                      {opt.id === 'glass' ? (
                        <GlassSurfaceIcon className="h-4 w-4 text-[var(--accent)]" />
                      ) : opt.id === 'paper' ? (
                        <PaperSheetIcon className="h-4 w-4 text-[var(--accent)]" />
                      ) : (
                        <MinimalGridIcon className="h-4 w-4 text-[var(--accent)]" />
                      )}
                      <span>{opt.name}</span>
                    </span>
                    {active && <CheckMarkIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />}
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {opt.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <div className="h-px w-full bg-[var(--border-hairline)]" />

        {/* 3. CUSTOM ACCENT COLOR */}
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-[var(--ink-primary)]">
              สีเน้นประจำพื้นที่ (Accent Color)
            </h3>
            {config.customAccent && (
              <button
                type="button"
                onClick={() => update({ customAccent: null })}
                className="text-[12px] font-medium text-[var(--accent)] hover:underline"
              >
                กลับไปใช้สีประจำธีม
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {CURATED_ACCENT_SWATCHES.map((swatch) => {
              const selected =
                effectiveAccent.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => update({ customAccent: swatch.hex })}
                  aria-label={`เลือกสีเน้น ${swatch.name}`}
                  title={swatch.name}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    selected
                      ? 'border-[var(--ink-primary)] scale-105 shadow-sm'
                      : 'border-white/50 dark:border-white/20'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  {selected && (
                    <CheckMarkIcon className="h-4 w-4 text-white drop-shadow-xs" />
                  )}
                </button>
              );
            })}

            {/* Free Custom Color Picker */}
            <label className="sanctuary-subtle inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]">
              <input
                type="color"
                value={effectiveAccent}
                onChange={(e) => update({ customAccent: e.target.value })}
                aria-label="เลือกสีเน้นอิสระ"
                className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
              />
              <span className="whitespace-nowrap">เลือกสีอิสระ</span>
            </label>
          </div>
        </section>

        <div className="h-px w-full bg-[var(--border-hairline)]" />

        {/* 4. LIQUID GLASS CLARITY / BLUR & ATMOSPHERIC LIGHT SLIDERS */}
        <section className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-[13px]">
              <label htmlFor="glass-blur-slider" className="font-medium text-[var(--ink-primary)]">
                ความนุ่มเบลอของกระจก (Liquid Glass Blur)
              </label>
              <span className="tabular-nums text-[var(--ink-secondary)]">
                {config.glassBlur} px
              </span>
            </div>
            <input
              id="glass-blur-slider"
              type="range"
              min={8}
              max={28}
              step={1}
              disabled={config.surface !== 'glass'}
              value={config.glassBlur}
              onChange={(e) => update({ glassBlur: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer accent-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-[13px]">
              <label htmlFor="glass-opacity-slider" className="font-medium text-[var(--ink-primary)]">
                ความโปร่งใสของการ์ดกระจก (Glass Clarity)
              </label>
              <span className="tabular-nums text-[var(--ink-secondary)]">
                {Math.round(config.glassOpacity * 100)}%
              </span>
            </div>
            <input
              id="glass-opacity-slider"
              type="range"
              min={52}
              max={92}
              step={2}
              disabled={config.surface !== 'glass'}
              value={Math.round(config.glassOpacity * 100)}
              onChange={(e) => update({ glassOpacity: Number(e.target.value) / 100 })}
              className="h-2 w-full cursor-pointer accent-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
            />
            {config.surface !== 'glass' && (
              <p className="text-[11.5px] text-[var(--ink-muted)]">
                เลือกพื้นผิว “Liquid Glass” ด้านบนเพื่อปรับระดับความใสและความเบลอของกระจก
              </p>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-[13px]">
              <label htmlFor="light-intensity-slider" className="font-medium text-[var(--ink-primary)]">
                ความเข้มแสงเงาและบรรยากาศพื้นหลัง
              </label>
              <span className="tabular-nums text-[var(--ink-secondary)]">
                {config.lightIntensity}%
              </span>
            </div>
            <input
              id="light-intensity-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={config.lightIntensity}
              onChange={(e) => update({ lightIntensity: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer accent-[var(--accent)]"
            />
          </div>
        </section>

        <div className="h-px w-full bg-[var(--border-hairline)]" />

        {/* 5. READING FONT SIZE + RESET */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--ink-primary)]">
              ขนาดตัวอักษรอ่านสบายตา
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
              ปรับขนาดข้อความปลอบโยนและช่องแชท
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[var(--surface-subtle)] p-1 border border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => handleSelectFontSize('normal')}
              aria-pressed={config.fontSize === 'normal'}
              className={`min-h-[40px] rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all ${
                config.fontSize === 'normal'
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              ปกติ
            </button>
            <button
              type="button"
              onClick={() => handleSelectFontSize('large')}
              aria-pressed={config.fontSize === 'large'}
              className={`min-h-[40px] rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all ${
                config.fontSize === 'large'
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              ใหญ่สบายตา
            </button>
          </div>
        </section>

        <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_THEME_CONFIG)}
            className="sanctuary-subtle inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            <ResetLoopIcon className="h-4 w-4" />
            <span>รีเซ็ตธีมเริ่มต้น</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent)] px-6 py-2 text-[14px] font-semibold text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.98]"
          >
            บันทึกและใช้งานธีมนี้
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
