/* Layout gate for the portfolio site: five viewports, touch emulation on, and
   measurements that describe what a player actually sees rather than what the CSS
   claims. Screenshots land next to the numbers so a green run can still be read. */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const OUT = process.env.OUT || '/tmp/upstate/site-viewports';
const UDD = path.join(os.tmpdir(), 'site-vp-chrome');
const PORT = 9392;
fs.rmSync(UDD, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${UDD}`, '--no-first-run', '--disable-gpu', '--mute-audio', 'about:blank'],
  { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');

const VIEWPORTS = [
  { name: 'desktop', w: 1440, h: 900, mobile: false, ua: null },
  { name: 'tablet-landscape', w: 1024, h: 768, mobile: false, ua: null },
  { name: 'phone-portrait', w: 390, h: 844, mobile: true, ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' },
  { name: 'phone-landscape', w: 844, h: 390, mobile: true, ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' },
  { name: 'phone-small', w: 360, h: 640, mobile: true, ua: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' },
];

(async () => {
  let t = null;
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' }); t = await r.json(); if (t.webSocketDebuggerUrl) break; } catch (e) {}
    await sleep(250);
  }
  if (!t) throw new Error('chrome bulunamadi');

  const errors = [];
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise(res => ws.addEventListener('open', res));
  let id = 0; const pending = new Map();
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errors.push('EXC: ' + (d.exception && d.exception.description ? d.exception.description.split('\n')[0] : d.text));
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push('console: ' + m.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 140));
    }
  });
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
    const inner = r && r.result ? r.result : {};
    if (inner.exceptionDetails) {
      const e = inner.exceptionDetails;
      errors.push('EVAL: ' + (e.exception ? (e.exception.description || e.exception.value || '').split('\n')[0] : e.text));
      return null;
    }
    return inner.result ? inner.result.value : null;
  };

  await send('Page.enable'); await send('Runtime.enable');

  for (const vp of VIEWPORTS) {
    await send('Emulation.setTouchEmulationEnabled', { enabled: vp.mobile, maxTouchPoints: vp.mobile ? 5 : 0 });
    await send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 2, mobile: vp.mobile });
    if (vp.ua) await send('Network.setUserAgentOverride', { userAgent: vp.ua, platform: vp.mobile ? 'iPhone' : 'MacIntel' });
    await send('Page.navigate', { url: PAGE });
    const VP = vp.name;
    await sleep(1200);

    await send('Page.captureScreenshot', { format: 'png' }).then(s =>
      fs.writeFileSync(`${OUT}/${vp.name}-top.png`, Buffer.from(s.result.data, 'base64')));

    const geo = await ev(`(function(){
      var de=document.documentElement;
      /* Anything sticking out past the right edge is the usual cause of a phone
         page that pans sideways; report the worst offender, not just the count. */
      var spill=[];
      document.querySelectorAll('body *').forEach(function(el){
        var r=el.getBoundingClientRect();
        if(r.width>0 && r.right>window.innerWidth+1){
          spill.push((el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(el.className&&typeof el.className==='string'?'.'+el.className.trim().split(/\\s+/).join('.'):''))+' right+'+Math.round(r.right-window.innerWidth));
        }
      });
      /* A card title link is a 22px box whose ::after is stretched over the whole
         card, so the box is not the target. Measure the pseudo-element's containing
         block instead, or the gate reports a hit area the user never has to find. */
      var tiny=[];
      document.querySelectorAll('a,button').forEach(function(el){
        var r=el.getBoundingClientRect();
        if(r.width===0||r.height===0) return;
        var after=getComputedStyle(el,'::after');
        if(after && after.position==='absolute' && after.content!=='none'){
          var host=el.offsetParent;
          if(host) r=host.getBoundingClientRect();
        }
        if(Math.min(r.width,r.height)<44) tiny.push((el.textContent||'').trim().slice(0,18)+'|'+Math.round(r.width)+'x'+Math.round(r.height));
      });
      var small=[];
      document.querySelectorAll('p,li,a,button,dd,dt,h1,h2,h3').forEach(function(el){
        if(!el.textContent||!el.textContent.trim()) return;
        var fs=parseFloat(getComputedStyle(el).fontSize);
        if(fs<12.5) small.push(el.tagName.toLowerCase()+':'+fs.toFixed(1));
      });
      return JSON.stringify({
        overflowX: de.scrollWidth-window.innerWidth,
        docH: de.scrollHeight, vh: window.innerHeight,
        coarse: matchMedia('(pointer:coarse)').matches,
        spill: spill.slice(0,4), tiny: tiny.slice(0,6), small: small.slice(0,6)
      });
    })()`);

    /* The two games are the point of the page: they have to be reachable and the
       button has to say "play", not "read the repo". */
    const links = await ev(`(function(){
      var out=[];
      document.querySelectorAll('a').forEach(function(a){
        var txt=(a.textContent||'').trim().replace(/\\s+/g,' ');
        var href=a.getAttribute('href')||'';
        if(/lamplight|keyring|cafe-rush|cafe\\/.rush|itch\\.io/i.test(href+' '+txt)) out.push(txt.slice(0,42)+' -> '+href.slice(0,72));
      });
      return JSON.stringify(out);
    })()`);

    /* The card restructure is invisible in a hero shot: scroll to the grid, capture
       it, and check that the play pill and the source link are genuinely different
       targets rather than one anchor wearing two faces. */
    await ev(`document.getElementById('work').scrollIntoView()`);
    await sleep(500);
    await send('Page.captureScreenshot', { format: 'png' }).then(sh =>
      fs.writeFileSync(`${OUT}/${VP}-work.png`, Buffer.from(sh.result.data, 'base64')));
    const cards = await ev(`(function(){
      var cs=[].slice.call(document.querySelectorAll('.card'));
      var live=cs.filter(function(c){var b=c.querySelector('a.badge'),t=c.querySelector('h3 a');return b&&t&&b.getAttribute('href')!==t.getAttribute('href')}).length;
      var nested=0; cs.forEach(function(c){ if(c.querySelector('a a')) nested++; });
      var badHref=cs.filter(function(c){var b=c.querySelector('a.badge');return b&&(b.getAttribute('href')||'').indexOf('https://')!==0}).length;
      return JSON.stringify({cards:cs.length, live:live, nested:nested, badHref:badHref,
        labels:cs.map(function(c){var b=c.querySelector('a.badge');return b?b.textContent.trim():'-'}).join(','),
        small:cs.filter(function(c){return c.getBoundingClientRect().height<44}).length});
    })()`);
    console.log(vp.name.padEnd(16), 'cards', cards);

    /* Three of the pill labels are new dictionary keys; a missing TR entry falls back
       to the English word inside an otherwise Turkish page, which no other check sees. */
    await ev(`document.getElementById('lang').click()`);
    await sleep(400);
    const tr = await ev(`(function(){
      var cs=[].slice.call(document.querySelectorAll('.card a.badge')).map(function(b){return b.textContent.trim()});
      return JSON.stringify({labels:cs.join(','), kicker:(document.querySelector('.kicker')||{}).textContent||'',
        lang:document.documentElement.lang, nav:(document.querySelector('.nav-links a')||{}).textContent||''});
    })()`);
    await ev(`document.getElementById('lang').click()`);
    await sleep(300);
    console.log(vp.name.padEnd(16), 'tr', tr);
    const T = JSON.parse(tr || '{}');
    if (!/Oyna/.test(T.labels || '')) errors.push(vp.name + ' TR-PILL: ' + tr);
    if (T.lang !== 'tr') errors.push(vp.name + ' TR-LANG: ' + tr);

    console.log(vp.name.padEnd(16), geo);
    console.log(vp.name.padEnd(16), 'links', links);

    /* The hero pill is the loudest link on the page; it must point at the newest
       playable rather than a game the visitor met two sections ago. */
    const hero = await ev(`(function(){var a=document.querySelector('.cta a.primary');
      return JSON.stringify({txt:(a.textContent||'').trim(),href:a.getAttribute('href')});})()`);
    const H = JSON.parse(hero || '{}');
    if (!/KEYRING/.test(H.txt || '')) errors.push(vp.name + ' HERO-CTA-LABEL: ' + hero);
    if (!/keyring/.test(H.href || '')) errors.push(vp.name + ' HERO-CTA-HREF: ' + hero);

    const D = JSON.parse(cards || '{}');
    if (D.cards < 6) errors.push(vp.name + ' CARDS: ' + cards);
    if (D.nested) errors.push(vp.name + ' NESTED-ANCHORS: ' + cards);
    if (D.badHref) errors.push(vp.name + ' BAD-LIVE-HREF: ' + cards);
    if (!/Play|Oyna/.test(D.labels || '')) errors.push(vp.name + ' NO-PLAY-PILL: ' + cards);
    if (D.live !== 5) errors.push(vp.name + ' LIVE-LINKS: ' + cards);

    const G = JSON.parse(geo || '{}');
    if (G.overflowX > 0) errors.push(vp.name + ' OVERFLOW-X: ' + G.overflowX + ' ' + JSON.stringify(G.spill));
    if (vp.mobile && G.tiny && G.tiny.length) errors.push(vp.name + ' TAP: ' + JSON.stringify(G.tiny));
    if (G.small && G.small.length) errors.push(vp.name + ' TYPE: ' + JSON.stringify(G.small));
    const L = JSON.parse(links || '[]');
    if (!L.some(x => /play|oyna/i.test(x))) errors.push(vp.name + ' NO-PLAY-LINK: ' + links);
  }

  console.log('HATALAR:', errors.length ? errors.join(' ;; ') : 'yok');
  ws.close(); chrome.kill();
  process.exit(0);
})().catch(e => { console.error('FAIL', e.message); chrome.kill(); process.exit(1); });
