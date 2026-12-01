import fs from 'node:fs';
import path from 'node:path';
import {buildSections} from './shape.mjs';
const dest=process.argv[2];fs.mkdirSync(dest,{recursive:true});
const p=[],faces=[],uv=[],parts=[];
for(const {name,g,nu,nv,base} of buildSections()){
 const begin=p.length/3,start=faces.length/3;
 const i=g.index.array;
 for(const v of i)faces.push(v+begin);
 for(const v of g.attributes.position.array)p.push(v);
 for(const v of g.attributes.uv.array)uv.push(v);
 parts.push({name,begin,end:p.length/3,start,stop:faces.length/3,nu,nv,base});
}
for(const [name,arr] of [['points',new Float32Array(p)],['faces',new Int32Array(faces)],['uv',new Float32Array(uv)]])
 fs.writeFileSync(path.join(dest,name+'.bin'),Buffer.from(arr.buffer));
fs.writeFileSync(path.join(dest,'parts.json'),JSON.stringify(parts,null,2));
