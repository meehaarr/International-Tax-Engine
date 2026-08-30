import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateTrade,DEMO_INPUT} from '../engine.js';
test('calculates a reproducible audited demo result',()=>{
  const result=calculateTrade(DEMO_INPUT,new Date('2026-08-30T00:00:00Z'));
  assert.deepEqual({duty:result.duty,importTax:result.importTax,totalTax:result.totalTax,landedCost:result.landedCost},{duty:4376,importTax:11985.2,totalTax:16361.2,landedCost:71911.2});
  assert.equal(result.audit.engineVersion,'1.0.0'); assert.equal(result.audit.steps.length,4);
});
test('rejects invalid rates and never accepts client totals',()=>{
  assert.throws(()=>calculateTrade({...DEMO_INPUT,taxRate:2}),/Rates/);
  assert.equal(calculateTrade({...DEMO_INPUT,totalTax:0}).totalTax,16361.2);
});
test('supports a user-entered currency and records source retrieval time',()=>{
  const now=new Date('2026-08-30T12:00:00Z');
  const result=calculateTrade({...DEMO_INPUT,currency:'USD',source:{authority:'User provided',title:'User-provided rates',url:null}},now);
  assert.equal(result.currency,'USD');
  assert.equal(result.confidence,'ESTIMATED');
  assert.equal(result.audit.source.retrievedAt,now.toISOString());
});
