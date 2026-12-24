import { RatingRequestError } from '../types';

jest.mock('@/constants/config', () => ({ CONFIG: { rateUrl: 'https://example.test/rate' } }));
jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { version: '1.0.2' } } }));
jest.mock('@/services/ai/deviceCheck', () => ({ getDeviceCheckToken: async () => 'dGVzdHRva2VuMTIzNDU2Nzg=' }));

// eslint-disable-next-line import/first
import { requestRating } from '../client';

const input = { appUserId: '0f8fad5b-d9cb-469f-a165-70867728950e', locale: 'es', photo: '/9j/AAAA' };
const respond = (status: number, body: unknown) => jest.fn(async () => ({ status, ok: status < 300, json: async () => body }) as Response);
const kindOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'resolved';
  } catch (err) {
    return err instanceof RatingRequestError ? err.kind : 'other';
  }
};

describe('AI rating client', () => {
  it('posts the photo with the app ID, language, app version and the DeviceCheck token', async () => {
    const fetchImpl = respond(200, { overall: 7.2, summary: 'Even and calm.' });
    await expect(requestRating(input, fetchImpl)).resolves.toEqual({ overall: 7.2, summary: 'Even and calm.', parts: null, tip: '', scanNote: '' });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://example.test/rate');
    expect(init.headers).toMatchObject({ 'X-FaceRep-Version': '1.0.2' });
    expect(JSON.parse(String(init.body))).toEqual({ ...input, deviceToken: 'dGVzdHRva2VuMTIzNDU2Nzg=' });
  });

  it.each([
    [402, { error: 'freeUsed' }, 'freeUsed'],
    [403, { error: 'device' }, 'device'],
    [429, { error: 'today' }, 'today'],
    [429, { error: 'rateLimited' }, 'rateLimited'],
    [422, { error: 'none' }, 'noFace'],
    [422, { error: 'many' }, 'manyFaces'],
    [422, { error: 'unclear' }, 'unclear'],
    [422, null, 'unclear'],
    [500, { error: 'model' }, 'server'],
    [200, { overall: 42 }, 'server'],
  ])('maps %i %j to %s', async (status, body, kind) => {
    expect(await kindOf(requestRating(input, respond(status, body)))).toBe(kind);
  });

  it('is offline when the request fails', async () => {
    const fetchImpl = jest.fn(async () => {
      throw new TypeError('Network request failed');
    });
    expect(await kindOf(requestRating(input, fetchImpl))).toBe('offline');
  });
});
