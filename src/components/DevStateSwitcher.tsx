import { useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import { Menu, type MenuItem } from './Menu';

/** Dev-only floating "States" menu that opens every designed state via ?state=. */
export function DevStateSwitcher() {
  const { pathname, search } = useLocation();
  const current = pathname + search;
  const item = (label: string, to: string, onSelect?: () => void): MenuItem => ({ label, to, current: current === to, onSelect });

  const items: MenuItem[] = [
    item('Planning · full', '/planning'),
    item('Planning · fewer than 3', '/planning?state=few'),
    item('Planning · nothing ranked', '/planning?state=empty'),
    item('Item · full (DD-031)', '/items/DD-031'),
    item('Item · no evidence (DD-054)', '/items/DD-054'),
    item('Item · evidence error', '/items/DD-031?state=error'),
    item('List · full', '/list'),
    item('List · empty', '/list?state=empty'),
    item('List · no results', '/list?state=noresults'),
    item('List · loading', '/list?state=loading'),
    item('Paid down · full', '/paid'),
    item('Paid down · empty', '/paid?state=empty'),
  ];

  return (
    <div className="devstates no-print">
      <Menu
        label="Designed states"
        heading="Designed states (dev)"
        placement="up"
        items={items}
        trigger={(p) => (
          <button type="button" className="btn btn-s" {...p}>
            <Icon name="filter" />
            States
          </button>
        )}
      />
    </div>
  );
}
