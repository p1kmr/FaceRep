import { router, useLocalSearchParams } from 'expo-router';

import { PaywallView } from '@/components/paywall/PaywallView';
import { paywallTopic } from '@/constants/paywall';
import { usePaywall } from '@/hooks/usePaywall';

/** Modal paywall, opened from locked features and Settings; `topic` (`paywallFor`) is what was tapped. */
export default function PaywallScreen() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const paywall = usePaywall(close);
  return (
    <PaywallView
      topic={paywallTopic(topic)}
      cards={paywall.cards}
      loading={paywall.loading}
      busy={paywall.busy}
      onPurchase={paywall.buy}
      onRestore={paywall.restore}
      onClose={close}
    />
  );
}
