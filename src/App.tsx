import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { SoundProvider } from './context/SoundContext';
import { AnalysisProvider } from './context/AnalysisContext';
import { Layout } from './components/layout';
import { AnimatedRadar } from './components/motion';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const ScannerPage = lazy(() => import('./pages/ScannerPage'));
const ResultsPage = lazy(() => import('./pages/ResultsPage'));

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[55vh] flex-1 flex-col items-center justify-center gap-4 px-6"
    >
      <AnimatedRadar size={72} variant="default" intensity="subtle" showBlips={false} />
      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
        Loading module…
      </span>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SoundProvider>
        <ToastProvider>
          <MotionConfig reducedMotion="user">
            <AnalysisProvider>
              <BrowserRouter>
                <Layout>
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      <Route path="/" element={<LandingPage />} />
                      <Route path="/scanner" element={<ScannerPage />} />
                      <Route path="/results" element={<ResultsPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Suspense>
                </Layout>
              </BrowserRouter>
            </AnalysisProvider>
          </MotionConfig>
        </ToastProvider>
      </SoundProvider>
    </ThemeProvider>
  );
}
