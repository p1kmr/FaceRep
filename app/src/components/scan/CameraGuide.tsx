import { ScanGuide, type ScanGuideProps } from '@/components/scanLook/ScanGuide';
import { SCAN_LOOK } from '@/constants/faceScan';

import { FaceGuide } from './FaceGuide';

/** The guide over the front camera (the face scan and the AI rating's own camera), in the look that is on. */
export function CameraGuide({ part, ...props }: ScanGuideProps) {
  return SCAN_LOOK === 'light' ? <ScanGuide {...props} part={part} /> : <FaceGuide {...props} />;
}
