import { Stack } from 'expo-router';

// First run: welcome → guide (only with two picture sets) → goal → face scan (only where it works, can be skipped) → (tabs). Safety lives in Settings and the workout player.
export default function OnboardingLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
