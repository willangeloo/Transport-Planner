// Shared bits for browser tests that run on a copy of the DEMO folder (made-up data):
// local copies of the CDN libraries, the mocked File System Access API and the start window.
const fs=require('fs'), path=require('path');
const libs={'leaflet.js':require.resolve('leaflet/dist/leaflet.js'),'leaflet.css':require.resolve('leaflet/dist/leaflet.css'),'xlsx.full.min.js':require.resolve('xlsx/dist/xlsx.full.min.js'),
  'pdf.min.js':require.resolve('pdfjs-dist/build/pdf.min.js'),'pdf.worker.min.js':require.resolve('pdfjs-dist/build/pdf.worker.min.js'),'pdf-lib.min.js':require.resolve('pdf-lib/dist/pdf-lib.min.js')};
const readTree=d=>Object.fromEntries(fs.readdirSync(d,{withFileTypes:true}).filter(e=>e.name!=='PLANS').map(e=>{ const q=path.join(d,e.name);
  return [e.name, e.isDirectory()?readTree(q):{b64:fs.readFileSync(q).toString('base64'),mod:Math.floor(fs.statSync(q).mtimeMs)}]; }));
const MOCK=`(()=>{ const keep=()=>{ if(window.__keepTree) window.__keepTree(); };   /* at every write, not only when the page closes: under load Chromium can give the next page an older sessionStorage */
  const b2u=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
  const fileH=(name,node,up)=>({kind:'file',name,async getFile(){ if(up&&up[name]!==node) throw new DOMException('gone','NotFoundError'); const data=node.b64!=null?b2u(node.b64):new TextEncoder().encode(node.text||''); return new File([data],name,{lastModified:node.mod||Date.now()}); },
    async createWritable(){ const parts=[]; return {async write(b){ parts.push(b); }, async close(){ const u8=new Uint8Array(await new Blob(parts).arrayBuffer()); node.text=new TextDecoder().decode(u8); let b=''; for(let i=0;i<u8.length;i+=0x8000) b+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000)); node.b64=btoa(b); node.mod=Date.now(); keep(); }}; }});
  const isFile=n=>n.b64!==undefined||n.text!==undefined;
  const dirH=(name,node)=>({kind:'directory',name,
    async *entries(){ if(window.__slow&&window.__slow[name]) await new Promise(r=>setTimeout(r,window.__slow[name])); for(const k of Object.keys(node)) if(!(window.__hide&&window.__hide(k,name))) yield [k, isFile(node[k])?fileH(k,node[k],node):dirH(k,node[k])]; },
    async *values(){ for await (const [,h] of this.entries()) yield h; },
    async getFileHandle(n,o){ if(!node[n]){ if(!(o&&o.create)) throw new DOMException('nf','NotFoundError'); node[n]={text:''}; } return fileH(n,node[n],node); },
    async getDirectoryHandle(n,o){ if(!node[n]){ if(!(o&&o.create)) throw new DOMException('nf','NotFoundError'); node[n]={}; } return dirH(n,node[n]); },
    async removeEntry(n){ delete node[n]; keep(); },
    async queryPermission(){ return 'granted'; }, async requestPermission(){ return 'granted'; }});
  window.__fl=(root,re)=>{ const out=[]; const walk=(o,p)=>Object.entries(o||{}).forEach(([k,v])=>{ if(!v||typeof v!=='object') return; if(isFile(v)){ if((re||/\\.json$/).test(k)) out.push({f:k,path:p+k,dir:o,node:v}); } else walk(v,p+k+'/'); }); walk(root,''); return out; };   // v0.13.20: every file below a folder, year folders or not
  window.showDirectoryPicker=async()=>dirH('Route_planning',window.__TREE); window.showSaveFilePicker=undefined; })();`;
// a browser context that serves the libraries locally, blocks everything else and holds the demo folder
async function demoContext(browser, demoDir, opts){
  const c=await browser.newContext(Object.assign({viewport:{width:1360,height:800},acceptDownloads:true},opts||{}));
  await c.route('**/*',r=>{ const u=r.request().url(); if(u.startsWith('file:')) return r.continue(); const k=Object.keys(libs).find(k=>u.endsWith('/'+k)); return k?r.fulfill({path:libs[k]}):r.abort(); });
  // the folder of each page is kept here, in Node: under load Chromium can give the next page an OLDER sessionStorage (files saved just before a reload were lost). Read back with a synchronous request.
  const first=JSON.stringify(readTree(demoDir)), trees=new WeakMap();
  await c.exposeBinding('__treeKeep',(src,j)=>{ trees.set(src.page,j); });
  await c.route('http://tree.test/**',r=>{ let j=first; try{ j=trees.get(r.request().frame().page())||first; }catch(e){} return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:j}); });
  await c.addInitScript(()=>{ if(location.protocol!=='file:') return; const x=new XMLHttpRequest(); x.open('GET','http://tree.test/tree.json',false); x.send(); window.__TREE=JSON.parse(x.responseText);
    window.__keepTree=()=>{ window.__treeKeep(JSON.stringify(window.__TREE)); }; window.addEventListener('beforeunload',window.__keepTree); });
  await c.addInitScript(MOCK);
  return c;
}
// goes through the start window as `name` (links the folder when asked; the app may reload once)
async function enter(p, name, opts){ const keep=!!(opts&&opts.keepStart);
  const done=()=>p.evaluate(n=>{ const b=document.getElementById('userBtn'); return !!b && b.textContent.includes(n) && !document.body.classList.contains('gated'); },name).catch(()=>false);
  const settled=async()=>{ if(!(await done())) return false; if(keep && await p.isVisible('#modal [data-act=sskip]').catch(()=>false)) return true; if(await p.isVisible('#modal [data-act=dgo]').catch(()=>false) || await p.isVisible('#modal [data-act=sskip]').catch(()=>false)) return false; await p.waitForTimeout(1200); if(await p.waitForSelector('#modal [data-act=dgo], #modal [data-act=sskip]',{timeout:5000}).then(()=>true).catch(()=>false)) return keep && await p.isVisible('#modal [data-act=sskip]').catch(()=>false); return await done(); };
  for(let i=0;i<40 && !(await settled());i++){
    if(await p.isVisible('#modal [data-act=sskip]').catch(()=>false)) await p.click('#modal [data-act=sskip]').catch(()=>{});   // start window: load a plan / new week
    else if(await p.isVisible('#modal [data-act=dgo]').catch(()=>false)) await p.click('#modal [data-act=dgo]').catch(()=>{});   // master data & reports window
    else if(await p.isVisible('#modal [data-act=allow]').catch(()=>false)) await p.click('#modal [data-act=allow]').catch(()=>{});   // access to the remembered company folder   // master data & reports window
    else if(await p.isVisible('#modal [data-act=link]').catch(()=>false)) await Promise.all([p.waitForEvent('load',{timeout:4000}).catch(()=>null), p.click('#modal [data-act=link]').catch(()=>{})]);
    else if(await p.isVisible(`#modal [data-act="u:${name}"]`).catch(()=>false)) await p.click(`#modal [data-act="u:${name}"]`).catch(()=>{});
    else if(await p.isVisible('#modal [data-act=go]').catch(()=>false)) await Promise.all([p.waitForEvent('load',{timeout:4000}).catch(()=>null), p.click('#modal [data-act=go]').catch(()=>{})]);
    await p.waitForTimeout(300); }
  const okIn=await done();
  // v0.12.7: the checks were written in the week of 9–13 Nov 2026 — “today” is fixed (after login: fixing it before breaks the start window) so they don't depend on the real date
  if(okIn && !(opts&&opts.realClock)) await p.clock.setFixedTime(new Date('2026-11-12T09:00:00')).catch(()=>{});
  return okIn;
}
// v0.13.14: Options opens with every section folded; the tests unfold them all (one click at a time: each click redraws the page)
async function optOpen(p){ for(let i=0;i<60;i++){ const n=await p.evaluate(()=>{ const e=[...document.querySelectorAll('#tab-options [data-optfold]')].find(x=>(x.querySelector('.optcar')||{}).textContent==='›'); if(e) e.click(); return !!e; }); if(!n) break; } await usersOpen(p); }
// v0.13.14: the working-file line moved into the company balloon; the Open plan button left the header (Files › Saved Plans)
async function lineTxt(p){ const open=await p.evaluate(()=>!document.getElementById('repPanel').hidden); if(!open) await p.$eval('#coName',e=>e.click()); const t=await p.textContent('#lineage'); if(!open) await p.$eval('#coName',e=>e.click()); return t; }
// v0.13.15: a plan opens straight away (only unsaved changes ask first): click Open plan, confirm if asked, wait for the reload; returns the toast that says what was opened
async function openSelPlan(p){ let t='';
  await Promise.all([p.waitForEvent('load',{timeout:15000}).catch(()=>null),(async()=>{ await p.click('#fbOk'); await p.waitForTimeout(700); if(await p.isVisible('#modal [data-act=ok]').catch(()=>false)) await p.click('#modal [data-act=ok]').catch(()=>{}); })()]);
  await p.waitForFunction(()=>/Opened/.test((document.getElementById('toast')||{}).textContent||''),null,{timeout:12000}).then(async()=>{ t=await p.textContent('#toast'); }).catch(()=>{}); return t; }
// v0.13.15: All needs Multi-days on (the switch is shared by Uplift, Resources and Summary)
async function allDays(p, box){ box=box||'#dbRep'; await p.waitForSelector(box+' [data-dbmulti]'); if(!(await p.$eval(box+' [data-dbmulti]',e=>e.classList.contains('on')))) await p.click(box+' [data-dbmulti]'); await p.click(box+' [data-dball]'); }
// v0.13.15: Options › Users configuration has one sub-section per group: open them all
async function usersOpen(p){ for(let i=0;i<8;i++){ const n=await p.evaluate(()=>{ const e=[...document.querySelectorAll('#tab-options [data-act^="ug:"]')].find(x=>x.getAttribute('aria-expanded')!=='true'); if(e) e.click(); return !!e; }); if(!n) break; await p.waitForTimeout(50); } }
async function openPlans(p){ await p.$eval('#reportsBtn',e=>e.click()); await p.waitForSelector('#modal [data-act="m:plan"]'); await p.$eval('#modal [data-act="m:plan"]',e=>e.click()); await p.waitForSelector('#modal .fbtab.on[data-act="m:plan"]'); }
module.exports={openSelPlan, allDays, usersOpen, libs, readTree, MOCK, demoContext, enter, optOpen, lineTxt, openPlans};
