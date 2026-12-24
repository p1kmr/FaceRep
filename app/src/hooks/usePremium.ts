import { useContext } from 'react';

import { PremiumDispatchContext, PremiumStateContext } from '@/state/premium/PremiumProvider';

export function usePremium() {
  const state = useContext(PremiumStateContext);
  if (!state) throw new Error('usePremium must be used inside <PremiumProvider>');
  return state;
}

export function usePremiumDispatch() {
  const dispatch = useContext(PremiumDispatchContext);
  if (!dispatch) throw new Error('usePremiumDispatch must be used inside <PremiumProvider>');
  return dispatch;
}
