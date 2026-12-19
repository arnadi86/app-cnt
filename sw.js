const CACHE_NAME = "cnt-v1.0.1";
const CACHE_PREFIX = "cnt-";

const FILES_TO_CACHE = [
 "./",
 "./index.html",
 "./style.css",
 "./fonts/css/all.min.css",
 "./fonts/webfonts/fa-brands-400.woff2",
 "./fonts/webfonts/fa-regular-400.woff2",
 "./fonts/webfonts/fa-solid-900.woff2",
 "./fonts/webfonts/fa-v4compatibility.woff2",
 "./script.js",
 "./manifest.json",
 "./og-pw-cnt.png",
 "./icons/icon-48.png",
 "./icons/icon-96.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png"
];

// INSTALL
self.addEventListener("install", event => {
 event.waitUntil(
  (async () => {
   const cache = await caches.open(CACHE_NAME);
   await cache.addAll(FILES_TO_CACHE);
   //await self.skipWaiting();
  })()
 );
});

// ACTIVATE
self.addEventListener("activate", event => {
 event.waitUntil(
  (async () => {
   const keys = await caches.keys();
   
   await Promise.all(
    keys
    .filter(key =>
     key.startsWith(CACHE_PREFIX) &&
     key !== CACHE_NAME
    )
    .map(key => caches.delete(key))
   );
   
   await self.clients.claim();
  })()
 );
});

// FETCH
self.addEventListener("fetch", event => {
 if (event.request.method !== "GET") return;
 
 const url = new URL(event.request.url);
 
 // Hanya menangani file dalam folder aplikasi
 if (!url.href.startsWith(self.registration.scope)) return;
 
 event.respondWith(
  (async () => {
   try {
    const response = await fetch(
     new Request(event.request, {
      cache: "no-store"
     })
    );
    
    if (response.ok) {
     const cache = await caches.open(CACHE_NAME);
     await cache.put(event.request, response.clone());
     return response;
    }
    
    const cached = await caches.match(event.request);
    return cached || response;
    
   } catch (error) {
    const cached = await caches.match(event.request);
    
    if (cached) return cached;
    
    if (event.request.mode === "navigate") {
     return caches.match("./index.html");
    }
    
    return new Response("Anda sedang offline.", {
     status: 503,
     statusText: "Offline"
    });
   }
  })()
 );
});

// AKTIFKAN UPDATE ATAS PERMINTAAN PENGGUNA
self.addEventListener("message", event => {
 
 // Mengirim informasi versi
 if (event.data === "CEK_VERSI") {
  event.ports[0]?.postMessage(CACHE_NAME);
 }
 
 // Mengaktifkan pembaruan
 if (event.data === "AKTIFKAN_UPDATE") {
  self.skipWaiting();
 }
 
});