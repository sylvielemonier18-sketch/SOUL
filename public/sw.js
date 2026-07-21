const CACHE_NAME = 'soul-provisions-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg'
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event with network-first fallback and skipping for API/External calls
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Do not cache API requests, Shopify Storefront hooks or external payment gateways
  if (
    url.pathname.startsWith('/api') || 
    url.hostname.includes('shopify') || 
    url.hostname.includes('paypal') || 
    url.hostname.includes('myshopify') ||
    event.request.method !== 'GET'
  ) {
    return; // Pass through to network normally
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // If valid response, cache static assets dynamically
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        // Fallback to cache if network fails
        return caches.match(event.request);
      })
  );
});
