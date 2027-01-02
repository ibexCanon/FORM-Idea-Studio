export type LegalDocId = 'privacy' | 'terms' | 'cookies' | 'refund';

export const BUSINESS_INFO = {
  name: 'FORM: Idea Studio',
  mailingAddress: '[INSERT BUSINESS ADDRESS OR PO BOX]',
  supportEmail: '[INSERT SUPPORT EMAIL, e.g., support@formcreative.studio]',
  refundPolicy:
    '[INSERT YOUR CHOICE, e.g., "Cancel anytime. Payments are non-refundable for the current billing period."]',
  lastUpdated: 'January 2027'
} as const;

export const AUTO_RENEWAL_NOTICE =
  'Monthly recurring subscription billed via Stripe. Cancel anytime.';

export interface LegalNavItem {
  id: LegalDocId;
  label: string;
  shortLabel: string;
  path: string;
}

export const LEGAL_NAV_ITEMS: LegalNavItem[] = [
  { id: 'privacy', label: 'Privacy Policy', shortLabel: 'Privacy', path: '/privacy' },
  { id: 'terms', label: 'Terms & Conditions', shortLabel: 'Terms', path: '/terms' },
  { id: 'cookies', label: 'Cookie Policy', shortLabel: 'Cookies', path: '/cookies' },
  {
    id: 'refund',
    label: 'Refund & Cancellation Policy',
    shortLabel: 'Refund & Cancellation',
    path: '/refund'
  }
];

export function parseLegalDocFromLocation(): LegalDocId | null {
  if (typeof window === 'undefined') return null;
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();

  const matchPath = (val: string): LegalDocId | null => {
    if (val === '/privacy' || val === 'privacy' || val === 'privacy-policy') return 'privacy';
    if (val === '/terms' || val === 'terms' || val === 'terms-and-conditions') return 'terms';
    if (val === '/cookies' || val === 'cookies' || val === 'cookie-policy') return 'cookies';
    if (
      val === '/refund' ||
      val === 'refund' ||
      val === '/refund-policy' ||
      val === 'refund-policy' ||
      val === 'cancellation'
    ) {
      return 'refund';
    }
    return null;
  };

  return matchPath(path) || matchPath(hash);
}

export function getLegalPath(id: LegalDocId): string {
  const item = LEGAL_NAV_ITEMS.find(i => i.id === id);
  return item ? item.path : '/privacy';
}
