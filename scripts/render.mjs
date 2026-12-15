import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {homedir} from 'node:os'
import {mkdir,access} from 'node:fs/promises'
import {existsSync} from 'node:fs'
const [src,dest,selection]=process.argv.slice(2)
if(!src||!dest) throw Error('node render.mjs <assets> <new-output> [02,09]')
const require=createRequire(import.meta.url)
const paths=[resolve(src),process.cwd(),join(homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node')]
const load=name=>require(require.resolve(name,{paths}))
const {chromium}=load('playwright'),sharp=load('sharp')
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const file=resolve(src,'index.html')
await access(file)
if(existsSync(dest))throw Error('请选择新的输出目录，保留旧版')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(existsSync(chrome)?chrome:undefined),args:['--allow-file-access-from-files']})
try{
 const p=await browser.newPage({viewport:{width:1080,height:1920}})
 await p.goto(pathToFileURL(file).href)
 if(['Regular','Semibold'].every(n=>existsSync(join(src,'MiSans-'+n+'.woff2')))) await p.addStyleTag({content:'@font-face{font-family:M;src:url(MiSans-Regular.woff2)}@font-face{font-family:M;src:url(MiSans-Semibold.woff2);font-weight:600}'})
 const list=await p.evaluate(()=>names)
 const ids=selection?.split(',')
 const selected=list.map((s,i)=>({s,i})).filter(({s})=>!ids||ids.includes(s.split('-')[0]))
 if(!selected.length||ids&&ids.some(id=>!selected.some(({s})=>s.split('-')[0]===id))||new Set(list).size!==list.length||list.some(s=>!/^\d+-[^/\\]+$/.test(s)))throw Error('检查镜号及文件名')
 const out=join(dest,'PNG'),parts=[]
 await p.evaluate(async()=>{const bg=new Image();bg.src="ground.svg";await bg.decode();document.querySelector("main").innerHTML=""})
 await p.screenshot({path:join(dest,"background.png")})
 await mkdir(out,{recursive:true})
 for(const {s,i} of selected){
  await p.evaluate(async i=>{
   draw(i)
   await Promise.all(['ground.svg',i+'.png','geetimer-g.svg'].map(url=>{const im=new Image();im.src=url;return im.decode()}))
   await Promise.all([...document.fonts].map(f=>f.load()))
   await document.fonts.ready
   await Promise.all([...document.images].map(im=>im.decode()))
   const clipped=[...document.querySelectorAll('main div')].filter(d=>{const r=d.getBoundingClientRect();return r.left<-.1||r.right>1080.1||r.bottom>1920.1||r.top<-.1})
   if(clipped.length)throw Error('画面越界 '+clipped.map(d=>d.textContent))
  },i)
  const png=await p.screenshot({path:join(out,s+'.png')})
  parts.push({input:await sharp(png).resize(288,512).png().toBuffer(),left:parts.length*296,top:0})
 }
 await sharp({create:{width:parts.length*296-8,height:512,channels:3,background:'#393937'}}).composite(parts).jpeg({quality:95}).toFile(join(dest,'preview.jpg'))
 console.log(selected.map(x=>x.s))
}finally{await browser.close()}
