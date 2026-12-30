// Sends the user on to another screen, for a route that only decides where to go (src/app/index.tsx).
// Expo Router's <Redirect> waits until its screen reports being focused. After logging in or out the root
// layout swaps the available screens (Stack.Protected), and in SDK 58 the entry route it falls back to
// never gets that signal in a browser: the page stayed empty. This one goes as soon as it is shown.

import { router, type Href } from 'expo-router';
import { useEffect } from 'react';

export function GoTo({ href }: { href: Href }) {
  useEffect(() => {
    router.replace(href);
  }, [href]);
  return null;
}
