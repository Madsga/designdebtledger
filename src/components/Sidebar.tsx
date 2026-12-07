import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { sidebarCounts } from '../api';
import { sidebarAreas } from '../data/items';
import { CURRENT_USER_ID, person, sidebarTeamIds } from '../data/people';
import { useDevState } from '../hooks/useDevState';
import { areaTint } from '../lib/format';
import { Avatar } from './Avatar';
import { Button, Tip } from './Button';
import { FOCUSABLE } from './Dialog';
import { Icon, Logo } from './Icon';
import { Menu } from './Menu';
import { useToast } from './Toast';

type NavId = 'planning' | 'list' | 'paid' | 'activity';

interface SidebarProps {
  /** Narrow screens only: the sidebar is open as a slide-over panel. */
  drawerOpen?: boolean;
  onCloseDrawer?: () => void;
}

export function Sidebar({ drawerOpen = false, onCloseDrawer }: SidebarProps) {
  const asideRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const state = useDevState();
  const navigate = useNavigate();
  const toast = useToast();
  const counts = sidebarCounts(pathname, state);
  const search = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const me = person(CURRENT_USER_ID);

  // ⌘K / Ctrl+K focuses search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // As a slide-over: focus moves in, Tab stays inside, Esc closes.
  useEffect(() => {
    if (!drawerOpen) return;
    const el = asideRef.current!;
    el.querySelector<HTMLElement>('.side-link[aria-current="page"], .side-link')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseDrawer?.();
        return;
      }
      if (e.key !== 'Tab') return;
      const els = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null);
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (!el.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen, onCloseDrawer]);

  const active: NavId | null = pathname.startsWith('/planning') ? 'planning'
    : pathname.startsWith('/list') || pathname.startsWith('/items') ? 'list'
    : pathname.startsWith('/paid') ? 'paid'
    : pathname.startsWith('/activity') ? 'activity'
    : null;

  const nav: Array<{ id: NavId; label: string; to: string; badge: string; badgeLabel: string; hot?: boolean }> = [
    { id: 'planning', label: 'Planning summary', to: '/planning', badge: 'Q1', badgeLabel: 'for Q1' },
    { id: 'list', label: 'Prioritised list', to: '/list', badge: String(counts.list), badgeLabel: `${counts.list} open items` },
    { id: 'paid', label: 'Paid down', to: '/paid', badge: String(counts.paid), badgeLabel: `${counts.paid} fixed items` },
    { id: 'activity', label: 'Activity', to: '/activity', badge: '4', badgeLabel: '4 new', hot: true },
  ];

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/list?q=${encodeURIComponent(q.trim())}` : '/list');
  };

  const notInPrototype = () => toast('Not part of this prototype yet');

  return (
    <aside
      ref={asideRef}
      id="sidebar"
      className={`sidebar${drawerOpen ? ' open' : ''}`}
      aria-label="Sidebar"
      {...(drawerOpen ? { role: 'dialog', 'aria-modal': true } : {})}
    >
      <div className="side-brand">
        <Logo />
        <div className="col f1">
          <span className="strong" style={{ fontWeight: 600 }}>Design Debt Ledger</span>
          <span className="small muted">Brightline</span>
        </div>
        {drawerOpen && <Button variant="icon" icon="close" aria-label="Close menu" aria-keyshortcuts="Escape" tip={<>Close menu <kbd className="kbd">Esc</kbd></>} onClick={onCloseDrawer} />}
      </div>

      <form role="search" onSubmit={onSearch}>
        <label className="side-search">
          <Icon name="search" strokeWidth={1.8} />
          <span className="search-lbl">Search</span>
          <input ref={search} type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-keyshortcuts="Meta+K Control+K" />
          <span className="kbd" aria-hidden="true">⌘K</span>
        </label>
      </form>

      <nav className="side-group" aria-labelledby="nav-menu">
        <p className="ov side-ov" id="nav-menu">Menu</p>
        {nav.map((n) => (
          <Link key={n.id} to={n.to} className="side-link" aria-current={n.id === active ? 'page' : undefined}>
            <span style={{ flex: 1 }}>{n.label}</span>
            <span className={`side-pill${n.hot ? ' hot' : ''}`}>
              <span aria-hidden="true">{n.badge}</span>
              <span className="sr">{n.badgeLabel}</span>
            </span>
          </Link>
        ))}
      </nav>

      <div className="side-scroll">
        <FoldGroup
          id="areas"
          label="Product areas"
          as="nav"
          action={<button type="button" className="side-icon has-tip" aria-label="Add product area" onClick={notInPrototype}>+<Tip>Add product area</Tip></button>}
        >
          {sidebarAreas.map((a) => (
            <Link key={a.name} to={`/list?area=${encodeURIComponent(a.name)}`} className="side-area">
              <span className="sq" aria-hidden="true" style={{ background: `var(--${areaTint(a.name)}-fg)` }} />
              <span style={{ flex: 1 }}>{a.name}</span>
              <span className="n">
                {a.count}
                <span className="sr"> items</span>
              </span>
            </Link>
          ))}
        </FoldGroup>

        <FoldGroup
          id="team"
          label="Team"
          action={<button type="button" className="side-icon has-tip" aria-label="Invite a team member" onClick={notInPrototype}>+<Tip>Invite a team member</Tip></button>}
        >
          <ul className="col g8" style={{ paddingTop: 6 }}>
            {sidebarTeamIds.map((id) => {
              const p = person(id);
              return (
                <li key={id} className="side-member">
                  <Avatar id={id} size="md" online={p.online} />
                  <div className="col" style={{ minWidth: 0 }}>
                    <span style={{ fontWeight: 600 }}>
                      {p.name}
                      {p.online && <span className="sr"> (online)</span>}
                    </span>
                    <span className="small muted">{p.presence}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </FoldGroup>
      </div>

      <div className="side-user">
        <Avatar id={me.id} size="lg" />
        <div className="col f1">
          <span className="strong">{me.name}</span>
          <span className="small muted">{me.role}</span>
        </div>
        <Menu
          label="Account"
          placement="up"
          items={[
            { label: 'Account settings', onSelect: notInPrototype },
            { label: 'Sign out', onSelect: notInPrototype },
          ]}
          trigger={(p) => (
            <button type="button" className="btn btn-icon has-tip" aria-label="Open account menu" {...p}>
              <Icon name="more" size={18} />
              <Tip>Open account menu</Tip>
            </button>
          )}
        />
      </div>
    </aside>
  );
}

/** A sidebar group whose heading folds its contents in and out. Remembered per browser. */
function FoldGroup({ id, label, as = 'section', action, children }: { id: string; label: string; as?: 'nav' | 'section'; action: ReactNode; children: ReactNode }) {
  const key = `ddl.sidebar.${id}.open`;
  const [open, setOpen] = useState(() => localStorage.getItem(key) !== '0');
  const toggle = () => {
    setOpen((o) => {
      localStorage.setItem(key, o ? '0' : '1');
      return !o;
    });
  };
  const Tag = as;
  const bodyId = `side-${id}`;
  return (
    <Tag className="side-group" aria-labelledby={`${bodyId}-label`}>
      <div className="side-head">
        <h2 className="side-fold-h">
          <button type="button" className="side-fold" aria-expanded={open} aria-controls={bodyId} onClick={toggle}>
            <span className={`side-chev${open ? '' : ' closed'}`}>
              <Icon name="chevron" size={14} strokeWidth={2} />
            </span>
            <span id={`${bodyId}-label`}>{label}</span>
          </button>
        </h2>
        {action}
      </div>
      <div id={bodyId} className="side-group" hidden={!open}>
        {children}
      </div>
    </Tag>
  );
}
