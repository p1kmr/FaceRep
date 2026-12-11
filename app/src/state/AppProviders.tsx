import type { ReactNode } from 'react';

import { ToastProvider } from '@/components/ui/toast/ToastProvider';
import { ThemeProvider } from '@/theme/ThemeProvider';

import { ChatProvider } from './chat/ChatProvider';
import { ContentProvider } from './content/ContentProvider';
import { FaceRatingProvider } from './faceRating/FaceRatingProvider';
import { FaceScanProvider } from './faceScan/FaceScanProvider';
import { PremiumProvider } from './premium/PremiumProvider';
import { ProgressProvider } from './progress/ProgressProvider';
import { SettingsProvider } from './settings/SettingsProvider';

/**
 * Settings → Theme → Progress → Face scans → AI ratings → Premium → Content (the Premium exercises) → Chat → Toast (i18n is
 * initialised on import).
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <ThemeProvider>
        <ProgressProvider>
          <FaceScanProvider>
            <FaceRatingProvider>
              <PremiumProvider>
                <ContentProvider>
                  <ChatProvider>
                    <ToastProvider>{children}</ToastProvider>
                  </ChatProvider>
                </ContentProvider>
              </PremiumProvider>
            </FaceRatingProvider>
          </FaceScanProvider>
        </ProgressProvider>
      </ThemeProvider>
    </SettingsProvider>
  );
}
