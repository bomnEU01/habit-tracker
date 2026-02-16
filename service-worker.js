// ===== Service Worker for PWA =====
// Funktioniert im Root (/) und unter GitHub Pages (/habit-tracker/).

const CACHE_NAME = 'habit-tracker-v1';

function getBasePath() {
  try {
    const path = new URL(self.registration.scope).pathname.replace(/\/$/, '') || '';
    return path;
  } catch (_) {
    return '';
  }
}

const staticAssets = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/storage.js',
  '/notifications.js',
  '/icons.js',
  '/health-bridge.js',
  '/charts.js',
  '/manifest.json'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  const base = getBasePath();
  const urlsToCache = [
    ...staticAssets.map((p) => (base + p || '/')),
    'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js'
  ];

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Caching app shell');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('[Service Worker] Installed successfully');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[Service Worker] Installation failed:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('[Service Worker] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] Activated successfully');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone the request
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest)
          .then((response) => {
            // Check if valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response
            const responseToCache = response.clone();

            // Cache the new response
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // Network request failed, try to return cached fallback (base-path aware)
            const fallbackUrl = new URL(event.request.url).origin + (getBasePath() || '') + '/index.html';
            return caches.match(fallbackUrl);
          });
      })
  );
});

// Handle messages from the client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Background sync for offline data
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-habits') {
    event.waitUntil(syncHabits());
  }
});

async function syncHabits() {
  console.log('[Service Worker] Syncing habits...');
  // This would sync data with a backend if we had one
  // For now, all data is stored locally in IndexedDB
}

// Push notification event
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'Zeit, deine Aktivitäten zu dokumentieren!',
    icon: (getBasePath() || '') + '/assets/icons/icon-192.png',
    badge: (getBasePath() || '') + '/assets/icons/icon-72.png',
    vibrate: [200, 100, 200],
    tag: 'habit-reminder',
    requireInteraction: false
  };

  event.waitUntil(
    self.registration.showNotification('Habit Tracker', options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // If a window is already open, focus it
        for (const client of clientList) {
          if ('focus' in client) {
            return client.focus();
          }
        }
        // Otherwise, open a new window
        if (clients.openWindow) {
          return clients.openWindow((getBasePath() || '') + '/');
        }
      })
  );
});
