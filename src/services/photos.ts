// What an <Image> needs to show a photo, wherever the photo lives:
//   "demo/rina-0-0.webp"   demo photo, part of the app itself (assets/demo), so it can never be a broken link
//   "/uploads/<file>"      your upload: a file on this device (offline-first) or on the Creativo server
//   "file:", "blob:"…      a photo just picked, not uploaded yet

import { demoPhotos } from '@/data/demoPhotos';
import { assetUrl } from '@/services/api';
import { isLocalData } from '@/services/config';
import { localPhotoUri } from '@/services/localApi';

/** The number is a file inside the app (what require('./photo.webp') gives) */
export type PhotoSource = number | { uri: string };

export function photoSource(path: string): PhotoSource {
  const bundled = demoPhotos[path];
  if (bundled !== undefined) return bundled;
  return { uri: (isLocalData() ? localPhotoUri(path) : null) ?? assetUrl(path) };
}
