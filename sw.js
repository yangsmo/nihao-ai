// 你好 AI 서비스 워커
// - 인터넷이 있으면 항상 최신 파일을 받아 오고, 받아 온 파일을 보관해 둬요.
// - 인터넷이 없으면 보관해 둔 파일로 앱을 열어요 (오프라인 실행).
// 파일 목록을 바꾸면 아래 VERSION 숫자를 올려 주세요.
const VERSION = "nihao-ai-v1";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const req = event.request;
  // 우리 사이트의 GET 요청만 처리해요 (AI 서버 등 다른 주소는 그대로 보내요)
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(cache => cache.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match("./index.html")))
  );
});
