// Photos uploaded in the offline-first mode, on Android and iOS: files in the app's own documents folder.
// (AsyncStorage is made for small values; on Android it can't hold a photo.) The browser version is files.web.ts.

import { Directory, File, Paths } from 'expo-file-system';

const folder = () => new Directory(Paths.document, 'uploads');
const at = (name: string) => new File(folder(), name);

/** Prepares the folder; called once before the first request */
export async function openLocalFiles(): Promise<void> {
  folder().create({ intermediates: true, idempotent: true });
}

export const localFiles = {
  exists: (name: string): boolean => at(name).exists,
  async save(name: string, base64: string): Promise<void> {
    await at(name).write(base64, { encoding: 'base64' });
  },
  remove(name: string): void {
    const file = at(name);
    if (file.exists) file.delete();
  },
  /** Address an <Image> can show, or null when the photo is gone */
  uri: (name: string): string | null => (at(name).exists ? at(name).uri : null),
};

export async function clearLocalFiles(): Promise<void> {
  if (folder().exists) folder().delete();
  await openLocalFiles();
}
