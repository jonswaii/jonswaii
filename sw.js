// Only here so Jon's phone can get doorbell alerts. It doesn't cache or touch any page.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json();}catch(x){}e.waitUntil(self.registration.showNotification(d.title||'jonswaii.com',{body:d.body||'',icon:'/art/door-192.png',badge:'/art/door-192.png',tag:d.urgent?'door':undefined,renotify:!!d.urgent,requireInteraction:!!d.urgent,vibrate:d.urgent?[300,120,300,120,600]:[200],data:{url:d.url||'/admin.html'}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data.url,self.location.origin);if(u.origin!==self.location.origin)return;e.waitUntil(self.clients.matchAll({type:'window'}).then(async w=>{for(const c of w)if('navigate' in c)try{await c.navigate(u.href);return c.focus();}catch(x){}return self.clients.openWindow(u.href);}));});
