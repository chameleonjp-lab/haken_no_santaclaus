// Usage: NODE_PATH=/path/to/playwright-dependencies node build.cjs /path/to/three [chromium]
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../..'), three=path.resolve(process.argv[2]), preview=path.join(root,'docs/previews/santa');
const out=path.join(root,'public/models/santa.glb');
const html='<meta charset=utf-8><script type="importmap">'+JSON.stringify({imports:{three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/'}})+'</script>';
const types={'.mjs':'text/javascript','.js':'text/javascript','.jpg':'image/jpeg','.glb':'model/gltf-binary'};
const server=http.createServer((req,res)=>{
  if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(html);return;}
  const [base,relative]=req.url.startsWith('/three/')?[three,req.url.slice(7)]:[root,req.url.slice(1)];
  const file=path.resolve(base,relative);
  if(!file.startsWith(base+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.argv[3]||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage();
  page.on('console',msg=>{if(msg.type()==='info')console.log(msg.text());});
  page.on('pageerror',e=>console.error(e));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const run=(method,...args)=>page.evaluate(async ([method,args])=>(await import('/tools/characters/santa/studio.mjs'))[method](...args),[method,args]);
  console.log('Building geometry and baking surface texture');
  const {stills:source,glb}=await run('author');
  fs.mkdirSync(preview,{recursive:true});fs.writeFileSync(out,Buffer.from(glb,'base64'));
  console.log('Reloading GLB and checking joint placements');
  const {stills,angles,skeleton,pose,...checks}=await run('inspect','/public/models/santa.glb');
  checks.roundTripRenderIdentical=source.every((value,i)=>value===stills[i]);
  checks.sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(out)).digest('hex');
  const save=(file,base64)=>fs.writeFileSync(path.join(preview,file),Buffer.from(base64,'base64'));
  stills.forEach((s,i)=>save('view-'+i+'.png',s));angles.forEach((s,i)=>save('oblique-'+i+'.png',s));save('joints.png',skeleton);save('pose.png',pose);
  fs.writeFileSync(path.join(preview,'rig.json'),JSON.stringify(checks,null,2)+'\n');
  console.log({vertices:checks.vertices,triangles:checks.triangles,joints:checks.checks.length,bytes:fs.statSync(out).size});
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
