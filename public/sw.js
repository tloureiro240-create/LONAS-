// Never cache account data, API responses or game state.
self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate")
    event.respondWith(
      fetch(event.request).catch(
        () =>
          new Response(
            '<meta charset=utf-8><title>LONAS</title><p>LONAS · Sem ligação</p><a href="/">Tentar novamente</a>',
            { headers: { "Content-Type": "text/html" } },
          ),
      ),
    );
});
