// v0.13.13: unit-style checks of the conflict rules (made-up orders u1, u2, A12 … and users Ann / Bob).
// Self-contained: features.js runs it inside the page on __rpRepo.cf (the functions of the app), so it must not use anything from outside.
module.exports=function cfCases(cf){
const out=[]; const ok=(c,m)=>out.push([!!c,m]);
const P=l=>({day:'D1',load:l});
const ORIG={u1:P('L1'),u2:P('L1')}; const ctx={orig:(u,st)=>{ const a=((st&&st.added)||[]).find(x=>x.uid===u); return a?{day:a.day,load:a.load}:ORIG[u]||null; }};
let t0=Date.parse('2026-11-12T09:00:00Z'); const ts=()=>new Date(t0+=1000).toISOString();
const mv=(id,by,u,f,t)=>({id,ts:ts(),by,type:'move',ship:'S1',uids:[u],prev:{[u]:P(f)},next:{[u]:P(t)}});
const st=(log,cur,more)=>Object.assign({cur:cur||{},dock:{},grp:{},cust:{},routes:[],added:[],log,seq:50},more||{});
const cur=l=>l==='L1'?{}:{u1:P(l)};
const res=(M,T)=>{ const d=cf.cfDetect({st:M,ix:cf.cfIndex(M.log)},{st:T,ix:cf.cfIndex(T.log)},ctx); const s=d.all.find(x=>x.k==='o:u1'); return s?s.res:'none'; };
const C=o=>JSON.parse(JSON.stringify(o));
{ const E1=mv(1,'Ann','u1','L1','L2'), E2=mv(1,'Bob','u1','L1','L3'); ok(res(st([E1],cur('L2')),st([E2],cur('L3')))==='conflict','A→B vs A→C = conflict'); }
{ const E1=mv(1,'Ann','u1','L1','L2'), E2=mv(2,'Bob','u1','L2','L3'); ok(res(st([E1],cur('L2')),st([C(E1),E2],cur('L3')))==='t','A→B vs B→C (theirs loaded from mine) = keep C (theirs)'); ok(res(st([C(E1),E2],cur('L3')),st([E1],cur('L2')))==='m','… and the other way round = keep C (mine)'); }
{ const E1=mv(1,'Ann','u1','L1','L2'), E1b=mv(2,'Ann','u1','L2','L1'), E2=mv(1,'Bob','u1','L1','L3'); ok(res(st([E1,E1b],cur('L1')),st([E2],cur('L3')))==='t','A→B→A vs A→C = keep C');
  const U=C(E1); U.undone={ts:ts(),by:'Ann',mode:'prev',ref:1}; ok(res(st([U],cur('L1')),st([E2],cur('L3')))==='t','A→B undone vs A→C = keep C'); }
{ const E1=mv(1,'Ann','u1','L1','L2'), E3=mv(2,'Ann','u1','L2','L3'), E2=mv(1,'Bob','u1','L1','L3'); ok(res(st([E1,E3],cur('L3')),st([E2],cur('L3')))==='same','A→B→C vs A→C = no conflict'); }
{ const E1=mv(1,'Ann','u1','L1','L2'); const U=C(E1); U.undone={ts:ts(),by:'Ann',mode:'prev',ref:1}; const E2=mv(2,'Bob','u1','L2','L3');
  ok(res(st([U],cur('L1')),st([C(E1),E2],cur('L3')))==='conflict','shared A→B: mine undid it, theirs moved on (B→C) = conflict');
  ok(res(st([U],cur('L1')),st([C(E1)],cur('L2')))==='m','shared A→B: mine undid it, theirs kept it untouched = my undo is kept');
  ok(res(st([C(E1)],cur('L2')),st([U],cur('L1')))==='t','… the other way round = their undo is kept');
  const E4=mv(3,'Bob','u1','L2','L1'); ok(res(st([C(E1),E4],cur('L1')),st([C(E1),E2],cur('L3')))==='conflict','shared A→B: mine moved it back by hand, theirs moved on = conflict'); }
// docket, customer
{ const d=(by,v)=>({id:1,ts:ts(),by,type:'dock',ship:'S1',uids:['u1'],prevDock:{u1:null},nextDock:{u1:v}});
  const M=st([d('Ann','PW')],{},{dock:{u1:'PW'}}), T=st([d('Bob','PW')],{},{dock:{u1:'PW'}}); const D=cf.cfDetect({st:M,ix:cf.cfIndex(M.log)},{st:T,ix:cf.cfIndex(T.log)},ctx); ok(D.all.find(x=>x.k==='d:u1').res==='same' && !D.conflicts.length,'docket changed the same way in both = no conflict');
  const cu=(by,v)=>({id:2,ts:ts(),by,type:'cust',ship:'S9',prevOv:null,nextOv:v}); const M2=st([cu('Ann',{tel:'1'})],{},{cust:{S9:{tel:'1'}}}), T2=st([cu('Bob',{tel:'2'})],{},{cust:{S9:{tel:'2'}}});
  const D2=cf.cfDetect({st:M2,ix:cf.cfIndex(M2.log)},{st:T2,ix:cf.cfIndex(T2.log)},ctx); ok(D2.conflicts.length===1 && D2.conflicts[0].id==='c:S9','customer edited differently in both = one conflict line'); }
// routes: same typed loading number, different crews = conflict; generated NR numbers = both kept
{ const r=(by,id,drv)=>({id:3,ts:ts(),by,type:'route',day:'D1',date:'2026-11-12',load:id,bay:'BAY 05',driver:drv,truck:'T1',ship:'',name:''}); const R=(id,drv)=>({id,date:'2026-11-12',bay:'BAY 05',driver:drv,truck:'T1'});
  const M=st([r('Ann','777','Pat')],{},{routes:[R('777','Pat')]}), T=st([r('Bob','777','Sam')],{},{routes:[R('777','Sam')]});
  const x=cf.cfMerge(M,T,ctx,{},ts(),'Ann'); ok(x.conflicts.length===1&&x.conflicts[0].id==='r:2026-11-12|777','same bay + same loading number added in both with different crews = conflict');
  const M2=st([r('Ann','NR40','Pat')],{u1:{day:'D1',load:'NR40'}},{routes:[R('NR40','Pat')]}), T2=st([r('Bob','NR40','Sam')],{},{routes:[R('NR40','Sam')]});
  const y=cf.cfMerge(M2,T2,ctx,{},ts(),'Ann'); ok(!y.conflicts.length && y.state.routes.length===2 && y.state.cur.u1.load!=='NR40' && y.state.routes.some(z=>z.id===y.state.cur.u1.load&&z.driver==='Pat'),'two new routes that got the same generated number: both kept, mine renumbered and its orders follow'); }
// inserted orders
{ const ad=(by,uid,o)=>({id:4,ts:ts(),by,type:'add',day:'D1',ship:'S5',uids:[uid],orders:[o],next:{[uid]:P('L1')}}); const a1=ad('Ann','A12','9001'), a2=ad('Bob','A12','9002');
  const A=(e,o)=>({uid:'A12',o,s:'S5',day:'D1',load:'L1',ts:e.ts});
  const x=cf.cfMerge(st([a1],{},{added:[A(a1,'9001')],dock:{A12:'PW'}}),st([a2],{},{added:[A(a2,'9002')]}),ctx,{},ts(),'Ann');
  ok(!x.conflicts.length && x.state.added.length===2 && new Set(x.state.added.map(a=>a.uid)).size===2 && x.state.dock[x.state.added.find(a=>a.o==='9001').uid]==='PW','an order inserted in both plans with the same number (A12): both kept, mine renumbered with its docket');
  const sh=ad('Ann','A20','9100'), U=C(sh); U.undone={ts:ts(),by:'Ann',mode:'prev',ref:4}; const m2=mv(9,'Bob','A20','L1','L2'); const AA={uid:'A20',o:'9100',s:'S5',day:'D1',load:'L1',ts:sh.ts};
  const M=st([U],{}), T=st([C(sh),m2],{A20:P('L2')},{added:[AA]}); const y=cf.cfMerge(M,T,ctx,{},ts(),'Ann');
  ok(y.conflicts.length===1 && y.conflicts[0].id==='u:A20','insert undone in mine, the same order moved in the other plan = conflict');
  const z=cf.cfMerge(M,T,ctx,{'u:A20':'m'},ts(),'Ann'); ok(!z.state.added.some(a=>a.uid==='A20') && !z.state.cur.A20,'… choosing mine removes the order with its place');
  const w=cf.cfMerge(M,T,ctx,{'u:A20':'o'},ts(),'Ann'); ok(w.state.added.some(a=>a.uid==='A20') && !w.state.cur.A20,'… original = the order stays where it was inserted'); }
// split vs move
{ const sp={id:5,ts:ts(),by:'Ann',type:'split',ship:'S1',uids:['u2'],tag:'s7',prevGrp:{u2:null},nextGrp:{u2:'s7'}}; const m=mv(5,'Bob','u2','L1','L4');
  const x=cf.cfMerge(st([sp],{},{grp:{u2:'s7'}}),st([m],{u2:P('L4')}),ctx,{},ts(),'Ann'); ok(!x.conflicts.length && x.state.grp.u2==='s7' && x.state.cur.u2.load==='L4','split in mine, move in theirs = no conflict, both kept'); }
// log merge: ids, part, ref, undone marks, baseSeq
{ const E1=mv(1,'Ann','u1','L1','L2'); const T=st([C(E1)],cur('L2'),{seq:30}); const U=C(E1); U.undone={ts:ts(),by:'Ann',mode:'orig',ref:1};
  const sp={id:8,ts:ts(),by:'Ann',type:'split',ship:'S1',uids:['u2'],tag:'s7',prevGrp:{u2:null},nextGrp:{u2:'s7'}}; const dk={id:9,ts:sp.ts,by:'Ann',type:'dock',ship:'S1',uids:['u2'],prevDock:{u2:null},nextDock:{u2:'PW'},part:8,undone:{ts:ts(),by:'Ann',mode:'prev',ref:8}};
  const M=st([U,sp,dk],{},{grp:{u2:'s7'},seq:40});
  const x=cf.cfMerge(M,T,ctx,{},ts(),'Ann'); const L=x.state.log, e1=L.find(e=>e.type==='move'), s2=L.find(e=>e.type==='split'), d2=L.find(e=>e.type==='dock');
  ok(x.baseSeq===31,'baseSeq = their seq + 1 (before my entries are renumbered): '+x.baseSeq);
  ok(e1.undone && e1.undone.mode==='orig' && !x.state.cur.u1,'the same entry in both plans, undone only in mine: the undone mark is carried over (and mine wins)');
  ok(s2.id>=x.baseSeq && d2.part===s2.id && d2.undone.ref===s2.id && s2.oid===8,'my entries get new ids; part and undone.ref follow the new ids');
  ok(L.filter(e=>e.type==='move').length===1,'an entry held by both plans is kept once'); }
return out;
};
