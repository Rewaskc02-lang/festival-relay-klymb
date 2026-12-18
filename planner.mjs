export function validate(c) {
 const unique=a=>Array.isArray(a)&&a.length&&a.every(x=>typeof x==='string'&&x.trim())&&new Set(a).size===a.length;
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 if(!c||!unique(c.slots)||!Array.isArray(c.rooms)||!Array.isArray(c.events)||!Array.isArray(c.volunteers)||!Array.isArray(c.updates))throw Error('Provide slots, rooms, events, volunteers and updates.');
 for(const list of [c.rooms,c.events,c.volunteers])if(!unique(list.map(x=>x.id)))throw Error('Each roster needs unique IDs.');
 if(!nat(c.budget)||!c.rooms.every(r=>nat(r.capacity)&&nat(r.cost))||!c.volunteers.every(v=>Array.isArray(v.slots)&&v.slots.every(s=>c.slots.includes(s))))throw Error('Check budget, room capacities, costs and shifts.');
 if(!c.events.every(e=>[e.seats,e.staff,e.cost,e.priority].every(nat)&&e.seats>0&&c.rooms.some(r=>r.id===e.room)&&c.slots.includes(e.slot)))throw Error('Each event needs a valid time, room, seats, staff, priority and cost.');
 let last=0;
 for(const u of c.updates){if(!nat(u.completedSlots)||u.completedSlots<last||u.completedSlots>c.slots.length)throw Error('Completed slots must advance in order.');
 if(!(u.type==='budget'&&nat(u.amount)||u.type==='close'&&c.rooms.some(r=>r.id===u.room)||u.type==='cancel'&&c.events.some(e=>e.id===u.event)))throw Error('Unknown disruption or invalid target.');
 last=u.completedSlots;}
}
export function replay(c) {
 validate(c);
 let budget=c.budget,closed=new Set(),withdrawn=new Set(),previous=[],history=[];
 for(const update of [null,...c.updates]){
  const boundary=update?.completedSlots??0;
  if(update?.type==='budget')budget=update.amount;
  if(update?.type==='close')closed.add(update.room);
  if(update?.type==='cancel')withdrawn.add(update.event);
  const fixed=previous.filter(x=>x.slot&&c.slots.indexOf(x.slot)<boundary);
  const schedule=fixed.map(x=>({...x,status:'completed'}));
  let spent=fixed.reduce((a,x)=>a+x.cost,0);
  const changes=[];
  const events=c.events.filter(e=>!fixed.some(x=>x.id===e.id)).sort((a,b)=>b.priority-a.priority||a.slot.localeCompare(b.slot)||a.id.localeCompare(b.id));
  for(const e of events){
   const prior=previous.find(x=>x.id===e.id), options=[], reasons=new Set();
   if(!withdrawn.has(e.id))for(const [i,slot] of c.slots.entries()){
    if(i<Math.max(boundary,c.slots.indexOf(e.slot)))continue;
    const busy=schedule.filter(x=>x.slot===slot), staff=c.volunteers.filter(v=>v.slots.includes(slot)&&!busy.some(x=>x.staff.includes(v.id))).slice(0,e.staff).map(v=>v.id);
    for(const room of c.rooms){
     const cost=e.cost+room.cost;
     if(closed.has(room.id)||busy.some(x=>x.room===room.id)){reasons.add('room unavailable');continue}
     if(room.capacity<e.seats){reasons.add('room too small');continue}
     if(staff.length<e.staff){reasons.add('shift understaffed');continue}
     if(spent+cost>budget){reasons.add('budget limit');continue}
     options.push({id:e.id,slot,room:room.id,staff,cost,status:'scheduled',rank:[i,Number(room.id!==(prior?.room||e.room)),cost,room.capacity]});
    }
   }
   options.sort((a,b)=>{for(let i=0;i<a.rank.length;i++)if(a.rank[i]!==b.rank[i])return a.rank[i]-b.rank[i];return a.room.localeCompare(b.room)});
   let chosen=options[0],why=withdrawn.has(e.id)?'speaker cancelled':Array.from(reasons).join(', ')||'no remaining slot';
   if(chosen){delete chosen.rank;spent+=chosen.cost;why=chosen.slot!==e.slot?'next feasible time':chosen.room!==e.room?'capacity, availability and staff checked':'original allocation feasible'}
   else chosen={id:e.id,slot:null,room:null,staff:[],cost:0,status:'cancelled'};
   schedule.push({...chosen,reason:why});
   if(!prior||['slot','room','status','cost'].some(k=>prior[k]!==chosen[k])||String(prior.staff)!==String(chosen.staff))changes.push({event:e.id,from:prior?.room||null,to:chosen.room,reason:why});
  }
  for(const x of fixed)if(x.status!=='completed')changes.push({event:x.id,reason:'completed allocation locked'});
  const free=Object.fromEntries(c.slots.map(s=>[s,c.volunteers.filter(v=>v.slots.includes(s)&&!schedule.some(x=>x.slot===s&&x.staff.includes(v.id))).map(v=>v.id)]));
  history.push({update,budget,spent,remaining:budget-spent,lockedCostExceedsBudget:spent>budget,schedule,changes,unassigned:free});previous=schedule;
 }
 return history;
}
