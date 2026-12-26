import Constants from 'expo-constants';

/**
 * The headers of every question to our Worker. It reads the app's version to know which free amounts apply: apps up to
 * 1.0.1 send none and keep their old free answers, from 1.0.2 the AI is Premium (worker/src/lib/freeLimits.js).
 */
export const API_HEADERS = {
  'Content-Type': 'application/json',
  'X-FaceRep-Version': Constants.expoConfig?.version ?? 'unknown',
};
