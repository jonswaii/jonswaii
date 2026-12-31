// Writes the no-3D pages from config.js: /all/, one page per painting at /art/<slug>/, and sitemap.xml.
// The deploy runs this, so editing config.js is enough. To try it locally: node tools/pages.mjs
import fs from 'node:fs';
const S=new Function(fs.readFileSync('config.js','utf8')+';return SITE;')(),V=(fs.readFileSync('index.html','utf8').match(/config\.js\?v=(\w+)/)||[])[1]||'1',B='https://jonswaii.com';
const e=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const vid=u=>(String(u).match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)||[])[1];
const priced=a=>/^\$/.test(a.original||'');
const keys=Object.keys(S.art).filter(k=>S.art[k].slug).sort((a,b)=>(b===S.hero)-(a===S.hero)||priced(S.art[b])-priced(S.art[a])||a.localeCompare(b));
const og=a=>B+'/'+(/\.svg/.test(a.img)?a.img.replace(/\.svg.*/,'.jpg'):a.img.replace(/\?.*/,''));
const lo='$'+Math.min(...S.shop.sizes.map(s=>s[3]));
const page=({title,desc,url,img,cls,body,ld})=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><base href="/"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${B}${url}"><meta name="theme-color" content="#efe9e0">
<meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${B}${url}"><meta property="og:image" content="${e(img)}">
<meta name="twitter:card" content="summary_large_image">${ld?`\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>`:''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Permanent+Marker&family=Reenie+Beanie&family=Archivo+Black&display=swap" rel="stylesheet">
<link rel="stylesheet" href="building.css?v=${V}"><link rel="stylesheet" href="flat.css?v=${V}">
</head><body class="flat ${cls}" data-page="${e(url)}">
${body}
<footer class="f-foot"><p>Jon Swaii · Richmond, VA</p><nav aria-label="Elsewhere"><a href="https://www.instagram.com/jonswaii/">Instagram</a><a href="${e(S.spotify)}">Spotify</a><a href="${e(S.youtube)}">YouTube</a></nav></footer>
<dialog id="ask" aria-label="Message Jon"><button type="button" class="f-x" aria-label="Close">✕</button><p class="f-about"></p><h2>Talk to me.</h2>
<form novalidate><label>Your name<input name="name_" maxlength="60" autocomplete="name"></label><label>Number or email<input name="contact" maxlength="120" autocomplete="email"></label><label>What’s up?<textarea name="message" rows="3" maxlength="600"></textarea></label><button class="f-btn hot">Send it</button><p class="f-st" role="status"></p></form><p class="f-ok" hidden>Got it. I’ll hit you back personally.</p></dialog>
<script src="config.js?v=${V}"></script>${['prints','store','original','scrub','beats','look','flat','onair'].map(j=>`<script src="js/${j}.js?v=${V}"></script>`).join('')}
</body></html>
`;
const head=here=>`<header class="f-top"><a class="f-logo" href="/all/">Jon Swaii</a><a class="f-walk" href="/${here||''}">Walk the building</a></header>`;
const price=k=>`<span data-price="${k}">${priced(S.art[k])?e(S.art[k].original):'Ask for the price'}</span>`;
const card=k=>{const a=S.art[k];return `<li><a href="art/${a.slug}/"><img src="${e(a.img)}" alt="${e(a.title)}, painting by Jon Swaii" loading="lazy" width="1200" height="1600"><b>${e(a.title)}</b><span class="f-meta">${a.size?e(a.size)+' · ':''}${price(k)}</span></a></li>`;};
const out=(p,h)=>{fs.mkdirSync(p.replace(/\/[^/]*$/,''),{recursive:true});fs.writeFileSync(p,h);};

const vids=[...(S.videos||[])].filter(v=>vid(v.link));
out('all/index.html',page({title:'Jon Swaii: everything on one page',desc:'Paintings, prints, beats, unreleased music, clothes and videos by Jon Swaii. No walking, just the list.',url:'/all/',img:B+'/og.jpg',cls:'f-all',body:`${head()}
<nav class="f-jump" aria-label="On this page">${[['art','Paintings'],['prints','Prints'],['beats','Beats'],['vault','The Vault'],['clothes','Clothes'],['videos','Videos'],['rooms','Rooms'],['talk','Talk to me']].map(([i,n])=>`<a href="/all/#${i}">${n}</a>`).join('')}</nav>
<main>
<section id="art"><h1>Paintings</h1><p class="f-sub">Originals. One of one, made with fire on plywood. Framed, signed and ready to hang.</p><ul class="f-grid">${keys.map(card).join('')}</ul></section>
<section id="prints" class="f-row"><div><h2>Prints</h2><p>Printed to order and shipped to your door. From ${lo}.</p></div><button type="button" class="f-btn" data-do="print">Pick a print</button></section>
<section id="beats" class="f-row"><div><h2>Beats</h2><p>Hear them, lease them, or get in a session with me.</p></div><div class="f-btns"><button type="button" class="f-btn" data-do="beats">Hear the beats</button><button type="button" class="f-btn quiet" data-do="session">Request a session</button></div></section>
<section id="vault"><h2>The Vault</h2><p class="f-sub">${S.unreleased.length} unreleased songs. Not out anywhere.</p><div class="f-vault" id="vlist"></div></section>
<section id="clothes" class="f-row"><div><h2>Remarkable Nobody</h2><p>Hoodies and tees, printed to order.</p></div><button type="button" class="f-btn" data-do="clothes">See the clothes</button></section>
${vids.length?`<section id="videos"><h2>Videos</h2><ul class="f-vids">${vids.map(v=>`<li><a href="https://www.youtube.com/watch?v=${vid(v.link)}"><img src="https://i.ytimg.com/vi/${vid(v.link)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><b>${e(v.title==='Latest'?'Latest video':v.title)}</b></a></li>`).join('')}</ul></section>`:''}
<section id="rooms"><h2>Rooms</h2><p class="f-sub">These open in the 3D building, straight to the floor.</p><ul class="f-rooms">${[['gallery','2','Gallery'],['listen','3','Studio'],['theater','4','Movie theater'],['rn','5','Remarkable Nobody'],['apt','6','Jon’s apartment'],['auction','PH','Auction room'],['roof','R','The Sanctuary'],['cases','B','Cold Case']].map(([h,f,n])=>`<li><a href="/#${h}"><i>${f}</i>${n}</a></li>`).join('')}<li><a href="drops/"><i>↗</i>Art drop map</a></li><li><a href="resident/"><i>↗</i>Resident pass</a></li></ul></section>
<section id="talk" class="f-row"><div><h2>Talk to me</h2><p>Commissions, shows, videos, websites, or a question about a piece.</p></div><button type="button" class="f-btn hot" data-do="ask">Message Jon</button></section>
</main>
<div class="f-bar" id="vbar" hidden><button type="button" id="vpp" aria-label="Play">▶</button><div><b id="vnow"></b><div id="vscrub"></div></div></div>`}));

keys.forEach((k,i)=>{const a=S.art[k],n=S.art[keys[(i+1)%keys.length]],url=`/art/${a.slug}/`,buy=priced(a);
out(`art/${a.slug}/index.html`,page({title:`${a.title} · Jon Swaii`,desc:[a.medium,a.size,'One of one by Jon Swaii.'].filter(Boolean).join('. ').replace(/\.\./g,'.'),url,img:og(a),cls:'f-one',
ld:{'@context':'https://schema.org','@type':'VisualArtwork',name:a.title,creator:{'@type':'Person',name:'Jon Swaii'},artform:'Painting',artMedium:a.medium,dateCreated:a.year,image:og(a),url:B+url},
body:`${head('#'+k)}
<main><button type="button" class="f-pic" data-do="look" data-k="${k}" aria-label="Look closer"><img src="${e(a.img)}" alt="${e(a.title)}, painting by Jon Swaii" width="1200" height="1600"><span>Look closer</span></button>
<div class="f-info"><h1>${e(a.title)}</h1><p class="f-price">${price(k)}</p>
<button type="button" class="f-btn hot" id="buy" data-k="${k}" ${buy?'data-do="ask"':'data-do="ask"'} data-kind="original" data-p="${e(a.title)}">${buy?'Buy the original · '+e(a.original):'Ask for the price'}</button>
${a.print?`<button type="button" class="f-btn quiet" data-do="print" data-k="${k}">See a print on your wall · ${e(a.printSizes?a.prints:'from '+lo)}</button>`:''}
<dl><div><dt>Made with</dt><dd>${e(a.medium)}</dd></div>${a.size?`<div><dt>Size</dt><dd>${e(a.size)}</dd></div>`:''}<div><dt>Year</dt><dd>${e(a.year)}</dd></div><div><dt>How many</dt><dd>One. This is it.</dd></div><div><dt>Comes with</dt><dd>Framed and ready to hang. Signed by me, with a signed certificate you can check on this site.</dd></div></dl>
${a.desc?`<p class="f-story">${e(a.desc)}</p>`:''}
<details><summary>Pickup, shipping and payment</summary><p>Pay by card. Stripe handles it, I never see your number.</p><p>Pick it up from me in Richmond, or I ship it anywhere in the US. Shipping isn’t in the price. I send you the cost before it goes out, and if it doesn’t work for you, you get your money back.</p></details>
<div class="f-links"><button type="button" data-do="ask" data-kind="original" data-p="${e(a.title)}">Ask me about it</button><button type="button" id="copy" data-u="${B}${url}">Share it</button><a href="/#${k}">See it on the wall</a></div></div></main>
<nav class="f-next" aria-label="More paintings"><a href="/all/#art">All paintings</a><a href="art/${n.slug}/">Next: ${e(n.title)}</a></nav>`}));});
// the page behind Jon's NFC card. The card only ever points at /tap/, so change this and every card changes.
{const T=S.tap||{},k=S.art[T.piece]?T.piece:S.hero,a=S.art[k],t=S.unreleased.find(x=>x.title===T.song)||S.unreleased[0],more=keys.filter(q=>q!==k).slice(0,3);
out('tap/index.html',page({title:'Jon Swaii',desc:'I paint with fire and make music. Richmond, VA.',url:'/tap/',img:og(a),cls:'f-tap',body:`<main>
<a class="t-pic" href="art/${a.slug}/"><img src="${e(a.img)}" alt="${e(a.title)}, painting by Jon Swaii" width="1200" height="1600"></a>
<div class="t-in"><h1>Jon Swaii</h1><p>I paint with fire and make music in Richmond.</p>
<div class="t-two"><a class="f-btn hot" id="tsave" href="tap/jon-swaii.vcf?v=2">Save my contact</a><button type="button" class="f-btn" data-do="ask" data-p="Met you, tapped your card">Leave me yours</button></div>
<button type="button" class="t-play" id="tplay" data-src="${e(t.file)}" data-t="${e(t.title)}"><i aria-hidden="true">▶</i><span><b>${e(t.title)}</b>Not out anywhere. Play it.</span></button>
<h2>The paintings</h2><ul class="f-grid">${[k,...more].map(card).join('')}</ul>
<nav class="t-links" aria-label="More"><a href="/all/#art">Every painting</a><a href="/all/#vault">${S.unreleased.length} unreleased songs</a><a href="https://www.instagram.com/jonswaii/">Instagram</a><a href="/">Walk the building</a></nav></div></main>`}));}
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/','/all/','/live/',...keys.map(k=>`/art/${S.art[k].slug}/`),'/drops/'].map(u=>`<url><loc>${B}${u}</loc></url>`).join('')}</urlset>\n`);
console.log('pages:',keys.length+1);
