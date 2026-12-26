import { EMPTY_PLANS } from '@/services/purchases/plans';

import { PLANS_SET, PREMIUM_HYDRATE, PREMIUM_READY, PREMIUM_SET, type PremiumAction } from './actions';
import type { PremiumState } from './types';

export const initialPremiumState: PremiumState = {
  ready: false,
  isPremium: false,
  plans: EMPTY_PLANS,
  appUserId: null,
};

export function premiumReducer(state: PremiumState, action: PremiumAction): PremiumState {
  switch (action.type) {
    case PREMIUM_HYDRATE:
      return { ...state, ...action.payload };
    case PREMIUM_READY:
      return { ...state, ready: true };
    case PREMIUM_SET:
      return { ...state, isPremium: action.payload };
    case PLANS_SET:
      return { ...state, plans: action.payload };
    default:
      return state;
  }
}
