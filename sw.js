const CACHE_NAME = 'mq-site-v2-cache-v1';

// Lista de arquivos vitais que serão cacheados
const urlsToCache = [
  './',
  './index.html',
  './styles.css',
  './scripts.js',
  './perfil.jpg',
  './NVDA Certified Expert 2025.png',
  './Certificate 00756 Melhym Quemel.pdf',
  './lattes_architect.pdf',
  './transcricao_juridica_ai.pdf',
  './manifest.json'
];

// Evento de Instalação: Salva os arquivos no cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('👷 Service Worker: Cache aberto e arquivos salvos.');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// Evento de Ativação: Limpa caches antigos se a versão mudar
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('👷 Service Worker: Removendo cache antigo', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Evento de Fetch: Estratégia "Cache First" com fallback para rede
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Retorna do cache se encontrar
        if (response) {
          return response;
        }
        // Senão, busca na rede
        return fetch(event.request);
      })
  );
});