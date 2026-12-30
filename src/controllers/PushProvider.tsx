// Week 11 · Sprint 09: Connect Creativo to Push Notification. Lives at the root of the app, because
// a notification can be tapped while any screen is open, or while the app is closed.
//
//   Task 01 Register device   enable(): permission → push token → POST /devices (and again silently after
//                             every login when the permission was already given)
//   Task 02 Send push         sendTest(): POST /push/test; the server also pushes likes, comments,
//                             replies, follows and messages (server/core.js → deliverPush)
//   Task 03 Handle response   received listener (foreground) + response listener (tap) + the last
//                             response at launch (tap while the app was closed) → read data → open screen
//
// The log (newest first) is what the Notifikasi Push screen shows: received / tapped, in which state.

import { router, useRootNavigationState, type Href } from 'expo-router';
import * as Notifications from '@/services/expoNotifications';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { useAuthContext } from '@/controllers/AuthProvider';
import { routeForPush, toPushData, type AppLifecycle, type PushData, type TestTarget, type TokenProblem } from '@/models/push';
import { ApiRequestError } from '@/services/api';
import { LAB_ENABLED } from '@/services/config';
import {
  getPushPermission,
  getPushToken,
  logPush,
  notificationsSupported,
  registerDevice,
  requestPushPermission,
  sendTestPush,
  setupNotifications,
  showLocalTestNotification,
  type PushPermission,
} from '@/services/notifications.service';

export interface PushLogEntry {
  key: string;
  kind: 'received' | 'tapped';
  state: AppLifecycle;
  title: string;
  body: string;
  data: PushData;
  at: number;
}

function usePushStore() {
  const { isAuthenticated, profileState, needsOnboarding, user, token: session } = useAuthContext();
  const userId = user?.id ?? null;
  /** One login = one session. A new login (even of the same account) registers the phone again,
      because logging out made the server forget it. */
  const sessionKey = userId && session ? `${userId}:${session.slice(-16)}` : null;
  const appReady = isAuthenticated && profileState === 'ready' && !needsOnboarding;
  const navigationReady = Boolean(useRootNavigationState()?.key);

  const [permission, setPermission] = useState<PushPermission | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [problem, setProblem] = useState<TokenProblem | null>(null);
  /** The session the server has this phone's token for */
  const [registeredFor, setRegisteredFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<PushLogEntry[]>([]);

  const handled = useRef(new Set<string>());
  /** Where a tapped notification leads, until the app can open it */
  const [pendingRoute, setPendingRoute] = useState<Href | null>(null);
  /**
   * Notifications that arrived while the app was open. The received listener only runs then: a
   * notification that arrives in the background is shown by the system alone. So a tap on one of
   * these happened in the foreground, and a tap on any other came from the background.
   */
  const receivedInForeground = useRef(new Set<string>());

  const addLog = useCallback((entry: Omit<PushLogEntry, 'key'>) => {
    setLog((entries) => [{ ...entry, key: `${entry.at}-${entry.kind}-${Math.random()}` }, ...entries].slice(0, 10));
  }, []);

  // 1. Handler + Android channel, then the current permission (no dialog yet)
  useEffect(() => {
    setupNotifications().then(getPushPermission).then(setPermission);
    const sub = AppState.addEventListener('change', (state) => {
      // The user may have changed the permission in the phone's Settings
      if (state === 'active') getPushPermission().then(setPermission);
    });
    return () => sub.remove();
  }, []);

  /** Token (or the reason there is none) → state, then token → server. Throws so enable() can show what went wrong. */
  const saveToken = useCallback(async (result: Awaited<ReturnType<typeof getPushToken>>, forSession: string) => {
    if ('problem' in result) {
      setProblem(result.problem);
      setToken(null);
      return;
    }
    setProblem(null);
    setToken(result.token);
    await registerDevice(result.token);
    setRegisteredFor(forSession);
  }, []);

  // After login (or app start while logged in) with the permission already given: register silently.
  // After logout the server forgets this phone (server/core.js → /auth/logout), so it starts over.
  useEffect(() => {
    if (!appReady || !sessionKey || permission !== 'granted' || registeredFor === sessionKey) return;
    let cancelled = false;
    getPushToken()
      .then((result) => (cancelled ? undefined : saveToken(result, sessionKey)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [appReady, sessionKey, permission, registeredFor, saveToken]);

  /** Task 01 · "Aktifkan notifikasi": dialog → token → server */
  const enable = useCallback(async () => {
    if (!sessionKey) return;
    setBusy(true);
    setError(null);
    try {
      const answer = await requestPushPermission();
      setPermission(answer);
      if (answer !== 'granted') return;
      await saveToken(await getPushToken(), sessionKey);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Perangkat belum bisa didaftarkan. Coba lagi.');
    } finally {
      setBusy(false);
    }
  }, [sessionKey, saveToken]);

  /** Task 02 · server → Expo → this phone. Without a token (Expo Go on Android) the phone shows it itself. */
  const sendTest = useCallback(
    async (screen: TestTarget, { local = false, delay = 0 } = {}): Promise<string | null> => {
      setBusy(true);
      setError(null);
      try {
        if (local) {
          await showLocalTestNotification(screen, delay);
          return delay > 0 ? `Notifikasi uji lokal muncul ${delay} detik lagi.` : 'Notifikasi uji lokal ditampilkan.';
        }
        const { message } = await sendTestPush(screen, delay);
        return message;
      } catch (err) {
        setError(err instanceof ApiRequestError ? err.message : 'Notifikasi uji belum bisa dikirim.');
        return null;
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  /** Task 03 · read the payload, identify the destination, navigate (now, or once the app is ready) */
  const openFromResponse = useCallback(
    (response: Notifications.NotificationResponse, state: AppLifecycle) => {
      const request = response.notification.request;
      const key = `${request.identifier}:${response.actionIdentifier}`;
      if (handled.current.has(key)) return;
      handled.current.add(key);
      const data = toPushData(request.content.data);
      const destination = routeForPush(data, LAB_ENABLED);
      logPush(`Notifikasi ditekan (${state}) → data ${JSON.stringify(data)} → buka ${JSON.stringify(destination)}`);
      addLog({ kind: 'tapped', state, title: request.content.title ?? '', body: request.content.body ?? '', data, at: Date.now() });
      setPendingRoute(destination);
    },
    [addLog],
  );

  // Listeners: a notification arriving while the app is open, and a tap on any notification
  useEffect(() => {
    if (!notificationsSupported) return; // the web version: no notifications to listen for
    const received = Notifications.addNotificationReceivedListener((notification) => {
      const { title, body, data } = notification.request.content;
      const state: AppLifecycle = AppState.currentState === 'active' ? 'foreground' : 'background';
      if (state === 'foreground') receivedInForeground.current.add(notification.request.identifier);
      logPush(`Notifikasi diterima (${state}): ${title}`);
      addLog({ kind: 'received', state, title: title ?? '', body: body ?? '', data: toPushData(data), at: Date.now() });
    });
    const response = Notifications.addNotificationResponseReceivedListener((r) => {
      const shownWhileOpen = receivedInForeground.current.has(r.notification.request.identifier);
      openFromResponse(r, shownWhileOpen ? 'foreground' : 'background');
    });
    // Tapped while Creativo was closed: the app starts, and the tap is waiting here
    const launch = Notifications.getLastNotificationResponse();
    if (launch) {
      openFromResponse(launch, 'terminated');
      Notifications.clearLastNotificationResponse();
    }
    return () => {
      received.remove();
      response.remove();
    };
  }, [addLog, openFromResponse]);

  // Navigate once the screens exist (logged in, profile loaded) and the navigator is mounted
  const opened = useRef<Href | null>(null);
  useEffect(() => {
    if (!appReady || !navigationReady || !pendingRoute || opened.current === pendingRoute) return;
    opened.current = pendingRoute;
    router.push(pendingRoute);
  }, [appReady, navigationReady, pendingRoute]);

  const registered = sessionKey !== null && registeredFor === sessionKey;

  return useMemo(
    () => ({ permission, token, problem, registered, busy, error, log, enable, sendTest, clearLog: () => setLog([]) }),
    [permission, token, problem, registered, busy, error, log, enable, sendTest],
  );
}

type PushContextValue = ReturnType<typeof usePushStore>;

const PushContext = createContext<PushContextValue | null>(null);

export function PushProvider({ children }: { children: ReactNode }) {
  const store = usePushStore();
  return <PushContext.Provider value={store}>{children}</PushContext.Provider>;
}

export function usePush() {
  const ctx = useContext(PushContext);
  if (!ctx) throw new Error('usePush must be used inside <PushProvider>');
  return ctx;
}
