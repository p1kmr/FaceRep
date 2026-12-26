import { SUPPORTED_LANGUAGES } from '../i18n';
import { PAYWALL_BENEFITS, paywallFor, paywallTopic, type PaywallTopic } from '../paywall';

const TOPICS = Object.keys(PAYWALL_BENEFITS) as PaywallTopic[];
const texts = (lang: string, file: string) => jest.requireActual(`@/i18n/locales/${lang}/${file}.json`);

describe('the paywall topics', () => {
  it('reads the topic a button put in the address, and falls back to the exercises', () => {
    for (const topic of TOPICS) expect(paywallTopic(paywallFor(topic).params.topic)).toBe(topic);
    for (const other of [undefined, '', 'toString', 'price', ['scan', 'coach']]) expect(paywallTopic(other)).toBe('exercises');
  });

  it('lists everything Premium gives in every topic, starting with what was tapped', () => {
    const all = Object.keys(texts('en', 'paywall').benefits).sort();
    for (const topic of TOPICS) expect([...PAYWALL_BENEFITS[topic]].sort()).toEqual(all);
    expect(TOPICS.map((topic) => PAYWALL_BENEFITS[topic][0])).toEqual(['exercises', 'scans', 'coach', 'rating']);
  });

  it('has a title and a line for every topic in every language', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      const { topics } = texts(lang, 'paywall');
      expect(Object.keys(topics).sort()).toEqual([...TOPICS].sort());
      for (const topic of TOPICS) {
        expect(topics[topic].headline).toBeTruthy();
        expect(topics[topic].subhead).toBeTruthy();
      }
    }
  });

  it("uses the words of the scan result's button as its title", () => {
    expect(texts('en', 'paywall').topics.scan.headline).toBe(texts('en', 'scan').locked.unlock);
  });
});
