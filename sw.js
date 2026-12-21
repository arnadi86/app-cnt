const CACHE_NAME = "cnt-v1.0.10";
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
  "./app.js",
  "./manifest.json",
  "./og-pw-cnt.png",
  "./icons/icon-48.png",
  "./icons/icon-96.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// ===================================
// INSTALL
// ===================================

self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(FILES_TO_CACHE);
    })()
  );
});

// ===================================
// ACTIVATE
// ===================================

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

// ===================================
// FETCH
// ===================================

self.addEventListener("fetch", event => {

  const request = event.request;
  const url = new URL(request.url);

  // Hanya menangani file dalam folder aplikasi
  if (!url.href.startsWith(self.registration.scope)) return;

  // Alamat halaman utama
  const halamanUtama = new URL(
    "./index.html",
    self.registration.scope
  );

  // ===================================
  // MENERIMA FILE DARI ANDROID
  // ===================================

  if (
    request.method === "POST" &&
    url.pathname === halamanUtama.pathname
  ) {

    event.respondWith(
      (async () => {

        try {

          const formData = await request.formData();
          const file = formData.get("file");

          if (!file || typeof file === "string") {

            const tujuan = new URL(halamanUtama.href);
            tujuan.searchParams.set("error", "file");

            return Response.redirect(tujuan.href, 303);
          }

          // Buat ID sementara
          const id = crypto.randomUUID();

          // Alamat penyimpanan sementara
          const fileURL = new URL(
            `./__shared_file__?id=${id}`,
            self.registration.scope
          );

          // Simpan file ke Cache Storage
          const cache = await caches.open(CACHE_NAME);

          await cache.put(
            new Request(fileURL.href),
            new Response(file, {
              headers: {
                "Content-Type": file.type || "text/plain",
                "X-File-Name": encodeURIComponent(file.name)
              }
            })
          );

          // Arahkan langsung ke index.html
          const tujuan = new URL(halamanUtama.href);
          tujuan.searchParams.set("file", id);

          return Response.redirect(tujuan.href, 303);

        } catch (error) {

          console.error("Gagal menerima file:", error);

          const tujuan = new URL(halamanUtama.href);
          tujuan.searchParams.set("error", "proses");

          return Response.redirect(tujuan.href, 303);
        }

      })()
    );

    return;
  }

  // Jangan menangani selain GET
  if (request.method !== "GET") return;

  // ===================================
  // NETWORK FIRST
  // ===================================

  event.respondWith(
    (async () => {

      try {

        const response = await fetch(
          new Request(request, {
            cache: "no-store"
          })
        );

        if (response.ok) {

          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());

          return response;
        }

        const cached = await caches.match(request);

        return cached || response;

      } catch (error) {

        const cached = await caches.match(request);

        if (cached) return cached;

        if (request.mode === "navigate") {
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

// ===================================
// AKTIFKAN UPDATE ATAS PERMINTAAN
// ===================================

self.addEventListener("message", event => {

  if (event.data === "CEK_VERSI") {
    event.ports[0]?.postMessage(CACHE_NAME);
  }

  if (event.data === "AKTIFKAN_UPDATE") {
    self.skipWaiting();
  }

});
