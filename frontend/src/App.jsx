import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { routes } from './routes';
import { Toaster } from 'react-hot-toast';

const FloatingChat = lazy(() => import('./components/FloatingChat'));
const AppFooter = lazy(() => import('./components/AppFooter'));

function RouteLoading() {
  return (
    <div role="status" aria-live="polite" style={{
      minHeight: '40vh',
      display: 'grid',
      placeItems: 'center',
      color: 'var(--text-muted)',
    }}>
      Loading page…
    </div>
  );
}

function App() {
  const location = useLocation();
  const isAuthPage = ['/login', '/signup'].includes(location.pathname);

  return (
    <AuthProvider>
      <div className="app-shell">
        <Toaster position="top-right" />
        <Suspense fallback={<RouteLoading />}>
          <Routes>
            {routes.map(route => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}
          </Routes>
        </Suspense>
        {!isAuthPage && (
          <>
            <Suspense fallback={null}><AppFooter /></Suspense>
            <Suspense fallback={null}><FloatingChat /></Suspense>
          </>
        )}
      </div>
    </AuthProvider>
  );
}

export default App;
