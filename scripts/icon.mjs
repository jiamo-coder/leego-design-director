import fs from 'node:fs'
import {join,resolve,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const [q,v,dest]=process.argv.slice(2)
if(!q)throw Error('node icon.mjs 关键词 或 node icon.mjs ID 变体 输出目录')
const root=join(process.env.LEEGO_UI||resolve(dirname(fileURLToPath(import.meta.url)),'../../leego-design-ui'),'assets')
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),cat=fs.existsSync(join(root,'icon-library.json'))?read(join(root,'icon-library.json')):{entries:[]},local=join(root,'icons/local')
const all=new Map(cat.entries.map(e=>[e.id,e]))
if(fs.existsSync(local))for(const dir of fs.readdirSync(local)){
 const p=join(local,dir,'index.json')
 if(!all.has(dir)&&fs.existsSync(p)){let e=read(p);if(e.id===dir)all.set(dir,{...e,localDir:dirname(p)})}
}
const bundled=resolve(dirname(fileURLToPath(import.meta.url)),'../references/illustrations')
for(const row of read(join(bundled,'illustrations.json'))){
 if(!all.has(row.id))all.set(row.id,{id:row.id,label:row.id,localDir:bundled,variants:{},rights:'project-reuse'})
 const entry=all.get(row.id)
 if(entry.localDir===bundled)entry.variants[row.variant]={...row,format:'svg'}
}
if(!v){
 for(const e of all.values())if([e.id,e.label,...(e.aliases||[])].join(' ').toLowerCase().includes(q.toLowerCase()))console.log(e.id,e.label,Object.keys(e.variants).join(','),e.localDir?'local':cat.version)
}else{
 const e=all.get(q),a=e?.variants[v]
 if(!dest||!a||!/^[-.a-z0-9]+$/i.test(q+v)||!['svg','png','webp'].includes(a.format)||e.rights!=='project-reuse')throw Error('检查 ID、变体、目标目录和授权')
 const digest=data=>createHash('sha256').update(data).digest('hex')
 function find(p){
 for(const t of fs.readdirSync(p,{withFileTypes:true})){
 const f=join(p,t.name)
 if(t.isDirectory()){const match=find(f);if(match)return match}
 else if(t.isFile()&&t.name.endsWith('.'+a.format)&&(!a.bytes||fs.statSync(f).size===a.bytes)&&digest(fs.readFileSync(f))===a.sha256)return f
 }}
 const f=e.localDir?join(e.localDir,basename(a.file)):find(root)
 if(!f)throw Error('本地缺少匹配原件')
 const data=fs.readFileSync(f)
 if(digest(data)!==a.sha256)throw Error('SHA-256 校验失败')
 fs.mkdirSync(dest,{recursive:true})
 const file=q+'-'+v+'.'+a.format,out=join(dest,file)
 if(fs.existsSync(out)&&digest(fs.readFileSync(out))!==a.sha256)throw Error('请换新目录，保留原件')
 if(!fs.existsSync(out))fs.writeFileSync(out,data,{flag:'wx'})
 console.log(JSON.stringify({id:q,variant:v,file,sha256:a.sha256,origin:e.localDir?'local':cat.version}))
}
