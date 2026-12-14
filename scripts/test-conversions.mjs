import { build } from 'esbuild';
import assert from 'node:assert/strict';
const {outputFiles} = await build({entryPoints:['src/app/conversions.ts'],write:false,format:'esm'});
const metrics=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
const calls=[];
globalThis.window={};
globalThis.document={addEventListener(){}};
globalThis.fetch=async (url,options)=>{
  assert.equal(options.referrerPolicy,'no-referrer');
  assert.equal(options.credentials,'omit');
  assert(!options.body.includes('private'));
  calls.push(JSON.parse(options.body));
};
globalThis.Element=class {
  constructor(href,tier){this.href=href;this.tier=tier}
  closest(selector){
    if(selector==='a'||selector==='.cover-stage') return this;
    if(selector==='[data-package]' && this.tier) return {getAttribute:()=>this.tier};
  }
  getAttribute(){return this.href}
};
metrics.enableConversions('');
metrics.track('jeju_landing_view');
assert.equal(calls.length,0);
metrics.enableConversions('example.invalid');
metrics.trackAction({target:new Element('/contact?topic=free-diagnosis')});
metrics.trackAction({target:new Element('/contact?topic=jeju&private=yes','스타트')});
metrics.trackAction({target:new Element('tel:private')});
for(const event of ['jeju_landing_view','free_diagnosis_submit_success','contact_submit_success','newsletter_submit']) metrics.track(event);
assert.equal(new Set(calls.map(c=>c.name)).size,7);
assert.deepEqual(calls[0].props,{location:'home_hero'});
assert.deepEqual(calls[2].props,{package:'스타트'});
console.log('PASS seven conversion types, disabled default and fixed event labels.');
