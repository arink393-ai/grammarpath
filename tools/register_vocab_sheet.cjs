// Register an inspected atlas. Usage: node tools/register_vocab_sheet.cjs BATCH_ID IMAGE_PATH
// The generated source is converted to WebP, never removed. Call only after visual review.
const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..');
const [id,source]=process.argv.slice(2);const queue=JSON.parse(fs.readFileSync(path.join(root,'art/vocab/ceec/queue.json')));const batch=queue.find(b=>b.id===id);if(!batch||!source)throw Error('Expected known batch ID and inspected PNG path');
const bytes=fs.readFileSync(source);if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a')throw Error('Expected PNG');const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
const file=`art/vocab/ceec/${id}.webp`;const target=path.join(root,file);if(fs.existsSync(target))throw Error('Refusing to overwrite an existing different atlas');
require('node:child_process').execFileSync('cwebp',['-quiet','-q','78','-resize',String(Math.min(width,1280)),'0',source,'-o',target]);
fs.writeFileSync(path.join(root,`art/vocab/ceec/${id}-prompt.txt`),batch.prompt+'\n');
const catPath=path.join(root,'art/vocab/ceec/catalog.json');const cat=JSON.parse(fs.readFileSync(catPath));
for(let i=0;i<batch.words.length;i++){const word=batch.words[i],r=cat.words.find(w=>w.word===word);cat.assets[word]={file,status:'reviewed',alt:r.meaning,tile:[i%4,Math.floor(i/4),4,3],ratio:(width/4)/(height/3)};}
fs.writeFileSync(catPath,JSON.stringify(cat,null,2)+'\n');console.log('Registered',batch.words.length,'reviewed images');
