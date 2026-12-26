/** Keys in the SQLite `kv` table (small JSON values; big lists have their own tables). */
export const STORAGE_KEYS = {
  settings: 'facerep.settings',
  appUserId: 'facerep.appUserId',
  /** Face scans finished on this iPhone: { used } only (the scans themselves are in the face_scans table). */
  faceScans: 'facerep.faceScans',
  /** True once the copies of scan photos from older versions are gone (services/photoCopies.ts). */
  photoCopiesGone: 'facerep.photoCopiesGone',
} as const;
