self.addEventListener("install", () => {
    self.skipWaiting();
  });
  
  self.addEventListener("activate", (event) => {
    event.waitUntil(self.clients.claim());
  });
  
  self.addEventListener("message", (event) => {
    if (event.data?.type === "CLEAR_CACHE" && "caches" in self) {
      event.waitUntil(
        caches.keys().then((names) =>
          Promise.all(names.map((name) => caches.delete(name))),
        ),
      );
    }
  });
  