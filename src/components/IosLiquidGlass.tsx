import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type IosLiquidGlassVariant = 'capsule' | 'card' | 'button' | 'input';

interface IosLiquidGlassProps extends ComponentPropsWithoutRef<'div'> {
  variant?: IosLiquidGlassVariant;
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Authentic 5-Layer Apple iOS 26 Liquid Glass Surface
 * Active when `:root[data-surface='glass']` is selected; falls back cleanly to
 * Warm Paper or Minimal surfaces when the user switches materials in Theme Studio.
 *
 * Optical layer stack:
 * - Outer crisp rim: 1px solid rgba(255, 255, 255, 0.40) + overflow-hidden
 * - Layer 1: Deep blur(45px) saturate(190%) backdrop + translucent dark/light tint
 * - Layer 2: Inner depth border (1.5px solid rgba(0,0,0,0.72), blur 4px, mix-blend-multiply)
 * - Layer 3: Primary specular glow rim (1px solid rgba(255,255,255,0.80), blur 1.5px, plus-lighter)
 * - Layer 4: Secondary diffused halo rim (1.5px solid rgba(255,255,255,0.22), blur 1.5px, plus-lighter)
 * - Layer 5: Inner optical meniscus ring inset 5px + floating drop shadow 0 16px 40px rgba(0,0,0,0.22)
 */
export function IosLiquidGlass({
  variant = 'card',
  interactive = false,
  className = '',
  children,
  ...rest
}: IosLiquidGlassProps) {
  const isCapsule = variant === 'capsule' || variant === 'button' || variant === 'input';
  const radiusClass = isCapsule ? 'rounded-full' : 'rounded-[30px]';
  const innerMeniscusRadius = isCapsule ? 'rounded-full' : 'rounded-[25px]';

  const variantClass =
    variant === 'capsule'
      ? 'ios26-capsule'
      : variant === 'button'
        ? 'ios26-capsule ios26-button'
        : variant === 'input'
          ? 'ios26-capsule ios26-input'
          : 'ios26-glass';

  return (
    <div
      className={`ios26-shell relative overflow-hidden ${radiusClass} ${variantClass} ${
        interactive ? 'glass-interactive' : ''
      } ${className}`}
      {...rest}
    >
      {/* Layer 1: Deep Frosted Optical Backdrop + Tint */}
      <span
        aria-hidden="true"
        className={`ios26-optics ios26-layer-backdrop pointer-events-none absolute inset-0 z-0 ${radiusClass}`}
      />

      {/* Layer 2: Inner Deep Shadow Rim (mix-blend-multiply) */}
      <span
        aria-hidden="true"
        className={`ios26-optics ios26-layer-multiply pointer-events-none absolute inset-0 z-10 ${radiusClass}`}
      />

      {/* Layer 3: Primary Specular Rim Glow (mix-blend-plus-lighter) */}
      <span
        aria-hidden="true"
        className={`ios26-optics ios26-layer-specular pointer-events-none absolute inset-0 z-10 ${radiusClass}`}
      />

      {/* Layer 4: Secondary Diffused Rim Glow (mix-blend-plus-lighter) */}
      <span
        aria-hidden="true"
        className={`ios26-optics ios26-layer-halo pointer-events-none absolute inset-0 z-10 ${radiusClass}`}
      />

      {/* Layer 5: Inner Optical Meniscus Ring (inset 5px) */}
      <span
        aria-hidden="true"
        className={`ios26-optics ios26-layer-meniscus pointer-events-none absolute inset-[5px] z-10 ${innerMeniscusRadius}`}
      />

      {/* Foreground Content Layer */}
      <div className="relative z-20 flex h-full w-full flex-col">{children}</div>
    </div>
  );
}
