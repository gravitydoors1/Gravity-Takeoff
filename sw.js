/* takeoff-site/sw.js - built by build.js. Keeps the takeoff on the phone so it
   opens with no signal. Cache first, so a dead zone never blocks it; when there
   is signal it fetches the page again in the background, and the next start
   uses the new one. The name changes with every build (71905ff084c8). */
var CACHE = 'takeoff-71905ff084c8';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if(url.origin !== self.location.origin) return;
  var key = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(key, { ignoreSearch:true }).then(function(hit){
      var fresh = fetch(e.request).then(function(r){
        if(r && r.ok && r.type === 'basic') c.put(key, r.clone());
        return r;
      }).catch(function(){ return hit; });
      return hit || fresh;
    });
  }));
});
