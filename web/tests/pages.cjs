const { chromium }=require('playwright'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1366,height:850}})
p.setDefaultTimeout(4000)
const errors=[]
p.on('pageerror',e=>errors.push(e))
await p.goto(require('url').pathToFileURL('AdaptiveLearn.html').href)
for(let i=0;i<4;i++){
 await p.locator('.lesson').nth(i).click()
 await p.getByRole('button',{name:'Close',exact:true}).click()
}
for(let index of [2,3]){
 await p.locator('nav button').nth(index).click()
 await p.waitForTimeout(index===2?2200:550)
 await p.screenshot({path:index===2?'web/screenshots/experiments.png':'web/screenshots/project.png'})
 if(index===2)for(let metric of ['gain','correct_rate','reward','time_used','success']){
 await p.selectOption('[aria-label=Metric]',metric)
 let values=await p.locator('.racer strong').allTextContents()
 assert.equal(values.length,4)
 assert(values.slice(1).every((v,i)=>metric==='time_used'?parseFloat(values[i])<=parseFloat(v):parseFloat(values[i])>=parseFloat(v)))
 }
}
assert(!errors.length);console.log('Lessons, metrics, reports passed')
}finally{await b.close()}
})()
