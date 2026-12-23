const {chromium}=require('playwright'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1366,height:768}})
await p.goto(require('url').pathToFileURL('AdaptiveLearn.html').href)
const read=()=>p.locator('.tram').evaluate(el=>getComputedStyle(el).transform)
const before=await read()
await p.waitForTimeout(850)
assert.notEqual(before,await read())
await p.click('#motion');await p.waitForTimeout(160)
const still=await read();await p.waitForTimeout(400);assert.equal(still,await read())
await p.click('#motion')
await p.evaluate(()=>go(1))
await p.selectOption('.adjust select:first-of-type >> nth=0','High')
await p.waitForTimeout(1000)
assert.equal(await p.evaluate(()=>s.m[0]),1)
assert.equal(await p.evaluate(()=>trial[0]),2)
await p.screenshot({path:'web/screenshots/decisions.png'})
await p.evaluate(()=>{go(0);step(true)})
await p.waitForTimeout(600)
await p.screenshot({path:'web/screenshots/step.png'})
for(const w of [320,375,600,741,860,950,1024,1280]){
await p.setViewportSize({width:w,height:820})
for(let i of [0,1,2,3]){
let diff=await p.evaluate(i=>{go(i);return document.documentElement.scrollWidth-innerWidth},i)
if(diff>0)console.log('overflow',w,i,diff)
}
}
console.log('motion, pause and learner replay passed')
}finally{await b.close()}
})()
