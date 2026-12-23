const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:1366,height:850}})
await page.goto(require('url').pathToFileURL('AdaptiveLearn.html').href)
await page.locator('nav button').nth(3).click()
await page.waitForTimeout(500)
await page.screenshot({path:'web/screenshots/project.png'})
for(let i=0;i<3;i++){
 const waiting=page.waitForEvent('download',{timeout:5000})
 await page.locator('.report button').nth(i).click()
 const download=await waiting
 const dir='Phases/Phase '+(i+1)+'/'
 const src=fs.readdirSync(dir).find(x=>x.includes('Phase_'+(i+1)))
 assert(fs.readFileSync(await download.path()).equals(fs.readFileSync(dir+src)))
 console.log(src,'verified')
}
}finally{await browser.close()}
})()
