import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, MapPinOff, RotateCw } from 'lucide-react';

type LoadingVariant = 'screen' | 'panel' | 'viewport' | 'preview' | 'circuit' | 'export' | 'inline';

/** The RoboForge mark and name, for full-screen loading (index.html has the same markup for start-up). */
function BrandLockup() {
  return (
    <span className="rf-brand" aria-hidden="true">
      <svg className="rf-brand-mark" viewBox="0 0 32 32" focusable="false">
        <rect width="32" height="32" rx="8" fill="#0e141b" />
        <path d="M9 12h14v10H9zM12 8h8v4h-8z" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="13" cy="17" r="1.6" fill="#fff" />
        <circle cx="19" cy="17" r="1.6" fill="#fff" />
      </svg>
      <span className="rf-brand-name">RoboForge <span>Studio</span></span>
    </span>
  );
}

export function LoadingState({ label, variant = 'panel' }: { label: string; variant?: LoadingVariant }) {
  // Taking over from the start-up screen: show at once, so the loader doesn't blink out and back in.
  const [continuing] = useState(() => variant === 'screen' && typeof document !== 'undefined' && Boolean(document.querySelector('.rf-boot')) && performance.now() > 440);
  if (variant === 'screen') {
    return (
      <main className="rf-screen">
        <div className={`rf-feedback rf-loading rf-brand-loading${continuing ? ' rf-continuing' : ''}`} role="status">
          <BrandLockup />
          <span className="rf-progress" aria-hidden="true" />
          <p className="rf-feedback-title">{label}</p>
        </div>
      </main>
    );
  }
  return (
    <div className={`rf-loading-region rf-loading-${variant}`}>
      <div className="rf-feedback rf-loading" role="status">
        <p className="rf-feedback-title">{label}</p>
        <span className="rf-progress" aria-hidden="true" />
      </div>
    </div>
  );
}

interface ErrorScreenProps {
  missingPage?: boolean;
  failedPreloads?: ReadonlySet<string>;
}

export function ErrorScreen({ missingPage = false, failedPreloads }: ErrorScreenProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  async function reloadPage() {
    if (failedPreloads?.size) {
      setRetrying(true);
      // WebKit can retain failed module preloads across document reloads.
      const signal = AbortSignal.timeout(2500);
      await Promise.allSettled(Array.from(failedPreloads, async (url) => {
        const response = await fetch(url, { cache: 'reload', signal });
        await response.arrayBuffer();
      }));
    }
    window.location.reload();
  }

  return (
    <main className="rf-screen" aria-labelledby="rf-error-heading">
      <div className="rf-feedback">
        <span className="rf-feedback-mark" aria-hidden="true">
          {missingPage ? <MapPinOff size={26} /> : <AlertTriangle size={26} />}
        </span>
        <h1 id="rf-error-heading" ref={heading} tabIndex={-1}>
          {missingPage ? 'Page not found' : 'RoboForge hit a problem'}
        </h1>
        <p>{missingPage ? 'This link may be out of date. Return home to find your way back.' : 'Reload to try again, or return to the RoboForge home page.'}</p>
        <div className="rf-actions">
          {!missingPage && (
            <button className="rf-action rf-action-primary" type="button" disabled={retrying} onClick={reloadPage}>
              <RotateCw size={16} aria-hidden="true" /> {retrying ? 'Retrying…' : 'Reload page'}
            </button>
          )}
          <a className={`rf-action${missingPage ? ' rf-action-primary' : ''}`} href={missingPage ? '#top' : '/'}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to home
          </a>
        </div>
      </div>
    </main>
  );
}

export class ScreenErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  private readonly failedPreloads = new Set<string>();

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidMount() {
    window.addEventListener('error', this.handleWindowError, true);
    window.addEventListener('unhandledrejection', this.handleUnexpectedError);
  }

  componentWillUnmount() {
    window.removeEventListener('error', this.handleWindowError, true);
    window.removeEventListener('unhandledrejection', this.handleUnexpectedError);
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('RoboForge could not render the current screen.', error, info.componentStack);
  }

  private handleWindowError = (event: ErrorEvent) => {
    const target = event.target;
    if (target instanceof HTMLLinkElement && target.rel === 'modulepreload'
      && new URL(target.href, window.location.href).origin === window.location.origin) {
      this.failedPreloads.add(target.href);
    }
    if (event.error) this.handleUnexpectedError();
  };

  private handleUnexpectedError = () => {
    this.setState({ failed: true });
  };

  render() {
    return this.state.failed ? <ErrorScreen failedPreloads={this.failedPreloads} /> : this.props.children;
  }
}
