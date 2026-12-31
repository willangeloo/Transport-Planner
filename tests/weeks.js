// v0.13.19.1: week numbers across the year change (29.12.2026 – 11.01.2027) and Options › Week numbers. Invented data only.
//   node weeks.js "<Route Planner.html>" <demo folder made by demo/make-demo.js>
const {chromium}=require('playwright'); const path=require('path'), fs=require('fs'), os=require('os'); const {demoContext, enter, openPlans}=require('./lib/harness');
const APP=path.resolve(process.argv[2]||path.join(__dirname,'..','Route Planner.html')), SRC=path.resolve(process.argv[3]);
const ok=(c,m)=>{ console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1; };
const demoWith=(weekOne)=>{ const d=fs.mkdtempSync(path.join(os.tmpdir(),'rp-weeks-')); fs.cpSync(SRC,d,{recursive:true}); const md=path.join(d,'MASTER_DATA'); const uf=path.join(md,fs.readdirSync(md).find(f=>/\.json$/.test(f)));
  const j=JSON.parse(fs.readFileSync(uf)); j.users.push({name:'Dana',role:'DEV',path:j.users[0].path}); j.podGroups=[{name:'Kept group',ships:['91000009']}]; if(weekOne) j.weekOne=weekOne; fs.writeFileSync(uf,JSON.stringify(j,null,2)); return d; };
const cfg=p=>p.evaluate(()=>{ const m=window.__TREE.MASTER_DATA, k=Object.keys(m).find(x=>/\.json$/.test(x)), n=m[k]; return JSON.parse(n.text||new TextDecoder().decode(Uint8Array.from(atob(n.b64),c=>c.charCodeAt(0)))); });
const light=async p=>{ await p.evaluate(()=>__rpRepo.check()); await p.waitForTimeout(350); return p.getAttribute('#saveSt','class'); };
const at=(p,t)=>p.clock.setFixedTime(new Date(t));
const no=(p,...ds)=>p.evaluate(ds=>ds.map(d=>__rpRepo.wk.no(d)).join(),ds);
// a plan with one open day, saved in the repository at the time `t`
async function savedPlan(p, who, day, t){
  await p.evaluate(day=>{ const k='routePlannerBeta.v082.state', s=JSON.parse(localStorage.getItem(k)||'{}'); s.days=[day]; localStorage.setItem(k,JSON.stringify(s)); },day); await p.reload(); await enter(p,who); await at(p,t);
  await p.click('#saveBtn'); await p.waitForSelector('#modal [data-act=json]'); await p.click('#modal [data-act=json]'); await p.waitForTimeout(500); if(await p.$('#repoMain')) await p.click('#repoMain'); await p.waitForTimeout(700); }
const put=(p,wk,name,min)=>p.evaluate(([wk,name,min])=>{ const P=window.__TREE.PLANS=window.__TREE.PLANS||{}; (P[wk]=P[wk]||{})[name]={text:'{}',mod:Date.now()+min*60000}; },[wk,name,min]);
const drop=(p,wk,name)=>p.evaluate(([wk,name])=>{ delete window.__TREE.PLANS[wk][name]; },[wk,name]);
(async()=>{
  const b=await chromium.launch(), errs=[]; const open=async(who,w1,opt)=>{ const c=await demoContext(b,demoWith(w1),opt); const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto('file://'+APP); ok(await enter(p,who),who+' is in'+(w1?' (week 1 of 2027 = 28/12/2026)':' (no week set: ISO)')); return p; };
  // ---------- 1. nothing set: ISO numbers, and the red light across the year change ----------
  { const p=await open('Alex');
    ok(await no(p,'2026-01-01','2026-11-12','2026-12-27','2026-12-28','2027-01-03','2027-01-04','2027-01-11')==='1,46,52,53,53,1,2','no setting: the usual (ISO) week numbers, 28.12 = week 53 and 04.01 = week 1');
    await at(p,'2027-01-05T09:00:00'); await savedPlan(p,'Alex','2026-12-31','2027-01-05T09:00:00');
    ok(await p.evaluate(()=>Object.keys(window.__TREE.PLANS).join()+'/'+Object.keys(window.__TREE.PLANS['2026']||{}).join())==='2026/week_53','v0.13.20: the plan of 31.12 is saved in PLANS/2026/week_53');
    await p.evaluate(()=>{ ['week_50','week_51','week_52'].forEach(w=>window.__TREE.PLANS[w]={'old.json':{text:'{}',mod:Date.parse('2026-12-10')}}); });
    ok(/ok/.test(await light(p)),'folders 50 to 53: green');
    for(const [w,t] of [['week_01','this week'],['week_02','next week'],['week_04','three weeks ahead'],['week_53','last week']]){ await put(p,w,'new.json',5); ok(/bad/.test(await light(p)),`5 January: a newer plan in ${w} (${t}) turns the light red`); await drop(p,w,'new.json'); }
    ok(/ok/.test(await light(p)),'… and green again without it');
    await at(p,'2026-12-29T09:00:00'); await put(p,'week_01','ahead.json',20000); ok(/bad/.test(await light(p)),'29 December: a newer plan already in week_01 turns the light red'); await drop(p,'week_01','ahead.json');
    ok(await p.evaluate(()=>__rpRepo.wk.sort([50,1,53,52,2]).join())==='2,1,53,52,50','weeks are listed newest first across the year change: 2, 1, 53, 52, 50');
    await at(p,'2026-10-05T09:00:00'); ok(await p.evaluate(()=>__rpRepo.wk.sort([36,40,38,39]).join())==='40,39,38,36','… and as before during the year');
    await at(p,'2027-01-05T09:00:00'); ok(await p.evaluate(()=>[__rpRepo.wk.date(53,0),__rpRepo.wk.date(1,1)].join())==='2026-12-28,2027-01-05','week folder + weekday give the right date: week_53 Mon = 28.12.2026, week_01 Tue = 05.01.2027');
    ok(!('weekOne' in await cfg(p)),'the company file has no weekOne key when nothing was set'); await p.context().close(); }
  // ---------- 2. the setting: 28/12/2026 is week 1 of 2027 ----------
  { const p=await open('Alex'); await at(p,'2026-12-29T09:00:00'); await savedPlan(p,'Alex','2026-12-31','2026-12-29T09:00:00');
    ok(await p.evaluate(()=>Object.keys(window.__TREE.PLANS['2026']||{}).join())==='week_53','before the setting: the plan of this week is in 2026/week_53');
    await p.evaluate(()=>{ window.__TREE.REPORTS.week_53={'DIPS_Plan_Tue.xlsx':window.__TREE.REPORTS.week_46['DIPS_Plan_Tue.xlsx']}; });
    await p.click('nav [data-tab=options]'); await p.click('[data-optfold=weeks]'); const T=(await p.textContent('#wk1Tbl')).replace(/\s+/g,' ');
    ok(/2027/.test(T)&&/Mon 28\/12\/2026/.test(T)&&/Mon 04\/01\/2027 \(standard\)/.test(T),'Options › Week numbers (Master): 2027 = Mon 28/12/2026 or Mon 04/01/2027 (standard)');
    ok(await p.$eval('[data-wk1="2027"][value="2027-01-04"]',e=>e.checked),'… the standard one is selected at first');
    await p.check('[data-wk1="2027"][value="2026-12-28"]'); await p.click('[data-opt=wk1save]'); await p.waitForTimeout(700);
    let j=await cfg(p); ok(JSON.stringify(j.weekOne)==='{"2027":"2026-12-28"}'&&j.podGroups[0].name==='Kept group','saved in the company file (weekOne), the rest of the file is kept');
    ok(await no(p,'2026-12-21','2026-12-28','2026-12-29','2027-01-03','2027-01-04','2027-12-27')==='52,1,1,1,2,53','21.12 = week 52, 28.12 to 03.01 = week 1, 04.01 = week 2: no week 53 in 2026');
    ok(await p.$eval('#pDay',e=>[...e.querySelectorAll('optgroup')].map(o=>o.label.replace(/ · sample/,'')).join())==='Week 1 · 2027','the day list says Week 1 · 2027 for 31.12 at once');
    ok(!(await p.$eval('#opt-weeks .optbody',e=>e.hidden)),'… and the section stays open after saving');
    await p.evaluate(()=>window.__rpNav.show('plan')); await p.waitForTimeout(200); { const w=await p.$$eval('#dbPlan .ds-wk',x=>x.map(e=>e.textContent.trim())); ok(w.includes('1')&&!w.includes('53'),'the day box shows week 1, not 53 ('+w.join()+')'); }
    ok(/ok/.test(await light(p)),'the light is still green after the change');
    await put(p,'week_53','other.json',5); ok(/bad/.test(await light(p)),'a newer plan in the old week_53 folder still turns the light red'); await drop(p,'week_53','other.json');
    await put(p,'week_01','other.json',5); ok(/bad/.test(await light(p)),'… and one in week_01 too'); await drop(p,'week_01','other.json'); await light(p);
    await p.click('#reportsBtn'); await p.waitForSelector('#modal [data-act="m:data"]'); await p.click('#modal [data-act="m:data"]'); { const c=await p.textContent('#modal .chips:has([data-act^="w:"])'); ok(/Week 1(?!\d)/.test(c)&&!/Week 53/.test(c)&&!!(await p.$('input[value="REPORTS/week_53/DIPS_Plan_Tue.xlsx"]')),'Files: a report already in week_53 is listed under Week 1'); }
    await p.click('#modal [data-act="m:plan"]'); await p.waitForTimeout(200); ok(!!(await p.$('#modal input[value^="PLANS/2026/week_53/"]')),'Files › Saved Plans: the plan in week_53 is listed under Week 1'); await p.click('#modal [data-act=close]');
    await at(p,'2026-12-29T10:00:00'); await p.click('#saveBtn'); await p.waitForSelector('#modal [data-act=json]'); await p.click('#modal [data-act=json]'); await p.waitForTimeout(900);
    ok(await p.evaluate(()=>Object.keys((window.__TREE.PLANS['2027']||{}).week_01||{}).some(n=>/^2026-12-29_10\.00/.test(n))),'the next save goes to PLANS/2027/week_01 (the year of the week, not of the day)');
    // a snapshot carries the numbering
    await p.click('#saveBtn'); await p.waitForSelector('#modal [data-svt=snap]'); await p.click('#modal [data-svt=snap]'); await p.waitForSelector('#svSnap'); await p.check('#sdPlan'); await p.click('[data-sdall]'); await p.click('#svSnap'); await p.waitForTimeout(900);
    { const h=await p.evaluate(()=>{ const w=window.__TREE.PLANS['2027'].week_01, k=Object.keys(w).find(n=>/\.html$/.test(n)); return k&&w[k].text; }); const f=path.join(os.tmpdir(),'rp-weeks-snap-'+Date.now()+'.html'); fs.writeFileSync(f,h||''); const s=await p.context().newPage(); s.on('pageerror',e=>errs.push(e.message)); await s.goto('file://'+f); await s.waitForTimeout(800);
      ok(await no(s,'2026-12-28')==='1','a snapshot keeps the week numbers of the company'); await s.close(); fs.unlinkSync(f); }
    // after a reload, and after other changes of the company file
    await p.reload(); await enter(p,'Alex'); await at(p,'2026-12-29T10:05:00'); ok(await no(p,'2026-12-28')==='1','after opening the HUB again: still week 1');
    await p.click('nav [data-tab=options]'); await p.click('[data-optfold=users]'); await p.waitForSelector('#opt-users [data-act=save]'); await p.click('#opt-users [data-act=save]'); await p.waitForTimeout(700);
    ok(JSON.stringify((await cfg(p)).weekOne)==='{"2027":"2026-12-28"}'&&await no(p,'2026-12-28')==='1','saving the users keeps the setting');
    await p.click('[data-optfold=podg]'); await p.fill('#optEmpt','EMP1'); await p.click('[data-opt=emptsave]'); await p.waitForTimeout(600); j=await cfg(p); ok(j.emptiesCodes&&JSON.stringify(j.weekOne)==='{"2027":"2026-12-28"}','saving another option keeps the setting');
    // someone else set another year meanwhile: not written over
    await p.evaluate(()=>{ const m=window.__TREE.MASTER_DATA, k=Object.keys(m).find(x=>/\.json$/.test(x)), j=JSON.parse(m[k].text); j.weekOne={2027:'2027-01-04',2028:'2027-12-27'}; m[k].text=JSON.stringify(j); m[k].b64=btoa(unescape(encodeURIComponent(m[k].text))); });
    await p.fill('#optEmpt','EMP2'); await p.click('[data-opt=emptsave]'); await p.waitForTimeout(600); j=await cfg(p); ok(JSON.stringify(j.weekOne)==='{"2027":"2027-01-04","2028":"2027-12-27"}'&&j.emptiesCodes[0]==='EMP2'&&await no(p,'2026-12-28')==='53','a change made by someone else meanwhile is kept, and followed');
    // back again by hand
    if(!(await p.isVisible('#wk1Tbl'))) await p.click('[data-optfold=weeks]'); await p.check('[data-wk1="2027"][value="2026-12-28"]'); await p.click('[data-opt=wk1save]'); await p.waitForTimeout(600); ok(await no(p,'2026-12-28')==='1','it can be changed again');
    await p.evaluate(()=>{ window.__mk=window.__TREE.MASTER_DATA; delete window.__TREE.MASTER_DATA; }); await p.check('[data-wk1="2027"][value="2027-01-04"]'); await p.click('[data-opt=wk1save]'); await p.waitForTimeout(400);
    ok(/Could not save the company file/.test(await p.textContent('#toast'))&&await no(p,'2026-12-28')==='1','the file can’t be written: a message, and nothing changes'); await p.evaluate(()=>{ window.__TREE.MASTER_DATA=window.__mk; });
    await p.context().close(); }
  // ---------- 3. loaded with the company file, other roles, wrong values ----------
  { const p=await open('Casey',{2027:'2026-12-28',2026:'2026-01-06',abc:'x'}); ok(await no(p,'2026-12-28','2027-01-04','2026-01-05')==='1,2,2','User: the numbers follow the company file; a wrong value in it is ignored');
    await p.click('nav [data-tab=options]'); ok(!(await p.$('#opt-weeks')),'User: no Week numbers section'); await p.context().close(); }
  { const p=await open('Sam',{2027:'2026-12-28'}); await p.click('nav [data-tab=options]'); ok(!(await p.$('#opt-weeks'))&&await no(p,'2026-12-28')==='1','Manager: no Week numbers section'); await p.context().close(); }
  { const p=await open('Dana'); await p.click('nav [data-tab=options]'); ok(!!(await p.$('#opt-weeks'))&&await p.$eval('.optsec:last-child',e=>e.id)==='opt-theme','Dev: Week numbers is there (Themes stays last)'); await p.context().close(); }
  // ---------- 4. v0.13.20.1: a plan just saved is always listed in Files › Saved Plans ----------
  { const p=await open('Dana'); const now='2026-12-31T10:00:00', view=()=>p.$eval('#modal',m=>({chips:[...m.querySelectorAll('.chips .chip')].map(x=>(x.classList.contains('on')?'*':'')+x.textContent.trim()).join('|'), n:m.querySelectorAll('input[name=fb]').length, late:/not in the folder list yet/.test(m.textContent), txt:[...m.querySelectorAll('input[name=fb]')].map(i=>i.value).join()})), shut=()=>p.click('#modal [data-act=close]');
    const next=async day=>{ await p.evaluate(day=>{ localStorage.removeItem('routePlannerBeta.v082.saved'); const k='routePlannerBeta.v082.state', s=JSON.parse(localStorage.getItem(k)||'{}'); s.days=[day]; localStorage.setItem(k,JSON.stringify(s)); },day); await p.reload(); await enter(p,'Dana'); await at(p,now); };
    const save=async(btn)=>{ await p.click('#saveBtn'); await p.waitForSelector('#modal [data-act=json]'); await p.click('#modal [data-act=json]'); await p.waitForSelector(btn); await p.click(btn); await p.waitForTimeout(900); }, files=async()=>{ await openPlans(p); await p.waitForTimeout(300); const v=await view(); await shut(); return v; };
    const saved=async()=>{ await p.evaluate(()=>__rpFilesOpen()); await p.waitForSelector('#modal .fbtab.on[data-act="m:plan"]'); await p.waitForTimeout(300); return view(); };
    await next('2026-12-30'); await save('#repoMain'); await next('2027-01-04'); let v=await saved(); ok(v.n===1&&/\*Week 53/.test(v.chips),'31 December, a blank plan with 04.01 open: Saved Plans is on week 53'); await shut();
    await save('#repoMain'); v=await saved(); ok(v.n===1&&/PLANS\/2027\/week_01\//.test(v.txt)&&/\*Week 1\|Week 53/.test(v.chips)&&!v.late,'saved: the same window now shows week 1 and the new plan, without loading the page again ('+v.chips+')'); await shut();
    await p.evaluate(()=>{ window.__hide=k=>k==='2027'; }); v=await saved(); ok(v.n===1&&/2027\/week_01/.test(v.txt)&&v.late,'the folder does not list the new file yet: it is shown, with a tag that says so');
    await p.click('#modal input[name=fb]'); await p.click('#fbOk'); await p.waitForFunction(()=>/Opened/.test((document.getElementById('toast')||{}).textContent||''),null,{timeout:15000}).catch(()=>{}); ok(/Opened/.test(await p.textContent('#toast')),'… and it opens');
    await enter(p,'Dana'); await at(p,now); await save('#repoMain').catch(()=>{}); await p.evaluate(()=>{ window.__hide=null; const x=window.__fl(window.__TREE.PLANS,/\.json$/).filter(f=>/2027/.test(f.path)); x.forEach(f=>{ delete f.dir[f.f]; }); }); v=await saved(); ok(!/2027/.test(v.txt),'a plan deleted from the folder is not shown'); await shut();
    await next('2027-01-04'); await save('#repoTest'); v=await files(); ok(/\*🧪 TESTS/.test(v.chips)&&/^TESTS\/PLANS\/2027\/week_01\//.test(v.txt),'Dev in TESTS: the Files button opens on TESTS and lists the plan saved there ('+v.chips+')'); await p.context().close(); }
  // ---------- 5. v0.13.20.1: the same week number in two years is never mixed ----------
  { const p=await open('Alex'); const T=[['01.07 - Wed - DIPS Plan - Alex - 09.00.xlsx',202602,'2026-01-07'],['07.01 WED.xlsx',202602,'2026-01-07'],['WED.xlsx',202602,'2026-01-07'],['07.08 - Wed - DIPS Plan - Alex - 09.00.xlsx',202628,'2026-07-08'],['01.06 - Wed - Resources - Alex - 09.00.xlsx',202701,'2027-01-06'],['01.02 - Fri - Resources - Alex - 09.00.xlsx',202601,'2026-01-02'],['01.01 - Fri - Resources - Alex - 09.00.xlsx',202653,'2027-01-01']];
    for(const t of ['2026-12-31','2027-01-11','2027-08-20']){ await at(p,t+'T09:00:00'); const bad=await p.evaluate(T=>T.filter(([n,w,d])=>(__rpDates.nameDate(n,w)||{}).date!==d).map(x=>x[0]),T); ok(!bad.length,'on '+t+' the date of a report comes from the year of its folder'+(bad.length?': wrong for '+bad.join(' | '):'')); }
    const shut=()=>p.click('#modal [data-act=close]'), chips=()=>p.$$eval('#modal .chips .chip',l=>l.map(x=>x.textContent.trim()).join('|'));
    await at(p,'2027-01-12T09:00:00'); await savedPlan(p,'Alex','2027-01-12','2027-01-12T09:00:00'); await p.evaluate(()=>{ const P=window.__TREE.PLANS; (P['2026']=P['2026']||{}).week_02={'2026-01-07_09.00.json':{text:'{}',mod:Date.parse('2026-01-07')}}; });
    await openPlans(p); await p.waitForTimeout(500); if(await p.$('#modal [data-act=older]')){ await p.click('#modal [data-act=older]'); await p.waitForTimeout(500); } ok(/Week 2\|/.test(await chips())&&/Week 2 · 2026/.test(await chips()),'Saved Plans: week 2 of 2027 and week 2 of 2026 are two chips');
    await p.click('#modal .chip[data-act="w:2/2026"]'); ok(await p.$$eval('#modal input[name=fb]',l=>l.map(x=>x.value).join())==='PLANS/2026/week_02/2026-01-07_09.00.json','… and week 2 · 2026 lists only its own plan'); await shut();
    ok(/ok/.test(await light(p)),'an older plan in 2026/week_02: green'); await p.evaluate(()=>{ window.__TREE.PLANS['2027'].week_02['new.json']={text:'{}',mod:Date.now()+300000}; }); ok(/bad/.test(await light(p)),'a newer plan in 2027/week_02: red'); await p.evaluate(()=>{ delete window.__TREE.PLANS['2027'].week_02['new.json']; });
    await p.evaluate(()=>{ const C=window.__TREE.CHECK_SHEETS=window.__TREE.CHECK_SHEETS||{}; C.JDE={'2026':{week_02:{'a.pdf':{text:'x',mod:1}}},'2027':{week_02:{'b.pdf':{text:'x',mod:2}}}}; }); await p.evaluate(()=>window.__rpNav.show('print')); await p.waitForSelector('#jpJde',{state:'attached'}); await p.$eval('#jpJde',e=>e.click()); await p.waitForSelector('#modal [data-jdewk]'); await p.waitForTimeout(600);
    ok(/Week 2\|Week 2 · 2026/.test(await chips())&&await p.$$eval('#modal input[name=jde]',l=>l.length)===1,'check sheets: week 2 of 2026 and of 2027 are apart ('+await chips()+')'); await shut();
    await p.evaluate(()=>{ const k='routePlannerBeta.v082.state', s=JSON.parse(localStorage.getItem(k)||'{}'); s.days=['2026-01-07','2027-01-12']; localStorage.setItem(k,JSON.stringify(s)); }); await p.reload(); await enter(p,'Alex'); await at(p,'2027-01-12T09:00:00'); await p.click('#reportsBtn'); await p.waitForSelector('#modal [data-act=days]'); await p.click('#modal [data-act=days]'); await p.waitForSelector('#modal .dwwk');
    { const w=await p.$$eval('#modal .dwwk > button',l=>l.map(x=>x.textContent.replace(/\s+/g,' ').trim())); ok(w.filter(x=>/Week 2 ·/.test(x)).length===2&&w.some(x=>/2026/.test(x)),'Days in the planner: week 2 of two years are two lines ('+w.join(' / ')+')'); } await p.context().close(); }
  ok(!errs.length,'no script errors'+(errs.length?': '+errs.join(' | '):'')); await b.close();
})().catch(e=>{ console.error(e); process.exit(1); });
