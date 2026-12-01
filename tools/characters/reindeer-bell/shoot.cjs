const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright');
(async()=>{
 const work=path.resolve(process.argv[2]);
 const browser=await chromium.launch({executablePath:process.argv[3],args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:700,height:750}});page.on('pageerror',e=>console.error(e));
  await page.goto(pathToFileURL(path.join(work,'reindeer-bell.html')).href);await page.waitForFunction(()=>window.reindeer);
  for(let i=0;i<4;i++){
   const png=await page.evaluate(i=>window.reindeer.shot(i),i);fs.writeFileSync(path.join(work,'view'+i+'.png'),Buffer.from(png,'base64'));
  }
  for(const [i,a] of [-1.55,-.5,.65,2.25].entries()){
   const png=await page.evaluate(a=>window.reindeer.angle(a),a);fs.writeFileSync(path.join(work,'angle'+i+'.png'),Buffer.from(png,'base64'));
  }
  await page.setViewportSize({width:402,height:700});await page.reload();await page.waitForFunction(()=>window.reindeer);
  await page.getByRole('button',{name:'右向き'}).click();await page.getByRole('button',{name:'メッシュ'}).click();
  if(await page.getByRole('button',{name:'メッシュ'}).getAttribute('aria-pressed')!=='true')throw Error('Mesh toggle failed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
