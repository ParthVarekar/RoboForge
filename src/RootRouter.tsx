import { lazy, Suspense, useCallback, useEffect, useState, type ReactElement } from 'react';
import { ErrorScreen, LoadingState, ScreenErrorBoundary } from './components/ScreenFeedback';
import type { StudioViewMode } from './components/Toolbar';
import { LandingPage, type LaunchStudioOptions } from './landing/LandingPage';
import { MAX_START_PROMPT } from './catalog/exampleProjects';

const App = lazy(() => import('./App').then((module) => ({ default: module.App })));
const DevelopersPage = lazy(() => import('./landing/DevelopersPage').then((module) => ({ default: module.DevelopersPage })));
// the homepage's sections (the older anchors still open the homepage)
const landingHashes = new Set(['', '#top', '#how', '#projects', '#parts', '#wiring', '#testing', '#footer', '#workbench', '#arenas', '#hardware']);

type Route =
  | { view: 'landing' | 'developers' | 'missing' }
  | { view: 'app'; presetId?: string; mode?: StudioViewMode; fresh?: boolean; prompt?: string };

function parseHashRoute(hash: string): Route {
  if (landingHashes.has(hash)) return { view: 'landing' };
  if (hash === '#developers') return { view: 'developers' };
  if (hash !== '#app' && !hash.startsWith('#app?')) return { view: 'missing' };

  const params = new URLSearchParams(hash.slice('#app'.length));
  const presetId = params.get('preset') ?? undefined;
  const rawMode = params.get('mode');
  const mode = rawMode === 'arena' || rawMode === 'workbench' ? rawMode : undefined;
  const prompt = params.get('prompt')?.trim().slice(0, MAX_START_PROMPT) || undefined;
  return { view: 'app', presetId, mode, fresh: params.get('new') === '1', prompt };
}

export function RootRouter(): ReactElement {
  const [navigation, setNavigation] = useState(() => ({ hash: window.location.hash, revision: 0 }));
  const route = parseHashRoute(navigation.hash);

  useEffect(() => {
    const syncFromUrl = () => {
      const hash = window.location.hash;
      setNavigation((previous) => previous.hash === hash ? previous : { ...previous, hash });
    };
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  useEffect(() => {
    if (route.view === 'landing' && window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, left: 0 });
  }, [route.view, navigation.revision]);

  const handleLaunchStudio = useCallback((options?: LaunchStudioOptions) => {
    const params = new URLSearchParams();
    if (options?.fresh) params.set('new', '1');
    if (options?.presetId) params.set('preset', options.presetId);
    if (options?.mode) params.set('mode', options.mode);
    if (options?.prompt?.trim()) params.set('prompt', options.prompt.trim().slice(0, MAX_START_PROMPT));
    const query = params.toString();
    const hash = query ? `#app?${query}` : '#app';
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    setNavigation((previous) => ({ hash, revision: previous.revision + 1 }));
  }, []);

  const handleOpenHome = useCallback(() => {
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setNavigation((previous) => ({ ...previous, hash: '' }));
  }, []);

  let screen: ReactElement;
  if (route.view === 'app') {
    screen = (
      <Suspense fallback={<LoadingState variant="screen" label="Opening the workspace" />}>
        <App
          initialPresetId={route.presetId}
          initialMode={route.mode}
          startFresh={route.fresh}
          initialPrompt={route.prompt}
          onOpenHome={handleOpenHome}
        />
      </Suspense>
    );
  } else if (route.view === 'developers') {
    screen = (
      <Suspense fallback={<LoadingState variant="screen" label="Opening the Developers page" />}>
        <DevelopersPage />
      </Suspense>
    );
  } else if (route.view === 'missing') {
    screen = <ErrorScreen missingPage />;
  } else {
    screen = <LandingPage onLaunchStudio={handleLaunchStudio} />;
  }

  const screenKey = route.view === 'landing' ? route.view : `${navigation.hash}:${navigation.revision}`;
  return <ScreenErrorBoundary key={screenKey}>{screen}</ScreenErrorBoundary>;
}
