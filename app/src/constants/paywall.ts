/** What the paywall talks about first: the button that opened it says so (`paywallFor`), so the title repeats what was tapped. */
export type PaywallTopic = 'exercises' | 'scan' | 'coach' | 'rating';
export type PaywallBenefit = 'exercises' | 'weeks' | 'coach' | 'scans' | 'rating';

/** Every topic lists all of Premium; only the order changes. Texts: paywall.json (`topics`, `benefits`). */
export const PAYWALL_BENEFITS: Record<PaywallTopic, PaywallBenefit[]> = {
  exercises: ['exercises', 'weeks', 'coach', 'scans', 'rating'],
  scan: ['scans', 'coach', 'exercises', 'weeks', 'rating'],
  coach: ['coach', 'exercises', 'weeks', 'scans', 'rating'],
  rating: ['rating', 'scans', 'coach', 'exercises', 'weeks'],
};

/** The paywall's address with its topic, for router.push / replace. Plain '/paywall' is about the exercises. */
export const paywallFor = (topic: PaywallTopic) => ({ pathname: '/paywall', params: { topic } }) as const;

/** The topic from the address; an unknown one is about the exercises. */
export const paywallTopic = (value: unknown): PaywallTopic =>
  Object.keys(PAYWALL_BENEFITS).find((topic): topic is PaywallTopic => topic === value) ?? 'exercises';
