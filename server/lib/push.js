'use strict';
// Week 11 · Push Notification: how the Creativo API hands a notification to the Expo Push Service.
//
//   Application Server (this API) ──▶ Push Notification Provider (Expo Push Service, exp.host)
//                                  ──▶ Apple (APNs) / Google (FCM) ──▶ the phone's operating system
//                                  ──▶ the notification on screen, also when Creativo is closed
//
// The server only needs the phone's Expo Push Token ("ExponentPushToken[...]"), saved when the app
// registered the device (POST /devices). Expo's push API needs no key by default, and Node's own
// fetch() is enough, so no extra package is installed.
// Docs: https://docs.expo.dev/push-notifications/sending-notifications/

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
/** Expo accepts at most 100 messages per request */
const CHUNK = 100;
/** Android and iOS both cap the whole payload at 4096 bytes */
const MAX_PAYLOAD_BYTES = 4096;

/** "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]" (or the newer "ExpoPushToken[...]") */
const PUSH_TOKEN = /^Expo(nent)?PushToken\[[^\]\s]{10,}\]$/;
const isExpoPushToken = (value) => typeof value === 'string' && PUSH_TOKEN.test(value);

/** Enough of a push token to tell devices apart in a log, never the whole token */
function maskPushToken(token) {
  const inside = token.slice(token.indexOf('[') + 1, -1);
  return `${token.slice(0, token.indexOf('['))}[${inside.slice(0, 6)}…]`;
}

/**
 * The notification payload (slide "Notification Payload"): title + body are what the phone shows,
 * data is what the app reads when the notification is tapped, e.g. { screen: 'post', id: '…' }.
 */
function buildMessage(to, { title, body, data = {} }) {
  const message = {
    to,
    title,
    body,
    data,
    sound: 'default', // iOS: play the default sound
    channelId: 'default', // Android: the notification channel the app created
    priority: 'high',
  };
  if (new TextEncoder().encode(JSON.stringify(message)).length > MAX_PAYLOAD_BYTES) throw new Error('Payload notifikasi melebihi 4096 byte.');
  return message;
}

/**
 * The real sender: POSTs the messages to Expo and returns one ticket per message, in the same order:
 * { status: 'ok', id } or { status: 'error', message, details: { error: 'DeviceNotRegistered' | … } }.
 * fetchImpl is replaced by a fake in the tests, so they never reach the internet.
 */
function createExpoPushSender({ fetchImpl = globalThis.fetch, url = EXPO_PUSH_URL, timeoutMs = 10_000 } = {}) {
  return async function sendToExpo(messages) {
    const tickets = [];
    for (let i = 0; i < messages.length; i += CHUNK) {
      const chunk = messages.slice(i, i + CHUNK);
      const response = await fetchImpl(url, {
        method: 'POST',
        headers: { accept: 'application/json', 'accept-encoding': 'gzip, deflate', 'content-type': 'application/json' },
        body: JSON.stringify(chunk),
        signal: AbortSignal.timeout(timeoutMs),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !Array.isArray(json.data)) {
        const reason = json.errors?.[0]?.message ?? `HTTP ${response.status}`;
        // The whole request failed: every message in it gets an error ticket
        for (let k = 0; k < chunk.length; k += 1) tickets.push({ status: 'error', message: reason, details: { error: 'RequestFailed' } });
      } else {
        tickets.push(...json.data);
      }
    }
    return tickets;
  };
}

module.exports = { EXPO_PUSH_URL, MAX_PAYLOAD_BYTES, buildMessage, createExpoPushSender, isExpoPushToken, maskPushToken };
