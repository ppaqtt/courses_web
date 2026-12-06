/**
 * 编程语言教程系统 - Service Worker
 * 支持离线访问和缓存管理
 */

const CACHE_NAME = 'tutorial-cache-v2';
const OFFLINE_PAGE = './offline.html';

const STATIC_ASSETS = [
    './',
    './programming-languages-tutorial.html',
    './tutorial-hub.html',
    './tutorial-style.css',
    './tutorial-features.css',
    './tutorial-extensions.css',
    './tutorial-advanced.css',
    './tutorial-common.js',
    './tutorial-extensions.js',
    './tutorial-advanced.js',
    './manifest.json',
    './offline.html',
    './language-versions.html',
    './rosetta-compare.html',
    './language-popularity.html',
    './data/language-versions.json',
    './data/rosetta.json',
    './data/language-popularity.json'
];

// 安装事件 - 预缓存静态资源
// 使用 allSettled，单个资源缺失不会导致整个安装失败
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => Promise.allSettled(
                STATIC_ASSETS.map((url) => cache.add(url))
            ))
            .then(() => self.skipWaiting())
    );
});

// 激活事件 - 清理旧缓存
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});

// 请求拦截 - 缓存优先，失败时回退离线页
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                if (cachedResponse) {
                    // 后台更新缓存，不阻塞响应
                    fetchAndUpdate(event.request);
                    return cachedResponse;
                }
                return fetchAndCache(event.request);
            })
            .catch(() => {
                if (event.request.mode === 'navigate') {
                    return caches.match(OFFLINE_PAGE);
                }
                return new Response('', { status: 504, statusText: 'Offline' });
            })
    );
});

// 从网络获取并缓存
async function fetchAndCache(request) {
    try {
        const response = await fetch(request);

        if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
        }

        const responseToCache = response.clone();
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, responseToCache);

        return response;
    } catch (error) {
        console.log('Fetch failed:', error);
        throw error;
    }
}

// 后台更新缓存
async function fetchAndUpdate(request) {
    try {
        const response = await fetch(request);
        if (!response || response.status !== 200) return;

        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response);
    } catch (error) {
        // 静默失败，不影响用户
        console.log('Background update failed:', error);
    }
}

// 消息处理 - 手动更新缓存
self.addEventListener('message', (event) => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }

    if (event.data === 'clearCache') {
        caches.delete(CACHE_NAME).then(() => {
            console.log('Cache cleared');
        });
    }
});

// 后台同步（用于离线时保存的数据）
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-progress') {
        event.waitUntil(syncProgress());
    }
});

async function syncProgress() {
    // 在实际应用中，这里会将离线数据同步到服务器
    console.log('Syncing offline progress...');
}

// 推送通知
self.addEventListener('push', (event) => {
    const options = {
        body: event.data?.text() || '该继续学习啦！',
        icon: './favicon.ico',
        badge: './badge.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            { action: 'open', title: '开始学习' },
            { action: 'close', title: '稍后' }
        ]
    };

    event.waitUntil(
        self.registration.showNotification('学习提醒', options)
    );
});

// 通知点击处理
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'open') {
        event.waitUntil(
            clients.openWindow('./tutorial-hub.html')
        );
    }
});
