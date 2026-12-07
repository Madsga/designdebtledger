import { useEffect, useRef } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { DevStateSwitcher } from './components/DevStateSwitcher';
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
  return (
    <ToastProvider>
      <div className="v5">
        <a className="skip" href="#main">Skip to content</a>
        <div className="shell">
          <Sidebar />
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
