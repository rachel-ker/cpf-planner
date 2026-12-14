const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const src=fs.readFileSync(__dirname+'/planner.js','utf8');
const ctx=vm.createContext({clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});vm.runInContext(src.slice(src.indexOf('const rates='),src.indexOf('const fields='))+src.slice(src.indexOf('function quick('),src.indexOf('function controls('))+src.slice(src.indexOf('function schedule('),src.indexOf('function config('))+src.slice(src.indexOf('const brs='),src.indexOf('function solve('))+src.slice(src.indexOf('function solve('),src.indexOf('function render('))+';globalThis.api={project,band,contrib,alloc,extra,schedule,solve,decisionChanges,flexibility};',ctx);
const {project,band,contrib,alloc,extra,schedule}=ctx.api;
const cfg={a:54,o:0,s:0,m:0,house:0,houseEnd:55,rates:[[.17,.2],[.17,.2],[.17,.2],[.17,.2],[.165,.19],[.13,.13]],oi:0,si:0,mi:0,ri:0,growth:0,raise:0,ceiling:8000,wg:0,bhs:83000,bg:0,base:114100,extra:0,annual:37740};
const months=(pay=0)=>Array.from({length:12},()=>({pay,top:0,seniority:0,events:[]}));
function near(a,b){assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`)}
test('reserve future mandatory contributions',()=>{let s=months(8000);s[0].events=[{type:2,amount:10000}];near(project(s,cfg,55).paid,2220)});
test('multiple VC share annual capacity',()=>{let s=months(8000);s[0].events=[{type:2,amount:2000}];s[1].events=[{type:2,amount:2000}];near(project(s,cfg,55).paid,2220)});
test('excess MA top-up rejected in full',()=>{let s=months();s[0].events=[{type:1,amount:5000}];near(project(s,{...cfg,m:80000},55).paid,0)});
test('exact MA headroom accepted',()=>{let s=months();s[0].events=[{type:1,amount:3000}];near(project(s,{...cfg,m:80000},55).paid,3000)});
for(const [i,a] of [35,45,50,55,60].entries())test('January birthday boundary '+a,()=>{assert.equal(band(a),i);assert.equal(band(a+1/12),i+1)});
for(const [freq,count] of [[0,1],[1,24],[2,2]])test('event scheduling frequency '+freq,()=>{let s=schedule({mode:'custom',phases:[],events:[{type:0,freq,start:34,end:36,amount:100}]},33);assert.equal(s.filter(x=>x.events.length).length,count);assert.equal(s.findIndex(x=>x.events.length),12)});
test('opening balance earns full year interest',()=>near(project(months(),{...cfg,o:10000,oi:2.5},55).at55.r,10250));
test('January top-up earns eleven months interest',()=>{let s=months();s[0].top=12000;near(project(s,{...cfg,si:4},55).at55.r,12440)});
test('RA formation conserves balances',()=>{let v=project(months(),{...cfg,o:200000,s:100000},55);near(v.at55.r,228200);near(v.at55.o,71800)});

const {solve}=ctx.api;
test('official 2027 allocation example age 57',()=>{let a=alloc(100,4);near(a[0],33.82);near(a[1],36.61);near(a[2],29.57)});
test('MA interest overflow to SA before 55',()=>{let v=project(months(),{...cfg,m:83000,mi:4},55);near(v.at55.m,83000);near(v.at55.r,3320)});
test('MA interest overflow to OA when FRS met',()=>{let v=project(months(),{...cfg,m:83000,mi:4,s:228200},55);near(v.at55.m,83000);near(v.at55.o,3320)});
test('MA contribution overflow below FRS',()=>{let s=months();s[0].pay=1000;let v=project(s,{...cfg,m:83000},55);near(v.at55.m,83000);near(v.at55.r+v.at55.o,370)});
test('SA top-up limited by existing balance',()=>{let s=months();s[0].top=5000;near(project(s,{...cfg,s:227200},55).paid,1000)});
test('post-55 contributions go to OA once FRS funded',()=>{let s=months();s.push(...months(1000));let v=project(s,{...cfg,s:228200},56);near(v.end.r,228200);near(v.end.s,0);near(v.end.o+v.end.m,370+11*355)});
test('post-55 contributions fund RA below FRS',()=>{let s=months();s.push(...months(1000));let v=project(s,cfg,56);near(v.end.r,115+11*129.97);near(v.end.s,0)});
test('RA interest does not consume ERS top-up headroom',()=>{let s=months();s.push(...months(),...months());s[24].top=228200;let v=project(s,{...cfg,s:228200,ri:4},57);near(v.paid,228200)});
test('solver reaches known linear threshold',()=>{assert.ok(Math.abs(solve(x=>100+2*x,300,1000)-100)<.001)});
test('solver returns zero if already funded',()=>assert.equal(solve(x=>100+x,100,1000),0));
test('solver returns null if impossible',()=>assert.equal(solve(x=>Math.min(x,100),200,1000),null));
test('salary solver reaches target with actual projection',()=>{let f=x=>{let v=project(months(x),cfg,55);return v.at55.o+v.at55.r};let x=solve(f,2000,8000);assert.ok(f(x)>=2000);assert.ok(f(x-1)<2000)});

test('sensitivity zero-income top-up adds 1200',()=>near(ctx.api.decisionChanges(months(),cfg).at(-1)[1],1200));
test('sensitivity delay removes all one-year employment',()=>{let s=months(1000);near(ctx.api.decisionChanges(s,cfg)[0][1],-project(s,cfg,55).at55.r)});
test('sensitivity preserves existing event and does not mutate plan',()=>{let s=months();s[0].events=[{type:0,amount:5000}];let old=JSON.stringify(s);near(ctx.api.decisionChanges(s,cfg).at(-1)[1],1200);assert.equal(JSON.stringify(s),old)});
test('top-up sensitivity respects exhausted SA headroom',()=>near(ctx.api.decisionChanges(months(),{...cfg,s:228200}).at(-1)[1],0));

test('flexibility below target is unavailable',()=>assert.equal(ctx.api.flexibility(months(),cfg,1),null));
test('flexibility salary and employment reductions are feasible and maximal',()=>{let s=months(1000),f=ctx.api.flexibility(s,cfg,2220);assert.equal(f.delay,3);assert.equal(f.early,3);let val=j=>{let v=project(months(1000*(100-j)/100),cfg,55);return v.at55.o+v.at55.r};assert.ok(val(f.salary)>=2220);assert.ok(val(f.salary+1)<2220)});
test('flexibility regular top-up reduction preserves one-time event',()=>{let s=months();s.forEach(x=>x.top=100);s[0].events=[{type:0,amount:1000}];let old=JSON.stringify(s);assert.equal(ctx.api.flexibility(s,cfg,1600).top,50);assert.equal(JSON.stringify(s),old)});
test('flexibility scans interacting annual VC limits',()=>{let s=months(8000);s[0].events=[{type:2,amount:37740}];assert.equal(ctx.api.flexibility(s,cfg,1).salary,100)});
test('official 2027 allocation example age 30',()=>{let a=alloc(100,0);near(a[0],62.17);near(a[1],16.21);near(a[2],21.62)});
for(const [b,expected] of [[0,2960],[4,2840],[5,2080]])test('official 2027 wage ceiling example band '+b,()=>near(contrib(8000,...cfg.rates[b],8000),expected));
for(const birth of [2,6,12])test('birthday snapshot month '+birth,()=>{let s=Array.from({length:24},()=>({pay:0,top:100,seniority:0}));let v=project(s,{...cfg,birth},55);near(v.at55.r,(11+birth)*100);near(v.end.r,v.at55.r)});
test('June age 55: July rate change, RA formed in June',()=>{let s=Array.from({length:24},()=>({pay:1000,top:0,seniority:0}));let v=project(s,{...cfg,birth:6},56);near(v.at55.r+v.at55.o+v.at55.m,17*370);near(v.end.r+v.end.o+v.end.m,18*370+6*355)});
const quickPlan={ret:35,full:40,stop:60,partPay:1500,fullPay:4500,top:0,topEnd:55};
for(const [np,nf,part,full] of [[false,false,60,240],[true,false,0,240],[false,true,300,0],[true,true,0,0]])test(`Never options ${np}/${nf}`,()=>{let s=schedule({mode:'quick',q:{...quickPlan,neverPart:np,neverFull:nf}},33);assert.equal(s.filter(x=>x.pay===1500).length,part);assert.equal(s.filter(x=>x.pay===4500).length,full);assert.ok(s.every(x=>x.top===0))});
