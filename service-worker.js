// ============================================================
// SERVICE WORKER — Diário da Dor
// O que é: um arquivo que roda em segundo plano no navegador
// e permite que o app FUNCIONE OFFLINE depois de aberto a 1ª vez.
// É o que transforma seu HTML em um "app de verdade" instalável.
// ============================================================

const NOME_CACHE = 'diario-dor-v1';

// Lista de arquivos que o app precisa para funcionar offline
const ARQUIVOS_PARA_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icone.svg',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];

// Quando o service worker é INSTALADO, ele guarda os arquivos em cache
self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(NOME_CACHE).then(function(cache) {
      console.log('[SW] Guardando arquivos em cache...');
      return cache.addAll(ARQUIVOS_PARA_CACHE).catch(function(err) {
        console.log('[SW] Aviso: alguns arquivos não foram cacheados:', err);
      });
    })
  );
  self.skipWaiting();
});

// Quando o service worker é ATIVADO, limpa caches antigos
self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(chaves) {
      return Promise.all(
        chaves.map(function(chave) {
          if (chave !== NOME_CACHE) {
            console.log('[SW] Removendo cache antigo:', chave);
            return caches.delete(chave);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Quando o app pede QUALQUER COISA, o SW responde:
// 1) Se está no cache → devolve do cache (rápido, funciona offline)
// 2) Se não está → busca da internet e salva no cache pra próxima vez
self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request).then(function(resposta) {
      if (resposta) return resposta;
      return fetch(event.request).then(function(respostaRede) {
        // Só cacheia respostas válidas
        if (respostaRede && respostaRede.status === 200) {
          const copia = respostaRede.clone();
          caches.open(NOME_CACHE).then(function(cache) {
            cache.put(event.request, copia);
          });
        }
        return respostaRede;
      }).catch(function() {
        // Se não tem internet e o arquivo não está em cache, mostra a página principal
        return caches.match('./index.html');
      });
    })
  );
});
