import { EMPTY_PLANS } from '@/services/purchases/plans';

import { hydratePremium, premiumReady, setPlans, setPremium } from '../actions';
import { initialPremiumState, premiumReducer } from '../reducer';

describe('premiumReducer', () => {
  it('hydrates, becomes ready and tracks premium', () => {
    let s = premiumReducer(initialPremiumState, hydratePremium('id-1'));
    s = premiumReducer(s, setPlans(EMPTY_PLANS));
    s = premiumReducer(s, premiumReady());
    expect(s).toEqual({ ready: true, isPremium: false, plans: EMPTY_PLANS, appUserId: 'id-1' });
    expect(premiumReducer(s, setPremium(true)).isPremium).toBe(true);
  });

  it('is never Premium before RevenueCat says so', () => {
    expect(initialPremiumState.isPremium).toBe(false);
  });
});
