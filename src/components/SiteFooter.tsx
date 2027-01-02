import React from 'react';
import { BUSINESS_INFO, LEGAL_NAV_ITEMS, LegalDocId } from '../lib/legal.ts';
import { useLegal } from '../context/LegalContext.tsx';

interface SiteFooterProps {
  variant?: 'landing' | 'studio';
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ variant = 'studio' }) => {
  const { openLegalPage } = useLegal();
  const isLanding = variant === 'landing';

  const handleOpen = (e: React.MouseEvent<HTMLAnchorElement>, id: LegalDocId) => {
    e.preventDefault();
    openLegalPage(id);
  };

  return (
    <footer
      className={
        isLanding
          ? 'border-t border-[#d9dbd5] bg-[#f7f7f4] text-[#525650]'
          : 'border-t border-[#E6E6E3] bg-[#FAF9F6] text-[#5C5A55]'
      }
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-2 text-xs">
            <div className="font-mono font-bold text-[#121211] tracking-wide">
              {BUSINESS_INFO.name}
            </div>
            <address className="not-italic space-y-1 text-xs leading-relaxed">
              <div>{BUSINESS_INFO.mailingAddress}</div>
              <div>
                Support: <span className="font-medium text-[#121211]">{BUSINESS_INFO.supportEmail}</span>
              </div>
            </address>
          </div>

          <nav aria-label="Legal and policy links" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium">
            {LEGAL_NAV_ITEMS.map(item => (
              <a
                key={item.id}
                href={item.path}
                onClick={e => handleOpen(e, item.id)}
                className="text-[#121211] underline-offset-4 hover:underline transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div
          className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 border-t text-[11px] font-mono ${
            isLanding ? 'border-[#d9dbd5]' : 'border-[#E6E6E3]'
          }`}
        >
          <span>Independent thinking. Intentional work.</span>
          <div className="flex flex-wrap items-center gap-5">
            {isLanding && (
              <a href="#top" className="text-[#121211] hover:underline">
                BACK TO TOP ↑
              </a>
            )}
            <span>© {new Date().getFullYear()} {BUSINESS_INFO.name}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
