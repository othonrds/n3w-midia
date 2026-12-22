// sw mínimo: só existe para o "Instalar app" do Android aparecer. Não guarda nada em cache.
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){});
