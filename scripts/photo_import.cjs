'use strict';
// Imports an explicitly selected, locally available editorial-image manifest.
// Usage: node scripts/photo_import.cjs FILE.json [--apply | --staged EDITORIAL.json]
// Without --apply, validates only. Never fetches remote URLs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
function webpDimensions(b){
 assert.ok(Buffer.isBuffer(b)&&b.length>=30&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP','Invalid WebP signature');
 assert.equal(b.readUInt32LE(4)+8,b.length,'Invalid RIFF length');
 for(let p=12;p+8<=b.length;){
  const type=b.toString('ascii',p,p+4),n=b.readUInt32LE(p+4),s=p+8;
  assert.ok(s+n<=b.length,'Truncated WebP chunk');
  if(type==='VP8X'){assert.ok(n>=10&&!(b[s]&2),'Animated or invalid VP8X');return [1+b.readUIntLE(s+4,3),1+b.readUIntLE(s+7,3)]}
  if(type==='VP8L'){assert.ok(n>=5&&b[s]===47,'Invalid VP8L');const v=b.readUInt32LE(s+1);return [1+(v&16383),1+((v>>>14)&16383)]}
  if(type==='VP8 '){assert.ok(n>=10&&b[s+3]===157&&b[s+4]===1&&b[s+5]===42,'Invalid VP8');return [b.readUInt16LE(s+6)&16383,b.readUInt16LE(s+8)&16383]}
  p=s+n+(n%2);
 }
 throw Error('Missing image chunk');
}
function validateManifest(manifest,pending){
 assert.ok(manifest&&manifest.schema===1&&Array.isArray(manifest.images)&&manifest.images.length>0&&manifest.images.length<=50,'Unsupported manifest');
 const seen=new Set(),hashes=new Set();
 return manifest.images.map(r=>{
  assert.ok(r&&typeof r.id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id)&&pending.has(r.id)&&!seen.has(r.id),'Unknown, nonpending or duplicate ID');
  seen.add(r.id);
  assert.equal(r.origin,'ai-editorial','Origin must be AI editorial');
  assert.ok(typeof r.data==='string'&&r.data.length<=2_000_000&&/^[A-Za-z0-9+/]+={0,2}$/.test(r.data),'Invalid base64');
  const bytes=Buffer.from(r.data,'base64');assert.equal(bytes.toString('base64'),r.data,'Noncanonical base64');
  const hash=crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash,r.sha256,'SHA-256 mismatch '+r.id);assert.ok(!hashes.has(hash),'Duplicate image bytes');hashes.add(hash);
  const [w,h]=webpDimensions(bytes);assert.equal(w,r.width);assert.equal(h,r.height);
  assert.ok(w===h&&w>=480&&w<=2048,'Expected square image of 480–2048 px');
  return {id:r.id,bytes,hash,width:w,height:h};
 });
}
// Staged profiles are not yet in the app. Validate their entire image batch only.
function validateStagedManifest(manifest,staged,root=path.join(__dirname,'..','app','src','main','assets')){
 assert.ok(staged?.status==='editorial-draft-not-in-app'&&Array.isArray(staged.profiles)&&staged.profiles.length>0,'Invalid staged editorial batch');
 const ids=new Set(staged.profiles.map(p=>{assert.ok(p.image?.status==='pending'&&p.image.filename===p.id+'.webp','Invalid staged image record');return p.id}));
 assert.equal(ids.size,staged.profiles.length,'Duplicate staged ID');
 const records=validateManifest(manifest,ids);
 assert.equal(records.length,ids.size,'Incomplete staged image batch');
 const photos=path.join(root,'photos'),existing=new Set();
 for(const name of fs.readdirSync(photos)){if(name.endsWith('.webp'))existing.add(crypto.createHash('sha256').update(fs.readFileSync(path.join(photos,name))).digest('hex'));}
 for(const r of records){assert.ok(!fs.existsSync(path.join(photos,r.id+'.webp')),'Staged image already exists '+r.id);assert.ok(!existing.has(r.hash),'Image duplicates an existing asset '+r.id);}
 return records.map(({id,width,height,hash})=>({id,width,height,hash}));
}
function importPhotos(file,apply=false,root=path.join(__dirname,'..','app','src','main','assets')){
 const html=path.join(root,'index.html'),original=fs.readFileSync(html,'utf8');
 const match=original.match(/^const noPhoto=new Set\((\[[^\n]*\])\);$/m);
 assert.ok(match,'Missing pending-photo registry');
 const old=JSON.parse(match[1]),records=validateManifest(JSON.parse(fs.readFileSync(file,'utf8')),new Set(old));
 for(const r of records)assert.ok(!fs.existsSync(path.join(root,'photos',r.id+'.webp')),'Refusing to overwrite '+r.id);
 const imported=new Set(records.map(r=>r.id));
 const next=original.replace(match[0],'const noPhoto=new Set('+JSON.stringify(old.filter(id=>!imported.has(id)))+');');
 if(apply){
  const created=[];const temp=html+'.photo-import.tmp';
  assert.ok(!fs.existsSync(temp),'Existing temporary file; inspect before retrying');
  try{
   for(const r of records){const dest=path.join(root,'photos',r.id+'.webp');fs.writeFileSync(dest,r.bytes,{flag:'wx'});created.push(dest)}
   fs.writeFileSync(temp,next,{flag:'wx'});fs.renameSync(temp,html);
  }catch(e){for(const dest of created)fs.rmSync(dest,{force:true});fs.rmSync(temp,{force:true});throw e}
 }
 return records.map(({id,width,height,hash})=>({id,width,height,hash}));
}
module.exports={webpDimensions,validateManifest,validateStagedManifest,importPhotos};
if(require.main===module){
 const args=process.argv.slice(2);
 const valid=args.length===1||(args.length===2&&args[1]==='--apply')||(args.length===3&&args[1]==='--staged'&&args[2]&&!args[2].startsWith('--'));
 if(!valid)throw Error('Usage: node scripts/photo_import.cjs FILE.json [--apply | --staged EDITORIAL.json]');
 if(args[1]==='--staged'){
  const staged=JSON.parse(fs.readFileSync(args[2],'utf8'));
  console.log(JSON.stringify({applied:false,staged:true,images:validateStagedManifest(JSON.parse(fs.readFileSync(args[0],'utf8')),staged)},null,2));
 }else console.log(JSON.stringify({applied:args[1]==='--apply',images:importPhotos(args[0],args[1]==='--apply')},null,2));
}
