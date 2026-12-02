const CACHE_NAME = 'schedule-cache-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './schedule.json',
  './icon-192.png',
  './icon-512.png'
];

// Установка: скачиваем файлы в кэш
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// Активация: удаляем старый кэш, если поменяли версию (v1 на v2)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
});

// Перехват запросов: сначала ищем в кэше, если нет — идем в интернет
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});