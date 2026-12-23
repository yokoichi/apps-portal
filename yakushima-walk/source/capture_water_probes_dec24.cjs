// Offline authoring only. Capture the real opaque world in six directions
// at actual water-surface locations, without changing the shipping renderer.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
if(!process.argv[2]||!process.argv[3])throw Error('usage: node capture_water_probes_dec24.cjs <repository-root> <output-dir>')
const root=path.resolve(process.argv[2])
const out=path.resolve(process.argv[3])
fs.mkdirSync(out,{recursive:true})
const sites=[
 {name:'hiryu',eye:[-2.835575,1.333534,37.333332]},
 {name:'bridge',eye:[2.154960,-2.466380,67.]},
 {name:'ford',eye:[-3.903986,6.338942,135.470200]},
 {name:'rill',eye:[6.206923,21.872179,270.107727]}
]
const faces=[
 {name:'pz',a:0,t:0},{name:'px',a:Math.PI/2,t:0},{name:'nz',a:Math.PI,t:0},{name:'nx',a:-Math.PI/2,t:0},
 {name:'py',a:0,t:Math.PI/2},{name:'ny',a:0,t:-Math.PI/2}
]
function override(src){
 const pairs=[
  ['const a=heading(z)+yaw','const a=view.probe?view.probe.a:heading(z)+yaw'],
  ['const tilt=Math.max(-1.42,Math.min(1.42,pitch+cameraRise(z)))','const tilt=view.probe?view.probe.t:Math.max(-1.42,Math.min(1.42,pitch+cameraRise(z)))'],
  ['const eye=[path(z)+offset,floor(z)+1.56+step,z]','const eye=view.probe?view.probe.eye:[path(z)+offset,floor(z)+1.56+step,z]'],
  ['const focal=focalFor(w,h,view.zoom)','const focal=view.probe?1:focalFor(w,h,view.zoom)'],
  ['    rillInView=z>256&&z<294&&water.length>0','    if(view.probe){\n      gl.bindFramebuffer(gl.FRAMEBUFFER,scene);\n      const bytes=new Uint8Array(width*height*4);\n      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);\n      window.__waterProbe={width,height,bytes};\n      return;\n    }\n    rillInView=z>256&&z<294&&water.length>0']
 ]
 for(const [a,b] of pairs){
  assert(src.includes(a),a);src=src.replace(a,b)
 }
 return src
}
const mimes={'.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost').pathname
 if(u==='/fixture'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<style>*{margin:0}canvas{display:block;width:384px;height:384px}</style><canvas></canvas>')}
 const f=path.resolve(root,'.'+u)
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':mimes[path.extname(f)]||'application/octet-stream'})
 if(u==='/yakushima-walk/renderer.js')return res.end(override(fs.readFileSync(f,'utf8')))
 fs.createReadStream(f).pipe(res)
})
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--hide-scrollbars']})
 try{
  const page=await browser.newPage({viewport:{width:384,height:384},deviceScaleFactor:1})
  const errors=[];page.on('pageerror',e=>errors.push(String(e)))
  await page.goto('http://127.0.0.1:'+server.address().port+'/fixture')
  await page.evaluate(async()=>{
   const {createRenderer}=await import('/yakushima-walk/renderer.js')
   window.scene=createRenderer(document.querySelector('canvas'))
   window.gl=document.querySelector('canvas').getContext('webgl2')
   if(!await scene.ready)throw Error('base assets not ready')
  })
  const meta=[]
  for(const {name,eye} of sites){
   const site=await page.evaluate(async({eye,faces})=>{
    const {path,heading}=await import('/yakushima-walk/trail.js')
    const z=eye[2],view={z,offset:0,yaw:0,pitch:0,step:0,zoom:1,still:true}
    scene.draw(view,3.6);await scene.preparePhoto(z)
    if(z>22&&z<115&&!(await scene.denseCrownReady()))throw Error('crown atlas not ready')
    await new Promise(r=>setTimeout(r,1400))
    // Warm all prebuilt facing terrain and current exact shadow map;
    // then capture the same world time in all six directions.
    const captures=[]
    for(const {name,a,t} of faces){
     scene.draw({...view,probe:{eye,a,t}},3.6)
     const {width,height,bytes}=window.__waterProbe
     if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('probe renderer error')
     let s='';for(let j=0;j<bytes.length;j+=16384)s+=String.fromCharCode(...bytes.subarray(j,j+16384))
     captures.push({name,width,height,base64:btoa(s)})
    }
    return captures
   },{eye,faces})
   for(const {name:face,width,height,base64} of site){
    const buf=Buffer.from(base64,'base64');assert.equal(buf.length,width*height*4)
    fs.writeFileSync(path.join(out,name+'-'+face+'.rgba'),buf)
    meta.push({site:name,eye,face,width,height})
   }
   console.log(name,site[0].width,site[0].height,'cube capture complete')
  }
  fs.writeFileSync(path.join(out,'cube-meta.json'),JSON.stringify(meta,null,2));assert.equal(errors.length,0,errors.join('\n'))
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>run().then(()=>server.close()).catch(e=>{console.error(e);server.close(()=>process.exit(1))}))
