import { useEffect } from 'react';
import { siteConfig } from '@/lib/config';

type AdVariant = 'leaderboard' | 'below-calculator' | 'sidebar';

interface AdSlotProps {
  variant: AdVariant;
  className?: string;
  wrapperClassName?: string;
}

const VARIANT_CONFIG: Record<
  AdVariant,
  {
    frameClass: string;
    dimensions: string;
    slotKey: keyof typeof siteConfig.adsense.slots;
  }
> = {
  leaderboard: {
    frameClass: 'min-h-[60px] sm:min-h-[90px] w-full',
    dimensions: 'Responsive Leaderboard (728×90 / 320×50)',
    slotKey: 'header',
  },
  'below-calculator': {
    frameClass: 'min-h-[140px] sm:min-h-[250px] w-full',
    dimensions: 'In-Content Display Unit (Responsive)',
    slotKey: 'belowCalculator',
  },
  sidebar: {
    frameClass: 'min-h-[250px] lg:min-h-[520px] w-full',
    dimensions: 'Sidebar Display Unit (300×250 / 300×600)',
    slotKey: 'sidebar',
  },
};

export default function AdSlot({
  variant,
  className = '',
  wrapperClassName = '',
}: AdSlotProps) {
  const cfg = VARIANT_CONFIG[variant];
  const slotId = siteConfig.adsense.slots[cfg.slotKey];
  const adsEnabled = Boolean(siteConfig.adsEnabled);
  const isLive =
    adsEnabled &&
    siteConfig.adsense.enabled &&
    Boolean(siteConfig.adsense.clientId) &&
    Boolean(slotId);

  useEffect(() => {
    if (!isLive || typeof window === 'undefined') {
      return;
    }
    try {
      const w = window as unknown as { adsbygoogle?: Array<Record<string, unknown>> };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore AdSense initialization errors if ad blocker is active
    }
  }, [isLive]);

  if (!adsEnabled) {
    return null;
  }

  if (!isLive && !siteConfig.adsense.showPlaceholders) {
    return null;
  }

  const slotNode = (
    <aside
      aria-label="Advertisement"
      className={`rounded-xl border border-slate-200/80 bg-slate-50/60 p-2.5 sm:p-3 ${className}`.trim()}
    >
      <div className="mb-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        Advertisement
      </div>
      <div
        className={`flex items-center justify-center overflow-hidden rounded-lg bg-white/80 ${cfg.frameClass}`}
      >
        {isLive ? (
          <ins
            className="adsbygoogle block h-full w-full"
            style={{ display: 'block' }}
            data-ad-client={siteConfig.adsense.clientId}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        ) : (
          <span className="px-3 text-center text-xs text-slate-400">{cfg.dimensions}</span>
        )}
      </div>
    </aside>
  );

  return wrapperClassName ? <div className={wrapperClassName}>{slotNode}</div> : slotNode;
}
