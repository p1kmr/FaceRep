import { Image } from 'expo-image';

import { STORAGE_KEYS } from '@/constants/storageKeys';
import { load, save } from '@/services/storage/kv';

import { deleteOldPhotoCopies, deletePhotoCopies } from '../photoCopies';

jest.mock('expo-image', () => ({ Image: { clearMemoryCache: jest.fn(), clearDiskCache: jest.fn() } }));
jest.mock('@/services/storage/kv', () => ({ load: jest.fn(), save: jest.fn() }));

const memory = Image.clearMemoryCache as jest.Mock;
const disk = Image.clearDiskCache as jest.Mock;
const loaded = load as jest.Mock;
const saved = save as jest.Mock;

beforeEach(() => {
  memory.mockReset().mockResolvedValue(true);
  disk.mockReset().mockResolvedValue(true);
  loaded.mockReset().mockResolvedValue(null);
  saved.mockReset().mockResolvedValue(undefined);
});

describe('deletePhotoCopies', () => {
  it("empties the image library's copies in memory and on the disk", async () => {
    await deletePhotoCopies();
    expect(memory).toHaveBeenCalledTimes(1);
    expect(disk).toHaveBeenCalledTimes(1);
  });

  it('never stops the deletion of a scan', async () => {
    disk.mockRejectedValue(new Error('busy'));
    await expect(deletePhotoCopies()).resolves.toBeUndefined();
  });
});

describe('deleteOldPhotoCopies: what a version before this one left', () => {
  it('empties the copies at the first start and notes it', async () => {
    await deleteOldPhotoCopies();
    expect(disk).toHaveBeenCalledTimes(1);
    expect(saved).toHaveBeenCalledWith(STORAGE_KEYS.photoCopiesGone, 1, true);
  });

  it('does nothing at later starts', async () => {
    loaded.mockResolvedValue(true);
    await deleteOldPhotoCopies();
    expect(disk).not.toHaveBeenCalled();
    expect(saved).not.toHaveBeenCalled();
  });

  it('tries again at the next start when it failed', async () => {
    disk.mockResolvedValueOnce(false).mockRejectedValueOnce(new Error('busy'));
    await deleteOldPhotoCopies();
    await deleteOldPhotoCopies();
    expect(saved).not.toHaveBeenCalled();
  });

  it('never stops the app when the note cannot be saved', async () => {
    saved.mockRejectedValue(new Error('no storage'));
    await expect(deleteOldPhotoCopies()).resolves.toBeUndefined();
  });
});
