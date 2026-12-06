declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackPageView(path: string, title?: string): void {
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: path,
        page_title: title ?? document.title,
      });
    }
  } catch {
    // ignore analytics errors
  }
}

export function trackEvent(name: string, params?: Record<string, string | number | boolean>): void {
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params ?? {});
    }
  } catch {
    // ignore analytics errors
  }
}
