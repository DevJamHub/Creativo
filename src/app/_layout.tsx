// Root navigator. Which screens exist depends on the authentication state:
// logged out → welcome / login / sign up · logged in but not introduced yet → onboarding · otherwise → the app.
// A protected screen can't be opened without a login: Stack.Protected removes it from the navigator.
// The admin panel needs the role 'admin' as well (the API checks it again on every request).
// Week 14: Lab Developer (the course's demo screens) exists only outside production builds, and a screen
// that crashes while rendering shows CrashScreen (ErrorBoundary below) instead of a blank screen.

import * as SplashScreen from 'expo-splash-screen';
import { DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppLifecycleProvider } from '@/controllers/AppLifecycleProvider';
import { AuthProvider, useAuthContext } from '@/controllers/AuthProvider';
import { BiometricProvider } from '@/controllers/BiometricProvider';
import { MessagesProvider } from '@/controllers/MessagesProvider';
import { PostsProvider } from '@/controllers/PostsProvider';
import { PreferencesProvider } from '@/controllers/PreferencesProvider';
import { PushProvider } from '@/controllers/PushProvider';
import { SocialProvider } from '@/controllers/SocialProvider';
import { LAB_ENABLED } from '@/services/config';
import { colors } from '@/theme';
import { CrashScreen } from '@/views/ui/CrashScreen';
import { OfflineBanner } from '@/views/ui/OfflineBanner';

// Keep the splash screen up until we know who the user is
SplashScreen.preventAutoHideAsync();

// Navigation theme matching Creativo's palette
const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

function RootStack() {
  const { isAuthenticated, initializing, profile, profileState, needsOnboarding } = useAuthContext();
  const profileReady = isAuthenticated && profileState === 'ready';

  useEffect(() => {
    if (!initializing && profileState !== 'loading') SplashScreen.hideAsync();
  }, [initializing, profileState]);

  return (
    // Every screen draws its own header, so the native header is hidden
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      {/* Decides where to go; also shows loading / profile errors */}
      <Stack.Screen name="index" />

      {/* Logged out: welcome, login, sign up, forgot password */}
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
      </Stack.Protected>

      {/* Logged in, first time (or changing profession): introduction */}
      <Stack.Protected guard={profileReady && needsOnboarding}>
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack.Protected>

      {/* Logged in and introduced: the application */}
      <Stack.Protected guard={profileReady && !needsOnboarding}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="upload" options={{ presentation: 'modal' }} />
        <Stack.Screen name="post/[id]/index" />
        <Stack.Screen name="post/[id]/comments" />
        <Stack.Screen name="post/[id]/edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="edit-profile" options={{ presentation: 'modal' }} />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="user/[id]/index" />
        <Stack.Screen name="user/[id]/connections" />
        <Stack.Screen name="chat/[id]" />
        <Stack.Screen name="jobs" />
        <Stack.Screen name="job/[id]" />
        <Stack.Screen name="post-job" options={{ presentation: 'modal' }} />
        <Stack.Screen name="account" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="todos" />
      </Stack.Protected>

      {/* Moderation, for admin accounts only */}
      <Stack.Protected guard={profileReady && !needsOnboarding && profile?.role === 'admin'}>
        <Stack.Screen name="admin" />
      </Stack.Protected>

      {/* Week 14: Lab Developer and its demo screens (Week 5–14), not part of a production build */}
      <Stack.Protected guard={profileReady && !needsOnboarding && LAB_ENABLED}>
        <Stack.Screen name="lab" />
        <Stack.Screen name="api-lab" />
        <Stack.Screen name="sensors" />
        <Stack.Screen name="location" />
        <Stack.Screen name="push" />
        <Stack.Screen name="app-state" />
        <Stack.Screen name="performance" />
        <Stack.Screen name="release" />
      </Stack.Protected>
    </Stack>
  );
}

/**
 * Week 14 · Unexpected state. Expo Router wraps this layout, and so every screen inside it, in a React
 * error boundary: a render error anywhere shows CrashScreen. "Coba lagi" (retry) renders the app again.
 */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <CrashScreen error={error} onRetry={retry} />;
}

export default function RootLayout() {
  return (
    <PreferencesProvider>
      {/* Week 12: one AppState listener for the whole app */}
      <AppLifecycleProvider>
        <AuthProvider>
          <BiometricProvider>
            <PostsProvider>
              <SocialProvider>
                <MessagesProvider>
                  {/* Week 11: push notifications, handled on every screen */}
                  <PushProvider>
                    <ThemeProvider value={navTheme}>
                      <StatusBar style="dark" />
                      <RootStack />
                      <OfflineBanner />
                    </ThemeProvider>
                  </PushProvider>
                </MessagesProvider>
              </SocialProvider>
            </PostsProvider>
          </BiometricProvider>
        </AuthProvider>
      </AppLifecycleProvider>
    </PreferencesProvider>
  );
}
