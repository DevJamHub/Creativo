// Photos uploaded in the offline-first mode, in a browser: IndexedDB, which has room for photos
// (localStorage holds about 5 MB in total). They are loaded once at the start, so a photo's address is
// known right away. When IndexedDB is blocked, photos live until the page is closed.

const DATABASE = 'creativo';
const STORE = 'uploads';

let database: IDBDatabase | null = null;
/** Photo name → "blob:" address for this visit */
const uris = new Map<string, string>();

function done<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

const table = (mode: IDBTransactionMode) => database?.transaction(STORE, mode).objectStore(STORE) ?? null;

export async function openLocalFiles(): Promise<void> {
  try {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    database = await done(request);
    const store = table('readonly')!;
    const [names, photos] = await Promise.all([done(store.getAllKeys()), done(store.getAll() as IDBRequest<Blob[]>)]);
    names.forEach((name, i) => uris.set(String(name), URL.createObjectURL(photos[i])));
  } catch {
    database = null; // private window or a sandboxed frame: keep photos in memory only
  }
}

const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic' };

function toBlob(name: string, base64: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: TYPES[name.split('.').pop() ?? ''] ?? 'application/octet-stream' });
}

export const localFiles = {
  exists: (name: string): boolean => uris.has(name),
  async save(name: string, base64: string): Promise<void> {
    const blob = toBlob(name, base64);
    uris.set(name, URL.createObjectURL(blob));
    const store = table('readwrite');
    if (store) await done(store.put(blob, name)).catch(() => {});
  },
  remove(name: string): void {
    const uri = uris.get(name);
    if (uri) URL.revokeObjectURL(uri);
    uris.delete(name);
    table('readwrite')?.delete(name);
  },
  uri: (name: string): string | null => uris.get(name) ?? null,
};

export async function clearLocalFiles(): Promise<void> {
  for (const uri of uris.values()) URL.revokeObjectURL(uri);
  uris.clear();
  const store = table('readwrite');
  if (store) await done(store.clear()).catch(() => {});
}
