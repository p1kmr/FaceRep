import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Composer } from '@/components/coach/Composer';
import { MessageBubble } from '@/components/coach/MessageBubble';
import { ReminderActionCard } from '@/components/coach/ReminderActionCard';
import { TypingDots } from '@/components/coach/TypingDots';
import { WorkoutActionCard } from '@/components/coach/WorkoutActionCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { IconButton } from '@/components/ui/IconButton';
import { SheetHeader } from '@/components/ui/SheetHeader';
import { COACH_SUGGESTIONS } from '@/constants/coach';
import { LINKS } from '@/constants/links';
import { paywallFor } from '@/constants/paywall';
import { useChat } from '@/hooks/useChat';
import { useGuide } from '@/hooks/useGuide';
import { usePremium } from '@/hooks/usePremium';
import { isSimulator } from '@/services/faceTracking';
import { isReminderProposal, isWorkoutProposal } from '@/state/chat/selectors';
import { makeStyles } from '@/theme/makeStyles';

/**
 * The AI Coach (Premium: without it Send opens the paywall and the question stays), opened from the floating button on
 * every main screen, or from a face scan's result with "Plan exercises for my <area>" filled in. Long-press an answer to report it. The clock opens the chat history, the pencil a new chat.
 */
export default function CoachScreen() {
  const { t } = useTranslation('coach');
  // `q` starts a question (e.g. from the floating button's hint); the user still sends it. In the Simulator only,
  // ?send=1 sends it at once, for the store screenshots, which are taken without taps (docs/screenshots.md §4).
  const { q, send } = useLocalSearchParams<{ q?: string; send?: string }>();
  const autoSend = isSimulator && send === '1' && typeof q === 'string' ? q : null;
  const styles = useStyles();
  const chat = useChat();
  const { isPremium } = usePremium();
  // Words that differ for the chosen guide ("skincare for men / women"), via i18next context.
  const guide = useGuide();
  const scroll = useRef<ScrollView>(null);
  const empty = !chat.messages.length && !chat.pending;

  const autoSent = useRef<string | null>(null);
  const { send: sendQuestion } = chat;
  useEffect(() => {
    if (!autoSend || autoSent.current === autoSend) return;
    // Sending waits for the chat to load and the app ID; `send` changes when they're ready.
    if (sendQuestion(autoSend)) autoSent.current = autoSend;
  }, [autoSend, sendQuestion]);

  // Reporting an answer: a pre-filled mail to support (good practice for generative AI features).
  const report = (text: string) =>
    Linking.openURL(
      `mailto:${LINKS.supportEmail}?subject=${encodeURIComponent(t('reportSubject'))}&body=${encodeURIComponent(text.slice(0, 1000))}`,
    ).catch(() => {});

  return (
    // A sheet like Elowa's chat: no top inset, keep the composer above the home indicator.
    <SafeAreaView style={styles.root} edges={['bottom']}>
      {/* Not while an answer is coming: it belongs to the open chat. */}
      <SheetHeader title={t('title')} onClose={() => router.back()}>
        <IconButton
          icon="clock.arrow.circlepath"
          onPress={() => router.push('/coach-history')}
          accessibilityLabel={t('history.title')}
          disabled={chat.thinking}
        />
        <IconButton icon="square.and.pencil" onPress={chat.newChat} accessibilityLabel={t('newChat')} disabled={empty || chat.thinking} />
      </SheetHeader>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={64}>
        <ScrollView
          ref={scroll}
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        >
          {empty ? (
            <View style={styles.empty}>
              <AppText muted>{t('intro')}</AppText>
              <View style={styles.chips}>
                {COACH_SUGGESTIONS.map((k) => (
                  <Chip key={k} label={t(`suggestions.${k}`, { context: guide })} onPress={() => chat.send(t(`suggestions.${k}`, { context: guide }))} />
                ))}
              </View>
            </View>
          ) : null}
          {chat.messages.map((m) => (
            <View key={m.id} style={styles.turn}>
              <Pressable
                onLongPress={m.role === 'assistant' ? () => report(m.text) : undefined}
                accessibilityHint={m.role === 'assistant' ? t('reportHint') : undefined}
              >
                <MessageBubble role={m.role} text={m.text} />
              </Pressable>
              {(chat.actions[m.id] ?? []).map((p, i) =>
                isReminderProposal(p) ? (
                  <ReminderActionCard key={i} proposed={p} onResolve={(accept) => chat.resolveAction(m.id, i, accept)} />
                ) : isWorkoutProposal(p) ? (
                  <WorkoutActionCard key={i} proposed={p} onResolve={(accept) => chat.resolveAction(m.id, i, accept)} />
                ) : null,
              )}
            </View>
          ))}
          {chat.pending ? <MessageBubble role="user" text={chat.pending.text} /> : null}
          {chat.thinking ? <TypingDots /> : null}
          {chat.error ? (
            <View style={styles.error}>
              <AppText>{t(`errors.${chat.error}`)}</AppText>
              {chat.error === 'freeUsed' ? (
                <Button title={t('seePremium')} onPress={() => router.push(paywallFor('coach'))} />
              ) : chat.error !== 'notConfigured' ? (
                <Button title={t('errors.retry')} variant="secondary" onPress={chat.retry} />
              ) : null}
            </View>
          ) : null}
        </ScrollView>
        <View style={styles.footer}>
          {!isPremium ? (
            <Pressable onPress={() => router.push(paywallFor('coach'))} accessibilityRole="button">
              <AppText variant="caption" muted center>
                {t('premium')} <AppText variant="caption" style={styles.link}>{t('seePremium')}</AppText>
              </AppText>
            </Pressable>
          ) : null}
          <Composer onSend={chat.send} disabled={chat.thinking} initialText={typeof q === 'string' && !autoSend ? q : ''} />
          <AppText variant="caption" muted center>
            {t('aiNote')}
          </AppText>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: tokens.space.lg, gap: tokens.space.md },
  turn: { gap: tokens.space.sm },
  empty: { gap: tokens.space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space.sm },
  error: {
    gap: tokens.space.md,
    padding: tokens.space.lg,
    borderRadius: tokens.radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footer: { paddingHorizontal: tokens.space.lg, paddingBottom: tokens.space.md, gap: tokens.space.sm },
  link: { color: colors.primary, fontWeight: tokens.font.weight.semibold },
}));
