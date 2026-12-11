import { hydrateSettings, setRatingConsent } from '../actions';
import { initialSettingsState, settingsReducer } from '../reducer';

describe('settings: AI rating consent', () => {
  it('starts unasked, keeps only a yes or no, and can be withdrawn', () => {
    expect(settingsReducer(initialSettingsState, hydrateSettings({})).settings.ratingConsent).toBeNull();
    expect(settingsReducer(initialSettingsState, hydrateSettings({ ratingConsent: 'yes' as unknown as boolean })).settings.ratingConsent).toBeNull();
    const given = settingsReducer(settingsReducer(initialSettingsState, hydrateSettings({})), setRatingConsent(true));
    expect(given.settings.ratingConsent).toBe(true);
    expect(settingsReducer(given, setRatingConsent(false)).settings.ratingConsent).toBe(false);
  });
});
