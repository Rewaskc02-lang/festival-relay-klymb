import assert from 'node:assert/strict';
import {sample} from './sample.mjs';
import {replay} from './planner.mjs';
const states=replay(sample);
for(const [i,p] of states.entries()){
 assert.equal(p.schedule.length,30);assert.equal(p.spent,p.schedule.reduce((sum,x)=>sum+x.cost,0));assert.ok(p.remaining>=0);
 const used=new Set();
 for(const x of p.schedule.filter(e=>e.slot)){const e=sample.events.find(e=>e.id===x.id),r=sample.rooms.find(r=>r.id===x.room);
 assert.ok(r.capacity>=e.seats);assert.equal(x.staff.length,e.staff);for(const resource of [x.room,...x.staff]){const key=x.slot+resource;assert.ok(!used.has(key));used.add(key)}
 for(const id of x.staff)assert.ok(sample.volunteers.find(v=>v.id===id).slots.includes(x.slot));
 if(x.status==='completed')assert.deepEqual({...x,status:'completed'},{...states[i-1].schedule.find(e=>e.id===x.id),status:'completed'});
 }}
const brief={slots:['10'],rooms:[{id:'lost',capacity:200,cost:10},{id:'small',capacity:120,cost:1},{id:'large',capacity:220,cost:10}],events:[{id:'W',seats:200,staff:1,cost:1,priority:1,slot:'10',room:'lost'}],volunteers:[{id:'S',slots:['10']}],budget:500000,updates:[{type:'close',room:'lost',completedSlots:0},{type:'budget',amount:350000,completedSlots:0},{type:'budget',amount:0,completedSlots:0}]};
assert.deepEqual(replay(brief).map(p=>p.schedule[0].room),['lost','large','large',null]);
assert.throws(()=>replay({...brief,budget:-1}));console.log('Verified five plans, resource feasibility, frozen history and the workshop case.');
