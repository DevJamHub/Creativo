// Week 14 · Release identity of the app that is running: name, application ID, version, build number.
// In Expo Go these belong to Expo Go itself (host.exp.exponent). In an EAS build they are Creativo's:
// the ID and version from app.json, the build number from EAS (eas.json: appVersionSource "remote",
// so every production build gets the next number automatically).
// Kept apart from services/config.ts so the API client (and its tests) never load expo-application.

import * as Application from 'expo-application';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

import type { Runtime } from '@/models/release';

export const runtime: Runtime =
  Platform.OS === 'web' ? 'web' : Constants.executionEnvironment === ExecutionEnvironment.StoreClient ? 'expo-go' : 'build';

export const runtimeLabels: Record<Runtime, string> = {
  'expo-go': 'Expo Go',
  build: 'Build terpasang (EAS)',
  web: 'Browser',
};

export const appIdentity = {
  name: Constants.expoConfig?.name ?? 'Creativo',
  /** What the phone knows the installed app as */
  applicationId: Application.applicationId,
  /** What app.json says it should be */
  expectedApplicationId: (Platform.OS === 'ios' ? Constants.expoConfig?.ios?.bundleIdentifier : Constants.expoConfig?.android?.package) ?? null,
  version: runtime === 'build' ? Application.nativeApplicationVersion : (Constants.expoConfig?.version ?? null),
  buildNumber: runtime === 'build' ? Application.nativeBuildVersion : null,
};

/** "1.0.0 (build 3)", or "1.0.0" where there is no build number (Expo Go, browser) */
export const versionLabel = `${appIdentity.version ?? '—'}${appIdentity.buildNumber ? ` (build ${appIdentity.buildNumber})` : ''}`;
