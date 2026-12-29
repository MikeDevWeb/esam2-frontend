// Polyfills mínimos del navegador necesarios para ejecutar los specs de CoreUI en jsdom.
class TestIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds: ReadonlyArray<number> = [];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

class TestResizeObserver implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = TestIntersectionObserver;
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = TestResizeObserver;
}

// jsdom no implementa el contexto 2D de canvas; Chart.js tolera null sin lanzar error.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;

if (typeof globalThis.matchMedia === 'undefined') {
  globalThis.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false
  })) as typeof globalThis.matchMedia;
}

// jsdom no carga el CSS de CoreUI; los gráficos del dashboard leen variables
// --cui-* con getComputedStyle y hexToRgba exige un color hexadecimal válido.
if (typeof document !== 'undefined') {
  const cssVars: Record<string, string> = {
    '--cui-primary': '#321fdb',
    '--cui-secondary': '#6c757d',
    '--cui-success': '#4dbd74',
    '--cui-info': '#20a8d8',
    '--cui-warning': '#f9b115',
    '--cui-danger': '#f86c6b',
    '--cui-border-color-translucent': 'rgba(0, 0, 0, 0.175)',
    '--cui-body-color': '#3c4b64'
  };
  for (const [name, value] of Object.entries(cssVars)) {
    document.documentElement.style.setProperty(name, value);
  }
}
