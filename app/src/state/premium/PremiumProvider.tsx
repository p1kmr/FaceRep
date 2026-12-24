import { createContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';

import { ensureAppUserId } from '@/services/purchases/appUserId';
import {
  configurePurchases,
  fetchIsPremium,
  fetchPlans,
  hasPurchasesKey,
  onPremiumChange,
} from '@/services/purchases/purchases';

import { hydratePremium, premiumReady, setPlans, setPremium, type PremiumAction } from './actions';
import { initialPremiumState, premiumReducer } from './reducer';
import type { PremiumState } from './types';

export const PremiumStateContext = createContext<PremiumState | null>(null);
export const PremiumDispatchContext = createContext<Dispatch<PremiumAction> | null>(null);

let initPromise: Promise<void> | null = null;

/** Single-flight init: runs once per launch and ALWAYS ends with `ready`, even on failure. */
function initialize(dispatch: Dispatch<PremiumAction>): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const appUserId = await ensureAppUserId();
      dispatch(hydratePremium(appUserId));
      if (!hasPurchasesKey()) return; // no key (web, Expo Go without setup) → free
      configurePurchases(appUserId);
      onPremiumChange((premium) => dispatch(setPremium(premium))); // renewals, expiry, refunds
      await Promise.all([
        fetchPlans().then((plans) => dispatch(setPlans(plans))).catch(() => {}),
        fetchIsPremium().then((premium) => dispatch(setPremium(premium))).catch(() => {}),
      ]);
    } catch {
      // Stay free; purchases can be retried from the paywall.
    } finally {
      dispatch(premiumReady());
    }
  })();
  return initPromise;
}

export function PremiumProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(premiumReducer, initialPremiumState);

  useEffect(() => {
    initialize(dispatch);
  }, []);

  return (
    <PremiumStateContext.Provider value={state}>
      <PremiumDispatchContext.Provider value={dispatch}>{children}</PremiumDispatchContext.Provider>
    </PremiumStateContext.Provider>
  );
}
