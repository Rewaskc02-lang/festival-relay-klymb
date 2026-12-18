import {replay} from './planner.mjs';
import {sample} from './sample.mjs';
const el=id=>document.getElementById(id),money=n=>'₹'+n.toLocaleString('en-IN');
let festival,plans,index;
const label=u=>!u?'Opening schedule':u.type==='close'?u.room+' closes':u.type==='budget'?'Budget drops to '+money(u.amount):u.event+' speaker cancels';
function list(id,items){el(id).replaceChildren(...items.map(text=>{let li=document.createElement('li');li.textContent=text;return li}))}
function render(){
 const plan=plans[index],kept=plan.schedule.filter(x=>x.slot).length;
 el('prev').disabled=index===0;el('next').disabled=index===plans.length-1;el('stage').value=index;
 el('caption').textContent=[festival.attendance?festival.attendance.toLocaleString()+' expected guests':'Custom festival',festival.rooms.length+' venues',festival.volunteers.length+' volunteers'].join('  /  ');
 el('impact').textContent=label(plan.update)+' · '+plan.changes.length+' event records changed.'+(plan.lockedCostExceedsBudget?' Completed costs already exceed the revised budget.':'');
 el('metrics').replaceChildren(...[[kept+'/'+festival.events.length,'Events retained'],[money(plan.spent),'Committed'],[money(plan.remaining),'Available']].map(([value,title])=>{let s=document.createElement('span'),b=document.createElement('b');b.textContent=value;s.append(b,title);return s}));
 el('rows').replaceChildren();let rows=plan.schedule.filter(x=>el('filter').value==='All events'||x.status===el('filter').value).sort((a,b)=>(a.slot||'~').localeCompare(b.slot||'~')||a.id.localeCompare(b.id));
 for(const row of rows){let tr=el('rows').insertRow(),event=festival.events.find(e=>e.id===row.id);for(const value of [event.title?row.id+' · '+event.title:row.id,row.slot||'—',row.room||'—',row.staff.join(', ')||'—',money(row.cost)])tr.insertCell().textContent=value;
 let badge=document.createElement('span');badge.className='status '+row.status;badge.textContent=row.status;tr.insertCell().append(badge)}
 el('count').textContent=rows.length+' events in this view';
 list('log',plan.changes.length?plan.changes.map(c=>c.event+' · '+(c.from?c.from+' → ':'')+(c.to||'')+' '+c.reason):['All assignments preserved.']);
 list('free',Object.entries(plan.unassigned).map(([s,v])=>s+' · '+v.length+' available · '+v.join(', ')));
}
function load(c){const verified=replay(c);festival=c;plans=verified;index=0;el('stage').replaceChildren(...plans.map((p,i)=>new Option(i+' · '+label(p.update),i)));el('input').value=JSON.stringify(c,null,2);el('error').textContent='';render()}
el('prev').onclick=()=>{index--;render()};el('next').onclick=()=>{index++;render()};el('stage').onchange=e=>{index=Number(e.target.value);render()};el('filter').onchange=render;
el('apply').onclick=()=>{try{load(JSON.parse(el('input').value))}catch(e){el('error').textContent=e.message}};
el('reset').onclick=()=>load(sample);el('download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(plans,null,2)],{type:'application/json'}));a.download='festival-relay-plans.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
load(sample);
