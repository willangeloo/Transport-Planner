// Resources sheet and Check Sheet Print, in detail, on a copy of the DEMO folder (made-up data).
// Usage: node features.js [app.html] [demoFolder]
const {chromium}=require('playwright'); const XLSX=require('xlsx'); const fs=require('fs'); const os=require('os'); const path=require('path');
const {demoContext, enter, optOpen, lineTxt, openPlans, openSelPlan, allDays, usersOpen}=require('./lib/harness'); const {checkSheetPdf}=require('./lib/checksheet');
const APP=path.resolve(process.argv[2]||path.join(__dirname,'..','Route Planner.html'));
const DEMO=path.resolve(process.argv[3]||path.join(__dirname,'..','demo','Route_planning'));
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'rp-features-'));
const ok=(c,m)=>{ console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1; };
(async()=>{
  const b=await chromium.launch(); const c=await demoContext(b,DEMO); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+APP); ok(await enter(p,'Alex'),'Alex is in');
  // load Monday and Tuesday
  await p.evaluate(()=>window.__rpNav.show('plan')); await p.$eval('#uploadBtn',e=>e.click()); await p.waitForSelector('input[name=fb]');
  for(const wd of ['Mon','Tue']) for(const k of ['DIPS_Plan','RES']) await p.check(`input[value="REPORTS/week_46/${k}_${wd}.xlsx"]`);
  await p.click('#fbOk'); await p.waitForSelector('[data-act=add]'); await p.click('[data-act=add]'); await p.waitForTimeout(400);

  // ---------- RESOURCES ----------
  await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbday=\"D2026-11-09\"]');
  const cell=(r,c)=>`#rsGrid td[data-r="${r}"][data-c="${c}"]`; const txt=async(r,c)=>(await p.textContent(cell(r,c))).trim();
  const heads=async()=>p.$$eval('#rsGrid thead th[data-col] span:first-child',x=>x.map(e=>e.textContent));
  ok((await heads()).join('|')==='Shipment Number|Route / Bay|Driver|Helper|Truck|Drops|Kgs|Pallets|DIPS Total KM|Estimated Time|Comments','columns as specified (no ID column): '+(await heads()).join(', '));
  const nRows=async()=>p.$$eval('#rsGrid tbody tr',x=>x.length);
  const rows0=await nRows(); ok(rows0>=6,'Monday routes listed from the RESOURCES file ('+rows0+' rows)');
  ok(/not edited yet/.test(await p.textContent('.rs-tools')),'not edited yet: shown from the loaded files');
  const clip={copy:()=>p.evaluate(()=>{ const dt=new DataTransfer(); document.getElementById('rsWrap').focus(); document.dispatchEvent(new ClipboardEvent('copy',{clipboardData:dt,bubbles:true,cancelable:true})); return dt.getData('text/plain'); }),
    paste:t=>p.evaluate(t=>{ const dt=new DataTransfer(); dt.setData('text/plain',t); document.getElementById('rsWrap').focus(); document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true})); },t)};
  // select a block with click + shift+click, copy it
  await p.click(cell(0,2)); await p.click(cell(1,3),{modifiers:['Shift']});
  ok(await p.$$eval('#rsGrid td.sel',x=>x.length)===4,'Shift+click selects a block of cells (2 × 2)');
  const tsv=await clip.copy(); const want=[[await txt(0,2),await txt(0,3)].join('\t'),[await txt(1,2),await txt(1,3)].join('\t')].join('\n');
  ok(tsv===want,'Ctrl+C copies the block as tab-separated text (Excel format)');
  // paste it two rows lower
  await p.click(cell(2,2)); await clip.paste(tsv); await p.waitForTimeout(200);
  ok(await txt(2,2)===await txt(0,2) && await txt(3,3)===await txt(1,3),'Ctrl+V pastes the block (group of cells)');
  // fix: a click on a cell selects only that cell and never scrolls the page (the #tab-res panel); arrows keep the cell visible inside the sheet
  { const vs=p.viewportSize()||{width:1280,height:800}; const sy=()=>p.$eval('#tab-res',e=>e.scrollTop); await p.setViewportSize({width:1000,height:500}); await p.waitForTimeout(200);
    { await p.$eval('#tab-res',e=>{ e.scrollTop=0; }); const b0=await (await p.$(cell(1,3))).boundingBox(); const want=Math.max(20,Math.round(b0.y+b0.height-470)); await p.$eval('#tab-res',(e,w)=>{ e.scrollTop=w; },want); } await p.waitForTimeout(150);   /* v0.13.14: the day box is taller: scroll so the cell sits near the bottom edge */
    const wsc=await p.$eval('#rsWrap',e=>[e.scrollTop,e.scrollLeft]); const y0=await sy(); const bb=await (await p.$(cell(1,3))).boundingBox();
    ok(y0>0 && bb.y+bb.height>440 && bb.y+bb.height<500,'Resources test set-up: panel scrolled, clicked cell sits near the bottom edge ('+y0+', '+Math.round(bb.y+bb.height)+')');
    await p.mouse.click(bb.x+bb.width/2, bb.y+bb.height/2); await p.waitForTimeout(250);
    ok(await p.$$eval('#rsGrid td.sel',x=>x.length)===1 && await p.$$eval('#rsGrid td.cur',x=>x.length)===1,'Resources: a click selects only the clicked cell');
    ok(await sy()===y0,'Resources: clicking a cell does not scroll the page');
    const n=await nRows(); for(let i=0;i<n+2;i++) await p.keyboard.press('ArrowDown');
    ok(await p.evaluate(()=>{ const w=document.getElementById('rsWrap').getBoundingClientRect(), c=document.querySelector('#rsGrid td.cur').getBoundingClientRect(); return c.top>=w.top-1 && c.bottom<=w.bottom+1; }) && await sy()===y0,'Resources: arrow keys keep the current cell visible inside the sheet without scrolling the page');
    await p.setViewportSize(vs); await p.$eval('#tab-res',e=>{ e.scrollTop=0; }); await p.$eval('#rsWrap',(e,sc)=>{ e.scrollTop=sc[0]; e.scrollLeft=sc[1]; },wsc); }
  ok(/Edited in the planner/.test(await p.textContent('.rs-tools')),'first edit stores the table with the plan');
  // a block from Excel larger than the table adds rows
  await p.click(cell(rows0-1,0)); await clip.paste('74699901\tBAY 09\tExcel Driver\n74699902\tbay 9b\tExcel Driver 2\n74699903\tBAY 10\tExcel Driver 3');
  ok(await nRows()===rows0+2 && await txt(rows0,1)==='BAY 09B' && await txt(rows0+1,1)==='BAY 10','pasting past the last row adds rows; bay names are tidied (bay 9b → BAY 09B)');
  // one value over a selection fills it; Delete clears
  await p.click(cell(0,10)); await p.click(cell(2,10),{modifiers:['Shift']}); await clip.paste('Check tyres');
  ok(await txt(0,10)==='Check tyres' && await txt(2,10)==='Check tyres','one value pasted over a selection fills every cell');
  await p.click(cell(1,10)); await p.keyboard.press('Delete'); ok(await txt(1,10)==='','Delete clears the selected cells');
  // arrows + typing edit; Escape cancels
  await p.click(cell(0,8)); await p.keyboard.press('ArrowRight'); await p.keyboard.type('5:30'); await p.keyboard.press('Enter');
  ok(await txt(0,9)==='5:30','arrow keys move, typing edits the cell (estimated time)');
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowDown'); await p.keyboard.type('6:00'); await p.keyboard.press('Tab');
  ok(await txt(1,9)==='6:00','keyboard keeps working after an edit (Enter moves down, focus stays in the sheet)');
  await p.click(cell(0,7)); await p.keyboard.type('abc'); await p.keyboard.press('Enter'); ok(await p.$eval(cell(0,7),e=>e.classList.contains('bad')),'a number column shows text in red');
  await p.click(cell(0,7)); await p.keyboard.type('12'); await p.keyboard.press('Escape'); ok(await txt(0,7)==='abc','Escape cancels the edit');
  await p.click(cell(0,7)); await p.keyboard.type('14'); await p.keyboard.press('Enter');
  { const d0=await txt(0,5), k0=await txt(0,6); await p.click(cell(0,5)); await p.keyboard.type('99'); await p.keyboard.press('Enter'); ok(await txt(0,5)===d0 && await txt(0,6)===k0 && await p.$eval(cell(0,5),e=>e.classList.contains('ro')),'Drops and Kgs are read-only: they come from the plan'); }
  // rows: add and delete
  await p.click(cell(1,0)); await p.click('[data-rs=addrow]'); ok(await nRows()===rows0+3 && await txt(2,0)==='','＋ Row adds an empty row below the selected cell');
  ok(await p.evaluate(()=>{ const a=document.querySelector('[data-rs=addrow]').getBoundingClientRect(), g=document.getElementById('rsWrap').getBoundingClientRect(), c=document.querySelector('[data-rs=addcol]').getBoundingClientRect(); return a.top>=g.bottom-1 && c.left>=g.right-1; }),'＋ Row is below the table, ＋ Column on its right side');
  await p.click(cell(2,1)); await p.click('[data-rs=delrows]'); ok(await nRows()===rows0+2,'− Delete rows removes the selected row');
  // a row whose load has orders asks first
  await p.click(cell(0,0)); await p.click('[data-rs=delrows]'); ok((await p.textContent('#modal')).includes('Delete rows with orders?'),'deleting a route that has orders asks first'); await p.click('#modal [data-act=close]');
  // columns: add your own, hide a standard one, show it again
  await p.click('[data-rs=addcol]'); await p.fill('#rsColName','Start time'); await p.click('#modal [data-act=ok]');
  ok((await heads()).includes('Start time'),'＋ Column adds a column of your own');
  const ci=(await heads()).indexOf('Start time'); await p.click(cell(0,ci)); await p.keyboard.type('06:15'); await p.keyboard.press('Enter');
  await p.hover('#rsGrid thead th:has-text("Helper")'); await p.click('#rsGrid [data-rshide=helper]'); ok(!(await heads()).includes('Helper'),'× hides a standard column');
  await p.click('[data-rs=cols]'); await p.check('[data-rscol=helper]'); await p.check('[data-rscol=area]'); await p.click('#modal [data-act=close]');
  ok((await heads()).includes('Helper') && (await heads()).includes('General Area'),'Columns… shows hidden columns again (also General Area)');
  // export follows the RESOURCES layout
  const [dl]=await Promise.all([p.waitForEvent('download'), p.click('[data-rs=export]')]); const xf=path.join(TMP,dl.suggestedFilename()); await dl.saveAs(xf);
  const wb=XLSX.readFile(xf); const aoa=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1});
  ok(dl.suggestedFilename()==='RES_Mon 09.11.xlsx','export file name carries the day: '+dl.suggestedFilename());
  ok(aoa[0].join('|')==='Shipment|Bay|Driver|Helper|Vehicle|Number of Pallets|DIPS Total KM|General Area|Drops|Kgs|Estimated Time|Comments|Start time','export headers follow the RESOURCES files: '+aoa[0].join(', '));
  ok(aoa.some(r=>r[0]===74699901 && r[1]==='BAY 09') && aoa.some(r=>r.includes('06:15')),'export has the edited rows and your column');
  // plan and change report follow the table
  await p.evaluate(()=>window.__rpNav.show('plan')); await p.selectOption('#pDay','D2026-11-09'); const pr=await p.textContent('#pRoutes');
  ok(pr.includes('BAY 09') && pr.includes('Excel Driver'),'new rows are routes in Planning');
  await p.click('nav [data-tab=report]'); ok(!(await p.$('[data-sec=res]')) && +(await p.textContent('#navCount'))===0,'Resources edits are not logged: no section in the change report, nothing counted');
  // Drops and Kgs follow the plan: moving a drop in Planning changes the Resources table
  { await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbday=\"D2026-11-09\"]');
    const row=async i=>p.evaluate(i=>{ const t=[...document.querySelectorAll('#rsGrid tbody tr')][i].children; return {id:t[1].textContent.trim(),bay:t[2].textContent.trim(),drops:+t[6].textContent,kgs:+t[7].textContent}; },i);
    let ri=-1; for(let i=0;i<rows0;i++){ const r=await row(i); if(r.drops>=2){ ri=i; break; } } const before=await row(ri);
    await p.evaluate(()=>window.__rpNav.show('plan')); await p.selectOption('#pDay','D2026-11-09'); await p.click('#expAll');
    const k=await p.$eval(`.route[data-r="${before.id}"] .drop:not(.dh)`,e=>e.dataset.k); await p.check(`.drop[data-k="${k}"] [data-act=tick]`); await p.click('#hMove');
    await p.selectOption('#mTo',await p.$eval('#mTo',(s,id)=>[...s.options].find(o=>o.value&&!o.disabled&&o.value!==id).value,before.id)); await p.click('#mOk'); await p.waitForTimeout(300);
    await p.evaluate(()=>window.__rpNav.show('res')); const after=await row(ri);
    ok(after.drops===before.drops-1 && after.kgs<before.kgs,`Drops and Kgs follow the plan (${before.bay}: ${before.drops} drops ${before.kgs} kg → ${after.drops} drops ${after.kgs} kg)`); }
  // upload a sheet: the file name says Tuesday while Monday is open → ask which day
  const up=[['Shipment','Bay','Driver','Helper','Vehicle','Number of Pallets','DIPS Total KM','Drops','Kgs','Estimated Time','Comments','Start time']];
  const tue=XLSX.utils.sheet_to_json(XLSX.readFile(path.join(DEMO,'REPORTS','week_46','RES_Tue.xlsx')).Sheets.Sheet1,{header:1}).slice(1);
  tue.forEach((r,i)=>up.push([r[0],r[1],i===0?'Uploaded Driver':r[2],r[3],r[4],r[5],r[6],r[8],r[9],'4:00','','07:00']));
  const uw=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(uw,XLSX.utils.aoa_to_sheet(up),'Sheet1'); const uf=path.join(TMP,'RES_Tue 10.11.xlsx'); XLSX.writeFile(uw,uf);
  await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbday=\"D2026-11-09\"]'); await p.setInputFiles('#rsFile',uf); await p.waitForSelector('#modal [data-act=other]');
  ok((await p.textContent('#modal')).includes('The file name says 10.11 - Tue'),'upload: the day in the file name is checked against the open day');
  await p.click('#modal [data-act=other]'); await p.waitForTimeout(400);
  ok(await p.$eval('#rsDays .rs-day.on',e=>e.dataset.dbday)==='D2026-11-10' && (await p.textContent('#rsGrid')).includes('Uploaded Driver') && (await p.textContent('#rsGrid')).includes('07:00'),'upload loaded into Tuesday, own columns matched by name');
  await p.evaluate(()=>window.__rpNav.show('plan')); await p.selectOption('#pDay','D2026-11-10'); ok((await p.textContent('#pRoutes')).includes('Uploaded Driver'),'uploaded resources used by Planning');
  // the day selector (weeks + week days as buttons) is the same on Planning, Change report and Printing
  { const cls=async sel=>p.$eval(sel,e=>e.className);
    await p.evaluate(()=>window.__rpNav.show('plan')); ok(await p.isVisible('#dbPlan .dsbox') && /\bhas\b/.test(await cls('#dbPlan [data-dbday="D2026-11-09"]')) && /\bnone\b/.test(await cls('#dbPlan [data-dbdate="2026-11-12"]')),'Planning: weeks and week days as buttons (filled = plan open, dashed = no plan)');
    await p.click('#dbPlan [data-dbday="D2026-11-10"]'); ok(await p.$eval('#pDay',e=>e.value)==='D2026-11-10' && /\bon\b/.test(await cls('#dbPlan [data-dbday="D2026-11-10"]')),'Planning: pressing a day opens it');
    await p.click('#dbPlan [data-dbdate="2026-11-12"]'); ok(/Open the plan for 12\.11 - Thu\?/.test(await p.textContent('#modal')),'Planning: a day with no plan asks to confirm first'); await p.click('#modal [data-act=close]');
    await p.click('#dbPlan [data-dbday="D2026-11-09"]');
    await p.click('nav [data-tab=report]'); ok(await p.isVisible('#dbRep [data-dbday="D2026-11-09"].on') && await p.isVisible('#dbRep .ds-all') && await p.$eval('#rDay',e=>e.classList.contains('sr-only')),'Summary: the same day box, with “All Days”; it shows the day picked in Planning (v0.13.14)');
    await p.click('#dbRep [data-dbday="D2026-11-10"]'); await p.waitForTimeout(200); ok(/10\.11 - Tue/.test(await p.textContent('#rSub')) && await p.$eval('#rDay',e=>e.value)==='D2026-11-10','Change report: pressing a day filters the report to it'); await p.click('#dbRep [data-dbmulti]'); await p.click('#dbRep [data-dball]'); ok(!/10\.11 - Tue/.test(await p.textContent('#rSub')),'Change report: All days (Multi-days on)'); await p.click('#dbRep [data-dbmulti]');
    await p.evaluate(()=>window.__rpNav.show('print')); ok(await p.isVisible('#dbPrint .dsbox') && await p.$eval('#jpDay',e=>e.classList.contains('sr-only')),'Printing: the same day buttons (no drop-down list)');
    await p.click('#dbPrint [data-dbday="D2026-11-10"]'); await p.waitForTimeout(300); ok(await p.$eval('#jpDay',e=>e.value)==='D2026-11-10','Printing: pressing a day selects it'); await p.click('#dbPrint [data-dbday="D2026-11-09"]'); }
  // v0.13.14 / v0.13.15: the day selection box — two weeks, ↑ / ↓, week numbers, All, Today, the Multi-days switch; the selection is shared by the screens
  { const on=sel=>p.$$eval(sel+' .ds-day.on',x=>x.map(e=>e.dataset.dbday).join(',')), wks=sel=>p.$$eval(sel+' .ds-wk',x=>x.map(e=>e.textContent).join(','));
    await p.evaluate(()=>window.__rpNav.show('plan'));
    ok((await p.$$eval('#dbPlan .ds-h',x=>x.map(e=>e.textContent).join('')))==='MTWTFSS' && (await p.$$eval('#dbPlan .ds-day',x=>x.length))===14 && /09\/11/.test(await p.textContent('#dbPlan')),'v0.13.14: the day box: Mon–Sun columns, two weeks of days (dd/mm)');
    ok(await p.isDisabled('#dbPlan [data-dbmulti]') && await p.isDisabled('#dbPlan [data-dball]') && !(await p.isDisabled('#dbPlan .ds-wk >> nth=0')) && await p.isDisabled('#dbPlan [data-dbnav="-1"]') && (await p.textContent('#dbPlan .ds-all'))==='All' && await p.isVisible('#dbPlan [data-dbtoday]'),'v0.13.15: Planning: one day only (Multi-days and All greyed, the week numbers work); the buttons are All and Today; ↑ stops at the first week open');
    { const wAll=await p.$eval('#dbPlan .ds-all',e=>Math.round(e.getBoundingClientRect().width)), wTd=await p.$eval('#dbPlan .ds-today',e=>Math.round(e.getBoundingClientRect().width)); ok(Math.abs(wAll-wTd)<=1,'v0.13.15: All and Today have the same size ('+wAll+' / '+wTd+')'); }
    await p.click('#dbPlan [data-dbnav="1"]'); ok(await wks('#dbPlan')==='47,48' && !(await p.isDisabled('#dbPlan [data-dbnav="-1"]')),'v0.13.14: ↓ shows the next week (forward freely)'); await p.click('#dbPlan [data-dbnav="-1"]');
    await p.click('#dbPlan [data-dbday="D2026-11-09"]'); await p.click('#dbPlan .ds-wk >> nth=0'); ok(await on('#dbPlan')==='D2026-11-10' && await p.$eval('#pDay',e=>e.value)==='D2026-11-10','v0.13.15: Multi-days off: the week number selects the last day of the week with a DIPS plan');
    await p.click('#dbPlan [data-dbday="D2026-11-10"]'); await p.click('nav [data-tab=report]'); ok(await on('#dbRep')==='D2026-11-10','v0.13.14: a day picked in Planning is picked in Summary too');
    await p.evaluate(()=>window.__rpNav.show('res')); ok(await on('#rsDays')==='D2026-11-10','… and in Resources'); await p.click('nav [data-tab=report]');
    await p.evaluate(()=>window.__rpNav.show('upl')); await p.click('[data-ucv=days]'); ok(!(await p.$eval('#dbUpl [data-dbmulti]',e=>e.classList.contains('on'))) && await on('#dbUpl')==='D2026-11-10','v0.13.15: Uplift: Multi-days off is the default, and it shows the day picked in Planning');
    { const ws=[]; for(const t of ['plan','upl','res','print','report']){ await p.evaluate(t=>window.__rpNav.show(t),t); await p.waitForTimeout(150); ws.push(await p.$eval('.tab.on .dsbox',e=>Math.round(e.getBoundingClientRect().width)).catch(()=>0)); } ok(ws.every(w=>w===ws[0]&&w>300),'v0.13.15: the day box has the same size on every screen ('+ws.join(', ')+')'); }
    await p.click('nav [data-tab=report]');
    await p.click('#dbRep [data-dbday="D2026-11-09"]'); ok(await on('#dbRep')==='D2026-11-09','Multi-days off: a click changes the day');
    await p.click('#dbRep [data-dbmulti]'); ok(await p.$eval('#dbRep [data-dbmulti]',e=>e.classList.contains('on')) && await on('#dbRep')==='D2026-11-09' && !(await p.isDisabled('#dbRep [data-dball]')),'v0.13.15: Multi-days is a switch: on, the day stays and All can be used');
    await p.click('#dbRep [data-dbday="D2026-11-10"]'); ok(await on('#dbRep')==='D2026-11-09,D2026-11-10' && await p.$eval('#dbRep .ds-all',e=>e.classList.contains('on')) && !/09\.11 - Mon|10\.11 - Tue/.test(await p.textContent('#rSub')),'v0.13.14: Multi-days: a click adds the day; both loaded days = All (the Summary shows every day)');
    await p.click('#dbRep [data-dbday="D2026-11-09"]'); ok(await on('#dbRep')==='D2026-11-10','Multi-days: a second click takes the day out');
    await p.click('#dbRep [data-dbday="D2026-11-10"]'); ok(await on('#dbRep')==='D2026-11-10','Multi-days: the last day cannot be taken out');
    await p.click('#dbRep .ds-wk >> nth=0'); ok(await on('#dbRep')==='D2026-11-09,D2026-11-10' && await p.$eval('#dbRep [data-dbmulti]',e=>e.classList.contains('on')),'v0.13.15: Multi-days on: the week number adds every day of that week with a plan');
    await p.click('#dbRep .ds-wk >> nth=0'); ok(await on('#dbRep')==='' && /12\.11 - Thu/.test(await p.textContent('#rSub')) && await p.$eval('#dbRep [data-dbmulti]',e=>e.classList.contains('on')),'v0.13.15: … a second click unselects the week and goes back to today (no plan today: the Summary is empty), Multi-days stays on');
    await p.click('#dbRep .ds-wk >> nth=0'); ok(await on('#dbRep')==='D2026-11-09,D2026-11-10','v0.13.15: … and the week can be selected again');
    await p.click('#dbRep [data-dbnav="1"]'); await p.evaluate(()=>{ const s=document.getElementById('rDay'); s.value='D2026-11-09'; s.dispatchEvent(new Event('change')); }); await p.waitForTimeout(200);
    ok(await wks('#dbRep')==='47,48','v0.13.15: the two weeks shown move only with the arrows (a day picked elsewhere does not move them)'); await p.click('#dbRep [data-dbnav="-1"]');
    await p.click('#dbRep [data-dball]'); await p.click('#dbRep [data-dbmulti]'); ok(await on('#dbRep')==='D2026-11-10' && !(await p.isDisabled('#dbRep [data-dball]')),'v0.13.15: Multi-days off keeps the most recent day (v0.13.16: All stays available)');
    await p.click('#dbRep [data-dball]'); ok(await on('#dbRep')==='D2026-11-09,D2026-11-10' && await p.$eval('#dbRep [data-dbmulti]',e=>e.classList.contains('on')) && await p.$eval('#dbRep .ds-all',e=>e.classList.contains('on')),'v0.13.16: All turns Multi-days on and selects every day');
    await p.click('#dbRep [data-dball]'); ok(await on('#dbRep')==='' && /12\.11 - Thu/.test(await p.textContent('#rSub')) && !(await p.$eval('#dbRep [data-dbmulti]',e=>e.classList.contains('on'))) && !(await p.$eval('#scrim',e=>e.classList.contains('on'))),'v0.13.16: unselecting All goes back to today, one day, Multi-days off (no plan today: an empty Summary)');
    await p.click('#dbRep [data-dbday="D2026-11-10"]');
    await p.evaluate(()=>window.__rpNav.show('plan')); ok(await p.$eval('#pDay',e=>e.value)==='D2026-11-10','… and Planning follows');
    await p.click('#dbPlan [data-dbtoday]'); ok(/Open the plan for 12\.11 - Thu\?/.test(await p.textContent('#modal')),'v0.13.15: Today with no plan for today asks to open it'); await p.click('#modal [data-act=close]');
    { const tOn=()=>p.$eval('#dbPlan .ds-today',e=>e.classList.contains('on'));   /* v0.13.18: Today lights when today is the only day selected; the 2 weeks shown hold the most days open */
      ok(!(await tOn()),'v0.13.18: Today is not lit when another day is selected');
      await p.clock.setFixedTime(new Date('2026-11-10T09:00:00')); await p.click('#dbPlan [data-dbtoday]'); await p.waitForTimeout(150); ok(await on('#dbPlan')==='D2026-11-10' && await tOn(),'v0.13.18: Today (10/11) selects today and is lit');
      await p.click('#dbPlan [data-dbday="D2026-11-09"]'); ok(!(await tOn()),'v0.13.18: … another day: not lit'); await p.click('#dbPlan [data-dbday="D2026-11-10"]'); ok(await tOn(),'v0.13.18: … today clicked on its day button: lit again');
      await p.clock.setFixedTime(new Date('2026-11-17T09:00:00')); await p.click('#dbPlan [data-dbtoday]'); await p.waitForTimeout(150); if(await p.isVisible('#modal [data-act=close]')) await p.click('#modal [data-act=close]');
      ok(await wks('#dbPlan')==='46,47','v0.13.18: today in week 47 with nothing open in week 48: week 47 goes to the bottom, so week 46 (days open) shows ('+await wks('#dbPlan')+')');
      await p.clock.setFixedTime(new Date('2026-11-12T09:00:00')); await p.click('#dbPlan [data-dbday="D2026-11-10"]');
      ok((await p.$$eval('#tab-plan .ds-head',x=>x.map(e=>e.textContent))).some(t=>/Planning day/.test(t)&&/DIPS plan loaded/.test(t)) && await p.$eval('#tab-plan .ds-head',e=>{ const h=e.querySelector('h3').getBoundingClientRect(), l=e.querySelector('.rs-legend').getBoundingClientRect(); return l.left>h.right && Math.abs((l.top+l.bottom)/2-(h.top+h.bottom)/2)<12; }),'v0.13.18: the day box legend is on the title line, to its right'); }
    // Resources: several sheets
    await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbmulti]'); await p.click('#rsDays [data-dbday="D2026-11-09"]'); await p.waitForTimeout(300);
    ok((await p.$$eval('#tab-res .rs-ro',x=>x.map(e=>e.dataset.rsday).join(',')))==='D2026-11-09' && /10\.11 - Tue/.test(await p.textContent('#tab-res .rs-dayh')),'v0.13.15: Resources with Multi-days: one sheet per day (the other day below / above, the most recent being edited)');
    ok(await p.evaluate(()=>{ const ro=document.querySelector('#tab-res .rs-ro'), ed=document.querySelector('#tab-res .rs-card:not(.rs-ro)'); return ro.getBoundingClientRect().top<ed.getBoundingClientRect().top; }),'v0.13.15: … the oldest sheet is on top');
    await p.click('#tab-res .rs-ro td[data-rsc="0:2"]'); await p.waitForTimeout(300); ok(/09\.11 - Mon/.test(await p.textContent('#tab-res .rs-dayh')) && (await p.$$eval('#rsGrid td.cur',x=>x.length))===1,'v0.13.15: a click on a cell of another sheet makes it the sheet being edited');
    await p.click('#rsDays [data-dbmulti]'); await p.evaluate(()=>window.__rpNav.show('plan')); await p.click('#dbPlan [data-dbday="D2026-11-09"]'); }
  // the table is saved with the plan and survives a reload
  await p.reload(); ok(await enter(p,'Alex'),'back in after a reload');
  await p.click('nav [data-tab=report]'); ok(/12\.11 - Thu/.test(await p.textContent('#rSub')) && await p.isVisible('#dbRep [data-dbdate="2026-11-12"].on'),'v0.13.15: the first Summary after the HUB opens shows today (no plan today: nothing listed)');
  await p.click('#dbRep [data-dbday="D2026-11-09"]'); await p.evaluate(()=>window.__rpNav.show('plan')); await p.click('nav [data-tab=report]'); ok(await p.isVisible('#dbRep [data-dbday="D2026-11-09"].on'),'v0.13.15: … then the Summary keeps the last selection');
  await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbday=\"D2026-11-09\"]'); ok((await p.textContent('#rsGrid')).includes('Check tyres') && (await heads()).includes('Start time'),'table, comments and own columns kept');

  // weeks and days are buttons: filled = a plan is open, dashed = no plan yet (opening one asks first)
  { await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbday="D2026-11-09"]');
    ok(!(await p.$('#rsDay')) && await p.isVisible('#rsDays .dsbox') && (await p.$$eval('#rsDays .ds-wk',x=>x.map(e=>e.textContent))).join(',')==='46,47','v0.13.14: Resources uses the day box (week numbers 46 and 47 on the left)');
    const cls=async sel=>p.$eval(sel,e=>e.className);
    ok(/\bhas\b/.test(await cls('#rsDays [data-dbday="D2026-11-09"]')) && /\bon\b/.test(await cls('#rsDays [data-dbday="D2026-11-09"]')) && /\bhas\b/.test(await cls('#rsDays [data-dbday="D2026-11-10"]')) && /\bnone\b/.test(await cls('#rsDays [data-dbdate="2026-11-12"]')),'week days are buttons: a different colour for days with a plan open and days without');
    await p.click('#rsDays [data-dbdate="2026-11-12"]'); ok(/Open the plan for 12\.11 - Thu\?/.test(await p.textContent('#modal')),'pressing a day with no plan asks the user to confirm opening it');
    await p.click('#modal [data-act=close]'); ok(!(await p.$('#rsDays [data-dbday="D2026-11-12"]')),'cancel: nothing is opened');
    await p.click('#rsDays [data-dbdate="2026-11-12"]'); await p.click('#modal [data-act=ok]'); await p.waitForTimeout(300);
    ok(await p.$eval('#rsDays .rs-day.on',e=>e.dataset.dbday)==='D2026-11-12' && (await p.$$eval('#rsGrid tbody tr td.empty',x=>x.length))===1,'confirmed: the day is open (no routes yet) and its button is filled');
    await p.click('#rsDays [data-dbday="D2026-11-09"]'); }
  // columns: resize by dragging the edge; move a column or a row by pressing its heading and dragging
  { const th=await p.$('#rsGrid thead th[data-k=driver]'); const w0=(await th.boundingBox()).width; const rz=await (await p.$('#rsGrid thead th[data-k=driver] .rs-rz')).boundingBox();
    await p.mouse.move(rz.x+rz.width/2,rz.y+rz.height/2); await p.mouse.down(); await p.mouse.move(rz.x+rz.width/2+70,rz.y+rz.height/2,{steps:6}); await p.mouse.up();
    const w1=(await (await p.$('#rsGrid thead th[data-k=driver]')).boundingBox()).width; ok(w1>w0+50,`a column is resized by dragging its edge (${Math.round(w0)} → ${Math.round(w1)} px)`);
    await p.reload(); ok(await enter(p,'Alex'),'back in'); await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbday=\"D2026-11-09\"]');
    ok((await (await p.$('#rsGrid thead th[data-k=driver]')).boundingBox()).width>w0+50,'the column width is kept (saved with the plan)');
    const a=await (await p.$('#rsGrid thead th[data-k=truck] span')).boundingBox(), t=await (await p.$('#rsGrid thead th[data-k=driver]')).boundingBox();
    await p.mouse.move(a.x+4,a.y+a.height/2); await p.mouse.down(); await p.mouse.move(t.x+12,t.y+t.height/2,{steps:10}); await p.mouse.up();
    const hs=await heads(); ok(hs.indexOf('Truck')===hs.indexOf('Driver')-1 && hs.indexOf('Truck')>=0,'a column is moved by pressing its heading and dragging: '+hs.join(', '));
    const r0=await txt(0,0); const h0=await (await p.$('#rsGrid tbody th[data-row="0"]')).boundingBox(), h2=await (await p.$('#rsGrid tbody th[data-row="2"]')).boundingBox();
    await p.mouse.move(h0.x+h0.width/2,h0.y+h0.height/2); await p.mouse.down(); await p.mouse.move(h2.x+h2.width/2,h2.y+h2.height/2+4,{steps:10}); await p.mouse.up();
    ok(await txt(2,0)===r0 && await txt(0,0)!==r0,'a row is moved the same way'); }

  // ---------- CHECK SHEET PRINT ----------
  // Monday's orders from the planning file, plus one order on a load that is not in Resources and a signature-only page
  const plan=XLSX.utils.sheet_to_json(XLSX.readFile(path.join(DEMO,'REPORTS','week_46','DIPS_Plan_Mon.xlsx')).Sheets.Sheet1,{header:1}).slice(1);
  const list=plan.map(r=>({load:String(r[0]),order:String(r[1]),name:String(r[3]),date:'09/11/2026'})).concat([{load:'74688888',order:'5699999',name:'NOT ON A ROUTE BAR'}]);
  // a late-call order is inserted on one route in Planning and then moved to another route
  await p.evaluate(()=>window.__rpNav.show('plan')); await p.selectOption('#pDay','D2026-11-09'); await p.click('#expAll');
  await p.click('#insBtn'); await p.waitForTimeout(150); await p.fill('#iOrd','5699001'); await p.fill('#iShip','91000003'); await p.dispatchEvent('#iShip','input');
  if(!(await p.inputValue('#iBay'))) await p.selectOption('#iBay',{index:1}); await p.fill('#iW','120'); await p.click('#iDock [data-dkv=PW]'); await p.click('#iOk'); await p.waitForTimeout(300);
  const insK=await p.$eval('.drop:has-text("5699001")',e=>e.dataset.k); const insLoad=await p.$eval(`.drop[data-k="${insK}"]`,e=>e.closest('.route').dataset.r);
  await p.check(`.drop[data-k="${insK}"] [data-act=tick]`); await p.click('#hMove'); const to2=await p.$eval('#mTo',(s,id)=>[...s.options].find(o=>o.value&&!o.disabled&&o.value!==id).value,insLoad); await p.selectOption('#mTo',to2); await p.click('#mOk'); await p.waitForTimeout(300);
  const insTo=await p.$eval('.route:has(.drop:has-text("5699001")) .title',e=>e.textContent.trim().replace(/\s+Load .*$/,'').replace(/ new route$/,''));
  list.push({load:insLoad,order:'5699001',name:'DEMO INSERTED BAR',date:'09/11/2026'});
  const pdf=path.join(TMP,'checks_mon.pdf'); fs.writeFileSync(pdf, await checkSheetPdf(list,{blankAfter:[0],reviewAfter:[2,5]}));
  // move one Monday order to another route in Planning
  const k=await p.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k); await p.check(`.drop[data-k="${k}"] [data-act=tick]`); await p.click('#hMove');
  const to=await p.$eval('#mTo',s=>[...s.options].find(o=>o.value&&!o.disabled).value); await p.selectOption('#mTo',to); await p.click('#mOk'); await p.waitForTimeout(300);
  await p.evaluate(()=>window.__rpNav.show('print')); await p.selectOption('#jpDay','D2026-11-09');
  await p.setInputFiles('#jpFile',pdf); await p.waitForSelector('#jpExport:not([disabled])',{timeout:60000});
  const tiles=(await p.textContent('#jpTiles')).replace(/\s+/g,' ');
  ok(tiles.includes(`Orders${list.length}`),'every order page identified ('+list.length+' orders): '+tiles);
  ok(await p.textContent('#jpDiscardCount')==='1','signature-only page discarded');
  ok(/Reallocations\s*\d+ \/ \d+/.test(tiles) && (await p.$$eval('#jpRea tbody tr',x=>x.length))>=2 && !/Moved in Planning|Deferred in from/.test(await p.textContent("#jpRea")),'the moves made in Planning are reallocations, shown with only: order, customer / ship to, from, to');
  // v0.13.13: summary balloons at the top, to the right of the day buttons
  { const ks=await p.$$eval('#jpTiles .jp-tile .k',x=>x.map(e=>e.textContent)); ok(ks.join('|')==='Source Pages|Orders|Shipments|Routes|Reallocations|To Check|Warnings' && /Moved\s*\d+ \/ \d+/.test(tiles) && /Deferred In\s*\d+ \/ \d+/.test(tiles) && /Deferred Out\s*\d+ \/ \d+/.test(tiles),'balloons: '+ks.join(', ')+' — Reallocations split in Moved / Deferred In / Deferred Out');
    ok(await p.evaluate(()=>{ const t=document.getElementById('jpTiles').getBoundingClientRect(), d=document.getElementById('dbPrint').getBoundingClientRect(), i=document.getElementById('jpImpDel').getBoundingClientRect(), o=document.getElementById('jpOutput').getBoundingClientRect(); return t.left>=d.right-1 && t.top<i.top && i.right<=o.left+1 && i.top<o.top+300; }),'the balloons are to the right of the day; 1 Import PDF is back on the left'); }
  // v0.13.13: 1 Import PDF — “Select Dockets”, no message about the browser, Check Resources below the other buttons
  { const imp=await p.textContent('#jpImpDel'); ok(/Select Dockets/.test(await p.textContent('#jpJde')) && !/read in this browser only/.test(await p.textContent('#tab-print')) && await p.evaluate(()=>{ const r=document.getElementById('jpResBtn').getBoundingClientRect(); return ['jpJde','jpDrop'].every(id=>document.getElementById(id).getBoundingClientRect().bottom<=r.top+1); }),'Import PDF: “Select Dockets”, the browser-only message is gone, Check Resources is below the other buttons');
    ok(!(await p.isVisible('#jpResPop')) && !/Resources/.test((await p.$$eval('#tab-print h2',x=>x.filter(e=>e.offsetParent).map(e=>e.textContent))).join('|').replace('Routes','')),'Resources is no longer a step');
    await p.click('#jpResBtn'); ok(await p.isVisible('#jpResPop') && (await p.$$eval('#jpRes th',x=>x.map(e=>e.textContent))).join('|')==='Route / Bay|Driver|Truck' && /BAY 01\s*746\d{5}/.test(await p.textContent('#jpRes')),'Check Resources opens a balloon with the day: Route / Bay (+ shipment), Driver (+ helper), Truck');
    await p.keyboard.press('Escape'); ok(!(await p.isVisible('#jpResPop')),'Escape closes the balloon'); }
  // v0.13.13: Review pages not matched — 2 pages before and after from the original file, and a decision per page
  { ok(await p.isVisible('#jpReviewCard') && await p.$$eval('#jpReview .jp-ritem.wide',x=>x.length)===2,'the pages that are not identified are in Review pages not matched');
    const ref=await p.$eval('#jpReview .jp-ritem.wide',e=>e.dataset.ref), item=`#jpReview .jp-ritem[data-ref="${ref}"]`;
    const figs=await p.$$eval(item+' .jp-ctx figure',x=>x.map(f=>({me:f.classList.contains('me'),t:f.textContent})));
    ok(figs.length===3 && figs[1].me && figs.filter(f=>f.me).length===1,'v0.13.16: it shows the page before and the page after it ('+figs.map(f=>f.t).join(' | ')+')');
    ok(await p.$$eval(item+' .jp-ctx img',x=>x.every(i=>i.src)),'… the pages are drawn when they come into view');
    await p.click(item+' .jp-ctx figure >> nth=0'); await p.waitForSelector('#jpViewerBody figure'); ok(await p.$$eval('#jpViewerBody figure',x=>x.length)===3 && await p.$eval('#jpViewerBody',e=>getComputedStyle(e).flexWrap)==='nowrap','v0.13.16: clicking a page zooms in on the 3 pages, side by side');
    { const z0=await p.$eval('#jpZoom',e=>[e.min,e.max,e.step,e.value].join(',')), w0=await p.$eval('#jpViewerBody img',e=>e.getBoundingClientRect().width); await p.click('#jpZoomIn'); await p.click('#jpZoomIn');
      const h0=await p.$eval('#jpViewer',e=>Math.round(e.getBoundingClientRect().height)); await p.click('#jpZoomIn');
      const h1=await p.$eval('#jpViewer',e=>Math.round(e.getBoundingClientRect().height)); ok(h0===h1,'v0.13.18: the zoom window keeps its size when zooming ('+h0+' → '+h1+' px)'); await p.click('#jpZoomOut');
      const w1=await p.$eval('#jpViewerBody img',e=>e.getBoundingClientRect().width); ok(z0==='50,200,10,100' && await p.textContent('#jpZoomPct')==='120%' && Math.abs(w1/w0-1.2)<0.03,'v0.13.16: zoom bar 50%–200% in 10% steps, starts at 100%; ＋ twice = 120% ('+Math.round(w0)+' → '+Math.round(w1)+' px)');
      await p.$eval('#jpZoom',e=>{ e.value='50'; e.dispatchEvent(new Event('input')); }); ok(await p.textContent('#jpZoomPct')==='50%','v0.13.16: the bar goes down to 50%'); await p.click('#jpViewerClose');
      await p.click(item+' .jp-ctx figure >> nth=1'); await p.waitForSelector('#jpViewerBody figure'); ok(await p.textContent('#jpZoomPct')==='100%' && await p.$eval('#jpViewerBody figure.me',e=>e.dataset.i)==='1','v0.13.16: the zoom window opens at 100% again, on the page clicked'); await p.click('#jpViewerClose'); }
    const opts=await p.$$eval(item+' select option',x=>x.map(o=>o.value+'='+o.textContent));
    ok(opts[0].startsWith('review=Print in the Review section') && opts[1].startsWith('discard=Discard page') && opts.some(o=>/^end:.*=Place after order .*\(the order before\)$/.test(o)) && opts.some(o=>/^end:.*=Place after order .*\(the order after\)$/.test(o)) && !opts.some(o=>/^start:/.test(o)),'v0.13.18: decisions: Print in the Review section, Discard page, Place after order A (before) / Place after order B (after)');
    ok(!opts.some(o=>/^attach:/.test(o)),'v0.13.16: no “Join another order” choices');
    const after=opts.find(o=>/\(the order after\)$/.test(o)).split('=')[0], afterKey=after.slice(4);
    await p.selectOption(item+' select',after); await p.waitForTimeout(300);
    ok(!(await p.$(item)) && /Show decided \(1\)/.test(await p.textContent('#jpReview')),'v0.13.16: a decided page leaves the list (Show decided (1))');
    await p.click('#jpReview .jp-showdec'); await p.waitForSelector(item); ok(await p.$eval(item,e=>e.classList.contains('decided')),'v0.13.16: Show decided brings it back');
    ok(await p.evaluate(([k,ref])=>{ const o=__rpPrint.state.plan.orders.find(x=>x.key===k); return o.pages.length===2 && o.pages[1].ref===ref; },[afterKey,ref]),'v0.13.18: Place after the order after: the page is printed at the END of that order (after its pages)');
    const before=opts.find(o=>/\(the order before\)$/.test(o)).split('=')[0]; await p.selectOption(item+' select',before); await p.waitForTimeout(300);
    ok(await p.evaluate(([k,ref])=>{ const P=__rpPrint.state.plan, o=P.orders.find(x=>x.key===k); return o.pages.length>1 && o.pages[o.pages.length-1].ref===ref && !P.reviewPages.some(pg=>pg.ref===ref); },[before.slice(4),ref]),'the order before: the page is printed at the END of that order, and is no longer in Review');
    await p.selectOption(item+' select','discard'); await p.waitForTimeout(300); ok(await p.textContent('#jpDiscardCount')==='2' && await p.$$eval('#jpReview .jp-ritem.wide',x=>x.length)===1,'Discard page: it goes to the discarded pages (the other page stays in Review)');
    // for the organised PDF below: the page printed at the start of the order after
    await p.evaluate(([ref,k])=>{ __rpPrint.state.overrides[ref]={action:'attach',orderKey:k,pos:'start'}; __rpPrint.replan(); },[ref,afterKey]); globalThis.__startRef=[ref,afterKey]; }
  { const rea=(await p.textContent('#jpRea')).replace(/\s+/g,' '); ok(rea.includes('5699001') && rea.includes(insTo),'an inserted order that was moved is a reallocation too ('+insTo+')'); }
  ok(!/bad/.test(await p.$$eval('#jpRea tr',x=>x.map(t=>t.className).join(' '))),'every reallocation found in the PDF');
  await p.click('#jpExport'); await p.waitForSelector('#jpSelBar:not([hidden])',{timeout:90000});
  ok(await p.$$eval('#jpChecks li',x=>x.length>0 && x.every(li=>!li.classList.contains('fail'))) && /All checks passed/.test(await p.textContent('#jpChkSum')),'organised PDF passes every integrity check');
  ok(await p.textContent('#jpSaveTag')==='Saved' && /\bok\b/.test(await p.getAttribute('#jpSaveTag','class')) && await p.isVisible('#jpSaveTag') && !(await p.isDisabled('#jpPrintAll')) && !(await p.isDisabled('#jpPrintRoute')),'Routes & Organised PDF: tag '+(await p.textContent('#jpSaveTag'))+', Print Selected / Print All / Print / Download this route at the top');
  ok(!(await p.isVisible('#jpExportHint')),'Organise: just the button (no text when all is fine)');
  // v0.13.13: a page printed with the order after is at the start of that order in the organised PDF
  ok(await p.evaluate(([ref,k])=>{ const m=__rpPrint.state.result.manifest, i=m.findIndex(x=>x.ref===ref), js=m.map((x,j)=>x.orderKey===k?j:-1).filter(j=>j>=0); return i>=0 && js[0]===i && js.every((j,n)=>j===i+n); },globalThis.__startRef),'the organised PDF: the page is printed just before the pages of the order after');
  { const names=await p.$$eval('#jpRoutes .jp-route .jp-rname',x=>x.map(e=>e.textContent.replace(/^[^]*?(BAY|CITY|DEFERRED|UNASSIGNED|REVIEW)/,'$1').trim())); ok(names.slice(-2).join('|')==='UNASSIGNED|REVIEW' && names[0]==='BAY 01','routes in plan order, UNASSIGNED then the pages to check last: '+names.join(' | ')); }
  // balloons: Reallocations / To check filter the orders in the routes list
  { await p.click('#jpExpand'); const all=await p.$$eval('#jpRoutes tbody tr',x=>x.length); const rea=await p.evaluate(()=>__rpPrint.state.rea.map(r=>String(r.order)));
    await p.click('#jpTiles .jp-tile:has-text("Reallocations")'); const shown=await p.$$eval('#jpRoutes tbody tr td:nth-child(2)',x=>x.map(e=>e.textContent.trim()));
    ok(shown.length>0 && shown.length<all && shown.every(o=>rea.includes(o)) && /Showing only reallocated orders/.test(await p.textContent('#jpRoutes')),`balloon Reallocations shows only the reallocated orders (${shown.length} of ${all})`);
    await p.click('#jpTiles .jp-tile:has-text("To Check")'); ok(/Showing only orders to check/.test(await p.textContent('#jpRoutes')) && !/Nothing matches/.test(await p.textContent('#jpRoutes')) && await p.$$eval('#jpRoutes .jp-route',x=>x.length>=1 && x.some(e=>e.classList.contains('review'))) && /To Check\s*1/.test(await p.textContent('#jpTiles')),'balloon To Check filters to the orders to check (the page left in Review)');
    await p.click('#jpTiles .jp-tile:has-text("To Check")'); ok(await p.$$eval('#jpRoutes tbody tr',x=>x.length)===all && !/Showing only/.test(await p.textContent('#jpRoutes')),'clicking the balloon again shows every order'); await p.click('#jpExpand'); }
  // layout: the steps on the left; Routes and Organised PDF merged on the right
  ok((await p.$$eval('#jpRea th',x=>x.map(e=>e.textContent.trim()))).join('|')==='Order|Customer|From|To' && /Loading \d+/.test(await p.textContent('#jpRea')) && /\d{2}\.\d{2}/.test(await p.textContent('#jpRea tbody td:nth-child(3)')),'Reallocations: Order, Customer (+ Ship To), From (+ day), To (+ loading)');
  // v0.13.13: after organising, clicking a reallocated order opens it in Routes & Organised PDF
  { const o=(await p.textContent('#jpRea tbody tr:first-child td.ords')).trim(); await p.click('#jpRea tbody tr:first-child'); await p.waitForTimeout(300);
    ok((await p.textContent('#jpRoutes tr.focus td.ords')).trim()===o && await p.$$eval('#jpRoutes .jp-route.open',x=>x.length>=1),'clicking a reallocated order opens its route with the order selected ('+o+')'); }
  ok(await p.evaluate(()=>{ const w=document.querySelector('.jp-setup').getBoundingClientRect().width; return w>=370 && [...document.querySelectorAll('.jp-tbl')].every(t=>t.scrollWidth<=t.clientWidth+1); }),'the left side bar is 10% wider and no list needs a sideways scroll');
  { const hs=(await p.$$eval('#tab-print h2',x=>x.filter(e=>e.offsetParent).map(e=>e.textContent.replace(/\s+/g,' ').trim().replace(/ (Edit in Resources|Planning)$/,'')))).join('|'); ok(/^1Import PDF\|2Reallocations\|3Organise/.test(hs),'v0.13.13: steps on the left: 1 Import PDF, 2 Reallocations, 3 Organise: '+hs); }
  ok(await p.evaluate(()=>{ const s=document.querySelector('.jp-setup').getBoundingClientRect(), m=document.getElementById('jpOutput'); const mr=m.getBoundingClientRect(); const hs=[...document.querySelectorAll('#tab-print h2')].map(h=>h.textContent.trim());
    return s.right<=mr.left+1 && m.contains(document.getElementById('jpRoutes')) && m.contains(document.getElementById('jpOutPages')) && !hs.includes('Organised PDF') && !hs.includes('Routes'); }),'one merged section on the right (Routes and Organised PDF are not duplicated)');
  ok((await p.$$eval('#jpRoutes .jp-rhead.hd span',x=>x.map(e=>e.textContent.trim()).filter(Boolean))).join('|')==='Route / Bay|Drops|Orders' && /746\d{5}/.test(await p.textContent('#jpRoutes .jp-route .jp-rships')),'headings: Route / Bay (with its loadings), Drops, Orders');
  ok(await p.$$eval('#jpRoutes .jp-rships b',x=>x.length>=1),'a loading that is in more than one route / bay is in bold');
  // selecting a bay opens its orders; the right side previews the organised pages
  await p.click('#jpRoutes .jp-route:nth-child(2) .jp-rhead');
  ok((await p.$$eval('#jpRoutes .jp-route:nth-child(2).open th',x=>x.map(e=>e.textContent.trim()))).join('|')==='|Order|Customer|From|Notes|' && await p.$$eval('#jpRoutes .jp-route:nth-child(2).open tbody tr',x=>x.length>0 && x.every(r=>r.querySelector('input[type=checkbox]') && r.querySelector('button'))),'route details: tick box, order, customer (+ ship to), from, notes, view');
  // orders of the same customer (Ship To) one after another, in the list and in the PDF
  ok(await p.evaluate(()=>__rpPrint.state.plan.routes.every(r=>{ const s=r.orders.map(o=>o.ship).filter(Boolean); return s.every((x,i)=>s.indexOf(x)===i||s[i-1]===x); })),'orders of the same Ship To are next to each other in every route');
  ok(await p.$$eval('#jpOutPages figure',x=>x.length)>2 && (await p.textContent('#jpOutTitle')).length>0,'the organised pages of the selected route are previewed on the right');
  { const n=await p.$$eval('#jpOutPages figure',x=>x.length); await p.click('#jpOutPages figure >> nth=1'); await p.waitForSelector('#jpViewerBody figure'); ok(await p.$$eval('#jpViewerBody figure',x=>x.length)===n,`click to enlarge shows every page of the route, in order (${n} pages)`); await p.click('#jpViewerClose'); }
  // Ship To in the routes list + search (order, customer, ship to, loading, bay)
  await p.click('#jpExpand'); await p.click('#jpExpand'); if(!(await p.$$eval('#jpRoutes .jp-route.open',x=>x.length>3))) await p.click('#jpExpand');
  ok(/9100\d{4}/.test(await p.textContent('#jpRoutes')),'the routes list shows the ship to code of each customer');
  const nAll=await p.$$eval('#jpRoutes .jp-route',x=>x.length); const someShip=(await p.$$eval('#jpRoutes tbody tr .jp-ship',x=>x.map(r=>r.textContent)))[0];
  const search=async q=>{ await p.fill('#jpSearch',q); return p.$$eval('#jpRoutes .jp-route',x=>x.length); };
  ok(await search(list[0].order)===1,'search by order number'); ok(await search(someShip)>=1,'search by ship to'); ok(await search(list[1].name.slice(0,6))>=1,'search by customer name');
  ok(await search(list[0].load)>=1,'search by loading (shipment) number'); ok(await search('BAY 02')>=1,'search by bay'); ok(await search('zzzzz')===0 && await search('')===nAll,'no match shows nothing; clearing the search shows every route');
  ok(await search('5699001')===1 && (await p.textContent('#jpRoutes .jp-route .jp-rname')).includes(insTo),'the inserted and moved order is printed under the route it was moved to'); await search('');
  // choose what to print
  await p.evaluate(()=>{ const o=JDEPrint.exporter.extractPages; window.__cap=null; JDEPrint.exporter.extractPages=async(parts,t)=>{ window.__cap=parts[0].pageIndices.slice(); return o(parts,t); }; });
  const total=await p.evaluate(()=>__rpPrint.state.result.manifest.length);
  const sel=async()=>p.evaluate(()=>__rpPrint.selPages().length);
  ok(await p.isChecked('#jpSelAll') && await sel()===total && /Print Selected/.test(await p.textContent('#jpPrintSel')),'Select all is ticked: every route and order is selected');
  const r1=await p.evaluate(()=>__rpPrint.state.result.routes.map(r=>({n:r.name,p:r.pages.length})));
  await p.click('#jpRoutes .jp-route:nth-child(2) .jp-rhead input'); ok(await sel()===total-r1[0].p && !(await p.isChecked('#jpSelAll')),'unticking a route leaves it out ('+r1[0].n+') and clears Select all');
  const before2=await sel(); const pagesOfOrder=await p.evaluate(()=>{ const m=__rpPrint.state.result.manifest, r=__rpPrint.state.result.routes[1].name; const k=m.find(x=>x.route===r&&x.type==='page'); return m.filter(x=>x.orderKey===k.orderKey).length; });
  await p.click('#jpRoutes .jp-route:nth-child(3) tbody tr:nth-child(1) input'); ok(await sel()===before2-pagesOfOrder,'unticking a single order leaves only its pages out'); await p.click('#jpRoutes .jp-route:nth-child(3) tbody tr:nth-child(1) input');
  await p.click('#jpPrintSel'); await p.waitForFunction(()=>window.__cap!==null,null,{timeout:20000}); ok(await p.evaluate(()=>window.__cap.length)===total-r1[0].p,'Print Selected prints only the ticked routes and orders ('+(total-r1[0].p)+' of '+total+' pages)');
  await p.click('#jpSelAll'); ok(await sel()===total,'Select all brings everything back');
  // reprint one order
  await p.click('[data-jpmode=reprint]'); await p.fill('#jpQuery','5699999'); await p.waitForSelector('#jpRpPreview:not([hidden])');
  const [rp]=await Promise.all([p.waitForEvent('download'), p.click('#jpRpDownload')]); ok(rp.suggestedFilename()==='Reprint_5699999.pdf','Reprint: one order, original pages only');
  // ---------- NEW DAY: fixed routes are only a reference; routes come from Resources ----------
  { await p.evaluate(()=>window.__rpNav.show('plan')); await p.selectOption('#pDay','D2026-11-09'); await p.click('#expAll');
    await p.$eval('#newDayBtn',e=>e.click()); await p.click('#ndCal [data-d="2026-11-16"]'); ok((await p.textContent('#ndInfo')).includes('no routes planned yet'),'new day: “no routes planned yet”, fixed routes only a reference'); await p.click('#ndOk'); await p.waitForTimeout(300);
    ok(await p.$$eval('#pRoutes .route',x=>x.length)===0,'the new day has no routes (not built from the fixed routes)');
    await p.selectOption('#pDay','D2026-11-09'); await p.click('#expAll'); const dk=await p.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k);
    await p.check(`.drop[data-k="${dk}"] [data-act=tick]`); await p.click('#hDefer'); await p.waitForSelector('#dCal'); await p.click('#dCal [data-d="2026-11-16"]');
    ok(await p.$$eval('#dBay option',o=>o.some(x=>x.value==='FX-BAY 07')),'deferring to a day without routes offers the fixed bay as a reference'); await p.selectOption('#dBay','FX-BAY 07'); await p.click('#dOk'); await p.waitForTimeout(300);
    await p.selectOption('#pDay','D2026-11-16'); await p.click('#expAll'); const w=await p.textContent('#pRoutes');
    ok(!/not assigned/.test(w) && await p.$$eval('#pRoutes .route:not(.deferred)',x=>x.length)===1 && /BAY 07/.test(await p.textContent('#pRoutes .route:not(.deferred) .title')) && /fixed route/.test(await p.textContent('#pRoutes .route:not(.deferred) .title')) && await p.$$eval('#pRoutes .route:not(.deferred) .drop:not(.dh)',x=>x.length)===1,'v0.13.11: deferred with a fixed route to a day with no DIPS plan: the order shows on that bay (marked fixed route)');
    const c16=await p.$eval('#dbPlan [data-dbday="D2026-11-16"]',e=>e.className); await p.selectOption('#pDay','D2026-11-09'); const c09=await p.$eval('#dbPlan [data-dbday="D2026-11-09"]',e=>e.className); await p.selectOption('#pDay','D2026-11-16');
    ok(/\bpart\b/.test(c16) && /\bhas\b/.test(c09),'v0.13.11: a day with no DIPS plan but orders deferred to it: its button looks like a plan, without the green background');
    await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbday=\"D2026-11-16\"]'); await p.click('[data-rs=addrow]'); await p.click(cell(0,0)); await clip.paste('74699777\tBAY 07'); await p.waitForTimeout(300);
    await p.evaluate(()=>window.__rpNav.show('plan')); await p.selectOption('#pDay','D2026-11-16'); await p.click('#expAll'); const w2=await p.textContent('#pRoutes');
    ok(!/not assigned/.test(w2) && !/fixed route/.test(w2) && /BAY 07/.test(w2) && await p.$$eval('#pRoutes .route:not(.deferred)',x=>x.length)===1,'once Resources give the day a BAY 07, the deferred order is on it'); }
  // v0.13.11: deferring to a day that is not open: the day is opened and the orders show there as unassigned; the Deferred in balloon filters them
  { await p.evaluate(()=>window.__rpNav.show('plan')); await p.selectOption('#pDay','D2026-11-09'); await p.click('#expAll'); const dk=await p.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k);
    await p.check(`.drop[data-k="${dk}"] [data-act=tick]`); await p.click('#hDefer'); await p.waitForSelector('#dCal');
    ok(await p.$eval('#dCal [data-d="2026-11-09"]',e=>e.disabled) && !(await p.$eval('#dCal [data-d="2026-11-05"]',e=>e.disabled)) && !(await p.$eval('#dCal [data-d="2026-11-06"]',e=>e.disabled)),'v0.13.19: deferring: past days can be picked (to correct orders); only the drop\'s own day is blocked');
    await p.click('#dCal [data-d="2026-11-17"]');
    ok(/no DIPS plan loaded yet/.test(await p.textContent('#dSel')),'defer to a day that is not open: the window says the orders show there at once'); await p.click('#dOk'); await p.waitForTimeout(300);
    await p.selectOption('#pDay','D2026-11-17'); await p.click('#expAll');
    ok(await p.$$eval('#pRoutes .route.deferred .drop:not(.dh)',x=>x.length)===1 && !(await p.$('#pBanner .banner')),'… the order is on that day as Unassigned (no warning section any more)');
    ok(+await p.textContent('#pK5')>=1 && /1<\/b> drops/.test(await p.innerHTML('#pK5s')),'the Deferred in balloon counts the orders, with routes, drops, kg and EMO');
    await p.click('#pKdin'); await p.waitForTimeout(200); const fl=await p.$$eval('#pRoutes .drop:not(.dh)',x=>x.map(e=>/deferred in/.test(e.textContent)));
    ok(fl.length===1 && fl.every(Boolean) && /\bon2\b/.test(await p.getAttribute('#pKdin','class')),'pressing Deferred in lists only the orders deferred in');
    await p.selectOption('#pDay','D2026-11-09'); await p.click('#expAll'); const all=await p.$$eval('#pRoutes .drop:not(.dh)',x=>x.length); await p.click('#pKdin'); await p.waitForTimeout(200);
    ok(all>0 && await p.$$eval('#pRoutes .drop:not(.dh)',x=>x.length)===0 && +await p.textContent('#pK5')===0,'… on a day with none deferred in, the list is empty ('+all+' orders hidden)');
    await p.click('#pKdin'); ok(await p.$$eval('#pRoutes .drop:not(.dh)',x=>x.length)===all,'… pressing it again shows every order'); }
  // fix: a day opened only by a deferral has nothing loaded, so Upload Checking says New (not "Replaces loaded day") and the deferred order stays on it
  { const logN=()=>p.evaluate(()=>(JSON.parse(localStorage.getItem('routePlannerBeta.v082.state')).log||[]).length); const n0=await logN();
    const tf=path.join(TMP,'plan_17.xlsx'); { const wb=XLSX.readFile(path.join(DEMO,'REPORTS','week_46','DIPS_Plan_Tue.xlsx')); const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1}); const dv=rows[1][6]; for(let i=1;i<rows.length;i++) rows[i][6]=typeof dv==='number'?dv+7:String(dv).replace('2026-11-10','2026-11-17').replace('10/11/2026','17/11/2026'); const w2=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(w2,XLSX.utils.aoa_to_sheet(rows),'Sheet1'); XLSX.writeFile(w2,tf); }
    await p.click('#reportsBtn'); await p.waitForSelector('#fbDropFile',{state:'attached'}); await p.setInputFiles('#fbDropFile',tf); await p.waitForSelector('[data-act=add]',{timeout:30000});
    const st=(await p.textContent('.ptbl:not(.uptbl)')).replace(/\s+/g,' '); ok(/New · keeps 1 deferred-in order/.test(st) && !/Replaces/.test(st),'fix: the day opened only by a deferral shows "New · keeps 1 deferred-in order", not "Replaces loaded day" ('+st.slice(-90)+')');
    await p.click('[data-act=add]'); await p.waitForTimeout(1500); if(await p.$('#modal [data-act=ok]')) await p.click('#modal [data-act=ok]').catch(()=>{}); await p.waitForTimeout(500);
    await p.evaluate(()=>window.__rpNav.show('plan')); await p.selectOption('#pDay','D2026-11-17'); await p.click('#expAll');
    ok(await p.$$eval('#pRoutes .drop:not(.dh)',x=>x.some(e=>/deferred in/.test(e.textContent))) && await logN()>=n0,'… after loading that day, the deferred order is still on it (deferred in) and its change is still logged');
    await p.evaluate(()=>window.__rpNav.show('report')); ok(/17\.11|Tue/.test(await p.textContent('#tab-report')) && await logN()>=n0,'… and still in the Summary');
    await p.click('#reportsBtn'); await p.waitForSelector('#fbDropFile',{state:'attached'}); await p.setInputFiles('#fbDropFile',tf); await p.waitForSelector('[data-act=add]',{timeout:30000});
    ok(/Replaces loaded day/.test(await p.textContent('.ptbl:not(.uptbl)')),'a day with a real planning upload still says "Replaces loaded day"'); await p.click('#modal [data-act=close]'); await p.evaluate(()=>window.__rpNav.show('plan')); }
  // the day of a PDF is its DELIVERY date: this one was ordered on Monday 09.11 but is delivered on Tuesday 10.11
  { const od=path.join(TMP,'order_vs_delivery.pdf'); fs.writeFileSync(od, await checkSheetPdf([{load:String(tue[0][0]),order:'5688001',name:'ORDER DATE TEST BAR',date:'10/11/2026',orderDate:'09/11/2026'}],{}));
    await p.evaluate(()=>window.__rpNav.show('print')); await p.selectOption('#jpDay','D2026-11-09'); await p.setInputFiles('#jpFile',od); await p.waitForFunction(()=>document.getElementById('jpDay').value==='D2026-11-10',null,{timeout:30000});
    ok(true,'a PDF ordered on 09.11 - Mon and delivered on 10.11 - Tue sets the day to 10.11 - Tue: the delivery date is used, not the order date');
    // two PDFs of two days: each day uses only its own PDF (the other day's shipments are not "unassigned")
    { const fl=async()=>p.$$eval('#jpFiles li',x=>x.length); ok(await fl()===2,'both PDFs are imported (09.11 - Mon and 10.11 - Tue)');
      const tueRoutes=await p.$$eval('#jpRoutes .jp-route .jp-rname',x=>x.map(e=>e.textContent)); ok(!tueRoutes.some(n=>/UNASSIGNED|Not in Resources/i.test(n)) && tueRoutes.length===1,'Tuesday: only its own PDF is planned, the Monday shipments are not shown as unassigned ('+tueRoutes.map(x=>x.replace(/\s+/g,' ')).join(' | ')+')');
      ok(/Another day/.test(await p.textContent('#jpFiles')),'the PDF of the other day is marked “Another day — not used for the selected day”');
      await p.selectOption('#jpDay','D2026-11-09'); await p.waitForTimeout(500);
      ok(!/5688001/.test(await p.textContent('#jpRoutes')) && /Orders\s*\d+/.test((await p.textContent('#jpTiles')).replace(/\s+/g,' ')),'Monday: the Tuesday PDF is left out');
      // v0.13.13: the orders deferred out of Monday stay in their own section on Monday (do not load), which says where they go
      ok(/DEFERRED OUT - Do not load/.test(await p.textContent('#jpRoutes .jp-route.deferred .jp-rname')) && /Do not load · Deferred to .*16\.11.*17\.11/.test(await p.textContent('#jpRoutes .jp-route.deferred .jp-rname')) && /^Deferred to .*16\.11.*17\.11/.test(await p.evaluate(()=>__rpPrint.state.plan.routes.find(r=>r.kind==='deferred').info)),'DEFERRED OUT - Do not load: the section says the day each order goes to ('+(await p.textContent('#jpRoutes .jp-route.deferred .jp-rname'))+')');
      // the same file twice is refused; a second PDF of the same day is fine
      await p.setInputFiles('#jpFile',od); await p.waitForTimeout(1500); ok(await fl()===2 && /already imported/.test(await p.textContent('#toast')),'the same PDF cannot be imported twice');
      const od2=path.join(TMP,'tue_again.pdf'); fs.writeFileSync(od2, await checkSheetPdf([{load:String(tue[0][0]),order:'5688002',name:'SECOND TUESDAY BAR',date:'10/11/2026',orderDate:'09/11/2026'}],{}));
      await p.setInputFiles('#jpFile',od2); await p.waitForTimeout(1500); ok(await fl()===3 && !/already imported/.test(await p.textContent('#toast')),'v0.13.0: a second PDF of the same day is accepted'); }
    // Reprint: the loadings, grouped by the day they were loaded
    { await p.click('[data-jpmode=reprint]'); const days=await p.$$eval('#jpRpLoads .jp-lday',x=>x.map(e=>e.textContent.trim()));
      ok(days.join('|')==='09.11 - Mon|10.11 - Tue','Reprint lists the loadings grouped by day: '+days.join(', '));
      const first=await p.$('#jpRpLoads .jp-lgrp:first-child .jp-lchip'); const label=(await first.textContent()).replace(/\s+/g,' '); await first.click();
      ok(await p.$$eval('#jpRpList li',x=>x.length)>0 && /Loading \d+/.test(await p.textContent('#jpRpCount')),'clicking a loading lists its orders ('+label+')'); await p.click('[data-jpmode=organise]'); } }
  // an order deferred from Mon to Tue: its check sheet is in the Monday PDF; Tuesday's Printing must find it there
  { await p.evaluate(()=>window.__rpNav.show('plan')); await p.click('#dbPlan [data-dbday="D2026-11-09"]'); await p.click('#expAll');
    const dk=await p.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k); const ord=(await p.$eval(`.drop[data-k="${dk}"] .c-ord`,e=>e.textContent)).split(',')[0].trim();
    await p.check(`.drop[data-k="${dk}"] [data-act=tick]`); await p.click('#hDefer'); await p.waitForSelector('#dCal'); await p.click('#dCal [data-d="2026-11-10"]'); await p.selectOption('#dBay',{index:1}); await p.click('#dOk'); await p.waitForTimeout(300);
    await p.evaluate(()=>window.__rpNav.show('print')); await p.click('#dbPrint [data-dbday="D2026-11-10"]'); await p.waitForTimeout(800);
    ok((await p.textContent('#jpRea')).includes(ord) && !(await p.$('#jpRea tr.bad')) && !(await p.$('#jpRea tr.inf')),'Tuesday: the order deferred from Monday is a reallocation found in the PDF of its original day ('+ord+')');
    ok(!/not in any imported PDF|is not in the PDF/.test(await p.textContent('#jpWarnList')) && /Reallocations\s*(\d+) \/ \1(?!\d)/.test((await p.textContent('#jpTiles')).replace(/\s+/g,' ')),'… and nothing is flagged: all reallocations are applied');
    await p.fill('#jpSearch',ord); ok((await p.$$eval('#jpRoutes .jp-route',x=>x.length))===1,'… it is printed under its Tuesday route'); await p.fill('#jpSearch','');
    ok(await p.evaluate(()=>{ const t=document.querySelector('#jpRea .jp-tbl'); const c=[...document.querySelectorAll('#jpRea tbody tr:first-child td')]; const ws=i=>getComputedStyle(c[i]).whiteSpace; return ws(0)==='nowrap' && ws(2)==='nowrap' && ws(3)==='nowrap' && ws(1)==='normal' && t.scrollWidth<=t.clientWidth+1; }),'Reallocations: Order, From and To never wrap (the customer may), and the left bar is wide enough');
    // the original day's PDF is not imported (any more): only then is it flagged, as a warning
    const idx=await p.$$eval('#jpFiles li',x=>x.findIndex(li=>/09\.11 - Mon/.test(li.textContent))); await p.click(`#jpFiles li:nth-child(${idx+1}) .remove`); await p.waitForTimeout(800);
    ok(/not in any imported PDF/.test(await p.textContent('#jpWarnList')) && (await p.$$eval('#jpWarnList .jp-badge',x=>x.map(e=>e.className).join(' '))).includes('warning'),'if no imported PDF has the order, it is flagged as a warning');
    // v0.13.13: the Warnings balloon lists it: Order, Customer (+ Ship To), Tag, Error
    await p.click('#jpTiles [data-tile=Warnings]'); ok(await p.isVisible('#jpWarnPop') && (await p.$$eval('#jpWarnList th',x=>x.map(e=>e.textContent))).join('|')==='Order|Customer|Tag|Error' && await p.evaluate(o=>[...document.querySelectorAll('#jpWarnList tbody tr')].some(tr=>tr.children[0].textContent===o && /Deferred In/.test(tr.children[2].textContent) && /Not in PDF/.test(tr.children[3].textContent)),ord),'Warnings opens a balloon on top: Order, Customer, Tag (Deferred In), Error (Not in PDF)');
    await p.click('#jpWarnPop [data-jpclose]'); ok(!(await p.isVisible('#jpWarnPop')),'… closed with ✕');
    // v0.13.13: Organise loads the check sheets of the original day by itself (CHECK_SHEETS › JDE) — when no PDF of that day is there, the warning says so
    { const nm=require('./lib/checksheet').JDE_NAMES.Mon; await p.evaluate(n=>{ window.__keepMon={}; window.__fl(window.__TREE.CHECK_SHEETS.JDE,/\.pdf$/).filter(x=>x.f===n||/\bMon\b/.test(x.f)).forEach(x=>{ window.__keepMon[x.f]=x.node; delete x.dir[x.f]; }); },nm);
      await p.click('#jpExport'); await p.waitForFunction(()=>/No check sheets of/.test(document.getElementById('toast').textContent)&&!!__rpPrint.state.result,null,{timeout:60000}); await p.waitForTimeout(500);
      ok(/no check sheets of 09\.11 - Mon found in CHECK_SHEETS › JDE/.test(await p.textContent('#jpWarnList')) && await p.$$eval('#jpFiles li',x=>x.length)===2,'no PDF of the original day in the repository: the warning says which day is missing (09.11 - Mon)');
      await p.evaluate(()=>{ Object.assign(window.__TREE.CHECK_SHEETS.JDE.week_46, window.__keepMon); });
      const id0=await p.evaluate(()=>__rpPrint.state.result?__rpPrint.state.result.id:0);
      await p.click('#jpExport'); await p.waitForFunction(i=>__rpPrint.state.result&&__rpPrint.state.result.id!==i,id0,{timeout:90000}); await p.waitForTimeout(300);
      ok(await p.$$eval('#jpFiles li',x=>x.length)===3 && /auto-loaded/.test(await p.textContent('#jpFiles li:last-child')) && /09\.11 - Mon/.test(await p.textContent('#jpFiles li:last-child')),'Organise: the Monday PDF is loaded from CHECK_SHEETS › JDE by itself, tagged auto-loaded');
      ok(!/not in any imported PDF/.test(await p.textContent('#jpWarnList')) && await p.evaluate(o=>__rpPrint.state.result.manifest.some(m=>m.type==='page'&&/\|/.test(m.orderKey)&&m.orderKey.endsWith('|'+o)&&__rpPrint.state.plan.routes.find(r=>r.name===m.route).kind==='bay'),ord),'… and the deferred order prints on its Tuesday bay');
      // several PDFs of that day: newest first, one at a time, until the order is found; the day and the page decisions stay
      const files=async()=>p.$$eval('#jpFiles li',x=>x.map(li=>({auto:/auto-loaded/.test(li.textContent), t:li.querySelector('.name').textContent})));
      const rmAuto=async()=>{ while(true){ const i=(await files()).findIndex(f=>f.auto); if(i<0) break; await p.click(`#jpFiles li:nth-child(${i+1}) .remove`); await p.waitForTimeout(500); } };
      const organise=async()=>{ const id=await p.evaluate(()=>__rpPrint.state.result?__rpPrint.state.result.id:0); await p.click('#jpExport'); await p.waitForFunction(i=>__rpPrint.state.result&&__rpPrint.state.result.id!==i,id,{timeout:90000}); await p.waitForTimeout(300); };
      const extra=await checkSheetPdf([{load:String(plan[0][0]),order:'5677001',name:'NEWEST MONDAY BAR',date:'09/11/2026'}],{});
      await p.evaluate(b64=>{ const w=window.__TREE.CHECK_SHEETS.JDE.week_46; const mx=Math.max(...window.__fl(window.__TREE.CHECK_SHEETS.JDE,/\.pdf$/).map(x=>x.node.mod||0)); w['Monday_newest_extra.pdf']={b64,mod:mx+60000}; },Buffer.from(extra).toString('base64'));
      await rmAuto(); const tueOrd='5688002'; await p.evaluate(o=>{ const S=__rpPrint.state, pg=S.org.pages.find(x=>x.parsed.order===o); S.overrides[pg.ref]={action:'discard'}; __rpPrint.replan(); },tueOrd);
      await organise(); const f2=await files(), au=f2.filter(f=>f.auto);
      ok(au.length===2 && au[0].t==='Monday_newest_extra.pdf' && await p.evaluate(o=>__rpPrint.state.result.manifest.some(m=>m.type==='page'&&m.orderKey.endsWith('|'+o)),ord),'several PDFs of the original day: the newest is loaded first; it does not have the order, so the next one is loaded, and the search stops there ('+au.map(f=>f.t).join(', ')+')');
      ok(await p.evaluate(o=>{ const S=__rpPrint.state; return S.day==='D2026-11-10' && S.plan.discarded.some(d=>d.page.parsed.order===o && d.reason==='Discarded by user'); },tueOrd) && await p.$eval('#jpDay',e=>e.value)==='D2026-11-10','… the selected day and the decisions on the pages are kept');
      // a PDF of that day is there, but the order is not in it: the warning says so
      await rmAuto(); await p.evaluate(()=>{ window.__keepMon2={}; window.__fl(window.__TREE.CHECK_SHEETS.JDE,/\.pdf$/).filter(x=>x.f!=='Monday_newest_extra.pdf'&&/\bMon\b|Offloading_Sheet_Report_2/.test(x.f)).forEach(x=>{ window.__keepMon2[x.f]=x.node; delete x.dir[x.f]; }); });
      await organise(); await p.waitForTimeout(300);
      ok(/not in the check sheets of 09\.11 - Mon/.test(await p.textContent('#jpWarnList')) && !/no check sheets of Mon/.test(await p.textContent('#jpWarnList')) && (await files()).filter(f=>f.auto).length===1,'a PDF of the original day is found but the order is not in it: “not in the check sheets of 09.11 - Mon”');
      await p.evaluate(()=>{ const w=window.__TREE.CHECK_SHEETS.JDE.week_46; Object.assign(w, window.__keepMon2); delete w['Monday_newest_extra.pdf']; });
      // no repository: nothing is loaded, the warning says why; the organised PDF is not saved (grey tag)
      await rmAuto(); await p.evaluate(()=>{ __rpPrint.folder.status='none'; }); await organise();
      ok(/no repository connected/.test(await p.textContent('#jpWarnList')) && !(await files()).some(f=>f.auto) && /No repository connected/.test(await p.textContent('#toast')),'no repository: the check sheets of the original day cannot be loaded, the warning says so');
      ok(await p.textContent('#jpSaveTag')==='Not saved (no repository)' && /\bnone\b/.test(await p.getAttribute('#jpSaveTag','class')),'… and the tag says “Not saved (no repository)” in grey');
      await p.evaluate(()=>{ __rpPrint.folder.status='ok'; });
      // no PDF of the day imported at all: Organise is allowed when orders were deferred in, and loads only their check sheets
      while(await p.$$eval('#jpFiles li',x=>x.length)) { await p.click('#jpFiles li:first-child .remove'); await p.waitForTimeout(400); }
      ok(!(await p.isDisabled('#jpExport')) && /No PDF of this day is imported/.test(await p.textContent('#jpExportHint')),'no PDF of the day imported, but an order deferred in: Organise is allowed and says it will load its check sheets');
      await organise(); const f3=await files();
      ok(f3.length===1 && f3[0].auto && await p.evaluate(o=>__rpPrint.state.result.manifest.some(m=>m.type==='page'&&m.orderKey.endsWith('|'+o)&&__rpPrint.state.plan.routes.find(r=>r.name===m.route).kind==='bay'),ord),'… Organise loads the Monday PDF by itself and prints the deferred order on its Tuesday bay'); } }
  // v0.13.13: the planner — a different shipment is no warning when the PDF already prints the order on its planned route; the special sections never mix with a user route of the same name
  { const t=await p.evaluate(()=>{ const P=JDEPrint.planner; const pg=(i,sh,o)=>({ref:'t'+i,fileIndex:0,pageIndex:i,seq:i,parsed:{status:'ok',shipment:sh,order:o,customer:'C'+o,layoutName:'L',fingerprint:'f'+i,reasons:[]}});
      const pages=[pg(0,'100','A1'),pg(1,'200','A2'),pg(2,'200','A3'),pg(3,'300','A4'),pg(4,'300','A5'),pg(5,'300','A6'),pg(6,'400','A7')];
      const mapping={rows:[{shipment:'100',route:'BAY 01',line:1},{shipment:'200',route:'BAY 02',line:2},{shipment:'300',route:'Deferred in',line:3},{shipment:'400',route:'DEFERRED OUT - Do not load',line:4}],errors:[]};
      const ex={rows:[{shipment:'100',order:'A2',route:'BAY 02',line:1,label:'r1'},{shipment:'100',order:'A3',route:'BAY 01',line:2,label:'r2'},{shipment:'300',order:'A4',route:P.DEFERRED_IN,line:3,label:'r3'},{shipment:'300',order:'A5',route:P.DEFERRED,line:4,label:'r4'}],errors:[]};
      const plan=P.buildPlan({pages,mapping,exceptions:ex,routeOrder:['BAY 01','BAY 02','Deferred in','DEFERRED OUT - Do not load']}); const r=n=>plan.routes.find(x=>x.orders.some(o=>o.order===n));
      return {mm:plan.issues.filter(i=>i.code==='EXCEPTION_SHIPMENT_MISMATCH').map(i=>i.orderNo).join(','), a2:r('A2').name, a3:r('A3').name, a4:r('A4').kind+'|'+r('A4').title, a5:r('A5').kind+'|'+r('A5').title, a6:r('A6').kind+'|'+r('A6').title, a7:r('A7').kind+'|'+r('A7').title, n:plan.routes.length}; });
    ok(t.a2==='BAY 02' && t.mm==='A3' && t.a3==='BAY 02','“Shipment differs” is not raised when the PDF already prints the order on its planned route (only when the route differs): '+t.mm);
    ok(t.a4==='deferin|DEFERRED IN - Not allocated' && t.a6==='bay|Deferred in' && t.a5==='deferred|DEFERRED OUT - Do not load' && t.a7==='bay|DEFERRED OUT - Do not load' && t.n===6,'DEFERRED IN / DEFERRED OUT are sections of their own: a user route called “Deferred in” (or even “DEFERRED OUT - Do not load”) is never mixed with them ('+[t.a4,t.a6,t.a5,t.a7].join(' · ')+')'); }
  // a Viewer can print but not edit resources
  await p.click('#userBtn'); await p.click('#modal [data-act=switch]'); ok(await enter(p,'Warehouse'),'Warehouse (Viewer) is in');
  await p.evaluate(()=>window.__rpNav.show('res')); await p.click('#rsDays [data-dbday=\"D2026-11-09\"]'); const before=await txt(0,2);
  await p.click(cell(0,2)); await p.keyboard.type('Nope'); await p.keyboard.press('Enter');
  ok(await txt(0,2)===before && !(await p.isVisible('[data-rs=addrow]')) && !(await p.isVisible('[data-rs=newday]')),'Viewer: resources are view only');
  await p.click('nav [data-nav=plan]'); ok(await p.isVisible('.subnav [data-tab=print]'),'Viewer: Check Sheet Print available (Planning › Printing)');
  // ---------- START: the first window asks for access to the company folder, with a Reset button ----------
  { const c3=await demoContext(b,DEMO); const q=await c3.newPage(); await q.goto('file://'+APP); await q.waitForSelector('#modal [data-act=link]');
    ok(/Allow access to the company folder/.test(await q.textContent('#modal')) && await q.isVisible('#modal [data-act=reset]'),'first start without a folder: access window with a Reset button');
    await q.evaluate(()=>{ localStorage.setItem('routePlannerBeta.old','x'); localStorage.setItem('routePlannerBeta.usersConfig','{}'); localStorage.setItem('routePlannerBeta.v082.customers','{}'); sessionStorage.setItem('rp.user','x'); localStorage.setItem('routePlannerBeta.v082.prefs',JSON.stringify({theme:'dark',name:'Someone'})); }); await q.reload(); await q.waitForSelector('#modal [data-act=link]');
    await q.evaluate(async()=>{ __rpGate.setRoot(await window.showDirectoryPicker()); __rpGate.home(); });
    await q.waitForSelector('#modal [data-act=allow]'); ok(/Allow access to “Route_planning”/.test(await q.textContent('#modal')) && await q.isVisible('#modal [data-act=reset]'),'a remembered folder is the first window too: “Allow access to Route_planning”, with Reset');
    await q.evaluate(()=>{ localStorage.removeItem('tClickAgain'); new MutationObserver(()=>{ if(/Click again/.test(document.getElementById('modal').textContent)) localStorage.setItem('tClickAgain','1'); }).observe(document.getElementById('modal'),{subtree:true,childList:true,characterData:true}); });
    const reloaded=await Promise.all([q.waitForEvent('load',{timeout:8000}).then(()=>true).catch(()=>false),q.click('#modal [data-act=reset]')]); await q.waitForSelector('#modal [data-act=link]');
    ok(reloaded[0] && await q.evaluate(()=>localStorage.getItem('tClickAgain')===null),'v0.13.13: Reset of the Allow access window resets at the first click (never shows “Click again”)');
    ok(await q.waitForFunction(()=>localStorage.getItem('routePlannerBeta.old')===null && localStorage.getItem('routePlannerBeta.usersConfig')===null && localStorage.getItem('routePlannerBeta.v082.customers')===null && sessionStorage.getItem('rp.user')===null && !!localStorage.getItem('routePlannerDevice') && JSON.parse(localStorage.getItem('routePlannerBeta.v082.prefs')||'{}').theme==='dark' && !JSON.parse(localStorage.getItem('routePlannerBeta.v082.prefs')||'{}').name,null,{timeout:3000}).then(()=>true).catch(()=>false),'Reset at start clears all the browser\'s saved data (plan, customers, users list, session) and keeps only the theme and the computer id');
    await q.evaluate(async()=>{ __rpGate.setRoot(await window.showDirectoryPicker()); __rpGate.home(); }); await q.waitForSelector('#modal [data-act=allow]'); await q.click('#modal [data-act=allow]'); await q.waitForSelector('[data-act="u:Alex"]');
    ok(true,'Allow access goes on to “Who is planning?”'); await c3.close(); }
  // ---------- START WORKFLOW (v0.13.15): all checks green = no check window; Files › Saved Plans opens, with ＋ New plan ----------
  { const c5=await demoContext(b,DEMO); const q=await c5.newPage(); const e5=[]; q.on('pageerror',e=>e5.push(e.message)); await q.goto('file://'+APP); ok(await enter(q,'Alex',{keepStart:true}),'Alex is at the start window');
    ok(/Files/.test(await q.textContent('#modal h2')) && await q.$eval('#modal .fbtab.on',e=>e.dataset.act)==='m:plan' && await q.isVisible('#modal [data-act=snew]') && await q.isVisible('#modal [data-act=sskip]'),'v0.13.15: after the user, the Files window opens on Saved Plans with ＋ New plan and Close');
    ok(!/What are you planning|Master data &/.test(await q.textContent('#modal')),'v0.13.15: no “What are you planning?” or “Master data & reports” window');
    await q.click('#modal [data-act=sskip]'); ok(!(await q.isVisible('#modal')),'Close goes to the planner'); await c5.close();
    // ＋ New plan = a blank plan: no day open (it asks first when there are changes not saved)
    const c6=await demoContext(b,DEMO); const r=await c6.newPage(); r.on('pageerror',e=>e5.push(e.message)); await r.goto('file://'+APP); await enter(r,'Alex');
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.$eval('#uploadBtn',e=>e.click()); await r.waitForSelector('input[name=fb]'); await r.check('input[value="REPORTS/week_46/DIPS_Plan_Mon.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(600);
    await openPlans(r); await r.click('#modal [data-act=snew]'); await r.waitForSelector('#modal [data-act=savefirst]'); ok(/not saved/.test(await r.textContent('#modal')),'v0.13.15: New plan with changes not saved asks Save first / New plan without saving');
    await Promise.all([r.waitForEvent('load',{timeout:15000}).catch(()=>null), r.click('#modal [data-act=ok]')]); await enter(r,'Alex');
    ok((await r.$$eval('#pDay option',o=>o.filter(x=>x.value).length))===0 && /not saved yet/.test(await lineTxt(r)),'v0.13.15: New plan: a blank plan (no day open, no working file)'); ok(!e5.length,'no script errors (start workflow)'+(e5.length?': '+e5.join(' | '):'')); await c6.close(); }
  // ---------- UPLOAD: a planning sheet (Fri) and a resources sheet (Wed) in one go ----------
  { const c7=await demoContext(b,DEMO); const r=await c7.newPage(); const e7=[]; r.on('pageerror',e=>e7.push(e.message)); await r.goto('file://'+APP); await enter(r,'Alex');
    const wedDriver=XLSX.utils.sheet_to_json(XLSX.readFile(path.join(DEMO,'REPORTS','week_46','RES_Wed.xlsx')).Sheets.Sheet1,{header:1})[1][2];
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.$eval('#uploadBtn',e=>e.click()); await r.waitForSelector('input[name=fb]'); await r.check('input[value="REPORTS/week_46/DIPS_Plan_Fri.xlsx"]'); await r.check('input[value="REPORTS/week_46/RES_Wed.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]');
    ok(!/used it anyway/.test(await r.textContent('#modal')),'a RESOURCES sheet of another day is not used for the planning day');
    await r.click('[data-act=add]'); await r.waitForTimeout(500);
    const opts=await r.$$eval('#pDay option',o=>o.map(x=>x.textContent.replace(/\s+/g,' ').trim())); ok(opts.some(x=>/13\.11 - Fri/.test(x)) && opts.some(x=>/11\.11 - Wed/.test(x)),'two days: 13.11 - Fri (planning) and 11.11 - Wed (resources only): '+opts.join(' | '));
    await r.click('#dbPlan [data-dbday="D2026-11-13"]'); await r.click('#expAll'); const fri=await r.textContent('#pRoutes'); ok(await r.$$eval('#pRoutes .drop:not(.dh)',x=>x.length)>0 && !fri.includes(wedDriver) && /ROUTE/.test(fri),'Fri has the orders of the planning sheet and does not take the Wednesday crews (it shows route codes)');
    await r.click('#dbPlan [data-dbday="D2026-11-11"]'); await r.click('#expAll'); ok(await r.$$eval('#pRoutes .drop:not(.dh)',x=>x.length)===0 && (await r.textContent('#pRoutes')).includes(wedDriver),'Wed has only the routes of the resources sheet (no orders)');
    await r.evaluate(()=>window.__rpNav.show('res')); await r.click('#rsDays [data-dbday="D2026-11-11"]'); ok((await r.textContent('#rsGrid')).includes(wedDriver),'the resources sheet feeds the Resources tab of its own day'); ok(!e7.length,'no script errors (upload test)'); await c7.close(); }
  // ---------- UPLIFTS (v0.12.0): the outstanding report, automatic and manual plan, map, Uplift Control, Printing, Change report — and the HOME page ----------
  { const c8=await demoContext(b,DEMO); const r=await c8.newPage(); const e8=[]; r.on('pageerror',e=>e8.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Alex'),'Alex is in (uplifts)'); await r.clock.setFixedTime(new Date('2026-11-11T07:30:00'));   // “today” = Wed 11.11 (only matches today or later are flagged)
    ok(await r.evaluate(()=>document.getElementById('tab-home').classList.contains('on')) && (await r.$$eval('header nav button',x=>x.map(b=>b.dataset.nav||b.dataset.tab))).join()==='overview,plan,ops,report,options','the planner opens on the Home page, the first tab');
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]');
    ok(!(await r.isDisabled('input[value="REPORTS/week_46/PROD_Mon.xlsx"]')),'Reports: Planning Data — Products can be imported');
    for(const wd of ['Mon','Tue','Wed','Thu','Fri']) for(const k of ['DIPS_Plan','RES','PROD']) await r.check(`input[value="REPORTS/week_46/${k}_${wd}.xlsx"]`);
    await r.click('#modal [data-act="m:delivery"]'); ok(!(await r.isDisabled('input[value="REPORTS/week_46/UPLIFTS_Mon_AM.xlsx"]')) && !(await r.isDisabled('input[value="REPORTS/week_46/POD_Mon.xlsx"]')),'Reports: Delivery Control — Uplifts and POD can be imported');
    for(const f of ['Mon_AM','Mon_PM','Tue_AM','Tue_PM','Wed_AM']) await r.check(`input[value="REPORTS/week_46/UPLIFTS_${f}.xlsx"]`);
    await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); ok(/Uplifts outstanding:[\s\S]*UPLIFTS_Wed_AM\.xlsx › CU_Rep \(11\.11 - Wed 07:30\): 6 orders from 6 lines/.test((await r.textContent('#modal')).replace(/\s+/g,' ')),'the CU report (CU_Rep layout) is recognised; its time is the moment of the upload (the page clock, Wed 07:30); the totals row is left out');
    await r.click('[data-act=add]'); await r.waitForTimeout(800);
    const st=await r.evaluate(()=>{ const s=__rpUpl.state(), pl=__rpUpl.plan(); const it=Object.values(s.items); return {n:it.length, open:it.filter(u=>!u.closed).map(u=>u.no), done:it.filter(u=>u.closed).length, pl, reps:s.reports.length}; });
    { const chk=await r.evaluate(()=>{ const it=Object.values(__rpUpl.state().items); const multi=it.filter(u=>u.lines.length>1);
        return {nums:it.every(u=>/^77\d{5}$/.test(u.no)), multi:multi.length, sums:it.every(u=>Math.abs(u.value-u.lines.reduce((t,l)=>t+(l.amount||0),0))<0.005), low:multi.every(u=>u.status===560), ok540:it.some(u=>u.status===540)}; });
      ok(chk.nums && chk.multi>0 && chk.sums && chk.low && chk.ok540,'one uplift per order: lines summed (Extended Amount), lowest Next Status, no uplift made from the totals row ('+chk.multi+' orders with several lines)'); }
    ok(st.reps===5 && st.open.length===6 && st.done===8,`5 reports loaded: 6 outstanding (the Wed 08:00 report), 8 completed (not in a later report) — ${st.open.length} / ${st.done}`);
    { const pr=await r.evaluate(()=>__rpUpl.prop()); ok(!Object.keys(st.pl).length && st.open.every(no=>pr[no] && pr[no].date==='2026-11-11' && pr[no].load),'each outstanding uplift matches its customer\'s Wednesday delivery — a match to confirm, not planned yet'); }
    // PLANNING › UPLIFT CONTROL (sub heading of Planning): summary, planned days (confirm), history
    await r.evaluate(()=>window.__rpNav.show('plan')); ok((await r.$$eval('#subnav button',x=>x.map(b=>b.textContent.trim()))).join('|')==='Planning|Uplift|Resources|Printing','Planning has a sub heading: Planning | Uplift | Resources | Printing');
    await r.evaluate(()=>window.__rpNav.show('upl')); ok(await r.$eval('nav [data-nav=plan]',e=>e.classList.contains('on')) && await r.$eval('.subnav [data-tab=upl]',e=>e.textContent.trim()==='Uplift'),'v0.13.10: Uplift is a sub heading of Planning (the parent stays highlighted)');
    ok((await r.$$eval('table[data-tbl=upl] thead th',x=>x.map(e=>e.textContent.replace(/[▲▼]/,'').trim()).filter(Boolean))).join('|')==='Uplift Order|Customer Name|Status|Value|Schedule pick|Route|Day Planned|Attempt|First seen|Last seen|Comments','Uplift summary columns: Uplift Order, Customer Name, Status, Value, Schedule pick, Route, Day Planned, First seen, Last seen, Comments (+ (i) and Allocate)');
    ok(await r.$$eval('table[data-tbl=upl] .ibtn svg.info-ic',x=>x.length)===6,'the history button is the (i) icon');
    ok((await r.$$eval('table[data-tbl=upl] > tbody > tr',x=>x.filter(t=>/Not Planned/.test(t.textContent)).length))===6 && !/confirm in Planned days|no delivery on the loaded days/.test(await r.textContent('table[data-tbl=upl]')) && await r.$$eval('table[data-tbl=upl] [data-uact=hist]',x=>x.length)===6 && await r.$$eval('table[data-tbl=upl] [data-uact=alloc]',x=>x.length)===6,'until confirmed, the summary just says “Not Planned” (no match message); each row has (i) and Allocate');
    { const t0=await r.$$eval('table[data-tbl=upl] .uc-lines',x=>x.length); await r.click('table[data-tbl=upl] [data-uctg] >> nth=0'); const lt=await r.textContent('table[data-tbl=upl] .uc-lines'); await r.click('table[data-tbl=upl] [data-uctg] >> nth=0');
      ok(t0===0 && /Ln Ty/.test(lt) && /CU/.test(lt) && await r.$$eval('table[data-tbl=upl] .uc-lines',x=>x.length)===0,'the › button under the order number opens its product lines; pressed again it closes them'); }
    await r.click('[data-ucv=days]'); await r.click('#dbUpl [data-dbday="D2026-11-11"]');
    ok(await r.$$eval('table[data-tbl=upld] > tbody > tr',x=>x.length)===6 && /delivery: 5600/.test(await r.textContent('table[data-tbl=upld]')),'Planned days (same day buttons): Wednesday lists the deliveries with an uplift outstanding');
    { const n=()=>r.$$eval('table[data-tbl=upld] > tbody > tr:not(.uc-lines)',x=>x.length); await r.selectOption('#ucFSt2','560'); const f1=await n(); await r.selectOption('#ucFSt2',''); const f0=await n(); ok(f1===6 && f0===6 && (await r.$$eval('#ucFSt2 option',o=>o.length))>=2,'v0.12.84: Planned days can be filtered by the report status too (Status 560: '+f1+')'); }
    await r.click('table[data-tbl=upld] [data-uctg] >> nth=0'); ok(await r.$$eval('table[data-tbl=upld] .uc-lines',x=>x.length)===1,'… with the same product lines toggle'); await r.click('table[data-tbl=upld] [data-uctg] >> nth=0');
    await r.click('#dbUpl [data-dbday="D2026-11-10"]'); ok(!(await r.$('table[data-tbl=upld] .flag.dup')),'a day before today has nothing “to confirm”'); await r.click('#dbUpl [data-dbday="D2026-11-11"]');
    await r.check('[data-ucs] >> nth=0'); await r.click('[data-uc=confsel]'); ok(Object.keys(await r.evaluate(()=>__rpUpl.plan())).length===1,'“Confirm selected” confirms one');
    await r.click('[data-uc=confall]'); const pl2=await r.evaluate(()=>__rpUpl.plan()); ok(Object.values(pl2).length===6 && Object.values(pl2).every(x=>x.date==='2026-11-11' && !x.manual),'“Confirm all”: every match is planned, status Auto');
    await r.click('[data-ucv=sum]'); ok((await r.$$eval('table[data-tbl=upl] tbody tr',x=>x.filter(t=>/Auto/.test(t.textContent) && !/Auto · /.test(t.textContent)).length))===6,'Day Planned shows the tag “Auto” (without the user name)');
    { const rowsN=()=>r.$$eval('table[data-tbl=upl] > tbody > tr:not(.uc-lines)',x=>x.length);
      const pickDay=async v=>{ await r.$eval('#ucFDay',e=>e.click()); await r.waitForSelector('#mcPop .mc-grid'); await r.$eval(v==='none'||v===''?`#mcPop [data-mca="${v}"]`:`#mcPop [data-mcd="${v}"]`,e=>e.click()); await r.waitForTimeout(150); };
      await r.$eval('#ucFDay',e=>e.click()); await r.waitForSelector('#mcPop .mc-grid'); ok((await r.$$eval('#mcPop .mc-d.has',x=>x.map(e=>e.dataset.mcd))).includes('2026-11-11') && await r.$$eval('#mcPop .mc-d:disabled',x=>x.length)>0 && (await r.$$eval('#ucFSt option',o=>o.map(x=>x.value))).includes('560'),'v0.13.13: the day planned filter opens a mini calendar (only days with uplifts can be picked); the status filter stays a list');
      await r.$eval('#tab-upl h1',e=>e.click()); ok(!(await r.$('#mcPop')),'… a click outside closes the calendar');
      await r.$eval('#ucFDay',e=>e.click()); await r.waitForSelector('#mcPop .mc-grid'); ok(await r.evaluate(()=>document.activeElement&&document.activeElement.dataset.mcd)==='2026-11-11','… the keyboard starts on the day with uplifts');
      await r.keyboard.press('Escape'); ok(!(await r.$('#mcPop')) && await r.evaluate(()=>document.activeElement&&document.activeElement.id)==='ucFDay','… Escape closes the calendar and goes back to its button');
      { const t=await r.evaluate(()=>{ const D=window.__rpDates; return {amb:D.nameDate('12.03 - Thu RES.xlsx'), kept:D.nameDate('11.12 - Thu - Resources - Alex - 16.35.xlsx'), mmdd:D.parseDateCell('11/30/2026'), bad:D.parseDateCell('31/31/2026'), dmy:D.parseDateCell('01/12/2026'), old:D.oldLbl('Thu 12.11'), lbl:D.dayLbl('2026-12-01')}; });
        ok(t.amb&&/-03-12$/.test(t.amb.date) && t.kept&&t.kept.date==='2026-11-12','v0.13.13: a hand-named “12.03 - Thu RES.xlsx” is read day first (12 March: '+(t.amb&&t.amb.date)+'); a file kept by the HUB “11.12 - Thu - Resources - …” is still read month first (12 Nov)');
        ok(t.mmdd==='2026-11-30' && t.bad===null && t.dmy==='2026-12-01','v0.13.13: a date cell with a month over 12 is read month first when only that works (11/30 → 30 Nov), an impossible date gives none, 01/12 stays 1 Dec');
        ok(t.old==='12.11 - Thu' && t.lbl==='01.12 - Tue','v0.13.13: an old label “Thu 12.11” reads as “12.11 - Thu”; 2026-12-01 shows as 01.12 - Tue'); }
      await pickDay('2026-11-11'); const a1=await rowsN(); ok(/11\.11 - Wed/.test(await r.textContent('#ucFDay')),'… the button shows the day picked: '+(await r.textContent('#ucFDay')).trim()); await pickDay('none'); const a2=await rowsN(); await pickDay('');
      await r.selectOption('#ucFSt','560'); const a3=await rowsN(); await r.selectOption('#ucFSt','');
      ok(a1===6 && a2===0 && a3===6,`filter by day (11.11 - Wed: ${a1}, not planned: ${a2}) and by status (560: ${a3})`);
      await pickDay('2026-11-11'); await r.click('.sclr[data-ucclr]'); ok(await r.$eval('#ucFDay',e=>e.dataset.v)==='' && await rowsN()===6,'the ✕ clears the day and status filters too');
      // v0.13.13: a date column of the headings (Day Planned) filters with the mini calendar too
      await r.click('[data-xff=upl][data-xfk=day]'); await r.waitForSelector('#xfPop .mc-grid'); ok(/November 2026/.test(await r.textContent('#xfPop .mc-nav')) && await r.$eval('#xfPop [data-mcd="2026-11-11"]',e=>e.classList.contains('has')),'v0.13.13: the funnel of Day Planned opens the mini calendar on the month of the data, the day with uplifts marked');
      await r.click('#xfPop [data-mcm="1"]'); ok(/December 2026/.test(await r.textContent('#xfPop .mc-nav')),'… ‹ › change the month'); await r.click('#xfPop [data-mcm="-1"]');
      await r.click('#xfPop [data-mcd="2026-11-11"]'); ok(/1 day picked: 11\.11 - Wed/.test(await r.textContent('#xfPop .mc-n')),'… a click picks the day'); await r.click('#xfPop [data-mca=ok]'); await r.waitForTimeout(150);
      ok(await rowsN()===6 && await r.$$eval('table[data-tbl=upl] .xf-f.on',x=>x.length)===1,'… OK filters the list (6 uplifts on 11.11 - Wed), the funnel is highlighted');
      await r.click('.sclr[data-ucclr]'); }
    await r.click(`table[data-tbl=upl] [data-uact=hist][data-no="${st.open[0]}"]`); const hm=await r.textContent('#modal'); ok(/history/.test(hm) && /First seen in the report/.test(hm) && /Allocation confirmed \(auto\)/.test(hm) && /status 560/.test(hm),'(i) opens the history of the order: report snapshots and the confirmation');
    await r.fill('#uhNote','printed, keys at the bar'); await r.click('#modal [data-act=save]'); await r.waitForTimeout(200);
    ok(/printed, keys at the bar\s*\d\d\.\d\d \d\d:\d\d · Alex/.test(await r.textContent(`table[data-tbl=upl] tbody tr:has([data-no="${st.open[0]}"])`)),'Comments column: the last comment of the history, with when and who (v0.13.19: date time · user, on its right)');
    await r.click(`table[data-tbl=upl] [data-uact=hist][data-no="${st.open[0]}"]`); ok(/Comment\s*note: printed, keys at the bar/.test(await r.textContent('#modal')),'… the comment is in the history'); await r.click('#modal [data-act=close]');
    ok(await r.evaluate(()=>Object.values(__rpUpl.state().items).filter(u=>u.closed).every(u=>u.closed.date && u.closed.route)),'completed uplifts keep the day and route they were planned on (records)');
    // HOME: balloons with the totals
    await r.evaluate(()=>window.__rpNav.show('home')); const balls=await r.$$eval('.hball',x=>x.map(e=>({cls:e.className, t:e.textContent.replace(/\s+/g,' ')})));
    ok(balls.length===5 && balls.every(x=>!/none/.test(x.cls)),'Home: the five days of week 46 are balloons with a plan open');
    const wed=balls.find(x=>/11\.11 - Wed/.test(x.t)).t; ok(['Bays','Drops','Orders','Kgs','Km','Pallets','Products','CS','EA','KEG','Uplifts'].every(w=>new RegExp(w,'i').test(wed)) && /Planned\s*6/.test(wed) && /CS\s*[\d,]+/.test(wed),'Home: each balloon shows bays, drops, orders, kgs, km, pallets, products (CS / EA / KEG) and uplifts — '+wed.slice(0,160));
    await r.click('[data-hwnav="1"]'); const nxt=await r.$$eval('.hball',x=>x.map(e=>e.className)); ok(nxt.length===5 && nxt.every(c=>/none/.test(c)) && await r.evaluate(()=>{ const a=getComputedStyle(document.querySelector('.hball.none')).backgroundColor; return a!=='rgb(255, 255, 255)'; }),'Home: days with no plan (week 47) are greyed out');
    await r.click('.hball.none >> nth=0'); ok(/Open the plan for 16\.11 - Mon/.test(await r.textContent('#modal')),'Home: clicking a day with no plan opens the window to create it'); await r.click('#modal [data-act=close]');
    await r.click('[data-hwnav="-1"]'); await r.click('[data-hday="D2026-11-11"]'); ok(await r.evaluate(()=>document.getElementById('tab-plan').classList.contains('on')) && await r.$eval('#dbPlan .ds-day.on',e=>e.dataset.dbday)==='D2026-11-11','Home: clicking a planned day opens it in Planning');
    // PLANNING: the UPLIFT column (red numbers) between Orders and Kg, triangles on the map, the Uplifts button
    await r.click('#expAll'); ok((await r.$$eval('.route:first-of-type .drop.dh span',x=>x.map(e=>e.textContent.trim()).filter(Boolean))).join('|').startsWith('Customer|Orders|Uplift|Kg'),'Planning: new column UPLIFT between ORDERS and KG');
    const nos=await r.$$eval('.drop .c-upl .upl-no',x=>x.map(e=>e.textContent)); ok(nos.length===6 && await r.$eval('.drop .c-upl .upl-no',e=>getComputedStyle(e).color==='rgb(209, 26, 42)'),'Planning: the uplift numbers are shown in red on their drops ('+nos.join(', ')+')');
    ok(await r.$$eval('.drop .c-ord, .drop .c-upl',x=>x.every(e=>e.innerHTML.split('<br>').every(l=>l.split(', ').length<=3))),'orders and uplifts of one customer: separated by “, ”, at most 3 per line');
    const mk=await r.evaluate(()=>__rpUpl.markers()); ok(mk.length>=5 && await r.$$eval('.upl-ic polygon',x=>x.length)===mk.length,'Map: the outstanding uplifts are triangles ('+mk.length+')');
    ok(await r.evaluate(()=>document.getElementById('uplBtn').getAttribute('aria-pressed')==='false'),'v0.13.03: the Uplifts (not planned) filter starts off'); await r.click('#uplBtn');   // on again for the checks below
    ok(await r.evaluate(()=>{ const u=document.getElementById('uplBtn'), c=document.getElementById('pBays'); return u.getBoundingClientRect().top>=c.getBoundingClientRect().bottom-1 && getComputedStyle(u).backgroundColor==='rgb(75, 85, 99)'; }),'Show on map: the Uplifts button is below the bay buttons, dark grey in the light theme');
    ok(/Uplifts \(6\)/.test(await r.textContent('#uplBtn')) && /Planned CU \(6\)/.test(await r.textContent('#uplPlBtn')),'two buttons: Uplifts (6 outstanding) and Planned CU (6 allocated to Wednesday)');
    { const nU=[]; for(const d of ['D2026-11-09','D2026-11-13']){ await r.click(`#dbPlan [data-dbday="${d}"]`); nU.push([await r.textContent('#uplBtn'), await r.textContent('#uplPlBtn')]); } await r.click('#dbPlan [data-dbday="D2026-11-11"]'); await r.click('#expAll');
      ok(nU.every(x=>/Uplifts \(6\)/.test(x[0]) && /Planned CU \(0\)/.test(x[1])),'Uplifts (x) is the total outstanding on every day; Planned CU (x) counts the day ('+nU.map(x=>x.join(' / ')).join(' · ')+')'); }
    await r.click('#uplPlBtn'); ok((await r.evaluate(()=>__rpUpl.markers())).length===0,'Planned CU hides the triangles of the uplifts planned on the day'); await r.click('#uplPlBtn');
    ok(await r.evaluate(()=>{ const ic=document.querySelector('.upl-ic'); const pane=ic.closest('.leaflet-pane'); const ov=document.querySelector('#pMap .leaflet-overlay-pane'); return +getComputedStyle(pane).zIndex < +getComputedStyle(ov).zIndex && ic.getBoundingClientRect().width<=14; }),'the triangles are smaller and drawn under the delivery dots');
    ok(await r.evaluate(()=>[...document.querySelectorAll('.upl-ic')].some(ic=>{ const b=ic.getBoundingClientRect(); return [[.5,.85],[.25,.9],[.75,.9],[.5,.5]].some(([fx,fy])=>{ const el=document.elementFromPoint(b.left+b.width*fx,b.top+b.height*fy); return !!el && !!el.closest('.upl-ic'); }); })),'… and they can still be clicked where no dot covers them');
    await r.evaluate(()=>{ document.documentElement.dataset.theme='dark'; }); ok(await r.$eval('#uplBtn',e=>getComputedStyle(e).backgroundColor==='rgb(203, 213, 225)'),'… light grey in the dark theme'); await r.evaluate(()=>{ document.documentElement.dataset.theme='light'; });
    // UPLIFT CONTROL (sub heading of Resources): allocate by hand to a route without a delivery for that customer
    await r.evaluate(()=>window.__rpNav.show('res')); ok((await r.$$eval('#subnav button',x=>x.map(b=>b.textContent.trim()))).join('|')==='Planning|Uplift|Resources|Printing','v0.13.10: Resources is a sub heading of Planning');
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('upl')); const uc=await r.textContent('#tab-upl'); ok(/Uplift Control/.test(uc) && /6\s*outstanding/.test(uc) && /8\s*complete/.test(uc) && /11\.11 - Wed 07:30/.test(uc),'Uplift Control: summary of the outstanding uplifts and the records');
    ok(await r.$$eval('#tab-upl tbody tr',x=>x.length)>=6 && await r.$$eval('[data-uact=goday]',x=>x.length)===6,'Uplift Control: each outstanding uplift shows the day planned (a button to open it) and its route');
    const no=st.open[0]; await r.click(`#tab-upl [data-uact=alloc][data-no="${no}"]`); await r.waitForSelector('#uaDay'); await r.selectOption('#uaDay','D2026-11-12'); await r.waitForTimeout(100);
    const ld=await r.$$eval('#uaLoad option',x=>{ const o=x.find(e=>!/delivers this customer/.test(e.textContent)); return o?o.value:x[0].value; }); await r.selectOption('#uaLoad',ld); await r.click('#modal [data-act=ok]'); await r.waitForTimeout(200);
    const p1=await r.evaluate(n=>__rpUpl.plan()[n],no); ok(p1.manual && p1.date==='2026-11-12' && String(p1.load)===String(ld),'a planner allocates an uplift by hand to any route ('+no+' → Thu, load '+ld+')');
    await r.click('[data-ucf=hand]'); ok(await r.$$eval('#tab-upl table[data-tbl=upl] tbody tr',x=>x.length)===1 && /Manual · Alex/.test(await r.textContent('#tab-upl table[data-tbl=upl] tbody')),'Uplift Control: filter “allocated by hand”'); await r.click('[data-ucf=open]');
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('#dbPlan [data-dbday="D2026-11-12"]'); await r.click('#expAll'); ok(await r.$$eval(`.drop.uplonly[data-un="${no}"]`,x=>x.length)===1 && /uplift only/.test(await r.textContent(`.drop.uplonly[data-un="${no}"]`)),'Planning: an uplift put on a route with no delivery for that customer is an “uplift only” stop');
    // PRINTING › Uplift: separate PDF, a cover per route and a docket per uplift
    await r.evaluate(()=>window.__rpNav.show('print')); ok((await r.$$eval('[data-jpmode]',x=>x.map(e=>e.textContent.trim()))).join('|')==='Delivery|Uplift|Reprint a Docket','Printing sections: Delivery | Uplift | Reprint a Docket');
    await r.click('#dbPrint [data-dbday="D2026-11-11"]'); await r.click('[data-jpmode=uplift]'); ok(/5 uplifts on 5 routes/.test(await r.textContent('#jpUpHint')),'Printing › Uplift: the uplifts planned for Wednesday, by route ('+(await r.textContent('#jpUpHint'))+')');
    // the uplift docket PDF (CHECK_SHEETS/UPLIFTS): each page matched with the report by Order No
    const UPDF=path.join(DEMO,'CHECK_SHEETS','UPLIFTS','week_46','Uplift_dockets_Wed.pdf');
    await r.click('#jpUpJde'); await r.waitForSelector('input[name=jde]'); ok(/CHECK_SHEETS › UPLIFTS/.test(await r.textContent('#modal')) && /Uplift_dockets_Wed\.pdf/.test(await r.textContent('#modal')),'Uplift: “Choose from CHECK_SHEETS › UPLIFTS” lists the uplift docket PDFs');
    await r.check('input[name=jde]'); await r.click('#jdeOk'); await r.waitForFunction(()=>document.querySelectorAll('#jpUpFiles tbody tr').length>0,null,{timeout:60000});
    const ut=(await r.textContent('#jpUpFiles')).replace(/\s+/g,' ');
    ok(await r.$$eval('#jpUpFiles tbody tr',x=>x.length)===7 && /7799901.*✗ not in the uplifts report/.test(ut) && !/Load No \d+ ≠ shipment/.test(ut) && /7700108.*planned 12\.11 - Thu/.test(ut) && (ut.match(/✓ 11\.11 - Wed · BAY/g)||[]).length===5,'each docket is matched with the report: where to collect (route of the day), a docket not in the report is flagged; v0.13.13: a Load No that differs from the report\'s shipment is not (uplifts are not checked against the shipment)');
    ok(/\(5 from the JDE PDF\)/.test(await r.textContent('#jpUpHint')),'the uplifts planned for the day use their JDE docket pages ('+(await r.textContent('#jpUpHint'))+')');
    await r.click('#jpUpGo'); await r.waitForSelector('#jpUpOut:not([hidden])',{timeout:60000}); ok(/11 pages: a summary, 5 covers and 5 dockets \(5 JDE pages\)/.test(await r.textContent('#jpUpInfo')),'Printing › Uplift: a cover per route, then the original JDE docket of each uplift (10 pages)');
    { const vis=()=>r.evaluate(()=>document.getElementById('jpUplift').getBoundingClientRect().height>0); await r.click('[data-jpmode=organise]'); const v1=await vis(); await r.click('[data-jpmode=reprint]'); const v2=await vis(); await r.click('[data-jpmode=uplift]');
      ok(!v1 && !v2 && await vis(),'the Uplift section is shown only on the Uplift screen (not under Delivery or Reprint a Docket)'); }
    { await r.click('[data-jpmode=reprint]'); await r.fill('#jpQuery','7700110'); await r.waitForTimeout(800); ok(/UPLIFT/.test(await r.textContent('#jpRpList')) && /Uplift docket 7700110/.test(await r.textContent('#jpRpTitle')) && await r.$$eval('#jpRpPages canvas, #jpRpPages img, #jpRpPages .jp-page',x=>x.length)>0,'Reprint a Docket: typing an uplift order number finds its uplift docket and previews it');
      await r.fill('#jpQuery',''); await r.click('[data-jpmode=uplift]'); }
    ok(await r.evaluate(()=>{ return window.__fl(((window.__TREE.CHECK_SHEETS||{}).UPLIFTS||{}).Organised,/^\d{4}-\d\d-\d\d_\d\d\.\d\d_Alex_UPLIFTS\.pdf$/).some(x=>/^2026\/week_46\//.test(x.path)); }),'the uplift PDF is saved apart (…_UPLIFTS.pdf in CHECK_SHEETS/UPLIFTS/Organised), never mixed with the deliveries');
    await r.click('[data-jpmode=organise]'); await r.setInputFiles('#jpFile',UPDF); await r.waitForTimeout(2500); ok(/holds uplift dockets: imported in the Uplift section/.test(await r.textContent('#toast')) && !(await r.evaluate(()=>__rpPrint.state.org&&__rpPrint.state.org.sources.length)),'an uplift docket PDF dropped in Delivery goes to the Uplift section: never mixed with the deliveries');
    await r.setInputFiles('#jpFile',path.join(DEMO,'CHECK_SHEETS','JDE','week_46',require('./lib/checksheet').JDE_NAMES.Wed)); await r.waitForSelector('#jpExport:not([disabled])',{timeout:60000}); await r.click('#jpExpand');
    const tags=await r.$$eval('#jpRoutes .flag.upl',x=>x.map(e=>e.textContent)); ok(tags.length>=5 && tags.every(t=>/^UPLIFT 77\d+/.test(t)) && await r.evaluate(()=>__rpPrint.state.plan.uplTagged>=5),'Printing › Delivery: orders of a customer with an uplift that day are tagged UPLIFT ('+tags.length+')');
    // CHANGE REPORT: the uplifts planned for the day
    await r.click('nav [data-tab=report]'); await r.click('#dbRep [data-dbday="D2026-11-11"]'); ok(await r.$$eval('table[data-tbl=uplr] tbody tr',x=>x.length)===5 && /Uplifts planned/.test(await r.textContent('#rBody')),'Change report: Uplifts section lists the uplifts planned for the day (5 on Wed)');
    ok((await r.$$eval('table[data-tbl=uplr] thead th',x=>x.map(e=>e.textContent.trim()))).join('|')==='Day|Uplift|Customer|Route|Crew|Planned|Attempt|Products' && await r.$$eval('table[data-tbl=uplr] tbody tr',x=>x.every(t=>/Auto|Manual/.test(t.cells[5].textContent) && /1st|2nd|3rd|\dth/.test(t.cells[6].textContent))),'Summary › Uplifts planned: Day, Uplift, Customer, Route, Crew, Planned (Auto / Manual), Attempt, Products');
    await r.click('#rKpis [data-fk=upl]'); await r.click('table[data-tbl=uplr] [data-uplp] >> nth=0'); ok(await r.$$eval('table[data-tbl=uplr] tr.uplp',x=>x.length)===1 && await r.isVisible('table[data-tbl=uplr] tr.uplp'),'… the Products button opens the products of an uplift');
    await r.click('table[data-tbl=uplr] [data-uplp] >> nth=0'); ok(!(await r.$('table[data-tbl=uplr] tr.uplp')),'… and closes them'); await r.click('#rKpis [data-fk=upl]');
    // the next report (Wed 15:00): the uplifts collected on Wednesday are completed
    await r.clock.setFixedTime(new Date('2026-11-11T15:00:00'));
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); await r.click('#modal [data-act="m:delivery"]'); await r.check('input[value="REPORTS/week_46/UPLIFTS_Wed_PM.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(600);
    const st2=await r.evaluate(()=>{ const it=Object.values(__rpUpl.state().items); return {open:it.filter(u=>!u.closed).length, man:Object.keys(__rpUpl.state().man).length}; });
    ok(st2.open===2 && st2.man===0,'the Wed 15:00 report: Wednesday\'s uplifts are completed, 2 new ones are outstanding; the one put on Thursday was collected too, so its allocation is closed');
    ok(!e8.length,'no script errors (uplifts)'+(e8.length?': '+e8.join(' | '):'')); await c8.close(); }
    // ---- v0.12.4: Uplift Control rework: drop box, attempts, planned days keep their uplifts, no address ----
    { const c10=await demoContext(b,DEMO); const r=await c10.newPage(); const e10=[]; r.on('pageerror',e=>e10.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Alex'),'Alex is in (uplift attempts)'); await r.clock.setFixedTime(new Date('2026-11-11T07:30:00'));
      await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]');
      for(const wd of ['Mon','Tue','Wed','Thu','Fri']) for(const k of ['DIPS_Plan','RES','PROD']) await r.check(`input[value="REPORTS/week_46/${k}_${wd}.xlsx"]`);
      await r.click('#modal [data-act="m:delivery"]'); await r.check('input[value="REPORTS/week_46/UPLIFTS_Wed_AM.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(800);
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('upl'));
      ok(await r.$('#ucDrop #ucFile') && /Upload uplifts report/.test(await r.textContent("#ucDrop")),'Uplift Control: an upload button that also takes a dropped report');
      ok(!/Dublin|Cork|Road|Street/i.test(await r.textContent('table[data-tbl=upl]')) && await r.evaluate(()=>{ const t=document.querySelector('#tab-upl .rep'); return t.getBoundingClientRect().width>=innerWidth*0.9; }),'the uplift list has no customer address and uses the width of the screen');
      await r.click('[data-ucv=days]'); await r.click('#dbUpl [data-dbday="D2026-11-11"]');
      // v0.12.7: cancel an automatic allocation (kept in the historic), restore it; the drop box is a small square
      { ok(await r.evaluate(()=>{ const a=document.getElementById('ucDrop').getBoundingClientRect(), b=document.querySelector('#tab-upl [data-uc=load]').getBoundingClientRect(); return Math.abs(a.height-b.height)<3; }),'v0.13.10: the upload button is the size of the other buttons');
        const no=await r.$eval('table[data-tbl=upld] [data-ucx] >> nth=0',e=>e.dataset.ucx).catch(()=>null) || await r.evaluate(()=>document.querySelector('table[data-tbl=upld] [data-ucx]').dataset.ucx);
        await r.click(`table[data-tbl=upld] [data-ucx="${no}"]`); await r.waitForTimeout(200);
        ok(/cancelled/.test(await r.textContent(`table[data-tbl=upld] tbody tr:has([data-no="${no}"])`)) && await r.$$eval('table[data-tbl=upld] [data-ucc]',x=>x.length)===5,'Planned days: Cancel puts the automatic allocation aside (5 left to confirm)');
        await r.click(`table[data-tbl=upld] [data-uact=hist][data-no="${no}"]`); ok(/Auto allocation cancelled/.test(await r.textContent('#modal')),'the cancellation is kept in the historic'); await r.click('#modal [data-act=close]');
        await r.click('[data-uc=confall]'); ok(Object.keys(await r.evaluate(()=>__rpUpl.plan())).length===5,'“Confirm all” does not confirm the cancelled one (5 planned)');
        await r.click(`table[data-tbl=upld] [data-ucr="${no}"]`); await r.waitForTimeout(200); await r.click(`table[data-tbl=upld] [data-ucc="${no}"]`); await r.waitForTimeout(200);
        ok(Object.keys(await r.evaluate(()=>__rpUpl.plan())).length===6,'Restore brings the match back to confirm; confirmed → 6 planned'); }
      // v0.12.8: DONE (ticked by the planner: collected, not credited yet) is not COMPLETE (gone from the report = confirmed by the warehouse)
      { const no2=await r.evaluate(()=>Object.keys(__rpUpl.plan())[0]); ok(await r.$$eval('table[data-tbl=upld] [data-udone]',x=>x.length)===6,'Planned days: a Done checkbox on each confirmed uplift');
        await r.check(`table[data-tbl=upld] [data-udone="${no2}"]`); await r.waitForTimeout(250);
        ok(Object.keys(await r.evaluate(()=>__rpUpl.state().done)).join()===no2 && await r.$$eval('table[data-tbl=upld] .flag.dn',x=>x.length)===1 && Object.keys(await r.evaluate(()=>__rpUpl.plan())).length===6,'ticking Done marks the uplift as done (it stays planned and outstanding)');
        ok(await r.evaluate(n=>(__rpUpl.matches()[n]||[]).length===0 && !!__rpUpl.plan()[n],no2),'v0.13.11: an uplift marked done is not matched with other orders any more (it stays planned)');
        await r.click('[data-ucdf=dn]'); ok(await r.$$eval('table[data-tbl=upld] > tbody > tr:not(.uc-lines)',x=>x.length)===1,'box filter: done (1)'); await r.click('[data-ucdf=dn]');
        await r.click(`table[data-tbl=upld] [data-uact=hist][data-no="${no2}"]`); ok(/Marked as done — collected, not credited yet/.test(await r.textContent('#modal')),'the done mark is in the historic'); await r.click('#modal [data-act=close]');
        // ↶ Undo: back to the previous status, and it leaves no line in the historic (v0.13.13: the uplift was confirmed after the report, so ↶ Undo asks first)
        await r.click(`table[data-tbl=upld] [data-uundo="${no2}"]`); await r.waitForSelector('#undoPrev');
        ok(await r.$$eval('#undoChainOrig li',x=>x.length)>=2 && /Marked as done/.test(await r.textContent('#undoChainPrev')),'v0.13.13: uplift ↶ Undo asks previous or original status (the confirmation and the done mark are both listed under original)');
        await r.click('#undoPrev'); await r.waitForTimeout(250);
        ok(await r.evaluate(n=>!__rpUpl.state().done[n] && !(__rpUpl.state().items[n].hist||[]).some(h=>/Marked as done|Undo/.test(h.what)),no2),'↶ Undo goes back to the previous status and leaves nothing in the historic');
        // v0.13.13: every status step is kept; “original” = as it came from the report; a step's history lines go with it, the others stay
        { const sel=`table[data-tbl=upld] [data-udone="${no2}"]`, ub=`table[data-tbl=upld] [data-uundo="${no2}"]`, uu=`table[data-tbl=upld] [data-ucu="${no2}"]`, uc=`table[data-tbl=upld] [data-ucc="${no2}"]`;
          const st=()=>r.evaluate(n=>{ const S=__rpUpl.state(), u=S.items[n]; return {conf:!!S.conf[n], done:!!S.done[n], stk:(u.stk||[]).length, base:!!u.base, free:(u.hist||[]).filter(h=>!h.step).length, tagged:(u.hist||[]).filter(h=>h.step).length}; },no2);
          const free0=(await st()).free;
          await r.click(uu); await r.waitForTimeout(250); await r.click(uc); await r.waitForTimeout(250); const n3=(await st()).stk;
          await r.click(ub); await r.waitForTimeout(250); const s3=await st();
          ok(n3>=3 && !(await r.evaluate(()=>document.getElementById('scrim').classList.contains('on'))) && !s3.conf && s3.stk===n3-1,'v0.13.13: uplift with 3+ steps where the previous status IS the original one: ↶ Undo asks nothing');
          await r.click(uc); await r.waitForTimeout(250); await r.check(sel); await r.waitForTimeout(250);
          await r.click(ub); await r.waitForSelector('#undoOrig'); ok(await r.$$eval('#undoChainPrev li',x=>x.length)===1 && await r.$$eval('#undoChainOrig li',x=>x.length)>=4,'… otherwise it asks: previous (the last change) or original (every change listed)');
          await r.click('#undoPrev'); await r.waitForTimeout(250); ok(await r.evaluate(n=>!__rpUpl.state().done[n] && !!__rpUpl.state().conf[n],no2),'… previous status: only the done mark is undone (still confirmed)');
          await r.check(sel); await r.waitForTimeout(250); await r.click(ub); await r.waitForSelector('#undoOrig'); await r.click('#undoOrig'); await r.waitForTimeout(250); const so=await st();
          ok(!so.conf && !so.done && !so.stk && !so.base && so.tagged===0 && so.free===free0,'… original status: back to the status from the report; only the lines of the undone steps left the historic ('+so.free+' kept)');
          await r.click(uc); await r.waitForTimeout(250); }
        await r.check(`table[data-tbl=upld] [data-udone="${no2}"]`); await r.waitForTimeout(250);
        await r.click('[data-ucv=sum]'); ok(/done/.test(await r.textContent(`#tab-upl table[data-tbl=upl] tbody tr:has([data-no="${no2}"])`)) && await r.$$eval('table[data-tbl=upl] [data-udone]',x=>x.length)===6,'the summary shows the done flag and a Done checkbox on each planned uplift');
        { const nos=async()=>r.$$eval('#tab-upl table[data-tbl=upl] > tbody > tr:not(.uc-lines) td:first-child .upl-no',x=>x.map(e=>e.textContent.trim())); const n0=(await nos()).length;
          await r.click('[data-xfs=upl][data-xfk=no]'); await r.click('[data-xfs=upl][data-xfk=no]'); const z=await nos(); ok(z.length===n0 && z.join()===z.slice().sort((a,b)=>b.localeCompare(a,'en',{numeric:true})).join() && /▼/.test(await r.textContent('table[data-tbl=upl] th.xf-on')),'Uplift Control: the headings sort like Excel (Uplift Order Z→A, ▼)');
          await r.click('[data-xff=upl][data-xfk=no]'); await r.waitForSelector('#xfPop'); const v0=await r.$eval('#xfPop .xf-list input',e=>e.value); await r.click('#xfPop [data-xfall]'); await r.check('#xfPop .xf-list input >> nth=0'); await r.click('#xfPop [data-xfa=ok]'); await r.waitForTimeout(150);
          ok(JSON.stringify(await nos())===JSON.stringify([v0]) && await r.$$eval('table[data-tbl=upl] .xf-f.on',x=>x.length)===1,'… and the funnel filters a column (one uplift ticked → one line)');
          await r.click('[data-ucclr]'); ok(await r.$$eval('table[data-tbl=upl] .xf-f.on, table[data-tbl=upl] .xf-ar',x=>x.length)===1 && !!(await r.$('table[data-tbl=upl] [data-xfk=pick] .xf-ar')),'… ✕ clears them, back to the oldest Schedule pick first'); } await r.click('[data-ucv=days]'); }
      ok(await r.$$eval('table[data-tbl=upld] [data-uact=hist]',x=>x.length)===6 && (await r.$$eval('table[data-tbl=upld] thead th',x=>x.map(e=>e.textContent.trim()).filter(Boolean))).join('|')==='Uplift|Customer|Route · delivery|Status|Report status|Attempt|Done|Not done','Planned days: a historic (i) button on every line, Status and Report status columns, an Attempt column and Done / Not done checkbox columns');
      ok(await r.$$eval('table[data-tbl=upld] tbody tr .flag.ad',x=>x.every(e=>e.textContent.trim()==='Auto')),'Planned days: the Auto tag shows no user name');
      await r.click('[data-ucdf=auto]'); ok(await r.$$eval('table[data-tbl=upld] > tbody > tr',x=>x.length)===6,'a box on Planned days filters the list (confirmed · auto: 6)'); await r.click('[data-ucdf=man]'); ok(await r.$$eval('table[data-tbl=upld] > tbody > tr',x=>x.length)===0,'… (manual: none)'); await r.click('[data-ucdf=man]');
      // v0.12.6: a report of the same afternoon (15:00) still lists the uplifts planned today: they are NOT “not done”, and no day is listed twice
      await r.clock.setFixedTime(new Date('2026-11-11T15:00:00')); await r.setInputFiles('#ucFile',path.join(DEMO,'REPORTS','week_46','UPLIFTS_Wed_AM.xlsx')); await r.waitForSelector('[data-act=add]',{timeout:20000}); await r.click('[data-act=add]'); await r.waitForTimeout(900);
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('upl')); await r.click('[data-ucv=days]'); await r.click('#dbUpl [data-dbday="D2026-11-11"]');
      { const t=await r.evaluate(()=>{ const it=Object.values(__rpUpl.state().items).filter(u=>!u.closed); return {att:it.filter(u=>(u.att||[]).length).length, plan:Object.keys(__rpUpl.plan()).length}; }); const ids=await r.$$eval('table[data-tbl=upld] > tbody > tr:not(.uc-lines) .upl-no',x=>x.map(e=>e.textContent));
        ok(t.att===0 && t.plan===6 && ids.length===6 && new Set(ids).size===6,'a report of the same day (afternoon) does not make today\'s plan “not done”; Planned days lists each uplift once ('+ids.length+')'); }
      // old data: a “not done” mark on the day the uplift is planned again is repaired (the history keeps both lines)
      { const rr=await r.evaluate(()=>{ const u=Object.values(__rpUpl.state().items).find(x=>!x.closed); u.att=[{date:'2026-11-11',load:'',route:'',manual:false,by:'',ts:'x',why:'test'}]; const n=Object.keys(__rpUpl.plan()).length; return {att:(u.att||[]).length, n, h:u.hist.some(h=>/removed/.test(h.what))}; });
        ok(rr.att===0 && rr.n===6 && rr.h,'1st and 2nd attempt can\'t be on the same day: such a mark is removed and the history says so'); }
      // Thursday 08:00: the same report is uploaded again through the box — the uplifts are still outstanding after Wednesday: not done
      await r.clock.setFixedTime(new Date('2026-11-12T08:00:00')); await r.click('[data-ucv=sum]');
      await r.setInputFiles('#ucFile',path.join(DEMO,'REPORTS','week_46','UPLIFTS_Wed_AM.xlsx')); await r.waitForSelector('[data-act=add]',{timeout:20000});
      ok(/12\.11 - Thu 08:00/.test((await r.textContent('#modal')).replace(/\s+/g,' ')),'a report uploaded through the box is dated the moment of the upload (Thu 08:00), not by its name');
      const n0=await r.evaluate(()=>Object.keys(__rpUpl.state().items).length); ok(/6 already in Uplift Control — updated, not duplicated · 0 new/.test((await r.textContent('#modal')).replace(/\s+/g,' ')),'duplicate check: the orders already in Uplift Control are announced as updated, not duplicated');
      await r.click('[data-act=add]'); await r.waitForTimeout(900); ok(await r.evaluate(()=>Object.keys(__rpUpl.state().items).length)===n0,'loading the same orders again updates them: no uplift is duplicated ('+n0+')');
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('upl'));
      const s1=await r.evaluate(()=>{ const it=Object.values(__rpUpl.state().items).filter(u=>!u.closed); return {open:it.length, att:it.filter(u=>(u.att||[]).length).length, plan:Object.keys(__rpUpl.plan()).length}; });
      ok(s1.open===6 && s1.att===0 && s1.plan===6,'v0.12.81: uploading a newer report does NOT mark the planned uplifts as not done (still planned: 6)');
      // the planner marks the uplifts that were not collected: a Not done button (the done one is left)
      await r.click('[data-ucv=days]'); await r.click('#dbUpl [data-dbday="D2026-11-11"]');
      { const nos=await r.evaluate(()=>{ const d=__rpUpl.state().done; return Object.keys(__rpUpl.plan()).filter(n=>!d[n]); });
        const notDone=async n=>{ await r.click(`table[data-tbl=upld] [data-undone="${n}"]`); await r.click('#modal [data-act=again]'); await r.waitForTimeout(250); await r.keyboard.press('Escape'); await r.waitForTimeout(150); };
        { await r.click(`table[data-tbl=upld] [data-undone="${nos[0]}"]`); await r.click('#modal [data-act=again]'); await r.waitForTimeout(250);
          ok(!(await r.$('#uaDay')) && await r.evaluate(n=>{ const u=__rpUpl.state().items[n]; return (u.att||[]).length===1 && (u.hist||[]).some(h=>/^Try again/.test(h.what)) && (__rpUpl.matches()[n]||[]).every(m=>m.date!==u.att[0].date); },nos[0]),'v0.13.12: Not done → Try again opens no Allocate window: the status and the history change, and the uplift can be matched with another planning day'); }
        for(const n of nos.slice(1)) await notDone(n);
        // v0.13.10: Not done asks what to do: Try again (next attempt) or Cancel the uplift
        // v0.12.82: Not done is a checkbox: unticking goes back to the previous status (the plan is back), ticking again marks it
        const n1=nos[0]; ok(await r.isChecked(`table[data-tbl=upld] [data-undone="${n1}"]`),'Not done is a checkbox: ticked on the line of the day that was not done');
        await r.uncheck(`table[data-tbl=upld] [data-undone="${n1}"]`); await r.waitForTimeout(200);
        ok(await r.evaluate(n=>!(__rpUpl.state().items[n].att||[]).length && !!__rpUpl.plan()[n],n1),'unticking Not done goes back to the previous status: the plan is back, no attempt counted');
        await notDone(n1); }
      await r.click('[data-ucv=sum]');
      const s2=await r.evaluate(()=>{ const it=Object.values(__rpUpl.state().items).filter(u=>!u.closed); return {open:it.length, att:it.map(u=>(u.att||[]).length), plan:Object.keys(__rpUpl.plan()).length}; });
      ok(s2.open===6 && s2.att.filter(n=>n===1).length===5 && s2.att.filter(n=>n===0).length===1 && s2.plan===1,'the Not done button: 5 plans go to the historic as “not done” (1 attempt); the one marked DONE keeps waiting for the warehouse');
      ok(await r.$$eval('table[data-tbl=upl] [data-uact=alloc]',x=>x.length)===6,'marking not done does not lock the uplifts: all 6 can still be allocated');
      const no=await r.evaluate(()=>Object.values(__rpUpl.state().items).find(u=>!u.closed&&(u.att||[]).length).no);
      await r.click(`#tab-upl [data-uact=alloc][data-no="${no}"]`); await r.waitForSelector('#uaDay'); await r.selectOption('#uaDay','D2026-11-13'); await r.waitForTimeout(100); await r.selectOption('#uaLoad',{index:0}); await r.click('#modal [data-act=ok]'); await r.waitForTimeout(300);
      ok(/2nd/.test(await r.textContent(`#tab-upl table[data-tbl=upl] tbody tr:has([data-no="${no}"])`)),'allocated again (Fri): the Attempt column says 2nd, with the day that was not done');
      await r.click(`table[data-tbl=upl] [data-uact=hist][data-no="${no}"]`); ok(/Not done on 11\.11 - Wed \(1st attempt\)/.test(await r.textContent('#modal')),'the historic flags Wednesday as not done'); await r.click('#modal [data-act=close]');
      await r.click('[data-ucv=days]'); await r.click('#dbUpl [data-dbday="D2026-11-11"]');
      ok(await r.$$eval('table[data-tbl=upld] > tbody > tr',x=>x.length)===6 && await r.$$eval('table[data-tbl=upld] .flag.dup',x=>x.filter(e=>/not done/.test(e.textContent)).length)===5,'Planned days: Wednesday keeps its 6 uplifts: 5 “not done” and the one marked done');
      await r.click('[data-ucdf=miss]'); ok(await r.$$eval('table[data-tbl=upld] > tbody > tr',x=>x.length)===5,'box filter: not done (5)'); await r.click('[data-ucdf=miss]');
      await r.evaluate(()=>window.__rpNav.show('print')); await r.click('#dbPrint [data-dbday="D2026-11-13"]'); await r.click('[data-jpmode=uplift]');
      ok(/2nd attempt/.test(await r.textContent('#jpUpList')),'Printing › Uplift: the uplift on its second attempt is marked “2nd attempt”');
      // an uplift that is no longer in the next report is completed: it stays on its day, status completed
      await r.clock.setFixedTime(new Date('2026-11-12T15:00:00')); await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); await r.click('#modal [data-act="m:delivery"]'); await r.check('input[value="REPORTS/week_46/UPLIFTS_Wed_PM.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(700);
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('upl')); await r.click('[data-ucv=days]'); await r.click('#dbUpl [data-dbday="D2026-11-13"]');
      ok(/complete/.test(await r.textContent('table[data-tbl=upld]')) && /Uplift/.test(await r.textContent('table[data-tbl=upld]')),'Planned days: a completed uplift stays on its day, only its status changes (completed)');
      ok(!e10.length,'no script errors (uplift attempts)'+(e10.length?': '+e10.join(' | '):'')); await c10.close(); }
  // ---------- v0.12.81: SOP tab, responsive heading, clear-filter buttons, saved / unsaved status ----------
  { const D5=path.join(TMP,'sop'); fs.cpSync(DEMO,D5,{recursive:true}); fs.writeFileSync(path.join(D5,'MASTER_DATA','Transport-SOP.html'),'<!doctype html><html><body><h1 id="sopmark">SOP demo page</h1></body></html>');
    { const cb=await demoContext(b,DEMO); const q=await cb.newPage(); await q.goto('file://'+APP); ok(await enter(q,'Alex'),'Alex is in (company balloon)');   /* v0.13.14: the User and Check columns of the company balloon */
      await q.click('#reportsBtn'); await q.waitForSelector('input[name=fb]'); await q.check('input[value="REPORTS/week_46/DIPS_Plan_Mon.xlsx"]'); await q.click('#fbOk'); await q.waitForSelector('[data-act=add]'); await q.click('[data-act=add]'); await q.waitForTimeout(500);
      await q.click('#coName'); await q.waitForSelector('#repPanel:not([hidden])'); await q.waitForFunction(()=>!/…/.test(document.getElementById('repPanel').textContent),null,{timeout:10000}).catch(()=>{});
      ok(await q.$$eval('#repPanel tbody tr',x=>x.filter(t=>/DIPS Plan/.test(t.textContent)).some(t=>t.querySelector('.utag') && /Alex/.test(t.textContent))),'v0.13.14: the User column shows the user tag (in the group colour)');
      ok(await q.$$eval('#repPanel tbody tr',x=>x.filter(t=>/DIPS Plan/.test(t.textContent)).some(t=>t.querySelector('.rp-ok, .rp-no'))),'v0.13.14: the Check column compares the report with the newest of its type in the repository (✓ / ✗)');
      await cb.close(); }
    const c11=await demoContext(b,D5); const r=await c11.newPage(); const e11=[]; r.on('pageerror',e=>e11.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Alex'),'Alex is in (v0.12.81)'); await r.clock.setFixedTime(new Date('2026-11-11T07:30:00'));
    // SOP: a heading tab, same format as Delivery Shortages
    await r.click('nav [data-nav=overview]'); await r.click('.subnav [data-tab=dashboards]'); ok((await r.$$eval('.subnav [data-dash]',x=>x.length))===0 && /No dashboards yet/.test(await r.textContent('#tab-dash')),'v0.13.15: Overview › Dashboards: no predefined dashboards, and no automatic SOP tab (it is added in Options)');
    // v0.13.13: the company name heading opens the balloon of the last reports; the version balloon keeps only version things
    { await r.setViewportSize({width:1360,height:800}); await r.click('#coName'); await r.waitForSelector('#repPanel:not([hidden])');
      const rp=await r.evaluate(()=>{ const e=document.getElementById('repPanel'); return {h:e.getBoundingClientRect().height, sc:e.scrollHeight>e.clientHeight+1, heads:[...e.querySelectorAll('.vp-sec>b')].map(x=>x.textContent.trim()), txt:e.textContent, ver:document.getElementById('verPanel').hidden}; });
      ok(rp.heads[0]==='Planning' && rp.ver && /^(Saved|Opened|Uploaded|Working file)/.test(await lineTxt(r)),'v0.13.14: company balloon: opened by the company name (under the version); the working file is its Planning line');
      ok(await r.$eval('#repPanel thead tr',e=>[...e.children].map(c=>c.textContent.trim()).join('|'))==='Other reports|Date|User|Uploaded|Check' && await r.$$eval('#repPanel tbody tr th',x=>x.map(e=>e.textContent.trim()).filter(t=>/^(DIPS Plan|Products|Resources|Uplifts|PODs)$/.test(t)).length)===5,'v0.13.14: Other reports: bold sub-title with the columns Date, User, Uploaded, Check on the same line; one row per report');

      ok(!(await r.$('#repPanel .rp-tbl th')) || !(/Master File Type/.test(await r.textContent('#repPanel'))),'v0.13.14: Master files starts folded'); await r.click('#rpMd');
      ok(/Master File Type[\s\S]*Last time edited/.test(await r.textContent('#repPanel')) && /Customers[\s\S]*Fixed routes[\s\S]*Units per case/.test(await r.textContent('#repPanel')),'v0.13.14: clicking Master files shows each master file type and when it was last edited'); await r.click('#rpMd');
      await r.setViewportSize({width:1280,height:720}); await r.waitForTimeout(150);
      const rp2=await r.evaluate(()=>{ const e=document.getElementById('repPanel'), b=e.getBoundingClientRect(); return {bot:b.bottom, right:b.right, sc:e.scrollHeight>e.clientHeight+1, iw:innerWidth, ih:innerHeight}; });
      ok(!rp.sc && !rp2.sc && rp2.bot<=rp2.ih && rp2.right<=rp2.iw && !/\bTag\b/.test(rp.txt),'Reports balloon: fits inside a 1280x720 window with no scrolling and has no tag option ('+Math.round(rp2.bot)+'px)');
      await r.setViewportSize({width:360,height:700}); await r.waitForTimeout(150);
      ok(await r.evaluate(()=>{ const b=document.getElementById('repPanel').getBoundingClientRect(); return b.left>=0 && b.right<=innerWidth; }),'Reports balloon: stays inside a narrow window'); await r.setViewportSize({width:1360,height:800});
      await r.click('#verBtn'); await r.waitForTimeout(100);
      const vp=await r.evaluate(()=>({rep:document.getElementById('repPanel').hidden, txt:document.getElementById('verPanel').textContent, shown:!document.getElementById('verPanel').hidden}));
      ok(vp.shown && vp.rep && /Version/.test(vp.txt) && !/DIPS Plan|Products|Uplifts|Company file/.test(vp.txt) && /Company/.test(vp.txt),'Version balloon: version, user and company only (no company file, no reports list), and closes the reports balloon'); await r.click('#verBtn'); }
    // v0.13.13: Options › Dashboards: SOP path + dashboards as an HTML file of the company folder or as an embed link, kept in the company file
    { await r.evaluate(()=>{ window.__TREE.MASTER_DATA['Demo-Board.html']={text:'<!doctype html><html><body><h1 id="dbmark">Invented board page</h1></body></html>'}; });
      await r.evaluate(()=>window.__rpNav.show('options')); await optOpen(r); await r.waitForFunction(()=>/found|missing/.test(document.getElementById('optSop').textContent),null,{timeout:10000});
      ok(/found/.test(await r.textContent('#optSop')) && /Transport-SOP\.html/.test(await r.textContent('#optSop')),'Options › Dashboards shows where the SOP page is loaded from');
      await r.click('[data-opt=dashaddfile]'); await r.fill('[data-dt="0"]','Board'); await r.fill('[data-du="0"]','../secret.html'); await r.dispatchEvent('[data-du="0"]','input'); await r.click('[data-opt=dashsave]'); await r.waitForTimeout(300);
      ok(/File name only/.test(await r.textContent('#toast')),'an HTML file path with folders or slashes is refused (file name only)');
      await r.click('[data-opt=dashadd]'); ok(/File name only/.test(await r.textContent('#toast')) && (await r.$$('[data-dt]')).length===1 && await r.inputValue('[data-du="0"]')==='../secret.html' && await r.inputValue('[data-dt="0"]')==='Board','a bad row stops "+ Add": a message, the list and the other edits are kept');
      await r.fill('[data-du="0"]','Demo-Board.html'); await r.click('[data-opt=dashsave]'); await r.waitForTimeout(500);
      await r.click('[data-opt=dashadd]'); await r.fill('[data-dt="1"]','Link board'); await r.fill('[data-du="1"]','<iframe src="https://app.powerbi.com/reportEmbed?reportId=demo-1"></iframe>'); await r.click('[data-opt=dashsave]'); await r.waitForTimeout(500);
      const cf=await r.evaluate(()=>{ const t=Object.values(window.__TREE.MASTER_DATA).map(v=>v.text||'').find(x=>/"dashboards"/.test(x)); return t?JSON.parse(t).dashboards:null; });
      ok(cf && cf.length===2 && cf[0].type==='file' && cf[0].path==='Demo-Board.html' && !/Invented board/.test(JSON.stringify(cf)) && !cf[1].type && /powerbi\.com/.test(cf[1].url),'both kinds are saved in the company file (file name only for an HTML file; the page itself is not stored)');
      await r.click('nav [data-nav=overview]'); await r.click('.subnav [data-tab=dashboards]'); ok((await r.$$eval('.subnav [data-dash]',x=>x.map(e=>e.textContent.trim()))).join('|')==='Board|Link board','the dashboards of both kinds are listed');
      await r.click('.subnav [data-dash] >> nth=0'); await r.waitForSelector('#tab-dash iframe.dashfr',{timeout:10000}); { const fr=await (await r.$('#tab-dash iframe.dashfr')).contentFrame(); ok(/Invented board page/.test(await fr.textContent('body')),'an HTML file dashboard opens inside the HUB'); }
      // v0.13.15: the SOP page is a dashboard like the others: added in Options as an HTML file
      await r.evaluate(()=>window.__rpNav.show('options')); await optOpen(r); ok(/click \+ Add HTML file/.test(await r.textContent('#optSop')),'v0.13.15: Options says how to show the SOP page found (add it as an HTML file)');
      await r.click('[data-opt=dashaddfile]'); ok(await r.isVisible('#opt-dash .flag.dup') && /not saved yet/.test(await r.textContent('#opt-dash')),'v0.13.15: a dashboard added and not saved shows “not saved yet”');
      await r.fill('[data-dt="2"]','SOP'); await r.fill('[data-du="2"]','Transport-SOP.html'); await r.dispatchEvent('[data-du="2"]','input'); await r.click('[data-opt=dashsave]'); await r.waitForTimeout(500);
      ok(!/not saved yet/.test(await r.textContent('#opt-dash')),'… gone once saved in the company file');
      await r.click('nav [data-nav=overview]'); await r.click('.subnav [data-tab=dashboards]'); await r.click('.subnav [data-dash] >> nth=2'); await r.waitForFunction(()=>{ const f=document.querySelector('#tab-dash iframe.dashfr'); try{ return /SOP demo page/.test(f.contentDocument.body.textContent); }catch(e){ return /SOP demo page/.test(f&&f.srcdoc||''); } },null,{timeout:10000}).catch(()=>{}); { const fr=await (await r.$('#tab-dash iframe.dashfr')).contentFrame(); ok(/SOP demo page/.test(await fr.textContent('body')),'v0.13.15: the SOP tab shows once added in Options › Dashboards'); }
      ok(await r.$$eval('.subnav [data-dash]',x=>new Set(x.map(e=>e.dataset.dash)).size===x.length),'v0.13.15: each dashboard gets its own id (regression: dashboards added at the same moment opened the first one)');  }
    // v0.13.15: Options › Files uploaded › Master files: Change file… refuses a file that does not fit the type, with a warning
    { await r.evaluate(()=>window.__rpNav.show('options')); await optOpen(r);
      for(let i=0;i<4 && !(await r.$('[data-mfpick=upc]'));i++){ await r.$$eval('#tab-options [data-optfold]',x=>{ const t=x.find(e=>/Files uploaded|Master files|Units per case/.test(e.textContent) && /›/.test(e.textContent)); if(t) t.click(); }); await r.waitForTimeout(150); }
      await r.evaluate(()=>{ const n=window.__TREE.REPORTS.week_46['DIPS_Plan_Mon.xlsx']; const b=atob(n.b64), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i);
        window.showOpenFilePicker=async()=>[{kind:'file', name:'DIPS_Plan_Mon.xlsx', async getFile(){ return new File([u],'DIPS_Plan_Mon.xlsx'); }, async isSameEntry(){ return false; }}]; });
      const before=await r.evaluate(()=>Object.values(window.__TREE.MASTER_DATA).map(v=>v.text||'').find(x=>/"company"/.test(x))||'');
      await r.$eval('[data-mfpick=upc]',e=>e.click()); await r.waitForSelector('#modal:not([hidden])',{timeout:10000}).catch(()=>{}); const mt=await r.textContent('#modal').catch(()=>'');
      const after=await r.evaluate(()=>Object.values(window.__TREE.MASTER_DATA).map(v=>v.text||'').find(x=>/"company"/.test(x))||'');
      ok(/not a Units per case file/.test(mt) && /looks like a DIPS Plan file/.test(mt) && /Nothing was changed/.test(mt) && before===after && !/masterFiles/.test(after),'v0.13.15: Master files › Change file…: a file that does not fit the type is refused with a warning (it looks like a DIPS Plan); the company file is not changed');
      await r.$eval('#modal [data-act=close], #modal .btn',e=>e.click()).catch(()=>{}); }

      await r.evaluate(()=>window.__rpNav.show('options')); await optOpen(r); await r.selectOption('[data-dty="1"]','file'); await r.waitForTimeout(200);
      ok(await r.inputValue('[data-dty="1"]')==='file' && /\.html/.test(await r.getAttribute('[data-du="1"]','placeholder')) && await r.inputValue('[data-du="1"]')==='' && await r.inputValue('[data-dt="0"]')==='Board','changing a dashboard Type redraws the row to fit the type, other rows keep their edits');
    // heading fits every screen size: wraps instead of hiding options
    for(const w of [1500,1000,600,360]){ await r.setViewportSize({width:w,height:800}); await r.waitForTimeout(250);
      const bad=await r.evaluate(()=>{ const hd=document.querySelector('header'); const els=[...document.querySelectorAll('header nav button, header .hbtn, header .savest')].filter(e=>getComputedStyle(e).display!=='none'&&!e.hidden); const m=document.querySelector('main').getBoundingClientRect();
        return {off:els.filter(e=>{ const b=e.getBoundingClientRect(); return b.width===0||b.left<-1||b.right>innerWidth+1; }).map(e=>e.id||e.textContent.trim().slice(0,12)), n:els.length, hscroll:document.documentElement.scrollWidth>innerWidth+1, mainTop:m.top>=hd.getBoundingClientRect().bottom-1}; });
      ok(!bad.off.length && bad.n>=8 && !bad.hscroll && bad.mainTop,`heading at ${w}px: all ${bad.n} options visible (${bad.off.join(',')||'none cut off'})`); }
    await r.setViewportSize({width:1360,height:800});
    // clear-filter buttons
    await r.evaluate(()=>window.__rpNav.show('res')); await r.evaluate(()=>window.__rpNav.show('customers')); await r.fill('#cSearch','zzz'); await r.click('#cDays [data-d="0"]'); await r.click('.sbox:has(#cSearch) .sclr');
    ok(await r.inputValue('#cSearch')==='' && await r.$$eval('#cDays .chip.on',x=>x.map(e=>e.dataset.d).join())==='all','Customers: the ✕ beside the search clears the search and every filter of the page');
    await r.click('nav [data-tab=report]'); await r.fill('#rSearch','zzz'); await r.click('.sbox:has(#rSearch) .sclr'); ok(await r.inputValue('#rSearch')==='','Change report: the ✕ clears the search and filters');
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.fill('#pSearch','zzz'); await r.click('.sbox:has(#pSearch) .sclr'); ok(await r.inputValue('#pSearch')==='','Planning: the ✕ clears the search and filters');
    // saved / unsaved status beside the Save button
    ok(await r.evaluate(()=>{ const a=document.getElementById('saveBtn').getBoundingClientRect(), d=document.getElementById('saveSt').getBoundingClientRect(); return d.left>=a.right-1 && Math.abs((d.top+d.height/2)-(a.top+a.height/2))<6; }) && /green|ok/.test(await r.getAttribute('#saveSt','class')),'a small area beside Save: green when there is nothing to save');
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); for(const wd of ['Mon','Tue','Wed','Thu','Fri']) for(const k of ['DIPS_Plan','RES','PROD']) await r.check(`input[value="REPORTS/week_46/${k}_${wd}.xlsx"]`);
    await r.click('#modal [data-act="m:delivery"]'); await r.check('input[value="REPORTS/week_46/UPLIFTS_Wed_AM.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]:visible'); await r.click('[data-act=add]:visible'); await r.waitForTimeout(1200);
    ok(/warn/.test(await r.getAttribute('#saveSt','class')),'loading days and reports = unsaved work: yellow icon');
    await openPlans(r); await r.waitForSelector('#saveNote'); ok(/Changes not saved/.test(await r.textContent('#saveNote')),'the window of plans also says there are unsaved changes'); await r.click('#modal [data-act=close]');
    await r.click('#saveBtn'); await r.click('#modal [data-act=json]'); await r.waitForTimeout(1200); await r.evaluate(()=>{ const m=document.getElementById('scrim'); m.classList.remove('on'); });
    ok(/ok/.test(await r.getAttribute('#saveSt','class')),'after Save: green icon');
    // v0.13.19: the Save window: Planning file / Snapshots, the Not saved list, a static check before saving, snapshot days, Save as anywhere, a conflict found at the moment of saving
    { const cls=()=>r.getAttribute('#saveSt','class'), scrimOff=()=>r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay','D2026-11-11'); await r.click('#expAll');
      const k0=await r.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k); await r.check(`.drop[data-k="${k0}"] [data-act=tick]`); await r.click('#hMove'); await r.waitForSelector('#mTo'); await r.selectOption('#mTo',await r.$eval('#mTo',s=>[...s.options].filter(o=>o.value&&!o.disabled).pop().value)); await r.click('#mOk'); await r.waitForTimeout(400);
      ok(/warn/.test(await cls()),'v0.13.19 set-up: a drop moved, not saved (yellow)');
      /* review 3: a docket change on the same order, and a second order moved */
      { const uid=await r.evaluate(()=>{ const l=JSON.parse(localStorage.getItem('routePlannerBeta.v082.state')).log.filter(e=>e.type==='move'); return l[l.length-1].uids[0]; }); await r.click('#expAll').catch(()=>{}); await r.evaluate(u=>{ const t=document.querySelector(`#tab-plan [data-dk="${u}"]`)||[...document.querySelectorAll('#tab-plan [data-dku]')].find(e=>e.dataset.dku.split(',').includes(u)); t.click(); },uid); await r.waitForTimeout(300);
        const k1=await r.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k); await r.check(`.drop[data-k="${k1}"] [data-act=tick]`); await r.click('#hMove'); await r.waitForSelector('#mTo'); await r.selectOption('#mTo',await r.$eval('#mTo',s=>[...s.options].filter(o=>o.value&&!o.disabled).pop().value)); await r.click('#mOk'); await r.waitForTimeout(400); }
      await r.evaluate(()=>window.__rpNav.show('report')); await r.evaluate(()=>{ const s=document.getElementById('rDay'); s.value='D2026-11-09'; s.dispatchEvent(new Event('change')); }); await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay','D2026-11-10');
      await r.click('#saveBtn'); await r.waitForSelector('#modal [data-svt=plan].on');
      ok(await r.$$eval('#modal .svo-sh h3',x=>x.map(e=>e.textContent)).then(h=>h.includes('Planning')&&h.every(t=>['Planning','Uplift','POD Report','Customers'].includes(t))) && await r.$eval('#modal',e=>e.getBoundingClientRect().width>=1200),'v0.13.20: the Save window has a section for each part with something to save, whatever day is selected in Planning or the Summary; it is almost full screen');
      ok(await r.$$eval('#modal [data-svt]',x=>x.map(e=>e.textContent.trim()).join('|'))==='📄 Save changes|📸 Snapshots','v0.13.20: two tabs on top (Save changes / Snapshots)');
      { const box=()=>r.$eval('#svGo',e=>{ const b=e.getBoundingClientRect(), m=document.getElementById('modal').getBoundingClientRect(); return {t:Math.round(b.top-m.top), r:Math.round(m.right-b.right)}; });
        const b0=await box(); ok(b0.t<60 && b0.r<60 && !(await r.$('#modal .mf')),'v0.13.20: Close, Save as and Save are at the top right ('+JSON.stringify(b0)+')');
        const rows=()=>r.$$eval('#modal .svo-row',x=>x.map(e=>({no:e.dataset.svo, c:[...e.children].map(c=>c.textContent.trim()), k:[...e.querySelectorAll('.svb')].map(b=>b.dataset.svk), last:[...e.querySelectorAll('.svb')].map(b=>b.classList.contains('last'))})));
        const all=await rows(), pl=await r.$$eval('#modal [data-svsec=plan] .svo-row',x=>x.map(e=>e.dataset.svo)); ok(await r.$$eval('#modal [data-svsec=plan] thead th',x=>x.map(e=>e.textContent.replace(/[▲▼]/,'').trim()).join('|'))==='Order|Day|Customer|Loading + Bay|Changes' && pl.length>=2 && new Set(pl).size===pl.length,'v0.13.20 review: one line per order: Order · Day · Customer · Loading + Bay · Changes ('+pl.length+')');
        ok(all.every(x=>x.last.length>0 && x.last.every((v,i)=>v===(i===x.last.length-1))),'… only the last block of a line is marked (where the order is now)');
        ok(await r.$$eval('#modal .svb',x=>x.length>1 && new Set(x.map(e=>{ const b=e.getBoundingClientRect(); return Math.round(b.width)+'x'+Math.round(b.height); })).size===1),'… every block has the same size');
        ok(await r.$$eval('#modal .svb[data-svk=rea]',x=>x.length>0&&x.every(e=>!!e.querySelector('.l2 [data-utag]')&&/→/.test(e.querySelector('.l1').textContent)&&/\d\d\.\d\d \d\d:\d\d/.test(e.querySelector('.l2').textContent))),'… 1st line: tag and before → after; 2nd line: user tag, date and time');
        ok(await r.$$eval('#modal .svo-row',x=>x.filter(e=>e.children.length===5&&e.dataset.svo&&!/^r/.test(e.dataset.svo)).every(e=>/\d/.test((e.children[2].querySelector('div')||{}).textContent||''))),'… the Ship To is under the customer name');
        ok(!(await r.$('#modal .svb[data-svk=res], #modal .svb[data-svk=rep]')) && !/Docket/.test(await r.$$eval('#modal .svb',x=>x.map(e=>e.textContent).join())) && /\d+ docket changes?/.test(await r.textContent('#modal [data-svsec=plan]')),'… Resources, reports and dockets have no line');
        await r.click('#modal [data-svonly=rea]'); const only=await rows(); ok(only.length>0 && only.every(x=>x.k.includes('rea')),'… a tag shows only the lines with that kind of change, in any position'); await r.click('#modal [data-svonly=rea]');
        const nos=()=>r.$$eval('#modal [data-svsec=plan] .svo-row',x=>x.map(e=>e.dataset.svo)); await r.click('#modal [data-svs=no] >> nth=0'); const a=await nos(); await r.click('#modal [data-svs=no] >> nth=0'); const d=await nos();
        ok(a.length===d.length && a.join()!==d.join() && /▼/.test(await r.textContent('#modal [data-svs=no] >> nth=0')),'… the headings sort: Order ▲ then ▼'); await r.click('#modal [data-svs=date] >> nth=0');
        await r.click('#modal [data-svsec=plan] h3'); ok(await r.$eval('#modal [data-svsec=plan]',e=>e.classList.contains('shut')) && !(await r.isVisible('#modal [data-svsec=plan] .svo-row')),'… a section closes and opens'); const b1=await box(); ok(b1.t===b0.t&&b1.r===b0.r,'… and the buttons stay in the same place'); await r.click('#modal [data-svsec=plan] h3'); }
      await r.click('#modal [data-svt=snap]'); await r.waitForTimeout(150); ok(/Save your changes first/.test(await r.textContent('#modal')) && !(await r.$('#svSnap')),'v0.13.19: Snapshots with the yellow light on: no snapshot can be saved');
      await r.click('#modal [data-svt=plan]'); await r.waitForSelector('#modal [data-svt=plan].on');
      // a colleague saved a plan seconds ago (no 5-minute check since): found when Save is pressed
      await r.evaluate(()=>{ const w=window.__TREE.PLANS.week_46=window.__TREE.PLANS.week_46||{}; w['2026-11-11_23.59.json']={text:'{}',mod:Date.now()+120000}; });
      await r.click('#modal [data-act=close]'); await r.click('#saveBtn'); await r.waitForSelector('#svGo'); const n0=await r.evaluate(()=>window.__fl(window.__TREE.PLANS).length);
      ok(/more recent plan/i.test(await r.textContent('#modal .note.warn')),'v0.13.19 fix: a plan saved by someone else just before (not seen by the 5-minute check) is found when Save is pressed: the window says so'); await r.click('#svGo'); await r.waitForTimeout(600);
      ok(/Not saved/.test(await r.textContent('#modal h2')) && /Nothing was saved/.test(await r.textContent('#modal')) && await r.evaluate(()=>window.__fl(window.__TREE.PLANS).length)===n0,'v0.13.20: … and when that plan can’t be read nothing is saved over it (a message says so)');
      await r.evaluate(()=>{ delete window.__TREE.PLANS.week_46['2026-11-11_23.59.json']; }); await r.click('#modal [data-act=close]').catch(()=>{}); await scrimOff(); await r.evaluate(()=>__rpRepo.check()); await r.waitForTimeout(300);
      await r.click('#saveBtn'); await r.click('#modal [data-act=json]'); await r.waitForTimeout(1200); await scrimOff(); ok(/ok/.test(await cls()),'… with the file gone, Save → confirm saves (green)');
      // snapshot of some days only
      await r.click('#saveBtn'); await r.click('#modal [data-svt=snap]'); await r.waitForSelector('#svSnap'); ok(await r.$$eval('#modal [data-sdpart]',x=>x.length===3&&x.every(e=>!e.checked)),'v0.13.20: Snapshots: Plannings, Uplift and POD Report, nothing ticked at first'); await r.click('#svSnap'); await r.waitForTimeout(150); ok(await r.isVisible('#svSnap'),'… nothing ticked = nothing saved'); await r.check('#sdPlan'); const nd=await r.$$eval('#modal .svbox [data-sdday]',x=>x.length);
      ok(nd>=5 && await r.$$eval('#modal .svbox [data-sdday].on',x=>x.length)===0 && await r.$eval('#modal .svbox .ds-multi',e=>e.classList.contains('on')&&e.disabled),'v0.13.19: Snapshots: a day box (always multi-days) with every day open; no day is selected at first ('+nd+')');
      await r.click('#svSnap'); await r.waitForTimeout(150); ok(await r.isVisible('#svSnap') && /Pick at least one day/.test(await r.textContent('#toast')),'… no day = nothing saved, a message says so'); await r.click('#modal [data-sdall]'); await r.click('#modal [data-sdnone]'); await r.click('#modal [data-sdday="2026-11-11"]'); ok(/1 of /.test(await r.textContent('#svDaysN')),'… None, then one day clicked'); await r.click('#svSnap'); await r.waitForTimeout(1500); await scrimOff();
      const snap=await r.evaluate(()=>{ let t=null; const walk=o=>Object.entries(o||{}).forEach(([k,v])=>{ if(/\.html$/.test(k)&&v&&v.text) t=v.text; else if(v&&typeof v==='object'&&!v.text) walk(v); }); walk(window.__TREE.PLANS); if(!t) return null; const m=t.match(/<script id="embeddedPlan" type="application\/json">([\s\S]*?)<\/script>/); const P=JSON.parse(m[1]); return {sd:P.snapDays, up:P.uploads.map(u=>u.date)}; });
      ok(snap && snap.sd.join()==='2026-11-11' && snap.up.join()==='2026-11-11','v0.13.19: the snapshot holds only the day ticked ('+JSON.stringify(snap)+')');
      // Save as: the browser's Save file window (any place, the Desktop included)
      await r.evaluate(()=>{ window.showSaveFilePicker=async o=>{ window.__SFP=o; return {name:'For the director.json', createWritable:async()=>({write:async b=>{ window.__SFW=await b.text(); }, close:async()=>{}})}; }; });
      await r.click('#saveBtn'); await r.click('#modal [data-act=jsonas]'); await r.waitForTimeout(1200); await scrimOff();
      ok(await r.evaluate(()=>!!window.__SFP && /^\d{4}-\d\d-\d\d_\d\d\.\d\d\.json$/.test(window.__SFP.suggestedName) && /"app":"route-planner"/.test(window.__SFW||'')) && /For the director\.json/.test(await r.textContent('#toast')),'v0.13.19: Save as opens the Save file window with the usual name; the copy is written where the user chose, with the name they gave');
      await r.evaluate(()=>{ window.showSaveFilePicker=undefined; }); }
    // v0.13.19 review: a window never keeps the size of the window before it (Move after the full-screen Save window)
    { await r.click('#reportsBtn'); await r.waitForSelector('#modal.fbwin'); { const fw=await r.$eval('#modal',e=>e.getBoundingClientRect().width); ok(fw>=700 && fw<=730,'v0.13.19 review 3: the Files window is medium ('+Math.round(fw)+' px)'); } await r.click('#modal [data-act=close]');
      await r.click('#saveBtn'); await r.click('#modal [data-svt=snap]'); await r.waitForSelector('#modal.svfull'); await r.click('#modal [data-act=close]'); await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('#expAll');
      const k=await r.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k); await r.check(`.drop[data-k="${k}"] [data-act=tick]`); await r.click('#hMove'); await r.waitForSelector('#mTo');
      const w=await r.$eval('#modal',e=>e.getBoundingClientRect().width); ok(w>=700 && w<=730 && !(await r.$('#modal.svfull')),'v0.13.19 review: the Move window is medium ('+Math.round(w)+' px), even right after the full-screen Save window'); await r.click('#modal [data-act=close]'); await r.uncheck(`.drop[data-k="${k}"] [data-act=tick]`).catch(()=>{}); }
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('upl')); await r.click('[data-ucv=days]'); await r.click('#dbUpl [data-dbday="D2026-11-11"]'); await r.click('[data-ucc] >> nth=0'); await r.waitForTimeout(500);
    ok(/warn/.test(await r.getAttribute('#saveSt','class')),'a change after saving: yellow icon');
    await r.click('[data-ucu] >> nth=0'); await r.waitForTimeout(500);
    ok(/ok/.test(await r.getAttribute('#saveSt','class')),'the change is undone: green again (the work matches the saved plan)');
    // v0.12.82: Done / Not done are saved with the plan: ticking makes the icon red, ↶ Undo goes back (green again)
    await r.click('[data-ucc] >> nth=0'); await r.waitForTimeout(400); await r.check('[data-udone] >> nth=0'); await r.waitForTimeout(500);
    ok(/warn/.test(await r.getAttribute('#saveSt','class')),'ticking Done is a change to save: yellow icon');
    await r.click('[data-uundo] >> nth=0'); await r.waitForTimeout(500); if(await r.$('#undoPrev')){ await r.click('#undoPrev'); await r.waitForTimeout(400); } await r.click('[data-ucu] >> nth=0'); await r.waitForTimeout(500);
    ok(/ok/.test(await r.getAttribute('#saveSt','class')),'↶ Undo goes back to the previous status: green again');
    // v0.12.91: every 5 minutes the repository is looked at again; a more recent plan = red
    ok(await r.evaluate(()=>__rpRepo.every)===300000,'the repository is refreshed every 5 minutes');
    ok(/ok/.test(await r.getAttribute('#saveSt','class')),'green = last plan and no changes');
    await r.click('#saveSt'); await r.waitForTimeout(900); ok(!(await r.evaluate(()=>document.getElementById('scrim').classList.contains('on'))) && /Up to date/.test(await r.textContent('#toast')),'v0.13.05: clicking a green light refreshes the repository and opens no window');
    await r.click('[data-ucc] >> nth=0'); await r.waitForTimeout(500); ok(/warn/.test(await r.getAttribute('#saveSt','class')),'yellow = last plan and changes to be saved');
    await r.click('#saveSt'); await r.waitForSelector('#modal [data-act=json]',{timeout:5000}).catch(()=>{}); ok(/Save \/ share/.test(await r.textContent('#modal h2')),'v0.13.13: clicking the yellow lamp = the Save button (the Save window)'); await r.click('#modal [data-act=close]'); await r.click('[data-ucu] >> nth=0'); await r.waitForTimeout(500);
    await r.evaluate(()=>{ window.__TREE.PLANS=window.__TREE.PLANS||{}; const w=window.__TREE.PLANS.week_46=window.__TREE.PLANS.week_46||{}; w['v0.12.91_2026-11-11_09.00_Sam.json']={text:'{}',mod:Date.now()+600000}; });
    await r.click('#saveSt'); await r.waitForTimeout(1800); ok(/bad/.test(await r.getAttribute('#saveSt','class')),'v0.13.13: clicking the green lamp refreshes the repository and the red lamp turns on (a more recent plan)');
    const chk=r.evaluate(()=>__rpRepo.check()); await r.waitForSelector('#repoBusy:not([hidden])',{timeout:3000});
    ok(await r.evaluate(()=>{ const b=document.getElementById('repoBusy').getBoundingClientRect(); return b.right>innerWidth-40 && b.bottom>innerHeight-40 && /Refreshing/.test(document.getElementById('repoBusy').textContent); }),'while looking at the repository: a small window at the bottom right says it is refreshing');
    await chk; await r.waitForTimeout(1300); ok(/bad/.test(await r.getAttribute('#saveSt','class')) && await r.isHidden('#repoBusy'),'a plan more recent than the one being worked on: red (and the refresh window goes away)');
    // v0.13.04: traffic light — red + yellow, the three ways
    ok(await r.evaluate(()=>{ const e=document.getElementById('saveSt'), on=c=>+getComputedStyle(e.querySelector('i.'+c)).opacity===1; return e.querySelectorAll('i').length===3 && on('r') && !on('y') && !on('g'); }),'traffic light: only red on when a more recent plan exists');
    await r.click('#saveSt'); await r.waitForSelector('#saveNote',{timeout:8000}).catch(()=>{}); ok(/Saved Plans/.test(await r.textContent('#modal .fbtab.on').catch(()=>'')) && /more recent plan/.test(await r.textContent('#saveNote').catch(()=>'')),'v0.13.13: clicking the red lamp = the Open plan button (the window of saved plans)'); await r.click('#modal [data-act=close]');
    await r.click('[data-ucc] >> nth=0'); await r.waitForTimeout(500);
    ok(await r.evaluate(()=>{ const e=document.getElementById('saveSt'), on=c=>+getComputedStyle(e.querySelector('i.'+c)).opacity===1; return /both/.test(e.className) && on('r') && on('y') && !on('g'); }),'traffic light: yellow and red on = a more recent plan AND changes to save');
    await r.click('#saveSt'); await r.waitForSelector('#modal [data-act=keep]'); { ok((await r.$$eval('#modal .ways .btn',x=>x.map(e=>e.textContent.trim()).join('|')))==='Go back|Compare|Change plan|Save' && !(await r.$('#modal .note')) && !(await r.$('#modal .muted')),'v0.13.19 review: red + yellow: the traffic light title and 4 buttons, no descriptions (Go back · Compare · Change plan · Save)'); ok(await r.$eval('#modal',e=>e.getBoundingClientRect().width<=470),'… a small window');
      await r.click('#waysChange'); ok(/Lose my changes\?/.test(await r.textContent('#waysChange')) && await r.isVisible('#modal'),'v0.13.19 review: Change plan asks with a second click (Lose my changes?)'); }
    await r.click('#modal [data-act=keep]'); await r.click('[data-ucu] >> nth=0'); await r.waitForTimeout(500);
    await openPlans(r); await r.waitForSelector('#saveNote'); ok(/more recent plan/.test(await r.textContent('#saveNote')),'the window of plans says which plan is more recent'); await r.click('#modal [data-act=close]');
    // v0.13.13: the Reset of the heading asks first
    await r.click('#resetBtn'); await r.waitForSelector('#modal [data-act=ok]'); ok(/Reset the planner\?/.test(await r.textContent('#modal h2')),'v0.13.13: Reset in the heading asks for confirmation'); await r.click('#modal [data-act=close]');
    // v0.13.13: after loading a plan, each screen first shows the last open day with a DIPS planning (Fri 13.11, not today)
    await openPlans(r); await r.waitForSelector('input[name=fb]');
    const mine=await r.evaluate(()=>{ const i=[...document.querySelectorAll('input[name=fb]')].find(x=>!/Sam/.test(x.value)); if(i) i.click(); return i?i.value:''; });
    ok(!!mine,'the saved plan is listed'); { const t=await openSelPlan(r); ok(/Opened/.test(t),'v0.13.15: the plan opens straight away (no summary window): '+t); } ok(await enter(r,'Alex'),'back in after opening the plan'); await r.clock.setFixedTime(new Date('2026-11-11T07:30:00'));
    await r.evaluate(()=>window.__rpNav.show('plan')); ok(await r.inputValue('#pDay')==='D2026-11-13','v0.13.13: after loading a plan, Planning shows the last day with a DIPS planning (13.11, not today)');
    await r.selectOption('#pDay','D2026-11-09'); await r.evaluate(()=>window.__rpNav.show('print')); ok(await r.$eval('#jpDay',e=>e.value)==='D2026-11-13','… Printing too, the first time it is entered (even after another day was picked in Planning)');
    await r.evaluate(()=>window.__rpNav.show('upl')); await r.click('[data-ucv=days]'); ok(await r.$eval('#dbUpl .rs-day.on',e=>e.dataset.dbday).catch(()=>'')==='D2026-11-13','… and Uplift');
    await r.evaluate(()=>window.__rpNav.show('report')); ok(/11\.11 - Wed/.test(await r.textContent('#rSub')),'v0.13.15: … but the Summary opens on today (its own rule)');
    await r.evaluate(()=>window.__rpNav.show('res')); ok(await r.$eval('#rsDays .rs-day.on',e=>e.dataset.dbday).catch(()=>'')==='D2026-11-13','… and Resources');
    await r.evaluate(()=>window.__rpNav.show('print')); await r.click('#dbPrint [data-dbday="D2026-11-10"]'); await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('print')); ok(await r.$eval('#jpDay',e=>e.value)==='D2026-11-10','… only the first time: a day picked later stays');
    // v0.13.13: opening a plan more recent than the one being worked on (same environment, changes not saved) runs the conflict check
    await r.evaluate(p=>{ const parts=p.split('/'); let n=window.__TREE; parts.forEach(k=>n=n[k]); const w=window.__TREE.PLANS.week_46=window.__TREE.PLANS.week_46||{}; w['2026-11-12_11.00.json']={text:n.text.replace(/"savedAt":"[^"]*"/,'"savedAt":"2026-11-13T12:00:00.000Z"'),mod:Date.now()+900000}; w['2026-11-12_10.30.json']={text:n.text,mod:Date.now()+900000}; }, mine);
    /* v0.13.20: a change of the planning (an uplift does not belong to the plan any more) */ await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay','D2026-11-11'); await r.click('#expAll'); { const k=await r.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k); await r.check(`.drop[data-k="${k}"] [data-act=tick]`); await r.click('#hMove'); await r.waitForSelector('#mTo'); await r.selectOption('#mTo',await r.$eval('#mTo',s=>[...s.options].filter(o=>o.value&&!o.disabled).pop().value)); await r.click('#mOk'); } await r.waitForTimeout(500);
    ok(/warn/.test(await r.getAttribute('#saveSt','class')),'a change on the plan opened: yellow');
    await openPlans(r); await r.waitForSelector('input[name=fb]'); await r.evaluate(()=>{ const i=[...document.querySelectorAll('input[name=fb]')].find(x=>/11\.00/.test(x.value)); if(i) i.click(); }); await r.click('#fbOk');
    await r.waitForSelector('#modal h2'); await r.waitForTimeout(300); ok(/Load the most recent plan/.test(await r.textContent('#modal h2')) && /conflict/i.test(await r.textContent('#modal')),'v0.13.13: opening a more recent plan with changes not saved = the conflict check (as from the red light)');
    ok(await r.isVisible('#modal [data-act=replace]'),'… with “Open it without my changes”'); await r.click('#modal [data-act=replace]'); await r.waitForTimeout(400);
    ok(/Open plan/.test(await r.textContent('#modal h2')) && await r.isVisible('#modal [data-act=savefirst]') && /not saved/.test(await r.textContent('#modal')),'… which asks only about the changes not saved (Save first / Open without saving)'); await r.click('#modal [data-act=close]');
    for(const [pat,what] of [[mine.replace(/^.*\//,''),'the same plan'],['10.30','a copy with a newer file date but the same saved time']]){
      await openPlans(r); await r.waitForSelector('input[name=fb]'); await r.evaluate(t=>{ const i=[...document.querySelectorAll('input[name=fb]')].find(x=>x.value.includes(t)); if(i) i.click(); },pat); await r.click('#fbOk'); await r.waitForTimeout(500);
      ok(/Open plan/.test(await r.textContent('#modal h2')) && !/conflict/i.test(await r.textContent('#modal')),`v0.13.13: opening ${what} with changes not saved = the replace window, not the conflict check`); await r.click('#modal [data-act=close]'); }
    ok(!e11.length,'no script errors (v0.12.81)'+(e11.length?': '+e11.join(' | '):'')); await c11.close(); }
  // ---------- v0.12.9: the DEV group and the TESTS repository ----------
  { const D6=path.join(TMP,'dev'); fs.cpSync(DEMO,D6,{recursive:true}); const uf=path.join(D6,'MASTER_DATA','users.json'); const uj=JSON.parse(fs.readFileSync(uf,'utf8'));
    uj.users.push({name:'Dana',role:'DEV',path:uj.users[0].path}); { const cz=uj.users.find(u=>u.name==='Casey'); if(cz) cz.color='#abcdef'; uj.roleColours={VIEWER:'red;background:url(x)'}; uj.bayColours={'BAY 01':'#112233'}; uj.podGroups=[{name:'Kept group',ships:['91000009']}]; } fs.writeFileSync(uf,JSON.stringify(uj,null,2));   /* v0.13.13: a stored colour and a bad one */
    const PC2=path.join(TMP,'pc2'); fs.mkdirSync(PC2,{recursive:true}); fs.copyFileSync(path.join(D6,'REPORTS','week_46','RES_Fri.xlsx'),path.join(PC2,'res_a.xlsx')); fs.copyFileSync(path.join(D6,'REPORTS','week_46','RES_Thu.xlsx'),path.join(PC2,'res_b.xlsx'));
    const c12=await demoContext(b,D6); const r=await c12.newPage(); const e12=[]; r.on('pageerror',e=>e12.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Dana'),'Dana (Dev group) is in');
    ok(/Dev/.test(await r.textContent('#userBtn')) || await r.evaluate(()=>document.body.dataset.role==='DEV'),'the role of Dana is DEV');
    ok(await r.isVisible('#envTag') && /MAIN/.test(await r.textContent('#envTag')) && await r.evaluate(()=>{ const v=document.getElementById('verBtn').getBoundingClientRect(), e=document.getElementById('envTag').getBoundingClientRect(); return e.top>=v.bottom-1; }),'v0.13.13: Dev sees the environment tag below the version tag: 📁 MAIN');
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb], .fbmain'); ok(await r.$('[data-act="repo:test"]') && await r.$('[data-act="repo:main"]'),'Dev: the Reports window has a repository switch (Main | TESTS)'); { await r.evaluate(()=>{ window.__clip=null; navigator.clipboard.writeText=async t=>{ window.__clip=t; }; }); const pb=await r.$$eval('#modal [data-devpath]',x=>x.map(e=>[e.textContent.trim(),e.dataset.devpath])); await r.$eval('#modal [data-devpath]',e=>e.click()); await r.waitForTimeout(200);
      ok(pb.length>0 && pb.every(([t])=>/^📂 path$/.test(t)) && /REPORTS|MASTER_DATA|PLANS|CHECK_SHEETS/.test(pb[0][1]) && await r.evaluate(()=>window.__clip)===pb[0][1] && /Path copied/.test(await r.textContent('#toast')),'v0.13.15: Dev: each Files box has a small “path” button that copies the folder path to the clipboard ('+(pb[0]||[])[1]+')'); } await r.click('#modal [data-act=close]');
    // saving a plan: a window asks where
    await r.click('#saveBtn'); await r.click('#modal [data-act=json]'); await r.waitForSelector('#repoTest'); ok(await r.$('#repoMain'),'Dev: saving a plan pops up a window asking for the main or the test repository');
    await r.click('#repoTest'); await r.waitForTimeout(1200);
    ok(await r.evaluate(()=>{ const t=window.__TREE.TESTS&&window.__TREE.TESTS.PLANS; return window.__fl(t).length>0 && !window.__fl(window.__TREE.PLANS).length; }),'… the plan is saved in TESTS/PLANS/<year>/week_XX (not in the main PLANS)');
    await r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
    // uploading: asks again, once per action
    await r.click('#reportsBtn'); await r.waitForSelector('#fbDropFile',{state:'attached'}); await r.setInputFiles('#fbDropFile',[path.join(PC2,'res_a.xlsx')]); await r.waitForSelector('input.update',{timeout:30000}); await r.fill('input.update','2026-11-13'); await r.waitForSelector('[data-act=add]:not([disabled])',{timeout:30000}); await r.click('[data-act=add]'); await r.waitForSelector('#repoMain'); await r.click('#repoMain'); await r.waitForTimeout(1500);
    ok(await r.evaluate(()=>window.__fl(window.__TREE.REPORTS['2026'],/ - Dana - /).length>0),'Dev: an upload chosen for the main repository is saved in REPORTS/week_XX');
    await r.evaluate(()=>document.getElementById('scrim').classList.remove('on')); await r.click('#reportsBtn'); await r.waitForSelector('#fbDropFile',{state:'attached'}); await r.setInputFiles('#fbDropFile',[path.join(PC2,'res_b.xlsx')]); await r.waitForSelector('input.update',{timeout:30000}); await r.fill('input.update','2026-11-12'); await r.waitForSelector('[data-act=add]:not([disabled])',{timeout:30000}); await r.click('[data-act=add]'); await r.waitForSelector('#repoTest'); await r.click('#repoTest'); await r.waitForTimeout(1500);
    ok(await r.evaluate(()=>{ const t=window.__TREE.TESTS&&window.__TREE.TESTS.REPORTS; return !!t && window.__fl(t['2026'],/ - Dana - /).length>0; }),'Dev: an upload chosen for TESTS is saved in TESTS/REPORTS/week_XX');
    await r.evaluate(()=>document.getElementById('scrim').classList.remove('on')); await r.click('#reportsBtn'); await r.waitForSelector('[data-act="repo:test"]'); await r.click('[data-act="repo:test"]'); await r.waitForSelector('input[name=fb]');
    ok(/TESTS/.test(await r.textContent('#modal h2')) && /Dana/.test(await r.textContent('#modal')) && !/DIPS_Plan_Mon/.test(await r.textContent('#modal')),'Dev: the Reports window lists the TESTS repository on its own'); await r.click('#modal [data-act=close]');
    ok(/TESTS/.test(await r.textContent('#envTag')),'v0.13.13: after saving the plan in TESTS the tag says 🧪 TESTS');
    // the red light only looks at plans of the same environment
    await r.evaluate(()=>{ const t=window.__TREE; t.PLANS=t.PLANS||{}; const w=t.PLANS.week_46=t.PLANS.week_46||{}; w['2026-11-12_23.00.json']={text:'{}',mod:Date.now()+900000}; }); await r.evaluate(()=>__rpRepo.check()); await r.waitForTimeout(400);
    ok(!/bad|both/.test(await r.getAttribute('#saveSt','class')),'v0.13.13: a more recent plan in MAIN does not turn the light red while working in TESTS');
    await r.evaluate(()=>{ const w=window.__fl(window.__TREE.TESTS.PLANS)[0].dir; w['2026-11-12_23.30.json']={text:'{}',mod:Date.now()+900000}; }); await r.evaluate(()=>__rpRepo.check()); await r.waitForTimeout(400);
    ok(/both/.test(await r.getAttribute('#saveSt','class')),'… a more recent plan in TESTS does (red + yellow: changes not saved)');
    // v0.13.19 review: the environment tag with changes not saved asks first (small window)
    await r.click('#envTag'); await r.waitForSelector('#envGo'); ok(/Changes not saved/.test(await r.textContent('#modal h2')) && await r.isVisible('#modal [data-act=savefirst]') && await r.$eval('#modal',e=>e.getBoundingClientRect().width<=470),'v0.13.19 review: the tag with changes not saved: a small window Changes not saved (Save first / Switch anyway / Cancel)'); await r.click('#modal [data-act=close]');
    // red + yellow › Save: saved at once in the environment in use (TESTS), tagged needs review — no Save window, no Main / TESTS question
    const tb=await r.evaluate(()=>window.__fl(window.__TREE.TESTS.PLANS).map(x=>x.f));
    await r.click('#saveSt'); await r.waitForSelector('#waysSave'); await r.click('#waysSave'); await r.waitForTimeout(1500);
    const tp=await r.evaluate(b=>{ for(const x of window.__fl(window.__TREE.TESTS.PLANS)) if(!b.includes(x.f)) return x.node.text||''; return null; },tb);
    ok(!!tp && /"needsReview":true/.test(tp) && !(await r.isVisible('#repoMain')) && /TESTS/.test(await r.textContent('#envTag')),'v0.13.19 review: red + yellow › Save: saved at once in TESTS (the environment in use), tagged needs review');
    await r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
    // switching the environment with nothing to save = at once (a reset), then Saved Plans of the other environment
    await Promise.all([r.waitForEvent('load'),r.click('#envTag')]); ok(await enter(r,'Dana',{keepStart:true}),'back in after switching (no window before it)');
    ok(/MAIN/.test(await r.textContent('#envTag')) && /Saved Plans|plans/i.test(await r.textContent('#modal').catch(()=>'')),'v0.13.19 review: … now in MAIN, and the Saved Plans window is open'); await r.click('#modal [data-act=sskip]').catch(()=>r.click('#modal [data-act=close]').catch(()=>{}));
    await r.evaluate(()=>__rpRepo.check()); await r.waitForTimeout(400);
    ok(/not saved yet/.test(await lineTxt(r)) && !/bad|both/.test(await r.getAttribute('#saveSt','class')),'v0.13.13: after switching: a new plan, no red light, no conflict window');
    // a plan in MAIN (for the check below), then back to TESTS
    const before=await r.evaluate(()=>window.__fl(window.__TREE.PLANS).map(x=>x.f));
    await r.click('#saveBtn'); await r.click('#modal [data-act=json]'); await r.waitForSelector('#repoMain'); await r.click('#repoMain'); await r.waitForTimeout(1500); await r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
    const mainPlan=await r.evaluate(b=>{ for(const x of window.__fl(window.__TREE.PLANS)) if(!b.includes(x.f)) return {path:'PLANS/'+x.path, text:x.node.text||''}; return null; }, before);
    ok(!!mainPlan && !/needsReview/.test(mainPlan.text),'a plan saved in MAIN ('+(mainPlan&&mainPlan.path)+')');
    await Promise.all([r.waitForEvent('load'),r.click('#envTag')]); ok(await enter(r,'Dana'),'back in TESTS'); await r.waitForSelector('#modal [data-act=close]',{timeout:8000}).catch(()=>{}); ok(/TESTS/.test(await r.textContent('#envTag')) && /Files › TESTS/.test(await r.textContent('#modal h2')),'… the tag says TESTS and Saved Plans of TESTS is open'); await r.click('#modal [data-act=close]');
    // Save as (another folder) keeps the environment
    await r.click('#saveBtn'); await r.waitForSelector('#modal [data-act=jsonas]'); await r.click('#modal [data-act=jsonas]'); await r.waitForTimeout(1500); await r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
    ok(/TESTS/.test(await r.textContent('#envTag')) && !(await r.isVisible('#repoMain')),'v0.13.13: Save as (another folder) keeps the environment (TESTS)');
    // v0.13.20: Files: a slow read of TESTS that ends after the read of Main must not fill the list of Main
    await r.evaluate(()=>{ const P=window.__TREE.TESTS.PLANS; P.week_46=Object.assign(P.week_46||{},{'2026-11-12_01.11.json':{text:'{}',mod:Date.now()}}); });
    { await openPlans(r); await r.evaluate(()=>{ window.__slow={TESTS:1500}; }); await r.$eval('[data-act="repo:test"]',e=>e.click()).catch(()=>{}); await r.evaluate(()=>{ window.__rpFiles('main'); }); await r.waitForTimeout(3500); await r.evaluate(()=>{ window.__slow=null; });
      const want=await r.evaluate(()=>window.__fl(window.__TREE.PLANS,/\.(json|html)$/).map(x=>'PLANS/'+x.path).sort().join());   /* the files of TESTS were listed with the paths of Main: compare with what Main really holds */
      const v=await r.$$eval('input[name=fb]',x=>x.map(i=>i.value)), on=await r.textContent('[data-act^="repo:"].on'); ok(/Main/.test(on) && v.slice().sort().join()===want,'v0.13.20: a slower read of TESTS does not fill the list of Main ('+v.join()+')'); await r.click('#modal [data-act=close]'); }
    // opening a MAIN plan while in TESTS: a note, no conflict check
    await openPlans(r); for(let i=0;i<4;i++){ await r.waitForSelector('[data-act="repo:main"]'); await r.$eval('[data-act="repo:main"]',e=>e.click()); if(await r.waitForFunction(p=>[...document.querySelectorAll('input[name=fb]')].some(x=>x.value===p),mainPlan.path,{timeout:6000}).then(()=>true).catch(()=>false)) break; }   /* the list is re-read after the click (it first shows the TESTS plans): wait for the MAIN plan, under load click again */
    for(let i=0;i<6;i++){ await r.evaluate(p=>{ const i=[...document.querySelectorAll('input[name=fb]')].find(x=>x.value===p); if(i&&!i.checked) i.click(); }, mainPlan.path); if(await r.waitForFunction(()=>{ const b=document.getElementById('fbOk'); return b&&!b.disabled; },null,{timeout:1500}).then(()=>true).catch(()=>false)) break; }   /* the list can be drawn again just after the tick (timing): tick again until Open plan is enabled */
    { const t=await openSelPlan(r); ok(/now in \S* ?MAIN/.test(t),'v0.13.13: opening a MAIN plan while in TESTS says it switches you to MAIN (no conflict window): '+t); await enter(r,'Dana'); }
    ok(!e12.length,'no script errors (Dev)'+(e12.length?': '+e12.join(' | '):'')); await c12.close();
    // a Master: no repository choice, no TESTS; assigns a user to the Dev group, can't change a Dev user
    const c13=await demoContext(b,D6); const m=await c13.newPage(); await m.goto('file://'+APP); ok(await enter(m,'Alex'),'Alex (Master) is in'); ok(await m.isHidden('#envTag'),'v0.13.13: no environment tag for a Master');
    await m.click('#reportsBtn'); await m.waitForSelector('.fbmain'); ok(!(await m.$('[data-act="repo:test"]')),'Master: no TESTS repository in the Reports window');
    await m.click('#modal [data-act=close]'); await m.click('#saveBtn'); await m.click('#modal [data-act=json]'); await m.waitForTimeout(1200); ok(!(await m.$('#repoTest')) && await m.evaluate(()=>!!window.__TREE.PLANS && !window.__TREE.TESTS),'Master: saving goes straight to the main PLANS (no window, nothing in TESTS)'); await m.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
    await m.click('nav [data-tab=options]'); await optOpen(m); await m.waitForSelector('#opt-users [data-ua^="role:"]');
    const ix=await m.evaluate(()=>{ const f=n=>(([...document.querySelectorAll('[data-ua^="name:"]')].find(i=>i.value===n)||{dataset:{ua:':-1'}}).dataset.ua.split(':')[1]); return {casey:f('Casey'), dana:f('Dana')}; });
    ok((await m.$$eval(`[data-ua="role:${ix.casey}"] option`,o=>o.map(x=>x.textContent))).includes('Dev') && await m.isDisabled(`[data-ua="role:${ix.dana}"]`),'Master: can assign the Dev group; the role of a Dev user is locked');
    { const cf=()=>m.evaluate(()=>{ const e=Object.entries(window.__TREE.MASTER_DATA).find(([k,v])=>/\.json$/.test(k)&&v.text&&/"users"/.test(v.text)); return JSON.parse(e[1].text); });
      await m.fill(`[data-ua="name:${ix.casey}"]`,'Casey2'); await m.click('#opt-users [data-act=save]'); await m.waitForTimeout(800);
      const j1=await cf(); ok(j1.users.some(u=>u.name==='Casey2') && j1.users.every(u=>!('color' in u)),'v0.13.14: colours are per group: the old per-user colour is not written back');
      ok(j1.bayColours && j1.bayColours['BAY 01']==='#112233' && (j1.podGroups||[]).some(g=>g.name==='Kept group'),'v0.13.14 fix: saving the users keeps the bay colours and POD groups of the company file');
      ok(await m.evaluate(()=>!Object.values(window.__TREE.MASTER_DATA).some(v=>/url\(x\)/.test(v.text||''))),'v0.13.14: a bad group colour in the company file is dropped (never written back)');
      await m.click('nav [data-tab=options]'); await optOpen(m); await m.waitForSelector('#opt-users [data-ua^="role:"]');
      const i2=await m.evaluate(()=>(([...document.querySelectorAll('[data-ua^="name:"]')].find(i=>i.value==='Casey2')||{dataset:{ua:':-1'}}).dataset.ua.split(':')[1])); await m.fill(`[data-ua="name:${i2}"]`,'Casey'); await m.click('#opt-users [data-act=save]'); await m.waitForTimeout(800); }
    await m.click('nav [data-tab=options]'); await optOpen(m); await m.waitForSelector('#opt-users [data-ua^="role:"]');
    ix.casey=await m.evaluate(()=>(([...document.querySelectorAll('[data-ua^="name:"]')].find(i=>i.value==='Casey')||{dataset:{ua:':-1'}}).dataset.ua.split(':')[1]));
    await m.selectOption(`[data-ua="role:${ix.casey}"]`,'DEV'); await m.click('#opt-users [data-act=save]'); await m.waitForTimeout(800);
    ok(await m.evaluate(()=>Object.entries(window.__TREE.MASTER_DATA).some(([k,v])=>/\.json$/.test(k)&&/"name": "Casey",\s*"role": "DEV"/.test(v.text||''))),'Master: Casey is now in the Dev group (saved in users.json)');
    ok(!(await m.$('#opt-users input[type=color]')),'v0.13.14: no colour picker per user in the users list (colours are per group)');
    { await m.click('nav [data-tab=options]'); await optOpen(m); await m.click('[data-cubay="role:MANAGER"]');
      const want=await m.evaluate(()=>{ const h=document.querySelectorAll('#opt-customize [data-hex]')[40]; h.dispatchEvent(new MouseEvent('click',{bubbles:true})); return h.dataset.hex; }); await m.click('[data-opt=cusave]'); await m.waitForTimeout(800);
      const j2=await m.evaluate(()=>{ const e=Object.entries(window.__TREE.MASTER_DATA).find(([k,v])=>/\.json$/.test(k)&&v.text&&/"users"/.test(v.text)); return JSON.parse(e[1].text); });
      ok(j2.roleColours && j2.roleColours.MANAGER===want && j2.bayColours['BAY 01']==='#112233','v0.13.14: Master: Customize › User groups: the Manager group colour picked on the honeycomb is saved in the company file (roleColours)'); }
    await c13.close();
    { const c14=await demoContext(b,D6); const dv=await c14.newPage(); await dv.goto('file://'+APP); ok(await enter(dv,'Dana'),'Dana (Dev) is in');
      await dv.click('nav [data-tab=options]'); await optOpen(dv); await dv.waitForSelector('#opt-users [data-ua^="role:"]');
      ok(await dv.$$eval('#opt-customize .cugrp [data-cubay]',x=>x.map(e=>e.textContent).join('|'))==='Dev|Master|Manager|User|Viewer','v0.13.14: Customize lists the five user groups above the bays');
      await dv.click('[data-cubay="role:DEV"]'); const want=await dv.evaluate(()=>{ const h=document.querySelectorAll('#opt-customize [data-hex]')[20]; h.dispatchEvent(new MouseEvent('click',{bubbles:true})); return h.dataset.hex; });
      await dv.click('[data-opt=cusave]'); await dv.waitForTimeout(800);
      const rgb=h=>'rgb('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(', ')+')';
      ok(await dv.$eval('#userBtn svg.uico',e=>getComputedStyle(e).color)===rgb(want) && await dv.$eval('#userBtn',e=>getComputedStyle(e).borderTopColor)!==rgb(want),'v0.13.15: the user icon takes the Dev group colour; the border of the user button does not');
      await dv.click('nav [data-tab=options]'); await optOpen(dv); await dv.click('[data-cubay="role:DEV"]');
      ok((await dv.$$eval('#opt-customize svg.honey polygon.grey',x=>x.map(e=>e.dataset.hex).join(',')))==='#ffffff,#eaeaea,#d5d5d5,#bfbfbf,#aaaaaa,#959595,#808080,#6a6a6a,#555555,#404040,#2a2a2a,#151515,#000000','v0.13.15: Customize: a grey scale row, white to black');
      ok(await dv.$eval('#opt-customize svg.honey polygon.on',e=>e.dataset.hex)===want && !!(await dv.$('#opt-customize svg.honey polygon.ring')),'v0.13.15: the colour of the group chosen is ringed on the honeycomb');
      await dv.click('[data-cubay="BAY 01"]'); ok(!!(await dv.$('#opt-customize svg.honey polygon.on')),'v0.13.15: a bay with a colour that is not a tile (the default or an old one) shows the nearest tile, ringed');
      await dv.evaluate(()=>{ document.querySelectorAll('#opt-customize svg.honey polygon.grey')[12].dispatchEvent(new MouseEvent('click',{bubbles:true})); }); ok(/0, 0, 0/.test(await dv.$eval('[data-cubay="BAY 01"] i',e=>getComputedStyle(e).backgroundColor)),'v0.13.15: a grey tile (black) can be picked'); await dv.click('[data-opt=cuundo]');
      ok(await dv.$$eval('#opt-users .ughead .utag',x=>x.length>0 && x.every(e=>{ const bg=getComputedStyle(e).backgroundColor, c=getComputedStyle(e).color; return !/rgba\(.*0\.1/.test(bg) && (c==='rgb(255, 255, 255)'||c==='rgb(17, 17, 17)'); })),'v0.13.15: tags have the group colour as background and black or white text');
      await dv.evaluate(()=>__rpGate.picker()); await dv.waitForSelector('#modal [data-act^="u:"]');
      const grp=await dv.evaluate(()=>[...document.querySelectorAll('#modal .mb > div')].map(d=>({l:(d.querySelector('label')||{}).textContent,c:[...d.querySelectorAll('[data-act^="u:"]')].filter(b=>!/Casey/.test(b.textContent)).map(b=>b.style.color),i:[...d.querySelectorAll('[data-act^="u:"]')].every(b=>!!b.querySelector('svg.uico') && getComputedStyle(b).backgroundColor==='rgba(0, 0, 0, 0)' && getComputedStyle(b).borderTopColor===getComputedStyle(b).color)})).filter(g=>g.c.length));
      ok(grp.length>=3 && grp.every(g=>g.i && new Set(g.c).size===1) && new Set(grp.map(g=>g.c[0])).size===grp.length,'v0.13.15: start window: the group colour is the border and the text (no background), the icon stays, each group has its own default colour ('+grp.map(g=>g.l).join(', ')+')');
      ok(grp.some(g=>/Viewer/.test(g.l)),'v0.13.13: a bad colour in the company file is dropped: the Viewer shows the group colour like the others');
      await c14.close(); } }
  // ---------- v0.13.13: conflicts decided with the log (rules, conflict table, needs review, TESTS environment) ----------
  { const D7=path.join(TMP,'conflicts'); fs.cpSync(DEMO,D7,{recursive:true}); const uf=path.join(D7,'MASTER_DATA','users.json'); const uj=JSON.parse(fs.readFileSync(uf,'utf8'));
    if(!uj.users.some(u=>u.name==='Dana')) uj.users.push({name:'Dana',role:'DEV',path:uj.users[0].path}); fs.writeFileSync(uf,JSON.stringify(uj,null,2));
    const cfCases=require('./lib/conflict-cases');
    // one run: load Thursday, save the plan (in MAIN or TESTS), move two drops, then a colleague's more recent plan arrives that moved one of them elsewhere
    const run=async(user,repo)=>{ const cx=await demoContext(b,D7); const r=await cx.newPage(); const er=[]; r.on('pageerror',e=>er.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,user),`${user} is in (conflicts, ${repo})`);
      const plans=()=>r.evaluate(rp=>{ const base=rp==='test'?(window.__TREE.TESTS||{}).PLANS:window.__TREE.PLANS; return window.__fl(base).map(x=>x.path); },repo);
      const pickRepo=async()=>{ if(user==='Dana'){ await r.waitForSelector(repo==='test'?'#repoTest':'#repoMain'); await r.click(repo==='test'?'#repoTest':'#repoMain'); } };
      await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); for(const k of ['DIPS_Plan','RES']) await r.check(`input[value="REPORTS/week_46/${k}_Thu.xlsx"]`); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); if(user==='Dana') await r.waitForSelector('#repoMain',{timeout:2500}).then(()=>r.click('#repoMain')).catch(()=>{}); await r.waitForTimeout(1200);
      await r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
      await r.click('#saveBtn'); await r.click('#modal [data-act=json]'); await pickRepo(); await r.waitForTimeout(1200); await r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
      const p0=await plans(); ok(p0.length===1 && /ok/.test(await r.getAttribute('#saveSt','class')),`${repo}: the plan is saved (${p0.join()}) — green`);
      // my changes: drop X to route L2, drop Y to route L2
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay','D2026-11-12'); await r.click('#expAll');
      const drops=await r.$$eval('.route:not(.deferred) .drop:not(.dh)',x=>x.map(e=>({k:e.dataset.k, r:e.closest('.route').dataset.r})));
      const X=drops[0], Y=drops.find(d=>d.r!==X.r && d.k!==X.k) || drops[1];
      await r.check(`.drop[data-k="${X.k}"] [data-act=tick]`); await r.click('#hMove'); await r.waitForSelector('#mTo');
      const loads=await r.$eval('#mTo',s=>[...s.options].filter(o=>o.value&&!o.disabled).map(o=>o.value)); const L2=loads.find(v=>v!==X.r && v!==Y.r), L3=loads.find(v=>v!==X.r && v!==Y.r && v!==L2);
      await r.selectOption('#mTo',L2); await r.click('#mOk'); await r.waitForTimeout(300);
      const yk=await r.$$eval('.route:not(.deferred) .drop:not(.dh)',(x,L2)=>{ const d=x.find(e=>e.closest('.route').dataset.r!==L2); return d&&d.dataset.k; },L2);
      await r.check(`.drop[data-k="${yk}"] [data-act=tick]`); await r.click('#hMove'); await r.waitForSelector('#mTo'); await r.selectOption('#mTo',L2); await r.click('#mOk'); await r.waitForTimeout(400);
      const st=()=>r.evaluate(()=>JSON.parse(localStorage.getItem('routePlannerBeta.v082.state')));
      const light=async re=>{ for(let i=0;i<20;i++){ await r.evaluate(()=>__rpRepo.check()).catch(()=>{}); await r.waitForTimeout(400); if(re.test(await r.getAttribute('#saveSt','class'))) return true; } return false; };   // the refresh can be busy under load: try again
      const S1=await st(), mv=S1.log.filter(e=>e.type==='move'), ux=mv[0].uids[0], uy=mv[1].uids[0];
      ok(mv.length===2 && S1.cur[ux].load===L2 && S1.cur[uy].load===L2,`${repo}: two drops moved to ${L2} (not saved: yellow)`);
      // the colleague's plan: loaded from the saved one, moved drop X to L3 and changed the docket of another order; saved later (a real plan JSON, made-up data)
      const mk=async(name,fn,dt)=>r.evaluate(({repo,name,fn,dt})=>{ const base=repo==='test'?window.__TREE.TESTS.PLANS:window.__TREE.PLANS; const x0=window.__fl(base).filter(x=>x.path.includes('/week_')).sort((a,b)=>a.f.localeCompare(b.f))[0];
        const P=JSON.parse(x0.node.text); (new Function('P',fn))(P); x0.dir[name]={text:JSON.stringify(P),mod:Date.now()+dt}; },{repo,name,fn,dt});
      const uz=['#0','#1','#2','#3'].map(x=>ux.replace(/#\d+$/,'')+x).find(u=>u!==ux&&u!==uy);
      const theirs=`const S=P.state, seq=S.seq++; const o=${JSON.stringify(mv[0])}; const ts=new Date(Date.parse(o.ts)+60000).toISOString();
        S.log.push(Object.assign({},o,{id:seq, ts, by:'Sam', next:{'${ux}':{day:'D2026-11-12',load:'${L3}'}}, to:Object.assign({},o.to,{load:'${L3}'})})); S.cur['${ux}']={day:'D2026-11-12',load:'${L3}'};
        P.savedBy='Sam'; P.savedAt=ts;`;
      if(repo==='test'){ await r.evaluate(()=>{ const w=window.__TREE.PLANS=window.__TREE.PLANS||{}; const k=w.week_46=w.week_46||{}; k['2026-11-12_11.00.json']={text:'{}',mod:Date.now()+900000}; }); for(let i=0;i<3;i++){ await r.evaluate(()=>__rpRepo.check()); await r.waitForTimeout(400); }
        { const cl=await r.getAttribute('#saveSt','class'), sv=await r.evaluate(()=>localStorage.getItem('routePlannerBeta.v082.saved')); ok(/warn/.test(cl) && !/bad|both/.test(cl),'TESTS: a more recent plan in MAIN is not a conflict (the light stays yellow)'+(/warn/.test(cl)?'':' — '+cl+' '+sv)); } }   /* TESTS: a more recent plan in MAIN is not seen */
      await mk('2026-11-12_10.30.json',theirs+`S.dock=S.dock||{}; S.dock['${uz}']='PW'; S.log.push({id:S.seq++, ts:new Date(Date.parse(ts)+1000).toISOString(), by:'Sam', type:'dock', day:'D2026-11-12', ship:'', name:'', uids:['${uz}'], orders:[], kg:0, from:{dk:'OFF'}, to:{dk:'PW'}, reason:'Docket type changed', note:'', prevDock:{'${uz}':null}, nextDock:{'${uz}':'PW'}});`,600000);
      ok(await light(/both/),`${repo}: a more recent plan in the same repository + my changes = red + yellow`);
      await r.click('#saveSt'); await r.waitForSelector('#waysLoad'); await r.waitForTimeout(150); { ok((await r.$$eval('#modal .ways .btn',x=>x.map(e=>e.textContent.trim()).join('|')))==='Go back|Compare|Change plan|Save' && /pri/.test(await r.getAttribute('#waysLoad','class')) && await r.evaluate(()=>document.activeElement&&document.activeElement.id==='waysLoad'),'v0.13.19 review: the window offers Go back, Compare (highlighted, the default), Change plan and Save'); }
      await r.click('#waysLoad'); await r.waitForSelector('#cfTbl');
      const rows=await r.$$eval('#cfTbl tbody tr',x=>x.map(e=>({u:e.dataset.cfu, t:e.textContent, hl:e.querySelectorAll('.cfd').length})));
      ok(rows.length===1 && rows[0].u==='u:'+ux && rows[0].hl>=2,`${repo}: the conflict table has one line, for the order moved in both plans (${rows.map(x=>x.u).join()}), its differing status highlighted`);
      ok((await r.$$eval('#cfTbl thead th',x=>x.map(e=>e.textContent.trim()).join('|')))==='Customer|Order|What differs|A · My plan|B · Most recent plan|C · Original data' && !/Docket/.test(rows[0].t) && !(await r.$('#modal .mh .muted')) && !(await r.$('#modal .mb .note')) && !/Your other changes/.test(await r.textContent('#modal')),'v0.13.19: cleaner conflict window: columns Customer · Order · What differs · A My plan · B Most recent plan · C Original data, only the difference shown (no docket), no file line, no note, no closing text');
      await r.click('#cfTbl td.cfo[data-cfv=m]'); ok(await r.isChecked('#cfTbl input[value=m]') && await r.$('#cfTbl td.cfo.on[data-cfv=m]'),'clicking a cell chooses it');
      await Promise.all([r.waitForEvent('load'), r.click('#cfApply')]); const balSeen=r.waitForSelector('#unsBal',{timeout:20000}).then(()=>r.$eval('#unsBal',e=>{ const b=e.getBoundingClientRect(); return b.right>innerWidth-40 && b.top<200 && /Changes not saved/.test(e.textContent); })).catch(()=>false); await r.waitForTimeout(1500); ok(await enter(r,user),'… the app reopens with the merged plan');
      { ok(await balSeen,`${repo}: v0.13.19 review: after Compare, a balloon top right says changes are not saved`);
        await r.evaluate(()=>__rpRepo.unsaved()); const bal=await r.waitForSelector('#unsBal',{timeout:3000}).then(()=>true).catch(()=>false);   /* shown again (test hook) for the fade and click checks */
        if(bal && repo==='test'){ await r.waitForTimeout(5600); const fd=await r.$eval('#unsBal',e=>e.classList.contains('fade')).catch(()=>false); await r.waitForTimeout(2000); ok(fd && !(await r.$('#unsBal')),'… after 5 s it fades (2 s), then it is gone'); }
        else if(bal){ await r.click('#unsBal'); await r.waitForTimeout(400); ok(await r.isVisible('#tab-report') && await r.$$eval('#rBody .rsec[data-part="new"]:not(.collapsed)',x=>x.length)>=1,'… a click opens the Summary with the Not saved part open'); } }
      const S2=await st(); const sam=S2.log.find(e=>e.by==='Sam'&&e.type==='move');
      ok(S2.cur[ux].load===L2 && S2.cur[uy].load===L2,`${repo}: after Apply — the conflict follows my choice (A) and my other change is kept`);
      ok(sam && sam.undone && sam.undone.mode==='plan-merge' && S2.log.filter(e=>e.type==='move').length===3,'… the other plan\'s change stays in the log as history, marked undone by the merge');
      ok((S2.dock||{})[uz]==='PW','… the other plan\'s docket change is kept (no conflict)');
      ok(/warn/.test(await r.getAttribute('#saveSt','class')),'… not saved yet: yellow');
      // saving while a more recent plan exists: tagged needs review
      await r.clock.setFixedTime(new Date('2026-11-12T09:20:00')); await r.click('#saveBtn'); await r.click('#modal [data-act=json]'); await pickRepo(); await r.waitForTimeout(1200); await r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
      ok(/ok/.test(await r.getAttribute('#saveSt','class')),'the merged plan is saved: green');
      await mk('2026-11-12_12.00.json',`P.savedBy='Sam'; P.state.log.push({id:P.state.seq++, ts:'2026-11-12T08:59:00.000Z', by:'Sam', type:'cust', ship:'ZZ1', name:'Made-up', changes:[], prevOv:null, nextOv:{name:'Made-up'}}); P.state.cust=P.state.cust||{}; P.state.cust.ZZ1={name:'Made-up'};`,600000);
      await light(/bad|both/);
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay','D2026-11-12'); await r.click('#expAll'); const k3=await r.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k);
      await r.check(`.drop[data-k="${k3}"] [data-act=tick]`); await r.click('#hMove'); await r.waitForSelector('#mTo'); await r.selectOption('#mTo',await r.$eval('#mTo',s=>[...s.options].filter(o=>o.value&&!o.disabled).pop().value)); await r.click('#mOk'); await r.waitForTimeout(400);
      ok(await light(/both/),'another more recent plan + a new change: red + yellow again');
      await r.click('#saveSt'); await r.waitForSelector('#waysLoad'); await r.click('#waysSave');   /* v0.13.19 review: Save = at once, in the environment in use, needs review */   /* staging: with header-lights a Dev picks Main / TESTS first, then sees the conflict warning */ await r.waitForTimeout(1200);
      const nr=await r.evaluate(rp=>{ const base=rp==='test'?window.__TREE.TESTS.PLANS:window.__TREE.PLANS; const h=window.__fl(base).filter(x=>/"needsReview":true/.test(x.node.text||'')).pop(); return h?h.f:null; },repo);
      ok(!!nr,`${repo}: Save → the plan is saved tagged needs review (${nr})`);
      ok(!er.length,`no script errors (conflicts, ${repo})`+(er.length?': '+er.join(' | '):'')); await cx.close(); };
    { const cx=await demoContext(b,D7); const r=await cx.newPage(); await r.goto('file://'+APP); ok(await enter(r,'Alex'),'Alex is in (conflict rules)');
      const res=await r.evaluate(`(${cfCases.toString()})(__rpRepo.cf)`); res.forEach(([o,m])=>ok(o,'conflict rule: '+m)); await cx.close(); }
    await run('Alex','main'); await run('Dana','test'); }
  // ---------- v0.13.19: POD filter boxes, archive status, Dev deletes history ----------
  { const D9=path.join(TMP,'pod-dev'); fs.cpSync(DEMO,D9,{recursive:true}); const uf=path.join(D9,'MASTER_DATA','users.json'); const uj=JSON.parse(fs.readFileSync(uf,'utf8'));
    if(!uj.users.some(u=>u.name==='Dana')) uj.users.push({name:'Dana',role:'DEV',path:uj.users[0].path}); fs.writeFileSync(uf,JSON.stringify(uj,null,2));
    /* product lines with their own status: the 2nd order has a line on 574 (JDE stuck) and its other line repeats a status */
    let o574=''; { const pf=path.join(D9,'REPORTS','week_46','POD_Mon.xlsx'), wb=XLSX.readFile(pf), rows=XLSX.utils.sheet_to_json(wb.Sheets.Sheet1,{header:1}); const iS=rows[0].indexOf('Status'); rows[0].push('2nd Item Number','Quantity Shipped');
      const out=[rows[0]]; rows.slice(1).forEach((x,i)=>{ out.push(x.concat(['P'+i,7])); if(i===1){ o574=String(x[0]); const y=x.slice(); y[iS]='574'; out.push(y.concat(['Q'+i,3])); const z=x.slice(); out.push(z.concat(['R'+i,5])); } });
      wb.Sheets.Sheet1=XLSX.utils.aoa_to_sheet(out); XLSX.writeFile(wb,pf); }
    const cx=await demoContext(b,D9); const r=await cx.newPage(); const er=[]; r.on('pageerror',e=>er.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Dana'),'Dana (Dev) is in (POD 13.19)');
    const loadPod=async wd=>{ await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); await r.click('#modal [data-act="m:delivery"]'); await r.check(`input[value="REPORTS/week_46/POD_${wd}.xlsx"]`); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForSelector('#repoMain',{timeout:2500}).then(()=>r.click('#repoMain')).catch(()=>{}); await r.waitForTimeout(1200); await r.evaluate(()=>document.getElementById('scrim').classList.remove('on')); };
    await loadPod('Mon'); await r.evaluate(()=>window.__rpNav.show('pod')); await r.waitForSelector('table[data-tbl=pod]');
    const labels=sel=>r.$$eval(sel+' .podbx-l [data-podf]',x=>x.map(e=>e.dataset.podf).join('|'));
    ok(await labels('[data-podbx=out]')==='CHECK|Past deferrals|Deferrals|P&W|JDE stuck' && (await labels('[data-podbx=act]')).startsWith('Charged|Cancel|Collection|Empties|Microlise ok') && await r.$$eval('.podboxes > [data-podf=""], .podboxes > [data-podarch]',x=>x.map(e=>e.textContent.replace(/\d/g,'').trim()).join('|'))==='All|Archive','v0.13.19: POD boxes: All · Outstanding (CHECK, Past deferrals, Deferrals, P&W, JDE stuck) · Actions (Charged, Cancel, Collection, Empties, Microlise ok, the groups) · Archive');
    { const t=await r.$eval(`tr[data-podo="${o574}"]`,e=>e.cells[e.classList.contains('pod-first')?2:1].textContent.trim()), st=await r.$eval(`select[data-pods="${o574}"]`,e=>e.options[e.selectedIndex].textContent);
      ok(t.split(' · ').length===2 && t.split(' · ').includes('574') && st==='JDE stuck · auto','v0.13.19: Status (JDE) shows every status of the order\'s lines once each ('+t+'); a line on 574 = JDE stuck'); }
    // v0.13.19 review: € values; products right under their order with the Quantity Shipped; all lines of a customer; a comment box per order
    ok(/^-?€\d/.test(await r.$eval(`tr[data-podo="${o574}"]`,e=>e.cells[e.classList.contains('pod-first')?3:2].textContent.trim())),'v0.13.19 review: values show with € before them');
    await r.click(`tr[data-podo="${o574}"] [data-podtg]`); await r.waitForSelector(`tr[data-podl="${o574}"]`);
    ok(await r.$eval(`tr[data-podo="${o574}"]`,e=>!!e.nextElementSibling && e.nextElementSibling.dataset.podl===e.dataset.podo) && (await r.$$eval(`tr[data-podl="${o574}"] tbody tr`,x=>x.map(e=>e.cells[2].textContent.trim()).join(',')))==='7,3,5','v0.13.19 review: the products open right under their order, with the Quantity (Quantity Shipped of the report)');
    await r.click(`tr[data-podo="${o574}"] [data-podtg]`);
    { const multi=await r.$$eval('tr[data-podo].pod-first',x=>{ const t=x.find(e=>e.nextElementSibling&&e.nextElementSibling.matches('tr[data-podo]:not(.pod-first)')); return t?t.dataset.podg:null; });
      if(multi){ const nos=await r.$$eval(`tr[data-podg="${multi}"]`,x=>x.map(e=>e.dataset.podo)); await r.click(`[data-podgx="${multi}"]`); await r.waitForTimeout(200);
        ok(await r.$$eval(`tr[data-podg="${multi}"]`,x=>x.every(e=>e.nextElementSibling&&e.nextElementSibling.dataset.podl===e.dataset.podo)) && nos.every(Boolean),'v0.13.19 review: “all lines” under the customer opens the products of each of its orders ('+nos.length+'), each right under its order');
        await r.click(`[data-podgx="${multi}"]`); await r.waitForTimeout(150);
        ok(await r.$$eval(`tr[data-podg="${multi}"] [data-podni]`,x=>x.length)===nos.length,'v0.13.19 review: two orders of the same customer: a comment box for each order'); }
      else ok(false,'set-up: a customer with two orders'); }
    ok(!(await r.$('#tab-pod .note.info')) && await r.$eval('#podQ',e=>e.getBoundingClientRect().width)>=370,'v0.13.19: no report summary on top; the search box is twice as wide');
    const nAll=await r.$$eval('table[data-tbl=pod] tr[data-podo]',x=>x.length), nOut=+(await r.textContent('[data-podf="g:out"] b'));
    await r.click('[data-podf="g:out"]'); ok(await r.$$eval('table[data-tbl=pod] tr[data-podo]',x=>x.length)===nOut && nOut===nAll,'v0.13.19: the Outstanding heading box lists all its sub-boxes ('+nOut+'; every order is CHECK at first)'); await r.click('[data-podf="g:out"]');
    ok(await r.evaluate(()=>{ const t=document.querySelector('table[data-tbl=pod]'), c=t.querySelector('col.pc-cm'), w=[...t.querySelectorAll('thead th')].map(h=>h.getBoundingClientRect().width); return w[7]===Math.max(...w); }),'v0.13.19: Comments is the widest column');
    // archive status: an order Charged and one Cancelled leave the report (Tuesday's report has other orders)
    const tue=new Set(XLSX.utils.sheet_to_json(XLSX.readFile(path.join(D9,'REPORTS','week_46','POD_Tue.xlsx')).Sheets.Sheet1,{header:1}).slice(1).map(x=>String(x[0])));
    const mon=await r.$$eval('table[data-tbl=pod] tr[data-podo]',x=>x.map(e=>e.dataset.podo)); const gone=mon.filter(o=>!tue.has(o)); const withBox=await r.$$eval('table[data-tbl=pod] tr[data-podo]',x=>x.filter(e=>e.querySelector('[data-podni]')&&e.nextElementSibling&&!e.nextElementSibling.matches('.pod-o:not(.pod-first)')).map(e=>e.dataset.podo));
    const oN=gone.find(o=>withBox.includes(o)), [oC,oX]=gone.filter(o=>o!==oN);   /* oN: a customer with one order (its row has the comment box) */
    await r.selectOption(`select[data-pods="${oC}"]`,'Charged'); await r.waitForTimeout(200); await r.selectOption(`select[data-pods="${oX}"]`,'Cancel'); await r.waitForTimeout(200);
    ok(+(await r.textContent('[data-podbx=act] [data-podf="Charged"] b'))===1 && +(await r.textContent('[data-podf="g:act"] b'))===2,'v0.13.19: the Actions boxes count the orders picked (Charged 1, Actions 2)');
    // Dev: delete a history line, clear the history
    await r.fill(`tr[data-podo="${oN}"] [data-podni]`,'first note'); await r.click(`tr[data-podo="${oN}"] [data-podadd]`); await r.waitForTimeout(200); await r.fill(`tr[data-podo="${oN}"] [data-podni]`,'second note'); await r.click(`tr[data-podo="${oN}"] [data-podadd]`); await r.waitForTimeout(200);
    await r.click(`tr[data-podo="${oN}"] [data-podh]`); await r.waitForSelector('#modal [data-phdel]');
    ok((await r.$$eval('#modal .phb span',x=>x.map(e=>e.textContent).join('|')))==='Schedule pick|Status (JDE)|Value|Planning|Status|1st seen' && /Ship To/.test(await r.textContent('#modal .mh')) && !!(await r.$('#modal .phadd #phAdd')) && !(await r.$('#modal .mf [data-act=save]')) && !/Last comment/.test(await r.textContent('#modal')),'v0.13.19 review: history window: title with order and customer (Ship To below), the details in small boxes (no Archived for an open order), the comment box with ＋, no Add comment button, no Last comment line');
    ok((await r.$$eval('#modal .phtbl thead th',x=>x.map(e=>e.textContent.trim()).join('|')))==='When|What|Note|By|🗑 All' && !/First seen/.test(await r.textContent('#modal tbody')) && await r.$$eval('#modal .phtbl tbody tr',x=>x.every(e=>/^(Comment|Status|Planning)$/.test(e.cells[1].textContent.trim()))),'… the list: When · What · Note · By · 🗑 All (Dev); only comments, status changes and planning lines');
    ok(/\d\d\.\d\d \d\d:\d\d/.test(await r.textContent('#modal .phtbl tbody tr td')),'… When = date and time');
    await r.fill('#phNote','third note'); await r.click('#phAdd'); await r.waitForTimeout(200); ok(/third note/.test(await r.textContent('#modal .phtbl')),'… ＋ adds the comment (the window stays open)');
    const del=async txt=>{ const i=await r.$$eval('#modal .phtbl tbody tr',(x,t)=>x.findIndex(e=>e.textContent.includes(t)),txt); await r.click(`#modal .phtbl tbody tr >> nth=${i} >> [data-phdel]`); await r.waitForTimeout(200); };
    await del('third note'); await del('second note'); ok(!/second note|third note/.test(await r.textContent('#modal .phtbl')) && /first note/.test(await r.textContent(`tr[data-podo="${oN}"] .pod-cm`)),'v0.13.19 review: 🗑 deletes a line at once; deleting the comment shown brings back the comment before it');
    await r.click('#phClr'); ok(/Delete all\?/.test(await r.textContent('#phClr')),'… 🗑 All asks with a second click'); await r.click('#phClr'); await r.waitForTimeout(200); ok(/Nothing recorded yet/.test(await r.textContent('#modal .phtbl')),'… the second click deletes every line of the list'); await r.click('#modal [data-act=close]');
    await loadPod('Tue'); await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('pod')); await r.click('[data-podarch]'); await r.waitForTimeout(200);
    const fin=o=>r.textContent(`tr[data-podo="${o}"] .pod-fin`);
    ok(await fin(oC)==='Complete' && await fin(oX)==='Cancelled' && await fin(oN)==='Complete/Cancelled','v0.13.19: Archive: the last status gives Complete (Charged), Cancelled (Cancel), Complete/Cancelled (any other)');
    ok(!er.length,'no script errors (POD 13.19)'+(er.length?': '+er.join(' | '):'')); await cx.close(); }
  // ---------- v0.13.0: Transport HUB — application review (rename, toolbar, Google Maps, same driver, products, EMO, processes) ----------
  { const D7=path.join(TMP,'review'); fs.cpSync(DEMO,D7,{recursive:true});
    { const f=path.join(D7,'REPORTS','week_46','RES_Wed.xlsx'); const wb=XLSX.readFile(f); const n=wb.SheetNames[0]; const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1}); rows[2][2]=rows[1][2]; wb.Sheets[n]=XLSX.utils.aoa_to_sheet(rows); XLSX.writeFile(wb,f); }   // BAY 01 and BAY 02 with the same driver
    { const f=path.join(D7,'MASTER_DATA','MASTER_DEL_DETAILS.xlsx'); const wb=XLSX.readFile(f); const n=wb.SheetNames[0]; const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1}); const r3=rows.find(x=>String(x[0])==='91000003'); r3[7]='Y'; r3[9]=''; wb.Sheets[n]=XLSX.utils.aoa_to_sheet(rows); XLSX.writeFile(wb,f); }   // customer 91000003: Wednesday is not a delivery day
    { const f=path.join(D7,'REPORTS','week_46','PROD_Wed.xlsx'); const wb=XLSX.readFile(f); const n=wb.SheetNames[0]; const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1}); rows[0]=rows[0].concat(['Shipment Number','Ship To']); rows.push(['5699500','HBL401','Harbourside Lager 4.5% 24x330ml CAN',3,'CS','10599001','91000003']); rows.push(['5699501','HBL401','Harbourside Lager 4.5% 24x330ml CAN',2,'CS','','']); wb.Sheets[n]=XLSX.utils.aoa_to_sheet(rows); XLSX.writeFile(wb,f); }   // two orders that are not in the DIPS plan of Wednesday: one with a shipment, one without
    { const f=path.join(D7,'REPORTS','week_46','POD_Mon.xlsx'); const wb=XLSX.readFile(f); const n=wb.SheetNames[0]; const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1}); rows[0]=rows[0].concat(['2nd Item Number','Description 1','Quantity','Scheduled Pick','Extended Amount']); rows.slice(1).forEach((r,i)=>{ r[6]=i%2?'Delivered':'Refused'; r.length=8; r.push('HBL40'+(i%3),'Harbourside Lager 24x330ml',2+i,['30/11/2026','01/12/2026','09/11/2026'][i%3],10+i); }); wb.Sheets[n]=XLSX.utils.aoa_to_sheet(rows); XLSX.writeFile(wb,f); }   // POD lines with a product and a status of their own; v0.13.13: schedule picks on both sides of a month end
    { const f=path.join(D7,'REPORTS','week_46','PROD_Thu.xlsx'); const wb=XLSX.readFile(f); const n=wb.SheetNames[0]; const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1}); rows[0]=rows[0].concat(['Ship To','Ln Ty','Sls Cd 5']); rows.slice(1).forEach((r,i)=>{ r[5]='91000001'; r[6]='S'; r[7]=i===0?'LP':'BR'; if(i===0){ r[1]='LPKEG1'; r[4]='EA'; } }); wb.Sheets[n]=XLSX.utils.aoa_to_sheet(rows); XLSX.writeFile(wb,f); }   // a Products report with Ship To and Ln Ty columns (it used to be taken for an uplift report)
    { const ea=new Set(); for(const wd of ['Mon','Tue','Wed','Thu','Fri']){ const wb=XLSX.readFile(path.join(D7,'REPORTS','week_46',`PROD_${wd}.xlsx`)); XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1}).slice(1).forEach(r=>{ if(r[4]==='EA' && r[1]!=='LPKEG1') ea.add(r[1]); }); }
      const ws=XLSX.utils.aoa_to_sheet([['Item','Description','Units per case']].concat([...ea].map(c=>[c,'Invented product 6x70cl',6]))); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Units Per Case'); XLSX.writeFile(wb,path.join(D7,'MASTER_DATA','UNITS_PER_CASE.xlsx')); }   // v0.13.12: invented units per case
    const c14=await demoContext(b,D7); const r=await c14.newPage(); const e14=[]; r.on('pageerror',e=>e14.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Alex'),'Alex is in (review)'); await r.clock.setFixedTime(new Date('2026-11-11T07:30:00'));
    ok(/Transport HUB/.test(await r.title()) && /Transport HUB/.test(await r.textContent('.brand')),'the application is called Transport HUB');
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); for(const wd of ['Mon','Tue','Wed','Thu','Fri']) for(const k of ['DIPS_Plan','RES','PROD']) await r.check(`input[value="REPORTS/week_46/${k}_${wd}.xlsx"]`);
    await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(1500);
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('#dbPlan [data-dbday="D2026-11-11"]'); await r.click('#expAll');
    ok((await r.$$eval('.lhead .lh-l button, .lhead .lh-r button',x=>x.map(b=>b.textContent.trim()))).join('|')==='+ New route|+ New order|Move|Defer|Split|Merge|Expand all|Collapse all' && !!(await r.$('.lhead #pSearch')),'v0.13.15: Planning: the Routes & orders line: + New route, + New order (v0.13.18: no 📍 Show customer button), the search box, then Move, Defer, Split, Merge, Expand all, Collapse all');
    ok(await r.isDisabled('#hMove'),'… Move / Defer / Split / Merge wait for a selection'); await r.click('.drop [data-act=tick] >> nth=0'); ok(!(await r.isDisabled('#hMove')) && !(await r.isDisabled('#hDefer')) && /1 drop selected/.test(await r.textContent('#hSel')),'… ticking a drop enables them');
    await r.click('#hMove'); await r.waitForSelector('#mTo'); ok(true,'the Move button on the line opens the move window'); await r.click('#modal [data-act=close]'); await r.click('#selClear');
    // products of each order
    ok(await r.$eval('.drop.hasprod .acts',e=>{ const k=[...e.children]; const i=k.findIndex(c=>c.dataset.act==='locate'); return i>=0 && k[i+1] && k[i+1].classList.contains('ptg') && k[i+1].tagName==='SPAN'; }),'v0.13.11: the products toggle is a signal (not a button), right of Show on map');
    ok(await r.$$eval('.drop.hasprod .pqty',x=>x.length)===0 && /\d+ (CS|EA|KEG)/.test(await r.textContent('.drop.hasprod .c-pr')) && /Products/.test(await r.textContent('.drop.dh')) && /\d CS/.test(await r.textContent('.route .rside')) && await r.evaluate(()=>{ const a=getComputedStyle(document.querySelector('.drop.hasprod .c-pr')), b=getComputedStyle(document.querySelector('.drop.hasprod .c-kg')); return a.color===b.color && a.textAlign===b.textAlign; }),'v0.13.12: products of each customer in a Products column, same format as Kg; the bay totals beside its numbers (not purple)');
    await r.click('.drop.hasprod .nm .muted >> nth=0'); await r.waitForSelector('.prodbox table');
    ok((await r.$$eval('.prodbox th',x=>x.map(e=>e.textContent.trim()))).slice(0,4).join('|')==='2nd item number|Description|Quantity|UOM' && await r.$$eval('.prodbox tbody tr',x=>x.length)>0,'Planning: › under the customer opens the products of its orders (2nd item number, description, quantity, UOM)');
    await r.click('.drop.hasprod .nm .muted >> nth=0'); ok(await r.$$eval('.prodbox',x=>x.length)===0,'… and a click on the line again closes them');
    // Google Maps
    await r.click('.drop [data-act=locate] >> nth=0'); await r.waitForSelector('.leaflet-popup .pop'); ok(await r.$$eval('.leaflet-popup .pop a[href*="google.com/maps"]',x=>x.length)===1,'the map popup has a Google Maps button for that exact location');
    // JDE orders: in the Products report, not in the plan
    ok(/2 JDE orders/.test(await r.textContent('#pBanner')),'JDE orders: the orders of the Products report that are not in the plan are listed');
    ok(await r.evaluate(()=>{ const b=document.getElementById('pBanner'), d=document.getElementById('dbPlan'), m=document.querySelector('#tab-plan .showmap'); const bb=b.getBoundingClientRect(), db=d.getBoundingClientRect(), mb=m.getBoundingClientRect(); return b.parentElement===d.parentElement && bb.top>=db.bottom-1 && bb.right<=mb.left+1 && bb.bottom>mb.top; }),'v0.13.19: the JDE warning sits right under the day box, beside Show on map');
    await r.click('#pBanner [data-jde]'); await r.waitForSelector('tr[data-jo]'); ok(await r.$$eval('tr[data-jo]',x=>x.length)===2 && await r.$$eval('tr[data-jo] .flag.dup',x=>x.length)===0 && await r.$$eval('tr[data-jo] td:nth-child(2)',x=>x.filter(e=>e.textContent.trim()==='').length)===1,'JDE orders: a line for each; no shipment is shown blank (no tag)');
    ok(/Orders in Products report but not on DIPS Planning/.test(await r.textContent('#modal .mh')) && await r.$eval('#modal',e=>e.classList.contains('xwide')) && await r.$$eval('#modal [data-jf=ship],#modal [data-jf=name]',x=>x.length)===0,'v0.13.11: JDE window is wider, with its sub-title; Ship To and name cannot be changed');
    await r.click('tr[data-jo="5699500"] [data-jtg]'); await r.waitForSelector('#modal .uc-lines'); ok(await r.$$eval('#modal .uc-lines',x=>x.length)===1,'… the products of an order open under it (toggle)'); await r.click('tr[data-jo="5699500"] [data-jtg]');
    await r.click('tr[data-jo="5699500"] [data-jadd]'); ok(/Choose the bay/.test(await r.textContent('#toast')) && /P&W/.test(await r.textContent('tr[data-jo="5699500"] [data-jdk]')),'JDE orders are P&W by default; the bay must be confirmed');
    await r.click('tr[data-jo="5699500"] [data-jdk]'); ok(/Check Sheet/.test(await r.textContent('tr[data-jo="5699500"] [data-jdk]')),'… clicking the docket tag swaps it'); await r.click('tr[data-jo="5699500"] [data-jdk]');
    ok((await r.$eval('tr[data-jo="5699500"] [data-jf=bay]',e=>[...e.options].slice(0,2).map(o=>o.textContent.trim()).join('|')))==='— choose —|Unassigned' && await r.$eval('tr[data-jo="5699500"] [data-jf=bay]',e=>e.value==='') ,'v0.13.19: the first option of the bay list is Unassigned (not selected: — choose — stays)');
    await r.selectOption('tr[data-jo="5699500"] [data-jf=bay]',{index:2}); await r.click('tr[data-jo="5699500"] [data-jadd]'); await r.waitForTimeout(300);
    ok(await r.$$eval('tr[data-jo]',x=>x.length)===1,'JDE orders: confirmed with docket and bay, the order is added to the plan'); await r.click('tr[data-jo="5699501"] [data-jign]'); await r.waitForTimeout(200); ok(/no JDE orders left/.test(await r.textContent('#modal')),'… the other one is ignored'); await r.click('#modal [data-act=close]');
    await r.click('#expAll'); ok(await r.$$eval('.flag',x=>x.filter(e=>/^JDE order$/.test(e.textContent.trim())).length)>=1 && !/JDE order/.test(await r.textContent('#pBanner')),'the added order is classified “JDE order” in the plan');
    // same driver on two bays
    ok(!/Same driver/.test(await r.textContent('#pBanner')) && await r.$$eval('#pRoutes .rhead [data-mergebays].go',x=>x.length)===2,'v0.13.11: two bays with the same driver: a green Merge button on the line of both bays (no warning section)');
    const open0=await r.$$eval('#pRoutes .route.open',x=>x.length); await r.$eval('#pRoutes .rhead [data-mergebays]',e=>e.click()); await r.waitForSelector('input[name=mbKeep]'); ok(await r.$$eval('input[name=mbKeep]',x=>x.length)===2 && await r.$$eval('#pRoutes .route.open',x=>x.length)===open0,'Merge bays: the user only chooses the bay that stays (the bay does not fold)');
    await r.click('#modal [data-act=close]'); await r.$eval('#pRoutes .rhead [data-mergeno]',e=>e.click()); await r.waitForTimeout(200);
    ok(await r.$$eval('#pRoutes [data-mergebays]',x=>x.length)===0 && await r.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('routePlannerBeta.v082.state')).mergeNo||{}).length===1),'… ✕ dismisses that suggestion: not shown any more (kept in the plan)');
    // EMO
    ok(await r.$$eval('.flag.emo',x=>x.length)>=1,'EMO: an order on a day that is not a normal delivery day of the customer is flagged');
    { const n=+await r.textContent('#pK4'), all=await r.$$eval('#pRoutes .drop:not(.dh)',x=>x.length); await r.click('#pKemo'); await r.waitForTimeout(200); const rows=await r.$$eval('#pRoutes .drop:not(.dh)',x=>x.map(e=>!!e.querySelector('.flag.emo')));
      ok(n>=1 && rows.length>=1 && rows.length<all && rows.every(Boolean),'v0.13.11: EMO balloon ('+n+'): pressing it lists only the EMO orders'); await r.click('#pKemo'); }
    // v0.13.11: units — singles of a 6-bottle case become cases + singles; Sls Cd5 LP is a KEG
    ok(await r.evaluate(()=>{ const p=__rpUpl.prod(); p.lines['T13011']=[['X6',10,'EA'],['K1',2,'KEG']]; p.upc=Object.assign(p.upc||{},{X6:6}); const t=__rpUpl.tot('T13011'); delete p.lines['T13011']; return t.CS===1&&t.EA===4&&t.KEG===2; }),'Products: 10 singles of a 6-bottle case = 1 CS 4 EA');
    ok(await r.evaluate(()=>Object.values(__rpUpl.prod().lines).some(ls=>ls.some(l=>l[0]==='LPKEG1'&&l[2]==='KEG'))),'Products: a line with Sls Cd5 = LP is a KEG');
    ok(await r.evaluate(()=>!!__rpUpl.prod().keg && __rpUpl.prod().keg.LPKEG1===1),'v0.13.12: the KEG product is remembered (a column named “Sls Cd 5” is found too)');
    ok(await r.evaluate(()=>{ const u=__rpUpl.upc(); if(!u||!u.n) return false; const code=Object.keys(u.map)[0], n=u.map[code], p=__rpUpl.prod(); p.lines['T13012']=[[code,n+1,'EA']]; const a=__rpUpl.tot('T13012'), raw=__rpUpl.tot('T13012',true); delete p.lines['T13012']; return a.CS===1 && a.EA===1 && raw.CS===0 && raw.EA===n+1; }),'v0.13.12: units per case from MASTER_DATA: singles shown as cases + singles in the HUB; printing keeps the original amounts');
    await r.evaluate(()=>window.__rpNav.show('report')); ok(await r.evaluate(()=>{ const e=document.querySelector('#tab-report .rep'); return getComputedStyle(e).maxWidth==='none' && e.getBoundingClientRect().width>window.innerWidth*0.9; }),'v0.13.11: Summary uses the whole width of the window'); await r.evaluate(()=>window.__rpNav.show('plan'));
    await r.evaluate(()=>window.__rpNav.show('home')); ok(/EMO\s*[1-9]/.test(await r.textContent('[data-hday="D2026-11-11"]')),'Home: the EMO count of the day is under Orders');
    // v0.13.02: select all the orders of a bay; no Move / Defer on each customer line; the docket tag swaps
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('#expAll');
    ok(await r.$$eval('.drop [data-act=move], .drop [data-act=defer]',x=>x.length)===0,'Planning: no Move / Defer buttons on each customer line (only the main buttons)');
    await r.check('#pRoutes .route .rhead [data-act=tickroute] >> nth=0'); { const nd=await r.$$eval('#pRoutes .route >> nth=0 >> .drop:not(.dh)',x=>x.length).catch(()=>0); ok(/\d+ drops? selected/.test(await r.textContent('#hSel')) && await r.$$eval('#pRoutes .route:first-child .drop.sel',x=>x.length)>0,'Planning: the checkbox on a bay selects all the orders of that bay'); }
    await r.uncheck('#pRoutes .route .rhead [data-act=tickroute] >> nth=0'); ok(await r.isDisabled('#hMove'),'… and clears them');
    { const t0=await r.$eval('.drop .flag[data-dkswap] >> nth=0',e=>e.textContent.trim()); await r.$eval('.drop .flag[data-dkswap] >> nth=0',e=>e.click()); await r.waitForTimeout(300); const t1=await r.$eval('.drop .flag[data-dkswap] >> nth=0',e=>e.textContent.trim());
      ok(/swapped/.test(await r.textContent('#toast')) && t0!==t1 && ['P&W','Check Sheet'].includes(t1),`Planning: clicking the docket tag swaps it (${t0} → ${t1})`); }
    // v0.13.13: the docket tag works on every screen (one handler for the whole page); the user tag has no icon and carries the user's colour
    await r.evaluate(()=>window.__rpNav.show('report')); await r.waitForSelector('#tab-report [data-dk]',{state:'attached'});   /* staging: the Summary sections start collapsed */
    { const t0=await r.$eval('#tab-report [data-dk] >> nth=0',e=>e.textContent.trim()); await r.evaluate(()=>{ document.getElementById('toast').textContent=''; }); await r.$eval('#tab-report [data-dk] >> nth=0',e=>e.click()); await r.waitForTimeout(400);
      const msg=await r.textContent('#toast'); ok(/swapped/.test(msg) && msg.includes(t0==='P&W'?'Check Sheet':'P&W'),`v0.13.13: Summary: clicking a docket tag changes the docket type (${t0} → ${/Check Sheet/.test(msg)?'Check Sheet':'P&W'})`);
      const o2=await r.evaluate(()=>{ const e=document.querySelector('#tab-report [data-dk]'); const uid=e.dataset.dk, before=e.textContent.trim(); document.getElementById('toast').textContent=''; const b=document.createElement('span'); b.className='flag dk-pw'; b.dataset.dk=uid; b.textContent='x'; document.body.appendChild(b); b.click(); b.remove(); return {before, msg:document.getElementById('toast').textContent}; });
      ok(/swapped/.test(o2.msg) && !/No change/.test(o2.msg) && o2.msg.includes(o2.before==='P&W'?'Check Sheet':'P&W'),'v0.13.13: a docket tag on any other screen is handled by the same page-wide click handler (changes the type)'); }
    ok(await r.$$eval('#tab-report .byflag',x=>x.length>0 && x.every(e=>!/👤/.test(e.textContent) && e.dataset.utag===e.textContent.trim() && /color/.test(e.getAttribute('style')))),'v0.13.13: the user tag in the Summary list shows the name only (no icon), in the user colour');
    await r.evaluate(()=>window.__rpNav.show('plan'));
    // the kind of a report can be changed when it is loaded; the planner says if the file fits
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); await r.check('input[value="REPORTS/week_46/PROD_Thu.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('select.kindsel');
    ok(await r.$eval('select.kindsel',e=>e.value)==='prod','a Products report with Ship To and Ln Ty columns is identified as Products (not as an uplift report)');
    await r.selectOption('select.kindsel','cust'); await r.waitForTimeout(300); ok(!(await r.$('#modal [data-act=no]')) && /Upload Checking/.test(await r.textContent('#modal h2')) && (await r.textContent('.uptbl .upic'))==='⚠','v0.13.10: changing the type only changes the icon (⚠ does not fit), no warning window');
    await r.selectOption('select.kindsel','prod'); await r.waitForTimeout(300); ok((await r.textContent('.uptbl .upic'))==='✓','… back to Products: ✓'); await r.click('#modal [data-act=close]');
    // new route: only name, driver and truck are mandatory
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('#newRouteBtn'); await r.waitForSelector('#nBay'); await r.waitForFunction(()=>document.activeElement&&document.activeElement.id==='nBay'); ok(await r.isDisabled('#nOk'),'New route: nothing filled = can\'t add');
    for(const [id,v] of [['#nBay','BAY 99'],['#nDriver','Driver 99'],['#nTruck','TRK-99']]){ await r.fill(id,v); await r.dispatchEvent(id,'input'); } await r.waitForTimeout(300); ok(!(await r.isDisabled('#nOk')),'New route: only the name, driver and truck are mandatory (loading number and helper are optional)'); await r.click('#modal [data-act=close]');
    // v0.13.13: Printing — the route front page: totals and columns read from the organised PDF; products as in the order (no EA → CS); a hint when some orders have no products
    { const thu=XLSX.utils.sheet_to_json(XLSX.readFile(path.join(D7,'REPORTS','week_46','DIPS_Plan_Thu.xlsx')).Sheets.Sheet1,{header:1}).slice(1);
      const L=thu.map(x=>({load:String(x[0]),order:String(x[1]),name:String(x[3]),date:'12/11/2026'})).concat([{load:String(thu[0][0]),order:'5698888',name:'NO PRODUCTS BAR',date:'12/11/2026'}]);
      const f=path.join(TMP,'checks_thu.pdf'); fs.writeFileSync(f, await checkSheetPdf(L,{}));
      await r.evaluate(()=>window.__rpNav.show('print')); await r.click('#dbPrint [data-dbday="D2026-11-12"]'); await r.setInputFiles('#jpFile',f); await r.waitForSelector('#jpExport:not([disabled])',{timeout:60000});
      await r.click('#jpExport'); await r.waitForSelector('#jpSelBar:not([hidden])',{timeout:90000});
      const cv=await r.evaluate(async()=>{ const S=__rpPrint.state, res=S.result, out=[]; const f=n=>Number(Math.round(n*100)/100).toLocaleString('en-IE',{maximumFractionDigits:2});
        for(const rt of res.routes){ const pr=S.plan.routes.find(x=>x.name===rt.name); if(pr.kind!=='bay') continue;
          const items=(await (await res.doc.getPage(rt.pages[0]+1)).getTextContent()).items.map(x=>x.str.trim()).filter(Boolean); const after=k=>items[items.indexOf(k)+1];
          const raw={CS:0,EA:0,KEG:0}, conv={CS:0,EA:0,KEG:0}; let miss=0; pr.orders.forEach(o=>{ const t=__rpUpl.tot(o.order,true), c=__rpUpl.tot(o.order); if(!t){ miss++; return; } ['CS','EA','KEG'].forEach(k=>{ raw[k]+=t[k]; conv[k]+=c[k]; }); });
          out.push({name:pr.title, miss, n:pr.orders.length, drops:pr.drops, cols:['#','Order Number','Customer Name','CS','EA','KEG','Weight','Notes'].every(k=>items.includes(k)), tiles:['DROPS','ORDERS','TOTAL CS','TOTAL EA','TOTAL KEG','TOTAL KG'].every(k=>items.includes(k)),
            got:[after('DROPS'),after('ORDERS'),after('TOTAL CS'),after('TOTAL EA'),after('TOTAL KEG')].join('|'), want:[String(pr.drops),String(pr.orders.length),f(raw.CS),f(raw.EA),f(raw.KEG)].join('|'), conv:f(conv.EA), hint:items.some(s=>/^Products missing for 1 order/.test(s)), ship:pr.orders.some(o=>items.includes(o.ship)), nums:pr.orders.every(o=>items.includes(o.order)) }); }
        return out; });
      ok(cv.length>=3 && cv.every(c=>c.cols && c.tiles && c.nums && !c.ship),'front page of each route: columns # / Order Number / Customer Name / CS / EA / KEG / Weight / Notes, tiles Drops, Orders, TOTAL CS / EA / KEG / KG; every order listed, the Ship To not printed');
      ok(cv.every(c=>c.got===c.want),'front page totals = the sum of the products of its orders, as in the order (Drops|Orders|CS|EA|KEG): '+cv.map(c=>c.name+' '+c.got+(c.got===c.want?'':' ≠ '+c.want)).join(' · '));
      ok(cv.some(c=>c.miss===0 && c.got.split('|')[3]!==c.conv),'… EA is not converted to cases on the front page ('+cv.map(c=>c.got.split('|')[3]+' EA vs '+c.conv+' converted').join(', ')+')');
      ok(cv.filter(c=>c.miss).length===1 && cv.every(c=>c.hint===(c.miss===1 && c.miss<c.n)),'“Products missing for 1 order” is printed only on the route where some orders have no products ('+cv.filter(c=>c.hint).map(c=>c.name).join(', ')+')');
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('#dbPlan [data-dbday="D2026-11-11"]'); await r.click('#expAll'); }   // back to Wednesday for the Manifest
    // manifest
    await r.click('#manifestBtn'); await r.waitForSelector('#modal [data-act=print]'); ok(/7 bays/.test(await r.textContent('#modal .note')) && /product lines/.test(await r.textContent('#modal .note')),'Manifest: the bays of the day and their product lines (7: the same-driver bays were not merged in this run)');
    await r.evaluate(()=>{ window.open=()=>({document:{open(){},write(h){ window.__mf=h; },close(){}},focus(){},print(){}}); }); await r.click('#modal [data-act=print]'); await r.waitForTimeout(500);
    { const h=await r.evaluate(()=>window.__mf||''); ok(/Manifest · 11\.11 - Wed/.test(h) && /<th>Load number<\/th>/.test(h) && /<th>Item numb<\/th>/.test(h) && /<tr class="alt/.test(h) && /class="gap"/.test(h),'Manifest print: front page per bay (load number, driver, helper, vehicle, totals, orders) and the products, same customer together, alternating shading, a space between customers'); }
    { const dl=r.waitForEvent('download'); await r.click('#modal [data-act=xls]'); const d=await dl; const fp=path.join(TMP,'manifest.xlsx'); await d.saveAs(fp); const wbm=XLSX.readFile(fp);
      ok(d.suggestedFilename()==='Manifest_2026-11-11.xlsx' && wbm.SheetNames.join('|')==='Front Page|Products' && XLSX.utils.sheet_to_json(wbm.Sheets['Products'],{header:1}).length>10,'Manifest Excel: two sheets, Front Page and Products'); }
    await r.click('#modal [data-act=close]');
    // processes status
    await r.evaluate(()=>window.__rpNav.show('home'));
    ok(/Processes\s*0\/14/.test(await r.textContent('[data-hday="D2026-11-11"]')),'Home: each day shows its processes status (0/14)');
    await r.click('[data-hday="D2026-11-11"] [data-hproc]'); await r.waitForSelector('[data-pk="routes"]'); ok(await r.$$eval('#modal [data-pk]',x=>x.length)>14,'the checklist: 14 daily processes and the processes of every route');
    await r.check('#modal [data-pk="routes"]'); await r.waitForTimeout(300); await r.check('#modal [data-pk="uplift"]'); await r.waitForTimeout(300);
    ok(/Alex/.test(await r.textContent('#modal')) && await r.evaluate(()=>/2/.test(Object.keys(JSON.parse(localStorage.getItem('routePlannerBeta.v082.state')).proc['2026-11-11']).length+'')),'ticking keeps who and when, saved with the plan'); await r.click('#modal [data-act=close]');
    ok(/Processes\s*2\/14/.test(await r.textContent('[data-hday="D2026-11-11"]')),'Home: 2/14');
    // POD outstanding
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); await r.click('#modal [data-act="m:delivery"]'); await r.check('input[value="REPORTS/week_46/POD_Mon.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]');
    ok(await r.$eval('select.kindsel',e=>e.value)==='pod','POD: the report is recognised on import'); await r.click('[data-act=add]'); await r.waitForTimeout(900);
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('nav [data-nav=overview]'); ok((await r.$$eval('#subnav button',x=>x.map(b=>b.textContent.trim()))).join('|')==='Home|POD|Dashboards','v0.13.10: POD is a sub heading of Overview'); await r.evaluate(()=>window.__rpNav.show('pod')); await r.waitForSelector('table[data-tbl=pod]');
    const nPod=await r.$$eval('table[data-tbl=pod] tbody tr',x=>x.length), nSel=await r.$$eval('select.pod-st',x=>x.length);   // v0.13.03: one status select per ORDER
    ok(nPod>3 && (await r.$$eval('table[data-tbl=pod] thead th',x=>x.map(e=>e.textContent.replace(/[▲▼]/,'').trim()).filter(Boolean))).join('|')==='Order No.|Customer Name|Status (JDE)|Value|Schedule pick|Planning|Status|Comments' && await r.$$eval('select.pod-st.chk',x=>x.length)===nSel,'POD: wide list with Order No., Customer Name (and Ship To), Status (JDE), Value, Schedule pick, Planning, Status dropdown (CHECK red by default) and Comments ('+nPod+' customers)');
    ok(await r.$$eval('table[data-tbl=pod] tr[data-podg="91000001"] .upl-no',x=>x.length)>=2,'POD: orders of the same customer are one line, all the order numbers in the same column');
    ok(await r.$eval('select.pod-st.chk',e=>{ const o=[...e.options].find(x=>x.value==='Cancel'); return getComputedStyle(e).color==='rgb(180, 35, 47)' && getComputedStyle(o).color!=='rgb(180, 35, 47)'; }),'POD: only the CHECK area is red, the list is white');
    await r.click('table[data-tbl=pod] tr[data-podg="91000001"] [data-podtg] >> nth=0'); await r.waitForSelector('table[data-tbl=pod] .uc-lines table');
    ok((await r.$$eval('.uc-lines th',x=>x.map(e=>e.textContent.trim()))).join('|').includes('Description|Quantity|Status') && await r.$$eval('.uc-lines tbody tr',x=>x.length)>=1,'POD: the toggle under each order number opens its products with the status of each product'); await r.click('table[data-tbl=pod] tr[data-podg="91000001"] [data-podtg] >> nth=0');
    { const os=(await r.$eval('table[data-tbl=pod] tbody tr:first-child select.pod-st',e=>[...e.options].filter(x=>!/^__/.test(x.value)).map(x=>x.textContent.trim())));
      ok(os.join('|')===os.slice().sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})).join('|') && ['CHECK','Microlise ok','Deferred day','Cancel','Charged','Collection','P&W','JDE stuck','Empties'].every(x=>os.includes(x)) && (await r.$eval('table[data-tbl=pod] tbody tr:first-child select.pod-st',e=>[...e.options].pop().value))==='__add','POD: status options (v0.13.19: in alphabetical order) CHECK, Microlise ok, Deferred day, Cancel, Charged, Collection, P&W, JDE stuck, Empties, and “Add option” last: '+os.join(', '));
      ok(await r.$eval('table[data-tbl=pod] tbody tr:first-child select.pod-st',e=>e.classList.contains('auto')?getComputedStyle(e).fontWeight>=600 && getComputedStyle(e).fontStyle!=='italic' && getComputedStyle(e.options[1]).fontWeight<600:true),'v0.13.19: an auto status is bold in the box (not italic); the list stays regular'); }
    const no1=await r.$eval('table[data-tbl=pod] tbody tr:first-child .upl-no',e=>e.textContent); await r.selectOption('table[data-tbl=pod] tbody tr:first-child select >> nth=0','Microlise ok'); await r.waitForTimeout(200);
    ok(await r.$$eval('select.pod-st.chk',x=>x.length)===nSel-1 && await r.$eval('table[data-tbl=pod] tbody tr:first-child select >> nth=0',e=>getComputedStyle(e).color==='rgb(22, 101, 52)'),'changing the status takes it out of red (Microlise ok is green)');
    await r.selectOption('table[data-tbl=pod] tbody tr:first-child select >> nth=0','__add'); await r.fill('#poNew','Waiting for customer'); await r.click('#modal [data-act=ok]'); await r.waitForTimeout(200);
    ok(/Waiting for customer/.test(await r.textContent('table[data-tbl=pod] tbody tr:first-child')),'staff can add their own status options');
    await r.fill('table[data-tbl=pod] tbody tr:first-child [data-podni]','called the customer'); await r.click('table[data-tbl=pod] tbody tr:first-child [data-podadd]'); await r.waitForTimeout(200);
    ok(await r.$eval('table[data-tbl=pod] tbody tr:first-child .cmrow',e=>{ const a=e.querySelector('.uc-cm').getBoundingClientRect(), b=e.querySelector('.cmlog').getBoundingClientRect(); return b.left>=a.right-1 && Math.abs(a.top-b.top)<8 && /^\d\d\.\d\d \d\d:\d\d · Alex$/.test(e.querySelector('.cmlog').textContent); }),'v0.13.19: the comment on the left, its log on the right on the same line (date, time and user, no weekday)');
    ok(/called the customer/.test(await r.textContent('table[data-tbl=pod] tbody tr:first-child')) && await r.$eval('table[data-tbl=pod] tbody tr:first-child [data-podni]',e=>e.value==='' ),'POD: a comment is added without opening the history (text box + add); the last comment shows above the box');
    // v0.13.11: Excel-like headings — sort (arrow on that column only) and filter (several columns)
    { const names=async()=>r.$$eval('table[data-tbl=pod] tbody tr[data-podg] td:nth-child(2) b',x=>x.map(e=>e.textContent.trim()));
      const n0=(await names()).length; await r.click('table[data-tbl=pod] [data-xfs=pod][data-xfk=name]'); const a=await names();
      ok(a.join('|')===a.slice().sort((x,y)=>x.localeCompare(y,'en',{sensitivity:'base'})).join('|') && await r.$$eval('table[data-tbl=pod] thead .xf-ar',x=>x.length)===1 && /▲/.test(await r.textContent('table[data-tbl=pod] thead th.xf-on')),'POD: a click on Customer Name sorts the list A→Z, the ▲ arrow shows only on that column');
      await r.click('table[data-tbl=pod] [data-xfs=pod][data-xfk=name]'); const d=await names(); ok(d.join('|')===a.slice().reverse().join('|') && /▼/.test(await r.textContent('table[data-tbl=pod] thead th.xf-on')),'… a second click sorts Z→A (▼)');
      await r.click('table[data-tbl=pod] [data-xff=pod][data-xfk=name]'); await r.waitForSelector('#xfPop'); const vals=await r.$$eval('#xfPop .xf-list input',x=>x.map(e=>e.value));
      ok(vals.length===n0,'the filter icon lists the values of the column ('+vals.length+')'); await r.click('#xfPop [data-xfall]'); await r.check(`#xfPop .xf-list input[value="${vals[0]}"]`); if(vals[1]) await r.check(`#xfPop .xf-list input[value="${vals[1]}"]`); await r.click('#xfPop [data-xfa=ok]'); await r.waitForTimeout(150);
      ok((await names()).length===Math.min(2,n0) && await r.$$eval('table[data-tbl=pod] .xf-f.on',x=>x.length)===1,'multi-select filter: only the ticked customers stay, the funnel is highlighted');
      await r.click('table[data-tbl=pod] [data-xff=pod][data-xfk=us]'); await r.waitForSelector('#xfPop'); ok(await r.$$eval('#xfPop .xf-list input',x=>x.length)>=1,'a second column can be filtered too (its list follows the first filter)'); await r.click('#xfPop [data-xfa=cancel]');
      await r.click('[data-podclr]'); ok((await names()).length===n0 && await r.$$eval('table[data-tbl=pod] .xf-f.on, table[data-tbl=pod] .xf-ar',x=>x.length)===1 && !!(await r.$('table[data-tbl=pod] [data-xfk=pick] .xf-ar')),'✕ clears the filters of the headings and goes back to the oldest Schedule pick first');
      // v0.13.13: dates show as DD.MM - Ddd; a date column sorts in day order (not alphabetical) and filters with the mini calendar
      /* v0.13.19: one row per order; the first row of a customer has the customer cell too */
      const picks=async()=>r.$$eval('table[data-tbl=pod] tbody tr[data-podo]',x=>x.map(t=>t.cells[t.classList.contains('pod-first')?4:3].textContent.trim()));
      const firsts=async()=>r.$$eval('table[data-tbl=pod] tbody tr[data-podo].pod-first',x=>x.map(t=>t.cells[4].textContent.trim()));
      const iso=t=>{ const m=String(t).match(/^(\d\d)\.(\d\d) - (Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/); return m?'2026-'+m[2]+'-'+m[1]:''; };
      const p0=await picks(); ok(p0.length>0 && p0.every(t=>iso(t)) && p0.includes('30.11 - Mon') && p0.includes('01.12 - Tue'),'v0.13.13: POD dates show as DD.MM - Ddd ('+[...new Set(p0)].join(', ')+')');
      const s1=/* v0.13.20 review: sorted like this without a click */(await firsts()).map(iso);
      ok(s1.join()===s1.slice().sort().join() && s1.indexOf('2026-12-01')>s1.indexOf('2026-11-30') && s1.indexOf('2026-11-30')>s1.indexOf('2026-11-09'),'… sorted by Schedule pick from the start, it follows the day order across the month end (09.11, 30.11, then 01.12): '+[...new Set(s1)].join(', '));
      await r.click('table[data-tbl=pod] [data-xfs=pod][data-xfk=pick]'); const s2=(await firsts()).map(iso); ok(s2[0]==='2026-12-01' && s2.join()===s2.slice().sort().reverse().join(),'… and newest first (01.12 on top)');
      await r.click('table[data-tbl=pod] [data-xff=pod][data-xfk=pick]'); await r.waitForSelector('#xfPop .mc-grid');
      ok(!(await r.$('#xfPop .xf-list')) && await r.$eval('#xfPop [data-mcd="2026-11-30"]',e=>e.classList.contains('has')) && await r.$eval('#xfPop [data-mcd="2026-11-10"]',e=>e.disabled),'… the funnel of a date column opens a mini calendar: the days with orders are marked, the others can\'t be picked');
      await r.click('#xfPop [data-mcd="2026-11-30"]'); await r.click('#xfPop [data-mcm="1"]'); await r.click('#xfPop [data-mcd="2026-12-01"]'); await r.click('#xfPop [data-mca=ok]'); await r.waitForTimeout(150);
      const p1=await picks(); ok(p1.length>0 && p1.length<p0.length && p1.every(t=>t==='30.11 - Mon'||t==='01.12 - Tue'),'… two days picked in two months: only their orders stay ('+p1.length+' of '+p0.length+')');
      await r.click('[data-podclr]'); ok((await picks()).length===p0.length,'✕ clears the date filter'); }
    // v0.13.11: an order deferred to a day that has passed is red (to check again); today or later stays as it is
    { const sel='table[data-tbl=pod] tbody tr:first-child select.pod-st >> nth=0'; const setDef=async d=>{ await r.selectOption(sel,'Deferred day'); await r.fill('#poDay',d); await r.click('#modal [data-act=ok]'); await r.waitForTimeout(200); };
      await setDef('2026-11-10'); await r.selectOption(sel,'Deferred day'); await r.fill('#poDay','2026-12-01'); ok(await r.textContent('#poDayL')==='01.12 - Tue','v0.13.13: the deferred-day window shows the day picked as DD.MM - Ddd'); await r.click('#modal [data-act=close]'); await r.waitForTimeout(150); ok(await r.$eval('table[data-tbl=pod] tbody tr:first-child select.pod-st',e=>e.classList.contains('chk')),'POD: deferred to yesterday → red, like CHECK');
      await setDef('2026-11-12'); ok(!(await r.$eval('table[data-tbl=pod] tbody tr:first-child select.pod-st',e=>e.classList.contains('chk'))),'… deferred to a day still to come → as it is'); }
    // v0.13.11: POD customer groups (Options): own filter box, one comment box per order
    { await r.evaluate(()=>window.__rpNav.show('options')); await optOpen(r); await r.click('[data-opt=pgadd]'); await r.fill('[data-pgn="0"]','Staff Cash'); await r.fill('[data-pgs="0"]','91000001'); await r.click('[data-opt=pgsave]'); await r.waitForTimeout(400);
      ok(/POD customer groups saved/.test(await r.textContent('#toast')),'Options › POD customer groups: saved in the company file');
      await r.evaluate(()=>window.__rpNav.show('pod')); ok(await r.$$eval('[data-podbx=act] [data-podf="Staff Cash"]',x=>x.length)===1,'POD: the group has its own filter box (v0.13.19: under Actions)');
      await r.click('[data-podf="Staff Cash"]'); const g=await r.$$eval('table[data-tbl=pod] tbody tr[data-podg]',x=>x.map(e=>e.dataset.podg));
      const nOrd=await r.$$eval('table[data-tbl=pod] tr[data-podg="91000001"] .upl-no',x=>x.length), nBox=await r.$$eval('table[data-tbl=pod] tr[data-podg="91000001"] [data-podni^="#"]',x=>x.length);
      ok([...new Set(g)].length===1 && g[0]==='91000001' && nOrd>=1 && nBox===nOrd,'… pressing it lists only that customer; each of its orders has its own comment box ('+nBox+')');
      const o2=await r.$$eval('table[data-tbl=pod] tr[data-podg="91000001"] .upl-no',x=>x[x.length-1].textContent.trim()); await r.fill(`[data-podni="#${o2}"]`,'staff order paid'); await r.click(`[data-podadd="#${o2}"]`); await r.waitForTimeout(200);
      ok(await r.evaluate(o=>{ const s=JSON.parse(localStorage.getItem('routePlannerBeta.v082.state')).pod.items; return Object.values(s).filter(u=>u.note==='staff order paid').map(u=>u.no).join()===o; },o2),'… a comment goes to that order only'); await r.click('[data-podf="Staff Cash"]'); }
    await r.click('table[data-tbl=pod] tbody tr:first-child [data-podh]'); { const t=await r.textContent('#modal'); ok(/Microlise ok/.test(t) && /Waiting for customer/.test(t) && /Comment/.test(t) && await r.$$eval('#modal .phtbl .pod-tg',x=>x.length)>=2,'POD: the history keeps every status change (From → To as tags) and the comments'); } await r.click('#modal [data-act=close]');
    // a planning change of that order is kept in its POD history (matched by order number)
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('#dbPlan [data-dbday="D2026-11-09"]'); await r.click('#expAll');
    { const o1=no1; const k=await r.evaluate(o=>{ const rows=[...document.querySelectorAll('.drop')].find(d=>d.textContent.includes(o)); return rows?rows.dataset.k:null; },o1);
      if(k){ await r.check(`.drop[data-k="${k}"] [data-act=tick]`); await r.click('#hDefer'); await r.waitForSelector('#dCal [data-d="2026-11-10"]'); await r.click('#dCal [data-d="2026-11-10"]'); await r.selectOption('#dReason',{index:1}).catch(()=>{}); await r.click('#modal [data-act=ok]'); await r.waitForTimeout(400);
        await r.evaluate(()=>window.__rpNav.show('pod')); await r.click(`table[data-tbl=pod] tr:has(.upl-no:text-is("${o1}")) [data-podh]`); ok(await r.$$eval('#modal .phtbl tbody tr',x=>x.some(e=>e.cells[1].textContent.trim()==='Planning' && /^defer/.test(e.cells[2].textContent.trim()))),'POD: a planning change (deferral) of the order is added to its history (What = Planning)'); await r.click('#modal [data-act=close]'); }
      else ok(true,'(the first POD order is not on Monday: planning hook not exercised)'); }
    // ---------- v0.13.03 ----------
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('plan')); await r.click('#dbPlan [data-dbday="D2026-11-10"]'); await r.click('#expAll');
    { const n0=+await r.textContent('#navCount'); await r.$eval('.drop [data-dkswap]',e=>e.click()); await r.waitForTimeout(200); const n1=+await r.textContent('#navCount');
      await r.$eval('.drop [data-dkswap]',e=>e.click()); await r.waitForTimeout(200); const n2=+await r.textContent('#navCount');
      ok(n1===n0+1 && n2===n0,'Change report: a docket tag swapped and swapped back is NOT a change any more ('+n0+' → '+n1+' → '+n2+')'); }
    { await r.$$eval('.route [data-act=tickroute]',x=>x[0].click()); await r.waitForTimeout(200); await r.$$eval('.route [data-act=tickroute]',x=>x[1].click()); await r.waitForTimeout(200);   // the list is redrawn after each tick ok(!(await r.isDisabled('#hMerge')),'Merge is enabled when two bays are ticked');
      await r.$eval('#hMerge',e=>e.click()); await r.waitForSelector('#modal input[name=mbKeep]'); ok(await r.$$eval('#modal input[name=mbKeep]',x=>x.length)>=2 && /Merge bays/.test(await r.textContent('#modal')),'Merge with two bays ticked: choose the bay that stays'); await r.click('#modal [data-act=close]'); }
    { await r.$eval('#pSearch ~ .sclr',e=>e.click()); await r.waitForTimeout(300);
      ok(await r.$$eval('.route.open',x=>x.length)===0 && await r.getAttribute('#uplBtn','aria-pressed')==='false' && await r.$$eval('.drop.sel',x=>x.length)===0,'Clear filters (✕): every bay collapsed, nothing selected, Uplifts (not planned) off'); }
    // v0.13.12: a route made by hand belongs to its day only (not on other days, not in Customize)
    { await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay','D2026-11-10'); await r.click('#newRouteBtn'); await r.waitForSelector('#nBay'); await r.waitForFunction(()=>document.activeElement&&document.activeElement.id==='nBay'); for(const [k,v] of [['nBay','BAY 98'],['nDriver','Driver 98'],['nTruck','TRK-98']]){ await r.fill('#'+k,v); await r.$eval('#'+k,e=>e.dispatchEvent(new Event('input',{bubbles:true}))); } await r.waitForTimeout(300);
      if(await r.isDisabled('#nOk')) console.log('DIAG new route:', await r.innerHTML('#nErr'), await r.$$eval('#modal input',x=>x.map(e=>e.id+'='+e.value).join(' ')), await r.$$eval('#nOk',x=>x.length));
      await r.$eval('#nOk',e=>e.click()); await r.waitForTimeout(300);
      const on10=/BAY 98/.test(await r.textContent('#pRoutes')); await r.selectOption('#pDay','D2026-11-12'); const on12=/BAY 98/.test(await r.textContent('#pRoutes'));
      await r.evaluate(()=>window.__rpNav.show('options')); await optOpen(r); const cu=await r.$$eval('[data-cubay]',x=>x.map(e=>e.dataset.cubay));
      ok(on10 && !on12 && !cu.includes('BAY 98') && cu.length>0,'v0.13.12: a new route is only on the day it was made for, and is not in Options › Customize'); }
    await r.evaluate(()=>window.__rpNav.show('options')); await optOpen(r); ok(/No dashboards yet/.test(await r.textContent('#opt-dash')) && !(await r.$('#optBi')),'Options › Dashboards starts blank (no Delivery Shortages row)');
    await r.click('[data-opt=dashadd]'); await r.fill('[data-dt="0"]','Fleet KPIs'); await r.click('[data-opt=dashsave]'); await r.waitForTimeout(400);
    await r.click('nav [data-nav=overview]'); await r.click('.subnav [data-tab=dashboards]'); ok((await r.$$eval('.subnav [data-dash]',x=>x.map(e=>e.textContent.trim()))).join('|')==='Fleet KPIs','… the company adds its own dashboards');
    ok(!e14.length,'no script errors (review)'+(e14.length?': '+e14.join(' | '):'')); await c14.close(); }
  // ---------- v0.13.02: uplift orders of the same customer are one line ----------
  { const D8=path.join(TMP,'grp'); fs.cpSync(DEMO,D8,{recursive:true});
    { const f=path.join(D8,'REPORTS','week_46','UPLIFTS_Wed_AM.xlsx'); const wb=XLSX.readFile(f); const n=wb.SheetNames.find(x=>{ const r=XLSX.utils.sheet_to_json(wb.Sheets[x],{header:1}); return r[0]&&r[0].includes('Order Number'); }); const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1}); const h=rows[0], iS=h.indexOf('Ship To'), iN=h.indexOf('Ship To Name'), iO=h.indexOf('Order Number'); const d=rows.slice(1).filter(r=>r[iO]);
      d[1][iS]=d[0][iS]; d[1][iN]=d[0][iN]; wb.Sheets[n]=XLSX.utils.aoa_to_sheet(rows); XLSX.writeFile(wb,f); }
    const c15=await demoContext(b,D8); const r=await c15.newPage(); const e15=[]; r.on('pageerror',e=>e15.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Alex'),'Alex is in (grouped uplifts)'); await r.clock.setFixedTime(new Date('2026-11-11T07:30:00'));
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); await r.click('#modal [data-act="m:delivery"]'); await r.check('input[value="REPORTS/week_46/UPLIFTS_Wed_AM.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(900);
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('upl'));
    ok(await r.$$eval('table[data-tbl=upl] tbody tr.uc-grp',x=>x.length)===1 && /2 uplifts/.test(await r.textContent('table[data-tbl=upl] tr.uc-grp td:first-child')) && await r.$$eval('table[data-tbl=upl] tr.uc-grp .upl-no, table[data-tbl=upl] tr.uc-grp [data-uact=hist]',x=>x.length)===0 && await r.$$eval('table[data-tbl=upl] tbody > tr:not(.uc-lines)',x=>x.length)===5,'v0.13.19 review: Uplift summary: two orders of the same customer = ONE summary line (2 uplifts, totals; no order lines, no history button): 6 uplifts → 5 lines');
    await r.click('[data-ucgrp]'); ok(await r.$$eval('table[data-tbl=upl] tr[data-ucsub]',x=>x.length)===2 && !!(await r.$('table[data-tbl=upl] tr.uc-grp')) && await r.$$eval('table[data-tbl=upl] [data-uact=alloc]',x=>x.length)===6,'… ▸ details: the summary stays on top and each order has its full line under it (Allocate, done / not done…)');
    { /* plan both orders of the customer by hand (a day is loaded first), so the summary line gets its done / not done boxes */
      await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); for(const k of ['DIPS_Plan','RES']) await r.check(`input[value="REPORTS/week_46/${k}_Wed.xlsx"]`); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(1200); await r.evaluate(()=>document.getElementById('scrim').classList.remove('on'));
      await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('upl')); if(!(await r.$('table[data-tbl=upl] tr[data-ucsub]'))) await r.click('[data-ucgrp]');
      const subs=await r.$$eval('table[data-tbl=upl] tr[data-ucsub] .upl-no',x=>x.map(e=>e.textContent.trim()));
      for(const no of subs){ if(!(await r.$(`table[data-tbl=upl] tr[data-ucsub] [data-uact=alloc][data-no="${no}"]`))) continue; await r.click(`table[data-tbl=upl] tr[data-ucsub] [data-uact=alloc][data-no="${no}"]`); await r.waitForSelector('#uaDay'); await r.selectOption('#uaDay','D2026-11-11'); await r.waitForTimeout(100); await r.selectOption('#uaLoad',{index:0}); await r.click('#modal [data-act=ok]'); await r.waitForTimeout(300); }
      if(!(await r.$('table[data-tbl=upl] tr[data-ucsub]'))) await r.click('[data-ucgrp]'); }
    { const g=await r.$('table[data-tbl=upl] tr.uc-sum [data-ugdone]'); if(g){ await g.click(); await r.waitForTimeout(400); ok(await r.$$eval('table[data-tbl=upl] tr[data-ucsub] [data-udone]',x=>x.length>0&&x.every(e=>e.checked)),'v0.13.19 review: done on the summary line marks every planned order of the customer'); await r.click('table[data-tbl=upl] tr.uc-sum [data-ugdone]'); await r.waitForTimeout(400); }
      else ok(false,'v0.13.19 review: set-up: the summary line has done / not done once its orders are planned'); }
    await r.click('table[data-tbl=upl] tr[data-ucsub] [data-uctg] >> nth=0'); ok(await r.$$eval('table[data-tbl=upl] .uc-lines',x=>x.length)===1,'… each order keeps its product lines toggle');
    ok(!e15.length,'no script errors (grouped uplifts)'+(e15.length?': '+e15.join(' | '):'')); await c15.close(); }
  // ---------- UPLIFT MATCH BY ADDRESS (v0.12.2): same Eircode, another Ship To — any loaded planning day ----------
  { const D3=path.join(TMP,'addr'); fs.cpSync(DEMO,D3,{recursive:true});
    const rd=f=>XLSX.utils.sheet_to_json(XLSX.readFile(path.join(D3,f)).Sheets[XLSX.readFile(path.join(D3,f)).SheetNames[0]],{header:1});
    const fri=rd('REPORTS/week_46/DIPS_Plan_Fri.xlsx').slice(1); const friShips=new Set(fri.map(x=>String(x[2]))); const upl=rd('REPORTS/week_46/UPLIFTS_Fri_PM.xlsx').slice(1).filter(x=>x[0]);
    const u=upl.find(x=>!friShips.has(String(x[2]))); const y=String(fri[0][2]);
    const mf=path.join(D3,'MASTER_DATA','MASTER_DEL_DETAILS.xlsx'); const wb=XLSX.readFile(mf); const n=wb.SheetNames[0]; const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1});
    const pcY=rows.find(x=>String(x[0])===y)[2]; rows.find(x=>String(x[0])===String(u[2]))[2]=pcY; wb.Sheets[n]=XLSX.utils.aoa_to_sheet(rows); XLSX.writeFile(wb,mf);
    const c9=await demoContext(b,D3); const q=await c9.newPage(); const e9=[]; q.on('pageerror',e=>e9.push(e.message)); await q.goto('file://'+APP); ok(await enter(q,'Alex'),'Alex is in (address match)'); await q.clock.setFixedTime(new Date('2026-11-12T16:00:00'));
    await q.click('#reportsBtn'); await q.waitForSelector('input[name=fb]'); for(const f of ['DIPS_Plan_Fri','RES_Fri']) await q.check(`input[value="REPORTS/week_46/${f}.xlsx"]`); await q.click('#modal [data-act="m:delivery"]'); await q.check('input[value="REPORTS/week_46/UPLIFTS_Fri_PM.xlsx"]');
    await q.click('#fbOk'); await q.waitForSelector('[data-act=add]'); await q.click('[data-act=add]'); await q.waitForTimeout(800);
    const pr=await q.evaluate(()=>__rpUpl.prop()); const x=pr[String(u[0])];
    ok(!x,'v0.12.8: an uplift whose Ship To has no delivery is NOT matched by the customer\'s address, even with the same Eircode (Ship To '+y+')');
    await q.evaluate(()=>window.__rpNav.show('plan')); await q.evaluate(()=>window.__rpNav.show('upl')); await q.click('[data-ucv=days]'); await q.click('#dbUpl [data-dbday="D2026-11-13"]');
    ok(!new RegExp(String(u[0])).test(await q.textContent('#tab-upl')),'Planned days does not list it');
    ok(!e9.length,'no script errors (address match)'+(e9.length?': '+e9.join(' | '):'')); await c9.close(); }
  // ---------- UPLOAD FROM THIS COMPUTER (v0.12.3): recognised, saved in its folder as “MM.DD - weekday - type - user - time”; PLANNING layout ----------
  { const PC=path.join(TMP,'pc'); fs.mkdirSync(PC,{recursive:true}); const W46=path.join(DEMO,'REPORTS','week_46');
    fs.copyFileSync(path.join(W46,'DIPS_Plan_Fri.xlsx'),path.join(PC,'export1.xlsx')); fs.copyFileSync(path.join(W46,'RES_Fri.xlsx'),path.join(PC,'RES Fri 13.11.xlsx')); fs.copyFileSync(path.join(W46,'UPLIFTS_Thu_PM.xlsx'),path.join(PC,'cu_rep_today.xlsx'));
    fs.copyFileSync(path.join(DEMO,'CHECK_SHEETS','JDE','week_46',require('./lib/checksheet').JDE_NAMES.Fri),path.join(PC,'sheets.pdf'));
    const cA=await demoContext(b,DEMO); const q=await cA.newPage(); const eA=[]; q.on('pageerror',e=>eA.push(e.message)); await q.goto('file://'+APP); ok(await enter(q,'Alex'),'Alex is in (upload from this computer)'); await q.clock.setFixedTime(new Date('2026-11-12T16:35:00'));
    await q.click('#reportsBtn'); await q.waitForSelector('#fbDropFile',{state:'attached'}); ok(/Upload files/.test(await q.textContent('#fbDrop')),'Reports window: an upload button that takes dropped files'); await q.setInputFiles('#fbDropFile',['export1.xlsx','RES Fri 13.11.xlsx','cu_rep_today.xlsx'].map(f=>path.join(PC,f))); await q.waitForSelector('[data-act=add]',{timeout:30000});
    ok(!(await q.evaluate(()=>window.__fl(window.__TREE.REPORTS,/ - Alex - /).length>0)) && /Upload Checking/.test(await q.textContent('#modal h2')),'v0.13.10: nothing is saved in the repository before the user confirms type and date (Upload Checking)');
    const pv=(await q.textContent('#modal')).replace(/\s+/g,' '); ok(/13\.11 - Fri/.test(pv) && /12\.11 - Thu 16:35/.test(pv),'… the day and the report time (the moment of the upload) are shown');
    await q.click('[data-act=add]'); await q.waitForTimeout(1500);
    const tree=await q.evaluate(()=>window.__fl(window.__TREE.REPORTS['2026'],/ - /).map(x=>x.f).sort());
    ok(tree.join('|')==='11.12 - Thu - Uplifts - Alex - 16.35.xlsx|11.13 - Fri - DIPS Plan - Alex - 16.35.xlsx|11.13 - Fri - Resources - Alex - 16.35.xlsx','files uploaded from this computer are recognised and saved in REPORTS/week_46 as “MM.DD - weekday - type - user - time”: '+tree.join(', '));
    await q.click('#reportsBtn'); await q.waitForSelector('input[name=fb]'); ok(await q.evaluate(()=>[...document.querySelectorAll('#modal label.fbrow')].some(l=>/11\.13 - Fri - DIPS Plan - Alex - 16\.35\.xlsx/.test(l.title) && /✓ loaded/.test(l.textContent) && /Alex/.test(l.querySelector('.c-usr').textContent))),'the saved file is listed in the Reports window, tagged ✓ loaded, with the user who uploaded it'); await q.click('#modal [data-act=close]');
    await q.evaluate(()=>window.__rpNav.show('print')); await q.setInputFiles('#jpFile',path.join(PC,'sheets.pdf')); await q.waitForSelector('#jpExport:not([disabled])',{timeout:60000});
    ok(await q.evaluate(()=>Object.keys(window.__TREE.CHECK_SHEETS.JDE['2026'].week_46).includes('11.13 - Fri - Check Sheets - Alex - 16.35.pdf')),'a check-sheet PDF dropped in Printing is saved in CHECK_SHEETS/JDE/week_46 the same way');
    // Planning layout: Show on map under the KPIs, search under the day buttons (same width), the whole left side scrolls
    await q.evaluate(()=>window.__rpNav.show('plan')); await q.click('#expAll');
    ok(await q.evaluate(()=>{ const k=document.querySelector('#tab-plan .kpis').getBoundingClientRect(), m=document.getElementById('pBays').getBoundingClientRect(), s=document.getElementById('pSearch').closest('.sbox').getBoundingClientRect(), d=document.getElementById('dbPlan').getBoundingClientRect(), l=document.querySelector('#tab-plan .lhead').getBoundingClientRect();
      return m.top>=k.bottom && m.left>=k.left-1 && l.top>=m.bottom && s.top>=l.top-1 && s.bottom<=l.bottom+1; }),'Planning: Show on map is under the KPIs, then Routes & orders, with the search box on its heading line (v0.13.15)');
    ok(await q.evaluate(()=>{ const sd=document.querySelector('#tab-plan .side'); return getComputedStyle(document.querySelector('#tab-plan .list')).overflowY==='visible' && sd.scrollHeight>sd.clientHeight; }),'… and the whole left side scrolls as one page');
    ok(!eA.length,'no script errors (upload from this computer)'+(eA.length?': '+eA.join(' | '):'')); await cA.close(); }
  // ---------- v0.13.13: Undo asks original / previous status; a change in the middle of a chain is undone with the later ones (listed first); undone entries stay in the log ----------
  { const cU=await demoContext(b,DEMO); const r=await cU.newPage(); const eU=[]; r.on('pageerror',e=>eU.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Alex'),'Alex is in (undo)');
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.$eval('#uploadBtn',e=>e.click()); await r.waitForSelector('input[name=fb]'); for(const wd of ['Mon','Fri']) for(const k of ['DIPS_Plan','RES']) await r.check(`input[value="REPORTS/week_46/${k}_${wd}.xlsx"]`);
    await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(600);
    await r.selectOption('#pDay','D2026-11-09'); await r.click('#expAll');
    // a customer with 2+ orders on one line
    const A=await r.evaluate(()=>{ const d=[...document.querySelectorAll('.route:not(.deferred) .drop:not(.dh)')].find(e=>/,/.test((e.querySelector('.c-ord')||{}).textContent||'')); const [load,ship]=d.dataset.k.split('|'); return {load,ship}; });
    const LOG=()=>r.evaluate(()=>JSON.parse(JSON.stringify(__rpUndo.log().filter(e=>e.type!=='load'))));
    const last=async()=>(await LOG()).slice(-1)[0];
    const modalOn=()=>r.evaluate(()=>document.getElementById('scrim').classList.contains('on'));
    const plan=async()=>{ await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay','D2026-11-09'); await r.click('#expAll'); };
    const keyA=()=>r.$eval(`.drop[data-k$="|${A.ship}|"]`,e=>e.dataset.k);
    const tickA=async()=>{ await r.click('#expAll'); const k=await keyA(); await r.check(`.drop[data-k="${k}"] [data-act=tick]`); return k; };
    const moveA=async(to0)=>{ const k=await tickA(); await r.click('#hMove'); await r.waitForSelector('#mTo');
      const to=to0||await r.$eval('#mTo',(s,cur)=>[...s.options].find(o=>o.value&&!o.disabled&&o.value!==cur).value,k.split('|')[0]); await r.selectOption('#mTo',to); await r.click('#mOk'); await r.waitForTimeout(300); return (await last()).id; };
    const splitA=async(dn,dr)=>{ await tickA(); await r.click('#hSplit'); await r.waitForSelector('#spOk'); await r.check('#modal .olist input >> nth=0'); await r.click(`#spDkNew [data-dkv=${dn}]`); await r.click(`#spDkOld [data-dkv=${dr}]`); await r.click('#spOk'); await r.waitForTimeout(300);
      return (await LOG()).filter(e=>e.type==='split').slice(-1)[0]; };
    const undo=async id=>{ await r.evaluate(id=>__rpUndo.undo(id),id); await r.waitForTimeout(250); };
    const atBase=uids=>r.evaluate(u=>u.every(x=>!__rpUndo.cur()[x] && !__rpUndo.grp()[x]),uids);
    const navN=async()=>(await r.textContent('#navCount')).trim();
    const summary=async()=>{ await r.click('nav [data-tab=report]'); await r.waitForTimeout(200); if(!(await r.$eval('#dbRep .ds-all',e=>e.classList.contains('on')))){ await allDays(r); await r.waitForTimeout(200); } };
    const ids=sel=>r.$$eval(sel,x=>x.map(e=>+e.dataset.id));
    // 1. previous = original: no question
    const m1=await moveA(); const U=(await last()).uids;
    await undo(m1); const e1=(await LOG()).find(e=>e.id===m1);
    ok(!(await modalOn()) && await atBase(U),'v0.13.13: Undo when the previous status IS the original one: nothing is asked, the orders are back');
    ok(e1 && e1.undone && e1.undone.mode==='prev' && e1.undone.ref===m1 && e1.undone.by==='Alex' && !!e1.undone.ts,'… the change is not deleted: it stays in the log marked undone {ts, by, mode, ref}');
    await summary(); ok(await navN()==='0' && /No changes yet/.test(await r.textContent('#rBody')),'… and the Summary does not list it (no changes, count 0)');
    await plan();
    // 2. two moves: Undo asks in ONE window; the earlier move is listed inside “original”; Cancel keeps everything
    const m2=await moveA(); const k2=await keyA(); const m3=await moveA();
    await undo(m3); ok(await modalOn() && !!(await r.$('#undoPrev')) && !!(await r.$('#undoOrig')) && (await ids('#undoOrig #undoChainOrig li')).join()===String(m2) && !(await r.$('#undoChainPrev')),'a second move: Undo asks “previous” or “original” status; the earlier move is listed inside the original option');
    await r.click('#modal [data-act=close]'); ok(!(await LOG()).some(e=>e.undone && e.id>m1),'… Cancel undoes nothing');
    await undo(m3); await r.click('#undoPrev'); await r.waitForTimeout(300);
    { const L=await LOG(); ok(!(await modalOn()) && (await keyA())===k2 && L.find(e=>e.id===m3).undone && !L.find(e=>e.id===m2).undone && await navN()==='1','… previous status: back to the bay of the first move (that move stays)'); }
    // 3. original: one click undoes both moves
    const m4=await moveA(); await undo(m4); await r.click('#undoOrig'); await r.waitForTimeout(300);
    { const L=await LOG(); ok(!(await modalOn()) && await atBase(U) && [m2,m4].every(id=>{ const e=L.find(x=>x.id===id); return e.undone && e.undone.mode==='orig' && e.undone.ref===m4; }) && await navN()==='0','… original status: the orders are back where they were imported, both moves marked undone (mode orig)'); }
    // 4. a change in the middle of a chain: move, then split the moved line → undoing the move also undoes the split (listed first)
    const m5=await moveA(); const sp=await splitA('PW','OFF');
    { const L=await LOG();
      ok(!!sp && sp.id>m5 && sp.uids.length===1 && await r.evaluate(u=>!!__rpUndo.grp()[u],sp.uids[0]) && L.some(e=>e.type==='dock' && e.part===sp.id),'a split is logged (with its docket line)');
      await undo(m5); await r.waitForSelector('#undoGo');
      ok(!(await r.$('#undoOrig')) && /in the middle/.test(await r.textContent('#modal')) && /Split line/.test(await r.textContent('#undoChain')) && (await ids('#undoChain li')).includes(sp.id),'undoing the move asks no question (previous = original) but alerts: the later split is listed and undone too');
      await r.click('#undoGo'); await r.waitForTimeout(300);
      const L2=await LOG(); ok(await atBase(U) && await r.evaluate(u=>u.every(x=>!__rpUndo.dock()[x]),U) && L2.filter(e=>e.id>=m5).every(e=>e.undone && e.undone.ref===m5),'… confirmed: the move, the split and its docket are undone (the orders are on one line, where they were imported)'); }
    // 4b. Undo on a split's docket line undoes the whole split
    { await plan(); const s2=await splitA('PW','OFF'); const d2=(await LOG()).find(e=>e.type==='dock' && e.part===s2.id);
      await undo(d2.id); await r.waitForSelector('#undoGo'); ok((await ids('#undoChain li')).join()===String(d2.id),'Undo on the docket line of a split: the whole split is undone (its docket line listed)');
      await r.click('#undoGo'); await r.waitForTimeout(300); const L=await LOG(); ok([s2.id,d2.id].every(id=>L.find(e=>e.id===id).undone) && await atBase(U),'… the orders are on one line again'); }
    // 4c. Planning › Merge of a split line = Undo of that split
    { await plan(); const s3=await splitA('PW','OFF'); await r.click('#expAll'); const ks=await r.$eval(`.drop[data-k$="|${A.ship}|${s3.tag}"]`,e=>e.dataset.k); await r.check(`.drop[data-k="${ks}"] [data-act=tick]`); await r.click('#hMerge'); await r.waitForSelector('#undoGo');
      ok(/Merge the lines back/.test(await r.textContent('#modal')),'Merge of a split line asks to undo that split (its docket line listed)'); await r.click('#undoGo'); await r.waitForTimeout(300);
      ok((await LOG()).find(e=>e.id===s3.id).undone && await atBase(U),'… merged: the split is marked undone'); }
    // 4d. a split with no docket change is a Summary line of its own; the real Summary Undo button undoes it
    { await plan(); const s4=await splitA('OFF','OFF'); ok(!(await LOG()).some(e=>e.part===s4.id),'a split that changes no docket logs no docket line…');
      await summary(); ok(await navN()==='1' && !!(await r.$(`[data-sec=split] [data-undo="${s4.id}"]`)),'… it is listed in the Summary (Split lines) with its Undo button');
      await r.$eval(`#rBody [data-undo="${s4.id}"]`,e=>e.click()); await r.waitForTimeout(300);
      ok(!(await modalOn()) && (await LOG()).find(e=>e.id===s4.id).undone && await navN()==='0' && await atBase(U),'… clicking the Summary Undo button undoes it (no question: previous = original)'); }
    // 5. a new route with orders on it: undoing the route also moves its orders back (listed first)
    await plan(); await r.click('#newRouteBtn'); await r.waitForSelector('#nBay'); await r.waitForFunction(()=>document.activeElement&&document.activeElement.id==='nBay');
    for(const [id,v] of [['nLoad','74699977'],['nBay','BAY 99'],['nDriver','Undo Driver'],['nTruck','TRK-99']]){ await r.fill('#'+id,v); await r.dispatchEvent('#'+id,'input'); }
    await r.click('#nOk'); await r.waitForTimeout(300); const rt=(await last()).id; const m6=await moveA('74699977');
    await undo(rt); await r.waitForSelector('#undoGo'); ok((await ids('#undoChain li')).join()===String(m6),'a new route with orders on it: Undo lists the move onto it first');
    await r.click('#undoGo'); await r.waitForTimeout(400);
    { const L=await LOG(); ok(await atBase(U) && [rt,m6].every(id=>L.find(e=>e.id===id).undone) && !(await r.$('#pRoutes .route:has-text("BAY 99")')),'… confirmed: the orders go back and the route is removed'); }
    // 6. docket changed twice: undo the last with “previous” → the first change shows again in the Summary
    { await plan(); const sw=async()=>{ await r.click('#expAll'); const k=await keyA(); await r.$eval(`.drop[data-k="${k}"] [data-dkswap]`,e=>e.click()); await r.waitForTimeout(250); return (await last()).id; };
      const d1=await sw(), d3=await sw(); await summary(); ok(await navN()==='0','docket changed twice (back to its type): no change in the Summary');
      await undo(d3); ok(!!(await r.$('#undoPrev')),'… Undo of the second docket change asks previous or original'); await r.click('#undoPrev'); await r.waitForTimeout(300);
      ok(await navN()==='1' && !!(await r.$(`[data-sec=dock] [data-undo="${d1}"]`)),'… previous status: the first docket change counts and shows again (the undone one is skipped)');
      await r.$eval(`#rBody [data-undo="${d1}"]`,e=>e.click()); await r.waitForTimeout(300); ok(!(await modalOn()) && await navN()==='0','… the Summary Undo button of the first change: no question, back to the original docket'); }
    // 7. customer edited twice
    { const edit=async nm=>{ await r.evaluate(s=>__rpUndo.editCust(s),A.ship); await r.waitForSelector('#eName'); await r.fill('#eName',nm); await r.dispatchEvent('#eName','input'); await r.click('#modal [data-act=ok]'); await r.waitForTimeout(300); return (await last()).id; };
      const c1=await edit('UNDO TEST NAME A'), c2=await edit('UNDO TEST NAME B');
      await undo(c2); ok(!!(await r.$('#undoPrev')) && /the details before this edit/.test(await r.textContent('#undoPrev')),'customer edited twice: Undo of the second edit asks previous or original'); await r.click('#undoPrev'); await r.waitForTimeout(300);
      /* staging: customer changes show in the Summary for Dev users only (Alex is a Master), so the log is checked */ const custLive=()=>r.evaluate(()=>window.__rpUndo.log().filter(e=>e.type==='cust'&&!e.undone).map(e=>JSON.stringify(e)));
      { const l=await custLive(); ok(l.length===1 && /UNDO TEST NAME A/.test(l[0]),'… previous status: the first edit stays'); }
      await undo(c1); ok(!(await modalOn()) && (await custLive()).length===0,'… undoing the first edit: no question, back to the master file'); }
    // 8. defer then allocate on the other day: undoing the deferral also undoes the allocation (listed first)
    { await plan(); await tickA(); await r.click('#hDefer'); await r.waitForSelector('#dCal'); await r.click('#dCal [data-d="2026-11-13"]'); await r.click('#dOk'); await r.waitForTimeout(300); const df=(await last()).id;
      await r.selectOption('#pDay','D2026-11-13'); await r.click('#expAll'); const kd=await r.$eval(`.route.deferred .drop[data-k$="|${A.ship}|"]`,e=>e.dataset.k); await r.check(`.drop[data-k="${kd}"] [data-act=tick]`); await r.click('#hMove'); await r.waitForSelector('#mTo');
      await r.selectOption('#mTo',await r.$eval('#mTo',s=>[...s.options].find(o=>o.value&&!o.disabled).value)); await r.click('#mOk'); await r.waitForTimeout(300); const al=await last();
      ok(al.type==='allocate','… the deferred orders are allocated on Friday');
      await undo(df); await r.waitForSelector('#undoGo'); ok((await ids('#undoChain li')).join()===String(al.id),'undoing the deferral lists the allocation that depends on it');
      await r.click('#undoGo'); await r.waitForTimeout(300); ok(await atBase(U),'… both undone: the orders are back on Monday'); }
    // 9. a deferral that opened a day: undoing it closes the day again
    { await plan(); await tickA(); await r.click('#hDefer'); await r.waitForSelector('#dCal'); await r.click('#dCal [data-d="2026-11-17"]'); await r.click('#dOk'); await r.waitForTimeout(300); const dg=await last();
      ok(dg.opened==='2026-11-17' && (await r.evaluate(()=>__rpUndo.days())).includes('2026-11-17'),'a deferral to a day not open opens it (the change says so)');
      await undo(dg.id); await r.waitForTimeout(300); ok(!(await r.evaluate(()=>__rpUndo.days())).includes('2026-11-17') && await atBase(U),'… undoing it closes that day again (nothing left on it, no file)'); }
    await summary();
    { const L=await LOG(); ok(L.length>=20 && L.every(e=>e.undone) && await navN()==='0' && /No changes yet/.test(await r.textContent('#rBody')),'the log keeps every undone change ('+L.length+'); the Summary lists none of them'); }
    // 10. an old plan: a split line with no split in the log (before v0.13.13) still merges back
    { await plan(); await r.evaluate(u=>{ __rpUndo.grp()[u]='s99999'; },U[0]); await plan();
      const ko=await r.$eval(`.drop[data-k$="|${A.ship}|s99999"]`,e=>e.dataset.k); await r.check(`.drop[data-k="${ko}"] [data-act=tick]`); await r.click('#hMerge'); await r.waitForTimeout(300);
      ok(!(await modalOn()) && await atBase(U),'an old plan (split not in the log): Merge still puts the orders back on one line'); }
    ok(!eU.length,'no script errors (undo)'+(eU.length?': '+eU.join(' | '):'')); await cU.close(); }
  // ---------- DONEGAL is only on the Customers tab ----------
  { const D2=path.join(TMP,'donegal'); fs.cpSync(DEMO,D2,{recursive:true});
    const edit=(rel,fn)=>{ const f=path.join(D2,rel); const wb=XLSX.readFile(f); const n=wb.SheetNames[0]; const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1}); fn(rows); wb.Sheets[n]=XLSX.utils.aoa_to_sheet(rows); XLSX.writeFile(wb,f); };
    edit('MASTER_DATA/MASTER_DEL_DETAILS.xlsx',r=>r.push([91009001,'DONEGAL TEST BAR','DMO 999','1 Main St, Donegal',54.65,-8.11,'DONEGAL 01','Y','','','','','']));
    edit('REPORTS/week_46/RES_Mon.xlsx',r=>r.push([74609001,'DONEGAL 01','Driver 99','','TRK-99',2,100,'Donegal',1,300]));
    edit('REPORTS/week_46/DIPS_Plan_Mon.xlsx',r=>r.push([74609001,5609001,91009001,'DONEGAL TEST BAR','1 Main St','Donegal','09/11/2026',300,'RDONEGAL']));
    const c2=await demoContext(b,D2); const q=await c2.newPage(); const e2=[]; q.on('pageerror',e=>e2.push(e.message)); await q.goto('file://'+APP); ok(await enter(q,'Alex'),'Alex is in (Donegal copy)');
    await q.evaluate(()=>window.__rpNav.show('plan')); await q.$eval('#uploadBtn',e=>e.click()); await q.waitForSelector('input[name=fb]'); for(const k of ['DIPS_Plan','RES']) await q.check(`input[value="REPORTS/week_46/${k}_Mon.xlsx"]`);
    await q.click('#fbOk'); await q.waitForSelector('[data-act=add]'); await q.click('[data-act=add]'); await q.waitForTimeout(500);
    await q.selectOption('#pDay','D2026-11-09'); await q.click('#expAll'); const planTxt=await q.textContent('#pRoutes');
    ok(!/DONEGAL/i.test(planTxt) && !planTxt.includes('5609001') && !planTxt.includes('Driver 99'),'Donegal bays and customers are left out of Planning');
    await q.evaluate(()=>window.__rpNav.show('res')); await q.click('#rsDays [data-dbday=\"D2026-11-09\"]'); const resTxt2=await q.textContent('#rsGrid'); ok(!/DONEGAL/i.test(resTxt2) && !resTxt2.includes('Driver 99'),'… and out of Resources');
    await q.evaluate(()=>window.__rpNav.show('res')); await q.evaluate(()=>window.__rpNav.show('customers')); await q.waitForTimeout(300); await q.click('#cArea [data-a=donegal]'); await q.waitForTimeout(200); ok(/DONEGAL 01/.test(await q.textContent('#cList')),'… but still on the Customers tab');
    await q.click('nav [data-tab=report]'); ok(!/DONEGAL/i.test(await q.textContent('#rBody')),'… and out of the change report'); ok(!e2.length,'no script errors (Donegal copy)'+(e2.length?': '+e2.join(' | '):'')); await c2.close(); }
  // ---------- v0.13.13: Summary — Not saved / Saved parts, filter boxes beside the days, sections in order and collapsed, Dev-only customer section, docket finder ----------
  { const D7=path.join(TMP,'summary'); fs.cpSync(DEMO,D7,{recursive:true}); const uf=path.join(D7,'MASTER_DATA','users.json'); const uj=JSON.parse(fs.readFileSync(uf,'utf8'));
    uj.users.push({name:'Dana',role:'DEV',path:uj.users[0].path}); fs.writeFileSync(uf,JSON.stringify(uj,null,2));
    const c13=await demoContext(b,D7); const r=await c13.newPage(); const e13=[]; r.on('pageerror',e=>e13.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Dana'),'Dana (Dev) is in (Summary)');
    await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); for(const wd of ['Mon','Tue','Wed']) for(const k of ['DIPS_Plan','RES','PROD']) await r.check(`input[value="REPORTS/week_46/${k}_${wd}.xlsx"]`);
    await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(1200);
    await r.evaluate(()=>window.__rpNav.show('plan'));
    const defer=async(to,bay)=>{ await r.selectOption('#pDay','D2026-11-09'); await r.click('#expAll'); const dk=await r.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k);
      await r.check(`.drop[data-k="${dk}"] [data-act=tick]`); await r.click('#hDefer'); await r.waitForSelector('#dCal'); await r.click(`#dCal [data-d="${to}"]`); if(bay) await r.selectOption('#dBay',{index:1}); await r.click('#dOk'); await r.waitForTimeout(300); };
    await defer('2026-11-10',true); await defer('2026-11-10',false);
    await r.click('#saveBtn'); await r.click('#modal [data-act=json]'); await r.waitForSelector('#repoMain'); await r.click('#repoMain'); await r.waitForTimeout(1200); await r.evaluate(()=>{ const m=document.getElementById('scrim'); m.classList.remove('on'); });
    ok(/ok/.test(await r.getAttribute('#saveSt','class')),'Summary set-up: two deferrals saved (green light)');
    await defer('2026-11-11',false);
    await r.evaluate(()=>window.__rpNav.show('customers')); await r.click('#cBoxes [data-cm=loc]'); await r.click('.crow >> nth=0'); await r.waitForSelector('#eTw'); await r.fill('#eTw','09:00-13:00'); await r.dispatchEvent('#eTw','input'); await r.click('#modal [data-act=ok]'); await r.waitForTimeout(300);
    ok(/warn/.test(await r.getAttribute('#saveSt','class')),'… then a deferral and a customer edit not saved (yellow light)');
    await r.click('nav [data-tab=report]'); await r.waitForTimeout(300); await allDays(r); await r.waitForTimeout(300);   /* v0.13.15: the first Summary shows today: pick all the days */
    const lay=async()=>r.$$eval('#rBody [data-rpart], #rBody hr.rpart-line, #rBody [data-sec]',x=>x.map(e=>e.dataset.rpart?'#'+e.dataset.rpart:e.tagName==='HR'?'--':e.dataset.part+':'+e.dataset.sec+(e.classList.contains('collapsed')?'':'+')));
    const L1=await lay(); ok(L1[0]==='#new' && L1.includes('--') && L1.indexOf('--')<L1.indexOf('#saved') && L1.indexOf('new:defer')>0 && L1.indexOf('new:defer')<L1.indexOf('--') && L1.indexOf('saved:defer')>L1.indexOf('#saved'),'Summary: a “Not saved” part above a line and the “Saved” part ('+L1.join(' ')+')');
    ok(L1.filter(x=>/:/.test(x)).every(x=>!x.endsWith('+')),'Summary: every section starts collapsed');
    { const ord=['route','move','defer','add','upl','dock','cust']; const sv=L1.filter(x=>x.startsWith('saved:')).map(x=>x.split(':')[1]), nw=L1.filter(x=>x.startsWith('new:')).map(x=>x.split(':')[1]);
      const inOrder=a=>a.every((x,i)=>!i||ord.indexOf(a[i-1])<ord.indexOf(x)); ok(inOrder(sv) && inOrder(nw) && sv.includes('dock') && sv.includes('defer') && nw.includes('cust'),'Summary: the sections follow the order New routes, Reallocations, Deferrals, Inserted, Uplifts planned, Docket type, Customer details ('+sv.join(', ')+')'); }
    ok(+(await r.textContent('#rKpis [data-fb=defer] .rfh b'))===3 && +(await r.textContent('#rKpis [data-fk="defer.in"] b'))===3 && +(await r.textContent('#rKpis [data-fk="defer.out"] b'))===3 && /\(3\)/.test(await r.textContent('#rBody [data-part=saved][data-sec=defer] h2'))===false && /\(2\)/.test(await r.textContent('#rBody [data-part=saved][data-sec=defer] h2')),'All days: each deferral counts once (box 3, In 3, Out 3; Saved › Deferrals (2) although listed under In and Out)');
    await r.click('#rBody [data-part=new][data-sec=defer] h2'); ok(!(await r.getAttribute('#rBody [data-part=new][data-sec=defer]','class')).includes('collapsed') && (await r.getAttribute('#rBody [data-part=saved][data-sec=defer]','class')).includes('collapsed'),'Not saved › Deferrals opens on its own (Saved › Deferrals stays closed)'); await r.click('#rBody [data-part=new][data-sec=defer] h2');
    ok(L1.includes('new:cust') && !L1.includes('saved:cust'),'Summary: the customer edit (not saved) is in “Customer details changed”, shown to a Dev user');
    { const nd=await r.$$eval('#rBody [data-part=new][data-sec=defer] tbody tr',x=>x.length), sd=await r.$$eval('#rBody [data-part=saved][data-sec=defer] tbody tr',x=>x.length);
      ok(nd===2 && sd===4,`Summary: the deferral not saved is under Not saved (In + Out = ${nd} rows), the two saved ones under Saved (${sd} rows)`); }
    // filter boxes: to the right of the days, with sub-boxes
    ok(await r.evaluate(()=>{ const d=document.getElementById('dbRep').getBoundingClientRect(), k=document.getElementById('rKpis').getBoundingClientRect(); return k.left>=d.right-2 && Math.abs(k.top-d.top)<40; }),'Summary: the filter boxes are on the right of the day selection');
    ok((await r.$$eval('#rKpis .rfb',x=>x.map(e=>e.dataset.fb))).join()==='defer,alloc,route,add,dock,pw,orders,upl' && (await r.$$eval('#rKpis [data-fb=defer] .rfs',x=>x.map(e=>e.dataset.fk))).join()==='defer.in,defer.out' && (await r.$$eval('#rKpis [data-fb=alloc] .rfs',x=>x.map(e=>e.dataset.fk))).join()==='alloc.pend,alloc.move','Summary: boxes Deferrals (In, Out), Allocations (Not allocated, Reallocated), Routes added, Orders inserted, Docket changes, P&W orders, Orders, Uplifts planned');
    const nOrd=async()=>+(await r.textContent('#rKpis [data-fb=orders] b')); const o0=await nOrd(); ok(o0>0,'Summary: the Orders box counts the orders of the days ('+o0+')');
    await r.click('#rKpis [data-fk="defer.in"]'); await r.waitForTimeout(200); const L2=await lay();
    ok(L2.filter(x=>/:/.test(x)).every(x=>/:defer\+$/.test(x)) && L2.some(x=>/:defer\+$/.test(x)) && /\bon\b/.test(await r.getAttribute('#rKpis [data-fk="defer.in"]','class')) && /\bpart\b/.test(await r.getAttribute('#rKpis [data-fb=defer]','class')),'Deferrals › In: only the Deferrals sections, opened ('+L2.join(' ')+')');
    ok(!/Deferred Out/.test(await r.textContent('#rBody')) && /Deferred In · on a bay/.test(await r.textContent('#rBody')) && /Deferred In · not allocated/.test(await r.textContent('#rBody')),'… showing Deferred In (on a bay / awaiting a bay), not Deferred Out');
    ok(await nOrd()===o0,'… the Orders box does not change with a filter');
    await r.click('#rKpis [data-fk="defer.in"]'); await r.waitForTimeout(200); const L3=await lay(); ok(L3.filter(x=>/:/.test(x)).length>=L1.filter(x=>/:/.test(x)).length && L3.filter(x=>/:/.test(x)).every(x=>!x.endsWith('+')),'unselecting the filter shows every section again, all collapsed');
    await r.click('#rKpis [data-fk=defer]'); ok(/\bon\b/.test(await r.getAttribute('#rKpis [data-fb=defer]','class')) && /Deferred Out/.test(await r.textContent('#rBody')),'clicking the Deferrals box selects In and Out');
    { const g=id=>r.$eval(`#rBody [data-rsubg=${id}]`,e=>e.classList.contains('shut')), gs=await r.$$eval('#rBody [data-rsubg]',x=>x.map(e=>e.dataset.rsubg).join(','));
      await r.$eval('#rBody [data-rsub=dout]',e=>e.click()); const a1=[await g('din'),await g('dout')];
      await r.$eval('#rBody [data-rsub=din]',e=>e.click()); const a2=[await g('din'),await g('dout')]; await r.$eval('#rBody [data-rsub=dout]',e=>e.click()); await r.$eval('#rBody [data-rsub=din]',e=>e.click());
      ok(/din/.test(gs) && /dout/.test(gs) && a1.join()==='false,true' && a2.join()==='true,true' && !(await g('din')) && !(await g('dout')),'v0.13.18: Deferred In and Deferred Out open and close on their own ('+gs+')'); }
    await r.click('#rKpis [data-fk=defer]');
    await r.click('#rKpis [data-fk="alloc.pend"]'); await r.waitForTimeout(200); { const t=await r.textContent('#rBody'); ok(/not allocated \(awaiting a bay\)/.test(t) && !/on a bay/.test(t.replace(/awaiting a bay/g,'')) && !/Deferred Out/.test(t),'Allocations › Not allocated: only the orders awaiting a bay'); } await r.click('#rKpis [data-fk="alloc.pend"]');
    // columns
    await r.click('#rBody [data-tog=defer] >> nth=0');
    { const heads=await r.$$eval('#rBody table[data-tbl=defout] th',x=>x.map(e=>e.textContent.trim()).filter(Boolean)); ok(heads.slice(0,8).join('|')==='Day|Customer|Orders|Details|Removed from|Rescheduled to|Reason|Logged','Deferrals: Day, Customer, Orders, Details, Removed from, Rescheduled to, Reason, Logged, Undo');
      const row=(await r.textContent('#rBody table[data-tbl=defout] tbody tr')).replace(/\s+/g,' '); ok(/CS \d/.test(row) && /KGS \d/.test(row) && /Check Sheet|P&W/.test(row),'… Details shows CS / EA / KEG and KGS, the orders their docket tag'); ok(await r.$('#rBody table[data-tbl=defout] [data-undo]'),'… with an Undo button'); }
    await r.click('#rBody [data-tog=cust] >> nth=0'); { const heads=await r.$$eval('#rBody table[data-tbl=cust] th',x=>x.map(e=>e.textContent.trim()).filter(Boolean)); const t=(await r.textContent('#rBody table[data-tbl=cust] tbody')).replace(/\s+/g,' ');
      ok(heads.join('|')==='Customer|Before|After|Note|Logged' && /09:00-13:00/.test(t),'Customer details changed: Customer, Before, After, Note, Logged (+ Undo)'); }
    // a day: Deferred In (saved, Tue) / nothing deferred out of Tue
    if(await r.$eval('#dbRep [data-dbmulti]',e=>e.classList.contains('on'))) await r.click('#dbRep [data-dbmulti]');
    await r.click('#dbRep [data-dbday="D2026-11-10"]'); await r.waitForTimeout(200); await r.click('#rKpis [data-fk=defer]'); { const t=await r.textContent('#rBody'); ok(/Deferred In · on a bay/.test(t) && /Deferred In · not allocated/.test(t) && !/Deferred Out/.test(t) && +(await r.textContent('#rKpis [data-fk="defer.out"] b'))===0,'Tue 10.11: the two orders deferred in (on a bay and awaiting a bay), none deferred out'); } await r.click('#rKpis [data-fk=defer]');
    // Docket type: any order of the day selected
    await r.click('#rKpis [data-fk=dock]'); await r.waitForTimeout(200); ok(await r.isVisible('#dkFind'),'the Docket changes box opens the Docket type section with its order finder');
    const tueOrd=await r.$$eval('#dkList option',x=>x.map(o=>o.value)); ok(tueOrd.length>3,'… the finder lists the orders of the day selected ('+tueOrd.length+')');
    await r.fill('#dkFind',tueOrd[tueOrd.length-1]); await r.click('#dkGo'); await r.waitForSelector('#dkNew'); await r.click('#dkNew [data-dkv=PW]'); await r.click('#dkOk'); await r.waitForTimeout(300);
    ok((await r.textContent('#rBody [data-part=new][data-sec=dock]')).includes(tueOrd[tueOrd.length-1]),'… an order not listed in the Summary changes to P&W, and the change shows under Not saved');
    await r.click('#dbRep [data-dbday="D2026-11-09"]'); await r.waitForTimeout(200); const monOrd=(await r.$$eval('#dkList option',x=>x.map(o=>o.value))).find(o=>!tueOrd.includes(o));
    await r.click('#dbRep [data-dbday="D2026-11-10"]'); await r.waitForTimeout(200); await r.fill('#dkFind',monOrd); await r.click('#dkGo'); await r.waitForTimeout(200); ok(/is not on/.test(await r.textContent('#toast')) && !(await r.isVisible('#dkNew')),'… an order of another day: a message says which day it is on');
    await r.click('#rKpis [data-fk=dock]');
    // after saving, everything is under Saved
    await r.click('#saveBtn'); await r.click('#modal [data-act=json]'); await r.waitForSelector('#repoMain'); await r.click('#repoMain'); await r.waitForTimeout(1200); await r.evaluate(()=>{ const m=document.getElementById('scrim'); m.classList.remove('on'); });
    await r.waitForTimeout(400);
    { const L=await lay(); ok(!L.some(x=>x.startsWith('new:')) && /Nothing to save/.test(await r.textContent('#rBody')) && L.includes('saved:cust'),'after Save (Summary open, no click): nothing under Not saved, every change under Saved'); }
    // a more recent plan is loaded on top of a change not saved (conflict merge): that change stays under Not saved
    { await allDays(r); const saved=await r.evaluate(()=>{ return window.__fl(window.__TREE.PLANS).map(x=>({t:x.node.text, n:((JSON.parse(x.node.text).state||{}).log||[]).length})).sort((a,b)=>a.n-b.n).pop().t; });   /* the plan saved last = the one with the most history (the clock is fixed: two saves get the same minute, date and a suffix that sorts first) */
      await r.clock.setFixedTime(new Date('2026-11-12T10:00:00')); await r.evaluate(()=>window.__rpNav.show('plan')); await defer('2026-11-11',false);
      await r.evaluate(t=>{ window.__fl(window.__TREE.PLANS)[0].dir['2026-11-12_10.30.json']={text:t.replace(/"savedAt":"[^"]*"/,'"savedAt":"2026-11-12T10:30:00.000Z"'), mod:Date.now()+600000}; },saved);   /* a copy with the same savedAt is the same plan (header-lights): give it a newer one */ await r.evaluate(()=>__rpRepo.check()); await r.waitForTimeout(1300);
      ok(/both/.test(await r.getAttribute('#saveSt','class')),'merge set-up: a more recent plan and a change not saved (red + yellow)');
      await r.click('#saveSt'); await r.waitForSelector('#modal [data-act=load]'); await r.click('#modal [data-act=load]'); await r.waitForSelector('#modal [data-act=ok]');
      await Promise.all([r.waitForEvent('load',{timeout:15000}).catch(()=>null), r.click('#modal [data-act=ok]')]); await enter(r,'Dana');
      await r.click('nav [data-tab=report]'); await r.waitForTimeout(300); await allDays(r); await r.waitForTimeout(300); const L=await lay();   /* the reload opens the Summary on one day: pick All days again (the Out row is on Mon) */
      const lt=await r.getAttribute('#saveSt','class'), nr=await r.$$eval('#rBody [data-part=new][data-sec=defer] tbody tr',x=>x.length);
      ok(/warn|both/.test(lt) && L.includes('new:defer') && L.includes('saved:defer') && nr===2,'after the merge: my change not saved is under Not saved (In + Out), the changes of the plan under Saved ('+L.join(' ')+'; light '+lt+', '+nr+' rows)'); }
    ok(!e13.length,'no script errors (Summary)'+(e13.length?': '+e13.join(' | '):'')); await c13.close(); }
  // ---------- v0.13.16 (spec 13.16) ----------
  { const c16=await demoContext(b,DEMO); const r=await c16.newPage(); const e16=[]; r.on('pageerror',e=>e16.push(e.message)); await r.goto('file://'+APP); ok(await enter(r,'Alex'),'v0.13.16: Alex is in');
    await r.evaluate(()=>window.__rpNav.show('plan')); await r.$eval('#uploadBtn',e=>e.click()); await r.waitForSelector('input[name=fb]');
    for(const wd of ['Mon','Tue']) for(const k of ['DIPS_Plan','RES']) await r.check(`input[value="REPORTS/week_46/${k}_${wd}.xlsx"]`);
    await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(500);
    // Upload Checking shows only the files of the drop / choose (regression: an earlier unconfirmed file was listed too)
    { const fa=path.join(TMP,'Upload_A.xlsx'), fb=path.join(TMP,'Upload_B.xlsx'), fc=path.join(TMP,'Upload_C.xlsx'); for(const f of [fa,fb,fc]) fs.copyFileSync(path.join(DEMO,'REPORTS','week_46','DIPS_Plan_Wed.xlsx'),f);
      const names=()=>r.$$eval('.uptbl tbody tr',x=>x.map(t=>t.textContent.replace(/\s+/g,' ')));
      await r.click('#reportsBtn'); await r.waitForSelector('#fbDropFile',{state:'attached'}); await r.setInputFiles('#fbDropFile',fa); await r.waitForSelector('.uptbl'); await r.click('#modal [data-act=close]');
      await r.click('#reportsBtn'); await r.waitForSelector('#fbDropFile',{state:'attached'}); await r.setInputFiles('#fbDropFile',fb); await r.waitForSelector('.uptbl'); await r.waitForTimeout(300);
      { const n=await names(); ok(n.length===1 && /Upload_B/.test(n[0]),'v0.13.16 fix: Upload Checking shows only the file just chosen, not the one left unconfirmed before ('+n.length+')'); }
      await r.setInputFiles('#upAddFile',fc); await r.waitForTimeout(800); { const n=await names(); ok(n.length===2 && n.some(t=>/Upload_C/.test(t)),'v0.13.16: … Add files in the window still adds to the list'); }
      await r.setInputFiles('#upAddFile',[fa,fb]); await r.waitForTimeout(800); { const n=await names(); ok(n.length===3,'v0.13.16: several files chosen together come together'); }
      await r.click('#modal [data-act=close]'); }
    // Resources: a route added in Planning is never removed by a paste
    { await r.selectOption('#pDay','D2026-11-09'); await r.click('#newRouteBtn'); await r.waitForSelector('#nBay'); await r.waitForFunction(()=>document.activeElement&&document.activeElement.id==='nBay'); for(const [k,v] of [['nLoad','9797'],['nBay','BAY 97'],['nDriver','Driver 97'],['nTruck','TRK-97']]){ await r.fill('#'+k,v); await r.$eval('#'+k,e=>e.dispatchEvent(new Event('input',{bubbles:true}))); } await r.waitForTimeout(300);
      await r.$eval('#nOk',e=>e.click()); await r.waitForTimeout(400); ok(/BAY 97/.test(await r.textContent('#pRoutes')),'v0.13.16 set-up: a route added in Planning');
      await r.evaluate(()=>window.__rpNav.show('res')); await r.click('#tab-res [data-dbday="D2026-11-09"]'); await r.waitForTimeout(300);
      const ri=await r.$$eval('#rsGrid tbody tr',x=>x.findIndex(t=>t.classList.contains('rs-plan'))); ok(ri>=0,'v0.13.16: its Resources row is marked (added in Planning)');
      await r.click(`#rsGrid td[data-r="${ri}"][data-c="0"]`); await r.evaluate(()=>{ const dt=new DataTransfer(); dt.setData('text/plain','5550001\tBAY 96'); document.getElementById('rsWrap').focus(); document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true})); }); await r.waitForTimeout(400);
      const rows=await r.$$eval('#rsGrid tbody tr',x=>x.map(t=>({p:t.classList.contains('rs-plan'), t:t.textContent})));
      ok(rows.some(x=>/5550001/.test(x.t)) && rows.length && rows[rows.length-1].p && /9797/.test(rows[rows.length-1].t) && /stays in the plan/.test(await r.textContent('#toast')),'v0.13.16 fix: pasting over that row keeps the route: its row comes back at the end, with a message');
      await r.evaluate(()=>window.__rpNav.show('plan')); ok(/BAY 97/.test(await r.textContent('#pRoutes')),'v0.13.16 fix: … and the route is still in the plan'); }
    // tags are never cut off
    { await r.selectOption('#pDay','D2026-11-09'); await r.click('#expAll'); await r.waitForTimeout(200);
      const cut=await r.$$eval('#pRoutes .drop .nmf',x=>x.filter(n=>{ const b=n.getBoundingClientRect(); return [...n.querySelectorAll('.flag')].some(f=>{ const fb=f.getBoundingClientRect(); return fb.right>b.right+1||fb.width<4; }); }).length);
      ok(await r.$$eval('#pRoutes .drop .nmf',x=>x.length>0 && x.every(n=>getComputedStyle(n).overflow==='visible')) && cut===0,'v0.13.16 fix: the tags of a drop are never cut off ("…")'); }
    // POD auto status
    { await r.click('#reportsBtn'); await r.waitForSelector('input[name=fb]'); await r.click('#modal [data-act="m:delivery"]'); await r.check('input[value="REPORTS/week_46/POD_Mon.xlsx"]'); await r.click('#fbOk'); await r.waitForSelector('[data-act=add]'); await r.click('[data-act=add]'); await r.waitForTimeout(900);
      await r.evaluate(()=>window.__rpNav.show('pod')); await r.waitForSelector('table[data-tbl=pod]');
      const hit=await r.$$eval('table[data-tbl=pod] tbody tr[data-podo]',trs=>{ for(const t of trs){ const pl=t.cells[t.classList.contains('pod-first')?5:4].textContent.trim(); if(/^\d\d\.\d\d/.test(pl)) return {no:t.dataset.podo, d:pl}; } return null; });
      ok(!!hit,'v0.13.16 set-up: a POD order that is in the planning ('+(hit&&hit.no)+' · '+(hit&&hit.d)+')');
      if(hit){ const st=()=>r.$eval(`select[data-pods="${hit.no}"]`,e=>e.options[e.selectedIndex].textContent);
        ok(/· auto$/.test(await st()) || (await st())==='CHECK','v0.13.16: before any change, its status is found by the HUB ('+(await st())+')');
        const dk='D2026-11-'+hit.d.slice(0,2); await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay',dk); await r.fill('#pSearch',hit.no); await r.dispatchEvent('#pSearch','input'); await r.click('#expAll'); await r.waitForTimeout(200);
        const k=await r.$eval('.route:not(.deferred) .drop:not(.dh)',e=>e.dataset.k); await r.check(`.drop[data-k="${k}"] [data-act=tick]`); await r.click('#hDefer'); await r.waitForSelector('#dCal'); await r.click('#dCal [data-d="2026-11-13"]'); await r.selectOption('#dBay',{index:1}); await r.click('#dOk'); await r.waitForTimeout(400);
        await r.fill('#pSearch',''); await r.dispatchEvent('#pSearch','input');
        await r.evaluate(()=>window.__rpNav.show('pod')); await r.waitForSelector('table[data-tbl=pod]');
        ok(/^Deferred day · auto$/.test(await st()) && /13\.11/.test(await r.$eval(`select[data-pods="${hit.no}"]`,e=>e.title)) && !/13\.11/.test(await r.$eval(`select[data-pods="${hit.no}"]`,e=>e.parentElement.textContent.replace(e.textContent,''))),'v0.13.16: an order deferred in the planning shows Deferred day · auto (v0.13.19: no day under the box: the Planning column shows it)');
        ok(await r.$eval('[data-podbx=out] [data-podf="Deferrals"] b',e=>+e.textContent)>=1,'v0.13.19: … it counts in Outstanding › Deferrals (a day to come)');
        ok(!(await r.$eval(`select[data-pods="${hit.no}"]`,e=>e.classList.contains('chk'))),'v0.13.16: … deferred to a day to come: not red');
        await r.selectOption(`select[data-pods="${hit.no}"]`,'Cancel'); await r.waitForTimeout(300); ok((await st())==='Cancel' && await r.$eval(`select[data-pods="${hit.no}"]`,e=>[...e.options].some(o=>o.value==='__auto')),'v0.13.16: a status picked by a user wins (no auto), ↺ Automatic is offered');
        await r.selectOption(`select[data-pods="${hit.no}"]`,'__auto'); await r.waitForTimeout(300); ok(/^Deferred day · auto$/.test(await st()),'v0.13.16: ↺ Automatic gives it back to the HUB');
        ok((await r.$eval(`select[data-pods="${hit.no}"]`,e=>[...e.options].map(o=>o.value))).filter(v=>['Charged','Collection','Empties'].includes(v)).length===3,'v0.13.16: Charged, Collection and Empties are in the list');
        // Summary › Microlise: the Deferred In line of 13.11
        await r.click('nav [data-tab=report]'); await r.waitForTimeout(300); if(await r.$eval('#dbRep [data-dbmulti]',e=>e.classList.contains('on'))) await r.click('#dbRep [data-dbmulti]');
        await r.click('#dbRep [data-dbday="D2026-11-13"]'); await r.waitForTimeout(200); await r.click('#rKpis [data-fk="defer.in"]'); await r.waitForTimeout(300);
        const heads=await r.$$eval('#rBody table[data-tbl=defin] th',x=>x.map(e=>e.textContent.trim()).filter(Boolean)); ok(heads.join('|').includes('Reason|Microlise|Logged'),'v0.13.16: Summary › Deferred In has a Microlise column left of Logged ('+heads.join('|')+')');
        await r.check('#rBody table[data-tbl=defin] [data-micro] >> nth=0'); await r.waitForTimeout(300); ok(await r.isChecked('#rBody table[data-tbl=defin] [data-micro] >> nth=0'),'v0.13.16: the Microlise box can be ticked');
        await r.click('#rKpis [data-fk="defer.in"]'); await r.click('#rKpis [data-fk="defer.out"]'); await r.click('#dbRep [data-dbday="'+dk+'"]'); await r.waitForTimeout(300); ok((await r.$$eval('#rBody table[data-tbl=defout] td.mlc',x=>x.length))===0 && (await r.$$eval('#rBody table[data-tbl=defout] tbody tr',x=>x.length))>0,'v0.13.16: Deferred Out has no Microlise box');
        await r.click('#rKpis [data-fk="defer.out"]');
        await r.evaluate(()=>window.__rpNav.show('pod')); await r.waitForSelector('table[data-tbl=pod]'); ok(/^Microlise ok · auto$/.test(await st()) && !(await r.$(`select[data-pods="${hit.no}"] ~ .pod-also`)),'v0.13.19: Microlise ticked = Microlise ok (wins over Deferred day), no tags under the box');
        await r.clock.setFixedTime(new Date('2026-11-14T09:00:00')); await r.evaluate(()=>window.__rpNav.show('plan')); await r.evaluate(()=>window.__rpNav.show('pod')); await r.waitForSelector('table[data-tbl=pod]');
        ok((await st())==='CHECK · auto' && /Check Microlise date – 13\.11/.test(await r.textContent(`tr[data-podo="${hit.no}"]`)),'v0.13.19: the day after its planning day, a Microlise order still in the report turns CHECK with the comment “Check Microlise date – 13.11 - Fri”');
        await r.click(`tr[data-podo="${hit.no}"] [data-podh]`); ok(((await r.textContent('#modal')).match(/Check Microlise date/g)||[]).length>=1,'… the comment is in its history'); await r.click('#modal [data-act=close]');
        await r.clock.setFixedTime(new Date('2026-11-12T09:00:00'));
        ok(await r.evaluate(()=>!!JSON.parse(localStorage.getItem('routePlannerBeta.v082.state')).micro),'v0.13.16: the Microlise ticks are saved with the plan'); } }
    // Customers: filter boxes, time window, fixed-route bays, missing customers (v0.13.18 layout)
    { await r.evaluate(()=>window.__rpNav.show('customers')); await r.waitForTimeout(500); const n=async()=>+((await r.textContent('#cK1')).replace(/\D/g,''));
      const num=async sel=>+((await r.textContent(sel)).replace(/[^\d]/g,''));
      const all=await n(), tot=await num('#cAllN'); ok(all>10 && all===tot && !(await r.$('#cBay')) && !(await r.$('#cFlt')),'v0.13.18: Customers › All Customers box = every customer ('+tot+'); no Bay drop-down, no old filter chips');
      const pf=await num('#cBoxes [data-cbx=perfect] b'), md=await num('#cBoxes [data-cbx=missd] b'); ok(pf+md===tot,'v0.13.18: … Perfect details '+pf+' + Missing details '+md+' = '+tot);
      await r.click('#cBoxes [data-cbx=perfect]'); await r.waitForTimeout(200); ok(await n()===pf && /\bon\b/.test(await r.getAttribute('#cBoxes [data-cbx=perfect]','class')),'v0.13.18: … Perfect details filters the list and is highlighted');
      ok(await num('#cAllN')===tot,'v0.13.18: … the All Customers numbers do not change with the filters');
      await r.click('#cBoxes [data-cbx=all] .cbh'); await r.waitForTimeout(200); ok(await n()===all,'v0.13.18: … All Customers clears the box filters');
      const mTw=await num('#cBoxes [data-cm=tw] b'); await r.click('#cBoxes [data-cm=tw]'); await r.waitForTimeout(200); ok(mTw>0 && await n()===mTw,'v0.13.18: Missing › Time Window lists the customers with no time window ('+mTw+')');
      const mLoc=await num('#cBoxes [data-cm=loc] b'); await r.click('#cBoxes [data-cm=loc]'); await r.waitForTimeout(200); const both=await n(); ok(both>=Math.max(mTw,mLoc) && both<=mTw+mLoc,'v0.13.18: … two small boxes = missing any of them ('+both+')');
      await r.click('#cBoxes .cbmiss .cbh'); await r.waitForTimeout(200); const anyM=+((await r.textContent('#cBoxes .cbmiss .cbh')).replace(/\D/g,'')); ok(await n()===anyM && anyM===md,'v0.13.18: … the big Missing box = missing any detail ('+anyM+')');
      await r.click('#cBoxes .cbmiss .cbh'); await r.waitForTimeout(200); ok(await n()===all,'v0.13.18: … clicking it again clears it');
      { const b0=await num('#cBayN'), mf=await r.textContent('#cShown'); await r.click('#cDays [data-d="0"]'); await r.waitForTimeout(200);
        ok(await num('#cBoxes [data-cm=tw] b')<=mTw && await num('#cAllN')<tot && await num('#cBayN')<b0,'v0.13.18 fix: the boxes follow the Delivery day (All Customers '+tot+' → '+await num('#cAllN')+', Bays '+b0+' → '+await num('#cBayN')+')');
        ok(await num('#cMfN')===tot && /Master file: 58 customers · \d+ bays/.test((await r.textContent('#cShown')).replace(/\s+/g,' ')) && (await r.textContent('#cMfB'))===mf.match(/· (\d+) bays/)[1],'v0.13.18 fix: the line under the search keeps the master file totals ('+(await r.textContent('#cShown')).replace(/\s+/g,' ').slice(0,60)+')');
        await r.click('#cArea [data-a=donegal]'); await r.waitForTimeout(200); const nDg=await num('#cAllN'); await r.click('#cArea [data-a=""]'); await r.click('#cDays [data-d=all]'); await r.waitForTimeout(200);
        ok(nDg<tot && await num('#cAllN')===tot && await num('#cBayN')===b0,'v0.13.18 fix: … and the Area (Donegal: '+nDg+'); back to all days and areas: '+tot); }
      ok(await num('#cBayN')>0,'v0.13.18: Bays box: fixed bays per week ('+await num('#cBayN')+')');
      await r.selectOption('#cTw1','600'); await r.selectOption('#cTw2','660'); await r.waitForTimeout(200); const nTw=await n(); await r.selectOption('#cTw1','300'); await r.selectOption('#cTw2','1260'); await r.waitForTimeout(200); const nTw2=await n();
      await r.selectOption('#cTw1',''); await r.selectOption('#cTw2',''); await r.waitForTimeout(200); ok(nTw>0 && nTw<all && nTw2<nTw && await n()===all,'v0.13.16: … Time window: customers open the whole window chosen (10:00–11:00: '+nTw+', 05:00–21:00: '+nTw2+')');
      const fb=await r.$$eval('#cFxBays [data-cfx]',x=>x.map(e=>e.dataset.cfx)); ok(fb.length>1,'v0.13.16: Bays (fixed routes) buttons ('+fb.length+')');
      await r.click(`#cFxBays [data-cfx="${fb[0]}"]`); await r.waitForTimeout(200); const nB=await n(); ok(nB<all && /\boff\b/.test(await r.getAttribute(`#cFxBays [data-cfx="${fb[0]}"]`,'class')) && !(await r.$('#cFxBays .chip.on')),'v0.13.18: … a bay button hides its customers and fades, as in Planning ('+fb[0]+': '+(all-nB)+')');
      await r.click('#cFxNone'); await r.waitForTimeout(200); const nNone=await n(); await r.click('#cFxAll'); await r.waitForTimeout(200); ok(nNone<nB && await n()===all,'v0.13.18: … None hides every bay shown, All shows them again');
      await r.click('#findCustBtn'); await r.waitForSelector('#modal h2'); ok(/Missing customers/.test(await r.textContent('#modal h2')),'v0.13.16: Find missing customers opens'); await r.click('#modal [data-act=close]');
      await r.click('.crow >> nth=0'); await r.waitForSelector('#eName'); ok(await r.$eval('#scrim',e=>e.classList.contains('balloon')&&getComputedStyle(e).pointerEvents==='none') && !(await r.$('#eMap')),'v0.13.18: a click on a customer opens the Edit balloon on the left; the map stays usable (no small map inside)');
      { const n1=await r.inputValue('#eName'); await r.$eval('#cList .crow:nth-of-type(2)',e=>e.click()); await r.waitForTimeout(200); const n2=await r.inputValue('#eName'); ok(n1!==n2 && await r.$$eval('#cMap .leaflet-marker-icon',x=>x.length)<=1,'v0.13.18: … another customer clicked: the balloon shows it (one pin on the map)'); }
      await r.click('#modal [data-act=close]'); ok(!(await r.$eval('#scrim',e=>e.classList.contains('on')||e.classList.contains('balloon'))),'v0.13.18: … Cancel closes it'); }
    // Planning › 📍 Show customer (v0.13.18: from the search box)
    { const ids=await r.$$eval('#cList .crow',x=>x.map(e=>e.dataset.id)); await r.evaluate(()=>window.__rpNav.show('plan')); await r.selectOption('#pDay','D2026-11-10'); await r.waitForTimeout(200);
      ok(!(await r.$('#pinBtn')) && !(await r.$('#uploadBtn:not([hidden])')) && !(await r.$('#newDayBtn:not([hidden])')),'v0.13.18: no 📍 Show customer, ⤒ Load day or ＋ Day button');
      ok(await r.isVisible('#manifestBtn.kpi') && /Deferrals/.test(await r.textContent('.kdef')) && /\d/.test(await r.textContent('#pK6')),'v0.13.18: Manifest is a box; Deferrals box with In and Out ('+await r.textContent('#pK6')+' out)');
      const planTxt=await r.textContent('#pRoutes'); const ship=ids.find(id=>!planTxt.includes(id));
      const before=await r.evaluate(()=>localStorage.getItem('routePlannerBeta.v082.state'));
      await r.fill('#pSearch',ship); await r.dispatchEvent('#pSearch','input'); await r.waitForTimeout(200);
      ok(await r.isVisible('#pSearchN [data-pinshow]'),'v0.13.18: a customer not on the day: the search note offers 📍 Show customer ('+ship+')');
      await r.click('#pSearchN [data-pinshow]'); await r.waitForTimeout(300);
      ok(await r.isVisible('#pPinsBox') && !(await r.$eval('#pPinsBox',e=>e.open)) && await r.textContent('#pPinsN')==='1' && await r.inputValue('#pSearch')==='','v0.13.18: … it is added to Customers shown under the day box (closed), and the search box is cleared');
      await r.click('#pPinsBox summary span'); ok(/📍/.test(await r.textContent('#pPins')),'v0.13.18: … opening it lists the customer');
      await r.click('#pPinsBox [data-pinx="*"]'); await r.waitForTimeout(200); ok(!(await r.isVisible('#pPinsBox')),'v0.13.18: … ✕ all takes them off');
      await r.fill('#pSearch',ship); await r.dispatchEvent('#pSearch','input'); await r.waitForTimeout(200); await r.click('#pSearchN [data-pinshow]'); await r.waitForTimeout(200); await r.selectOption('#pDay','D2026-11-09'); await r.waitForTimeout(200);
      ok(!(await r.isVisible('#pPinsBox')) && await r.evaluate(()=>localStorage.getItem('routePlannerBeta.v082.state'))===before,'v0.13.16: … it clears when the day changes, and the plan is not changed'); }
    ok(!e16.length,'v0.13.16: no script errors'+(e16.length?': '+e16.join(' | '):'')); await c16.close(); }
  ok(!errs.length,'no script errors'+(errs.length?': '+errs.join(' | '):''));
  await b.close();
})().catch(e=>{ console.error(e); process.exitCode=1; });
