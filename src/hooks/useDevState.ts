import { useSearchParams } from 'react-router-dom';
import { parseState, type DevState } from '../api';

/** The `?state=` param that picks a designed state (dev and demo use). */
export function useDevState(): DevState {
  const [params] = useSearchParams();
  return parseState(params.get('state'));
}
