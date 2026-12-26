import type { StorePlans } from '@/services/purchases/plans';

export const PREMIUM_HYDRATE = 'premium/hydrate';
export const PREMIUM_READY = 'premium/ready';
export const PREMIUM_SET = 'premium/set';
export const PLANS_SET = 'premium/plansSet';

export type PremiumAction =
  | { type: typeof PREMIUM_HYDRATE; payload: { appUserId: string } }
  | { type: typeof PREMIUM_READY }
  | { type: typeof PREMIUM_SET; payload: boolean }
  | { type: typeof PLANS_SET; payload: StorePlans };

export const hydratePremium = (appUserId: string): PremiumAction => ({ type: PREMIUM_HYDRATE, payload: { appUserId } });
export const premiumReady = (): PremiumAction => ({ type: PREMIUM_READY });
export const setPremium = (isPremium: boolean): PremiumAction => ({ type: PREMIUM_SET, payload: isPremium });
export const setPlans = (plans: StorePlans): PremiumAction => ({ type: PLANS_SET, payload: plans });
