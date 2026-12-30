// What the API needs for logins when it runs inside the app (offline-first): the same jobs as
// server/lib/jwt.js and password.js, without node:crypto.
//   Tokens     JWT, HS256, exactly like the server's. The key is random, made on this device the first
//              time and kept in SecureStore, so no secret is written in the code or shared between phones.
//   Passwords  PBKDF2-SHA256 with a random salt. Fewer rounds than a server would use: phones run this
//              in plain JavaScript, and the hashes never leave the device.

import { hmac } from '@noble/hashes/hmac';
import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha2';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils';
import { getRandomValues } from 'expo-crypto';

import { secureKeys, secureStore } from '@/services/storage';
import { decodeJwt, type JwtClaims } from '@/utils/jwt';

const ROUNDS = 1_000;
const randomHex = (bytes: number) => bytesToHex(getRandomValues(new Uint8Array(bytes)));

/** RFC 4122 version 4, from secure random bytes (crypto.randomUUID needs HTTPS in a browser) */
export function uuid(): string {
  const bytes = getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytesToHex(bytes);
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

function base64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function hashPassword(password: string): string {
  const salt = randomHex(16);
  return `pbkdf2$${ROUNDS}$${salt}$${derive(password, salt, ROUNDS)}`;
}

const derive = (password: string, salt: string, rounds: number) =>
  bytesToHex(pbkdf2(sha256, utf8ToBytes(password), hexToBytes(salt), { c: rounds, dkLen: 32 }));

/** Compares every character, so the time it takes says nothing about where the first difference is */
function sameText(a: string, b: string): boolean {
  let difference = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) difference |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return difference === 0;
}

export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  const [algorithm, rounds, salt, hash] = String(stored ?? '').split('$');
  if (algorithm !== 'pbkdf2' || !salt || !hash) return false;
  return sameText(derive(password, salt, Number(rounds)), hash);
}

export type TokenCheck = { payload: JwtClaims; error?: undefined } | { error: 'token_invalid' | 'token_expired'; payload?: undefined };

/** Signs and checks access tokens with this device's key */
export function createTokens(key: Uint8Array) {
  const signature = (text: string) => base64Url(hmac(sha256, key, utf8ToBytes(text)));
  const encode = (value: unknown) => base64Url(utf8ToBytes(JSON.stringify(value)));
  return {
    signToken(claims: JwtClaims): string {
      const body = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}`;
      return `${body}.${signature(body)}`;
    },
    verifyToken(token: string, nowSeconds: number): TokenCheck {
      const jwt = decodeJwt(token);
      if (!jwt || jwt.header.alg !== 'HS256') return { error: 'token_invalid' };
      if (!sameText(signature(token.slice(0, token.lastIndexOf('.'))), jwt.signature)) return { error: 'token_invalid' };
      if (typeof jwt.payload.exp !== 'number' || jwt.payload.exp <= nowSeconds) return { error: 'token_expired' };
      return { payload: jwt.payload };
    },
  };
}

/** This device's signing key: made once, then read back from SecureStore */
export async function deviceKey(): Promise<Uint8Array> {
  const saved = await secureStore.get(secureKeys.localApiKey);
  if (saved && /^[0-9a-f]{64}$/.test(saved)) return hexToBytes(saved);
  const key = randomHex(32);
  await secureStore.set(secureKeys.localApiKey, key);
  return hexToBytes(key);
}

/** Everything `security` in server/core.js asks for */
export async function createSecurity() {
  return {
    uuid,
    resetCode: () => String(getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0'),
    randomToken: () => base64Url(getRandomValues(new Uint8Array(32))),
    fingerprint: (value: unknown) => bytesToHex(sha256(utf8ToBytes(String(value)))),
    hashPassword,
    verifyPassword,
    ...createTokens(await deviceKey()),
  };
}
