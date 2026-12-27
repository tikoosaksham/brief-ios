/* Minimal Service Worker for brief-ios native iPhone Web Push (iOS 16.4+ Home Screen PWA).
   Caches nothing personal; only displays notifications from your paired brief-agent
   and opens the Now screen when tapped. */
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function (event) {
  let payload = { title: 'Brief · Ready for you', body: 'Open Now to view your staged actions.' };
  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        payload.title = String(parsed.title || payload.title).slice(0, 100);
        payload.body = String(parsed.body || payload.body).slice(0, 240);
        if (parsed.tag) payload.tag = String(parsed.tag).slice(0, 64);
      }
    } catch (_) {
      const txt = event.data.text();
      if (txt) payload.body = String(txt).slice(0, 240);
    }
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: payload.tag || 'brief-now',
      icon: './icon-180.png',
      badge: './icon-180.png',
      data: { url: './' }
    })
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (c && 'focus' in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});
