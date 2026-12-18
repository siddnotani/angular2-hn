import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer/Footer';
import { Header } from './components/Header/Header';
import { Loader } from './components/Loader/Loader';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { Feed } from './pages/Feed/Feed';
import './App.scss';

const ItemDetails = lazy(() => import('./pages/ItemDetails/ItemDetails'));
const User = lazy(() => import('./pages/User/User'));

declare global {
  interface Window {
    ga?: (...args: unknown[]) => void;
  }
}

export function Layout() {
  const { settings } = useSettings();
  const location = useLocation();

  useEffect(() => {
    if (typeof window.ga === 'function') {
      window.ga('set', 'page', location.pathname + location.search);
      window.ga('send', 'pageview');
    }
  }, [location.pathname, location.search]);

  return (
    <div className={settings.theme}>
      <div className="body-cover"></div>
      <div className="wrapper">
        <Header />
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
        <Footer />
      </div>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/news/1" replace />} />
        <Route path="/news" element={<Navigate to="/news/1" replace />} />
        <Route path="/news/:page" element={<Feed feedType="news" />} />
        <Route path="/newest" element={<Navigate to="/newest/1" replace />} />
        <Route path="/newest/:page" element={<Feed feedType="newest" />} />
        <Route path="/show" element={<Navigate to="/show/1" replace />} />
        <Route path="/show/:page" element={<Feed feedType="show" />} />
        <Route path="/ask" element={<Navigate to="/ask/1" replace />} />
        <Route path="/ask/:page" element={<Feed feedType="ask" />} />
        <Route path="/jobs" element={<Navigate to="/jobs/1" replace />} />
        <Route path="/jobs/:page" element={<Feed feedType="jobs" />} />
        <Route path="/item/:id" element={<ItemDetails />} />
        <Route path="/user/:id" element={<User />} />
        <Route path="*" element={<Navigate to="/news/1" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SettingsProvider>
  );
}

export default App;
