import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Button } from './components/Button';
import { DevStateSwitcher } from './components/DevStateSwitcher';
import { Logo } from './components/Icon';
import { Sidebar } from './components/Sidebar';
import { ToastProvider } from './components/Toast';
import { ActivityScreen } from './screens/Activity';
import { ItemScreen } from './screens/Item';
import { ListScreen } from './screens/List';
import { NotFound } from './screens/NotFound';
import { PaidScreen } from './screens/Paid';
import { PlanningScreen } from './screens/Planning';

/** On route change: scroll to top and move focus to the main region (not on first load). */
function useRouteFocus() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);
}

function Shell() {
  useRouteFocus();
  const { pathname } = useLocation();
  // Narrow screens: the sidebar folds into a menu button and opens as a slide-over.
  const [navOpen, setNavOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeNav = useCallback(() => {
    setNavOpen(false);
    menuButton.current?.focus();
  }, []);
  useEffect(() => setNavOpen(false), [pathname]);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)');
    const onChange = () => wide.matches && setNavOpen(false);
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  return (
    <ToastProvider>
      <div className="v5">
        <a className="skip" href="#main">Skip to content</a>
        <header className="topbar">
          <Button
            ref={menuButton}
            variant="icon"
            icon="menu"
            aria-label="Open menu"
            tipAlign="start"
            aria-expanded={navOpen}
            aria-controls="sidebar"
            onClick={() => setNavOpen(true)}
          />
          <Logo />
          <span className="strong" style={{ fontWeight: 600 }}>
            Design Debt Ledger
          </span>
        </header>
        <div className="shell">
          {navOpen && <div className="nav-scrim" onMouseDown={closeNav} aria-hidden="true" />}
          <Sidebar drawerOpen={navOpen} onCloseDrawer={closeNav} />
          <main className="content" id="main" tabIndex={-1}>
            <Outlet />
          </main>
        </div>
        {import.meta.env.DEV && <DevStateSwitcher />}
        <div id="portal-root" />
      </div>
    </ToastProvider>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Navigate to="/planning" replace />} />
        <Route path="/planning" element={<PlanningScreen />} />
        <Route path="/list" element={<ListScreen />} />
        <Route path="/items/:id" element={<ItemScreen />} />
        <Route path="/paid" element={<PaidScreen />} />
        <Route path="/activity" element={<ActivityScreen />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
