import { Image, type ImageProps } from 'expo-image';

import { scanPhotoUri } from '@/services/faceTracking';

/**
 * One of the scan's own photos (docs/face-scan.md). Kept in memory only: the image library's usual copy on disk would
 * outlive a deleted photo.
 */
export function ScanPhoto({ name, ...props }: Omit<ImageProps, 'source' | 'cachePolicy'> & { name: string | null | undefined }) {
  const uri = name ? scanPhotoUri(name) : null;
  return <Image accessibilityIgnoresInvertColors contentFit="cover" {...props} source={uri ? { uri } : null} cachePolicy="memory" />;
}
