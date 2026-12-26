import { Image } from 'expo-image';

import { STORAGE_KEYS } from '@/constants/storageKeys';
import { load, save } from '@/services/storage/kv';

/**
 * The image library's own copies of pictures. The scan's photos are shown without any (ScanPhoto), but versions up to
 * build 19 left copies in the app's cache on the iPhone. Everything else in there comes from the app itself. True when
 * it's empty.
 */
const emptyCache = () =>
  Promise.all([Image.clearMemoryCache(), Image.clearDiskCache()])
    .then((cleared) => cleared.every(Boolean))
    .catch(() => false);

/** With every photo that is deleted. Never keeps the deletion from going on. */
export async function deletePhotoCopies(): Promise<void> {
  await emptyCache();
}

/** Once after the update from such a version: photos deleted before it may have left a copy too. */
export async function deleteOldPhotoCopies(): Promise<void> {
  if (await load<boolean>(STORAGE_KEYS.photoCopiesGone, 1)) return;
  if (await emptyCache()) await save(STORAGE_KEYS.photoCopiesGone, 1, true).catch(() => {});
}
