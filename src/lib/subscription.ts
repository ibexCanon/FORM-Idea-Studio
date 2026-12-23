export const STRIPE_PAYMENT_LINK = 'https://buy.stripe.com/28EdR88vzcMGdIq2Dz6Na00';
export const SUBSCRIBED_STORAGE_KEY = 'form_subscribed';

export function isStoredSubscribed(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
      return false;
    }
    return window.localStorage.getItem(SUBSCRIBED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveSubscribedState(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.setItem(SUBSCRIBED_STORAGE_KEY, 'true');
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function hasSubscribedQueryParam(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('subscribed') === 'true';
  } catch {
    return false;
  }
}

export function clearSubscribedQueryParam(): void {
  try {
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  } catch {
    // Ignore history API errors
  }
}
