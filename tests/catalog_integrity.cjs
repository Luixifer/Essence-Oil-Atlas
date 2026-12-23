// Offline catalog integrity check (Node, no external dependencies).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=process.argv[2]||'app/src/main/assets';
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const clean=script.replace(/;render\(\);\s*$/,';');
assert.notEqual(clean,script,'Expected final render()');
const memory=new Map();
const ctx={document:{getElementById:()=>({}),addEventListener:()=>{}},window:{},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},console};
vm.createContext(ctx);
const d=vm.runInContext(clean+'\n;({oils,carriers,labels:labelInfo,families:botanicalFamilies,chemistry,chemistrySources,chemistrySampleContext,profileReferenceKeys,qualitativeChemistry,noPhoto:[...noPhoto],carrierSources,carrierLipids,carrierPhotoMatches,sources:SOURCES,academyModules,blendProfiles,perfumeNotes,catalogMatches,catalogRank,catalogFilterMatches,privateNoteCounts,favoriteCounts,noteWithUpdate,journalValid,journalMatch,journalCard,store,load,familyAtlas,familyMembers,familyScreen,relatedFamily,componentEntries,componentMembers,componentMatches,oilComponents,chemicalGlossary,componentRecords,componentRecordPanel,academyLessons,markLesson,lessonExample,expandedMonographs,monographFor,monographPanel,monographReferenceKeys,editorialReferenceKeys,readerSectionsFor,readerIndexEntries,readerQuickLinks,readerResumeInfo,validatedLastReading,validatedReadingBookmarks,readingBookmarkRecords,isReadingBookmarked,bookmarkButton,homeResumeCard,chapterSteps,atlasRecords,atlasMatches,atlasSnippet,evidencePanel,precautionExpansion,readerTextSnippet,deepMonographs,deepChaptersFor,deepReferenceKeys,longReadPanel,chapterPhotos,readingGalleries,sourceDirectoryRecords,sourceDirectoryMatches,sourceDirectoryPage,safetyScreen,collectionProfiles,readerAreaSections,readerAreaFor,readerAreaPanel,readerReadingFor,chapterMinutes,faqTopics,faqMatches,faqLink,profileHero,compareScreen,homeScreen,esc})',ctx);

// Independently validated long-form edition; the earlier review audit remains intact.
const deep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-118-lavanda.json'),'utf8'));
assert.equal(deep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(deep.profileId,'lavanda');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.lavanda)),deep.chapters);
assert.equal(deep.chapters.length,12);
assert.equal(new Set(deep.chapters.map(c=>c.id)).size,12);
assert.equal(deep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2197);
assert.equal(Object.keys(deep.sources).length,9);
const lavender=d.oils.find(o=>o.id==='lavanda'),deepPanel=d.longReadPanel(lavender);
assert.equal((deepPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
const art=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/lavanda-image-provenance.json'),'utf8'));
assert.equal(art.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(art.images).length,8);
assert.equal((deepPanel.match(/class="reading-photo"/g)||[]).length,8);
assert.equal((deepPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.doesNotMatch(deepPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(art.images)){
 assert.ok(deep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/lavanda/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.lavanda[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(deepPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(art.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.lavanda)),{botanica:['lavanda','espliego','lavandin','cantueso'],olfato:['bergamota','cedro','romero','geranio','incienso','vetiver']});
console.log('PASS: eight validated WebP chapter assets, accessible captions and two catalog galleries.');

assert.equal((deepPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(lavender).filter(x=>x[0]==='longread').length,1);
for(const c of deep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(deepPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(lavender).includes(key),key);
 }
}
for(const [key,value] of Object.entries(deep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('lavanda').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.match(deepPanel,/51 productos etiquetados/);
assert.match(deepPanel,/91 562 04 20/);
assert.match(deepPanel,/No se recomienda ingerir/);
assert.equal(d.longReadPanel(d.oils.find(o=>o.id==='lavandin')),'');
assert.equal(d.readerSectionsFor(d.oils.find(o=>o.id==='lavandin')).some(x=>x[0]==='longread'),false);
console.log('PASS: 12 long-form lavender chapters, 2197 words, nine new sources, linked directory and chapter navigation.');
// Second independent deep monograph: ensure no profile-specific chart or source is copied.
const teaDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-119-arbol-te.json'),'utf8'));
const teaArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/arbol-te-image-provenance.json'),'utf8'));
assert.equal(teaDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(teaDeep.profileId,'arbol-te');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs['arbol-te'])),teaDeep.chapters);
assert.equal(teaDeep.chapters.length,12);
assert.equal(new Set(teaDeep.chapters.map(c=>c.id)).size,12);
assert.equal(teaDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2315);
assert.equal(Object.keys(teaDeep.sources).length,8);
const teaOil=d.oils.find(o=>o.id==='arbol-te'),teaPanel=d.longReadPanel(teaOil);
assert.equal((teaPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((teaPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(teaOil).filter(x=>x[0]==='longread').length,1);
for(const c of teaDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(teaPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(teaOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(teaDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('árbol del té').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(teaArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(teaArt.images).length,7);
assert.equal((teaPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((teaPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((teaPanel.match(/class="reading-metrics"/g)||[]).length,3);
for(const [chapter,a] of Object.entries(teaArt.images)){
 assert.ok(teaDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/arbol-te/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos['arbol-te'][chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(teaPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(teaArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries['arbol-te'])),{botanica:['arbol-te','niaouli','cajeput','manuka'],olfato:['lavanda','limon','cipres','romero','cedro']});
assert.match(teaPanel,/46 artículos de ensayos analizados/);
assert.match(teaPanel,/37,41 %/);assert.match(teaPanel,/88/);assert.match(teaPanel,/91 562 04 20/);
assert.doesNotMatch(teaPanel,/51 productos etiquetados|Acetato de linalilo/);
assert.doesNotMatch(deepPanel,/Muestras auténticas conocidas|46 artículos de ensayos analizados/);
console.log('PASS: independent tea-tree chapters, 2315 words, eight sources, seven WebP images, profile-specific data and preserved lavender edition.');

// Third independent deep monograph and all editorial assets.
const mintDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-120-menta.json'),'utf8'));
const mintArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/menta-image-provenance.json'),'utf8'));
assert.equal(mintDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(mintDeep.profileId,'menta');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.menta)),mintDeep.chapters);
assert.equal(mintDeep.chapters.length,12);
assert.equal(new Set(mintDeep.chapters.map(c=>c.id)).size,12);
assert.equal(mintDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2564);
assert.equal(Object.keys(mintDeep.sources).length,9);
const mintOil=d.oils.find(o=>o.id==='menta'),mintPanel=d.longReadPanel(mintOil);
assert.equal((mintPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((mintPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(mintOil).filter(x=>x[0]==='longread').length,1);
for(const c of mintDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(mintPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(mintOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(mintDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('menta piperita').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(mintArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(mintArt.images).length,6);
assert.equal((mintPanel.match(/class="reading-photo"/g)||[]).length,6);
assert.equal((mintPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((mintPanel.match(/class="reading-metrics"/g)||[]).length,3);
assert.doesNotMatch(mintPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(mintArt.images)){
 assert.ok(mintDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/menta/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.menta[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(mintPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(mintArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.menta)),{botanica:['menta','hierbabuena','menta-acuatica','menta-campo','menta-silvestre'],olfato:['eucalipto','limon','bergamota','romero','cipres']});
assert.match(mintPanel,/29\/62 \(46,8 %\)/);
assert.match(mintPanel,/43,0 %/);assert.match(mintPanel,/53 %/);assert.match(mintPanel,/91 562 04 20/);
assert.match(mintPanel,/No se recomienda ingerir el aceite esencial del frasco/);
assert.doesNotMatch(mintPanel,/51 productos etiquetados|Muestras auténticas conocidas|46 artículos de ensayos analizados/);
for(const panel of [deepPanel,teaPanel])assert.doesNotMatch(panel,/Respuesta al dolor abdominal en el ensayo de Weerts|Muestras analizadas por Wang/);
console.log('PASS: independent peppermint chapters, 2564 words, nine sources, six WebP images, profile-specific data and preserved prior editions.');

// Fourth long-form edition, with separate juvenile and mature foliage photographs.
const eucDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-121-eucalipto.json'),'utf8'));
const eucArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/eucalipto-image-provenance.json'),'utf8'));
assert.equal(eucDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(eucDeep.profileId,'eucalipto');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.eucalipto)),eucDeep.chapters);
assert.equal(eucDeep.chapters.length,12);
assert.equal(new Set(eucDeep.chapters.map(c=>c.id)).size,12);
assert.equal(eucDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2603);
assert.equal(Object.keys(eucDeep.sources).length,8);
const eucOil=d.oils.find(o=>o.id==='eucalipto'),eucPanel=d.longReadPanel(eucOil);
assert.equal((eucPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((eucPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(eucOil).filter(x=>x[0]==='longread').length,1);
for(const c of eucDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(eucPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(eucOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(eucDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('eucalipto globulus').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(eucArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(eucArt.images).length,7);
assert.equal((eucPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((eucPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((eucPanel.match(/class="reading-metrics"/g)||[]).length,3);
assert.doesNotMatch(eucPanel,/Recreación generada por IA/);
assert.notEqual(eucArt.images.botanica.sha256,eucArt.images.madurez.sha256);
for(const [chapter,a] of Object.entries(eucArt.images)){
 assert.ok(eucDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/eucalipto/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.eucalipto[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(eucPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(eucArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.eucalipto)),{botanica:['eucalipto','eucalipto-radiata','eucalipto-smithii','eucalipto-polybractea','eucalipto-limon'],olfato:['menta','romero','cipres','pino-silvestre']});
assert.match(eucPanel,/Ensayo con cineol aislado/);
assert.match(eucPanel,/72,3 %/);assert.match(eucPanel,/8,96 %/);assert.match(eucPanel,/91 562 04 20/);
assert.match(eucPanel,/El aceite concentrado de eucalipto no debe ingerirse/);
assert.doesNotMatch(eucPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts/);
for(const panel of [deepPanel,teaPanel,mintPanel])assert.doesNotMatch(panel,/Ensayo con cineol aislado|Comparación de extracciones de hojas en Perú/);
console.log('PASS: independent eucalyptus chapters, 2603 words, eight sources, seven WebP images, profile-specific data and preserved prior editions.');

// Fifth long-form edition, with distinct preparations and chemical profiles.
const rozDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-122-romero.json'),'utf8'));
const rozArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/romero-image-provenance.json'),'utf8'));
assert.equal(rozDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(rozDeep.profileId,'romero');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.romero)),rozDeep.chapters);
assert.equal(rozDeep.chapters.length,12);
assert.equal(new Set(rozDeep.chapters.map(c=>c.id)).size,12);
assert.equal(rozDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2521);
assert.equal(Object.keys(rozDeep.sources).length,11);
const rozOil=d.oils.find(o=>o.id==='romero'),rozPanel=d.longReadPanel(rozOil);
assert.equal((rozPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((rozPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(rozOil).filter(x=>x[0]==='longread').length,1);
for(const c of rozDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(rozPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(rozOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(rozDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('romero').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(rozArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(rozArt.images).length,7);
assert.equal((rozPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((rozPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((rozPanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(rozPanel,/Recreación generada por IA/);
assert.ok(rozArt.images.preparaciones);
for(const [chapter,a] of Object.entries(rozArt.images)){
 assert.ok(rozDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/romero/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.romero[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(rozPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(rozArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.romero)),{botanica:['romero','salvia','salvia-espanola','tomillo','lavanda'],olfato:['eucalipto','menta','pino-silvestre','cipres','limon']});
assert.match(rozPanel,/Cinco agrupaciones de Satyal/);
assert.match(rozPanel,/48,0 %/);assert.match(rozPanel,/0,43 %/);assert.match(rozPanel,/91 562 04 20/);
assert.match(rozPanel,/No se recomienda ingerir el aceite esencial del frasco/);
assert.match(rozPanel,/no demuestra equivalencia ni no inferioridad clínica/);
assert.doesNotMatch(rozPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel])assert.doesNotMatch(panel,/Cinco agrupaciones de Satyal|Comparación en alopecia androgenética/);
console.log('PASS: independent rosemary chapters, 2521 words, eleven sources, seven WebP images, profile-specific data and preserved prior editions.');
// Sixth long-form edition: citrus extraction and safety distinctions.
const lemDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-123-limon.json'),'utf8'));
const lemArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/limon-image-provenance.json'),'utf8'));
assert.equal(lemDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(lemDeep.profileId,'limon');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.limon)),lemDeep.chapters);
assert.equal(lemDeep.chapters.length,12);
assert.equal(new Set(lemDeep.chapters.map(c=>c.id)).size,12);
assert.equal(lemDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2943);
assert.equal(Object.keys(lemDeep.sources).length,10);
const lemOil=d.oils.find(o=>o.id==='limon'),lemPanel=d.longReadPanel(lemOil);
assert.equal((lemPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((lemPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(lemOil).filter(x=>x[0]==='longread').length,1);
for(const c of lemDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(lemPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(lemOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(lemDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('limón').some(x=>x.key===key&&x.profileCount===(['lemKew','lemIndustry','lemExtraction','lemDerm'].includes(key)?2:1)),key);
}
assert.equal(lemArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(lemArt.images).length,7);
assert.equal((lemPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((lemPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((lemPanel.match(/class="reading-metrics"/g)||[]).length,3);
assert.doesNotMatch(lemPanel,/Recreación generada por IA/);
assert.ok(lemArt.images.preparaciones);
for(const [chapter,a] of Object.entries(lemArt.images)){
 assert.ok(lemDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/limon/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.limon[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(lemPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(lemArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.limon)),{botanica:['limon','lima','mandarina','naranja','bergamota'],olfato:['pomelo','naranja-amarga','hierba-limon','mirto-limon','eucalipto-limon']});
assert.match(lemPanel,/Muestra expresada y referencia farmacopéica/);
assert.match(lemPanel,/70,7 %/);
assert.match(lemPanel,/Extracción y evaluación de fototoxicidad/);
assert.match(lemPanel,/91 562 04 20/);
assert.match(lemPanel,/No se recomienda el consumo ni la aplicación sin diluir/);
assert.match(lemPanel,/No es una recomendación de uso en el embarazo/);
assert.doesNotMatch(lemPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel])assert.doesNotMatch(panel,/Muestra expresada y referencia farmacopéica|Ensayo de Yavari Kia et al/);
console.log('PASS: independent lemon chapters, 2943 words, ten sources, seven WebP images, profile-specific data and preserved prior editions.');

// Seventh long-form edition: photography, real source distinctions and phototoxicity.
const bergDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-124-bergamota.json'),'utf8'));
const bergArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/bergamota-image-provenance.json'),'utf8'));
assert.equal(bergDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(bergDeep.profileId,'bergamota');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.bergamota)),bergDeep.chapters);
assert.equal(bergDeep.chapters.length,12);
assert.equal(new Set(bergDeep.chapters.map(c=>c.id)).size,12);
assert.equal(bergDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2917);
assert.equal(Object.keys(bergDeep.sources).length,9);
const bergOil=d.oils.find(o=>o.id==='bergamota'),bergPanel=d.longReadPanel(bergOil);
assert.equal((bergPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((bergPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(bergOil).filter(x=>x[0]==='longread').length,1);
for(const c of bergDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(bergPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(bergOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(bergDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('bergamota').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(bergArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(bergArt.images).length,7);
assert.equal((bergPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((bergPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((bergPanel.match(/class="reading-metrics"/g)||[]).length,3);
assert.doesNotMatch(bergPanel,/Recreación generada por IA/);
assert.ok(bergArt.images.preparaciones);
for(const [chapter,a] of Object.entries(bergArt.images)){
 assert.ok(bergDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/bergamota/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.bergamota[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(bergPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(bergArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.bergamota)),{botanica:['bergamota','limon','naranja-amarga','mandarina','lima'],olfato:['neroli','petitgrain','lavanda','lavandin','naranja']});
assert.match(bergPanel,/Intervalos de composición recogidos por la EMA/);
assert.match(bergPanel,/23–35 %/);
assert.match(bergPanel,/Dos fracciones con relevancia analítica distinta/);
assert.match(bergPanel,/41 mujeres sanas/);
assert.match(bergPanel,/91 562 04 20/);
assert.match(bergPanel,/No se recomienda ingerir el aceite esencial del frasco ni aplicarlo sin diluir/);
assert.match(bergPanel,/no son necesariamente equivalentes entre proveedores/);
assert.doesNotMatch(bergPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel])assert.doesNotMatch(panel,/Intervalos de composición recogidos por la EMA|Estudio cruzado de Watanabe et al/);
for(const key of ['lemKew','lemIndustry','lemExtraction','lemDerm'])assert.ok(d.sourceDirectoryMatches('bergamota').some(x=>x.key===key&&x.profileCount===2),key);
console.log('PASS: independent bergamot chapters, 2917 words, nine sources, seven WebP images, shared references and preserved prior editions.');

// Eighth long-form edition: frankincense, resin identity and conservation.
const incDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-125-incienso.json'),'utf8'));
const incArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/incienso-image-provenance.json'),'utf8'));
assert.equal(incDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(incDeep.profileId,'incienso');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.incienso)),incDeep.chapters);
assert.equal(incDeep.chapters.length,12);
assert.equal(new Set(incDeep.chapters.map(c=>c.id)).size,12);
assert.equal(incDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2903);
assert.equal(Object.keys(incDeep.sources).length,9);
const incOil=d.oils.find(o=>o.id==='incienso'),incPanel=d.longReadPanel(incOil);
assert.equal((incPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((incPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(incOil).filter(x=>x[0]==='longread').length,1);
for(const c of incDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(incPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(incOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(incDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('incienso de Omán').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(incArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(incArt.images).length,7);
assert.equal((incPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((incPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((incPanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(incPanel,/Recreación generada por IA/);
assert.ok(incArt.images.preparaciones);
for(const [chapter,a] of Object.entries(incArt.images)){
 assert.ok(incDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/incienso/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.incienso[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(incPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(incArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.incienso)),{botanica:['incienso','incienso-india','incienso-frereana','incienso-papyrifera','mirra'],olfato:['elemi','copaiba-langsdorffii','cedro','pino-silvestre','cipres']});
assert.match(incPanel,/Rendimientos de cuatro destilados estudiados en 2021/);
assert.match(incPanel,/9,7 %/);
assert.match(incPanel,/71,44 %/);
assert.match(incPanel,/Área cromatográfica relativa sin corregir/);
assert.match(incPanel,/Por debajo del límite de cuantificación/);
assert.match(incPanel,/3\.465 km²/);
assert.match(incPanel,/97 %/);
assert.match(incPanel,/91 562 04 20/);
assert.match(incPanel,/no se recomienda ingerirlo ni aplicarlo sin diluir/);
assert.doesNotMatch(incPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica|Intervalos de composición recogidos por la EMA/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel])assert.doesNotMatch(panel,/Perfil GC-FID de la muestra omaní número 1|Evaluación de Boswellia sacra en Omán/);
console.log('PASS: independent frankincense chapters, 2903 words, nine sources, seven WebP images, distinct resin fractions and preserved prior editions.');

// Ninth long-form edition: German chamomile, botanical identity and preparation differences.
const chamDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-126-manzanilla-alemana.json'),'utf8'));
const chamArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/manzanilla-alemana-image-provenance.json'),'utf8'));
assert.equal(chamDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(chamDeep.profileId,'manzanilla-alemana');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs['manzanilla-alemana'])),chamDeep.chapters);
assert.equal(chamDeep.chapters.length,12);
assert.equal(new Set(chamDeep.chapters.map(c=>c.id)).size,12);
assert.equal(chamDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2918);
assert.equal(Object.keys(chamDeep.sources).length,9);
const chamOil=d.oils.find(o=>o.id==='manzanilla-alemana'),chamPanel=d.longReadPanel(chamOil);
assert.equal((chamPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((chamPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(chamOil).filter(x=>x[0]==='longread').length,1);
for(const c of chamDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(chamPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(chamOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(chamDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('manzanilla alemana').some(x=>x.key===key&&x.profileCount===(['chamNybg','chamWisconsin'].includes(key)?2:1)),key);
}
assert.equal(chamArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(chamArt.images).length,7);
assert.equal((chamPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((chamPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((chamPanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(chamPanel,/Recreación generada por IA/);
assert.ok(chamArt.images.preparaciones);
for(const [chapter,a] of Object.entries(chamArt.images)){
 assert.ok(chamDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/manzanilla-alemana/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos['manzanilla-alemana'][chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(chamPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(chamArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries['manzanilla-alemana'])),{botanica:['manzanilla-alemana','manzanilla','helicriso','tanaceto-azul','tagetes-minuta'],olfato:['lavanda','geranio','helicriso-madagascar','lavandin','neroli']});
assert.match(chamPanel,/Dos manzanillas, dos identidades botánicas/);
assert.match(chamPanel,/receptáculo hueco/);
assert.match(chamPanel,/receptáculo macizo/);
assert.match(chamPanel,/0,7–15,3 %/);
assert.match(chamPanel,/3,1–56,0 %/);
assert.match(chamPanel,/Extracto oral, no aceite esencial/);
assert.match(chamPanel,/pruebas obtenidas de ensayos clínicos son insuficientes/);
assert.match(chamPanel,/91 562 04 20/);
assert.match(chamPanel,/no se recomienda ingerirlo ni aplicarlo sin diluir/);
assert.ok(chamArt.images.diferencias);
assert.doesNotMatch(chamPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica|Intervalos de composición recogidos por la EMA|Perfil GC-FID de la muestra omaní número 1/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel])assert.doesNotMatch(panel,/Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam/);
assert.notDeepEqual(d.deepChaptersFor(d.oils.find(o=>o.id==='manzanilla')),d.deepChaptersFor(chamOil));
console.log('PASS: independent German chamomile chapters, 2918 words, nine sources, seven WebP images, distinct Roman chamomile profile and preserved prior editions.');

// Tenth long-form edition: Roman chamomile, horticulture, independent composition and quality.
const romChamDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-127-manzanilla.json'),'utf8'));
const romChamArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/manzanilla-image-provenance.json'),'utf8'));
assert.equal(romChamDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(romChamDeep.profileId,'manzanilla');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.manzanilla)),romChamDeep.chapters);
assert.equal(romChamDeep.chapters.length,12);
assert.equal(new Set(romChamDeep.chapters.map(c=>c.id)).size,12);
assert.equal(romChamDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2897);
assert.equal(Object.keys(romChamDeep.sources).length,10);
const romChamOil=d.oils.find(o=>o.id==='manzanilla'),romChamPanel=d.longReadPanel(romChamOil);
assert.equal((romChamPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((romChamPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(romChamOil).filter(x=>x[0]==='longread').length,1);
for(const c of romChamDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(romChamPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(romChamOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(romChamDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('manzanilla romana').some(x=>x.key===key&&x.profileCount===(key==='romPoison'?2:1)),key);
}
assert.equal(romChamArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(romChamArt.images).length,7);
assert.equal((romChamPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((romChamPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((romChamPanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(romChamPanel,/Recreación generada por IA/);
assert.ok(romChamArt.images.preparaciones);
for(const [chapter,a] of Object.entries(romChamArt.images)){
 assert.ok(romChamDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/manzanilla/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.manzanilla[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(romChamPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(romChamArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.manzanilla)),{botanica:['manzanilla','manzanilla-alemana','helicriso','tanaceto-azul','tagetes-minuta'],olfato:['lavanda','geranio','neroli','lavandin','helicriso-madagascar']});
assert.match(romChamPanel,/0,22 %/);
assert.match(romChamPanel,/0,80 %/);
assert.match(romChamPanel,/53,5 %/);
assert.match(romChamPanel,/ISO 24600:2025/);
assert.match(romChamPanel,/Texto integral de la norma/);
assert.match(romChamPanel,/No incluido/);
assert.match(romChamPanel,/91 562 04 20/);
assert.match(romChamPanel,/no se recomienda ingerirlo ni aplicarlo sin diluir/);
assert.notDeepEqual(d.deepChaptersFor(romChamOil),d.deepChaptersFor(chamOil));
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(romChamOil))),romChamDeep.chapters);
assert.doesNotMatch(romChamPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica|Intervalos de composición recogidos por la EMA|Perfil GC-FID de la muestra omaní número 1|Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel])assert.doesNotMatch(panel,/Cuatro ésteres de la muestra eslovaca|Rendimiento de aceite según la fase de crecimiento/);
console.log('PASS: independent Roman chamomile chapters, 2897 words, ten sources, seven WebP images, distinct German chamomile profile and preserved prior editions.');

// Eleventh long-form edition: ylang-ylang, fractions, chemistry and evidence.
const ylangDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-128-ylang-ylang.json'),'utf8'));
const ylangArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/ylang-ylang-image-provenance.json'),'utf8'));
assert.equal(ylangDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(ylangDeep.profileId,'ylang-ylang');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs['ylang-ylang'])),ylangDeep.chapters);
assert.equal(ylangDeep.chapters.length,12);
assert.equal(new Set(ylangDeep.chapters.map(c=>c.id)).size,12);
assert.equal(ylangDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2901);
assert.equal(Object.keys(ylangDeep.sources).length,11);
const ylangOil=d.oils.find(o=>o.id==='ylang-ylang'),ylangPanel=d.longReadPanel(ylangOil);
assert.equal((ylangPanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((ylangPanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(ylangOil).filter(x=>x[0]==='longread').length,1);
for(const c of ylangDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(ylangPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(ylangOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(ylangDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('ylang-ylang').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(ylangArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(ylangArt.images).length,7);
assert.equal((ylangPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((ylangPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((ylangPanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(ylangPanel,/Recreación generada por IA/);
assert.ok(ylangArt.images.fracciones);
for(const [chapter,a] of Object.entries(ylangArt.images)){
 assert.ok(ylangDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/ylang-ylang/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos['ylang-ylang'][chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(ylangPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(ylangArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries['ylang-ylang'])),{botanica:['ylang-ylang','neroli','rosa-damasco','geranio','palmarosa'],olfato:['neroli','rosa-damasco','palmarosa','lavanda','geranio']});
assert.match(ylangPanel,/27,48 %/);
assert.match(ylangPanel,/0,07 %/);
assert.match(ylangPanel,/8,95 %/);
assert.match(ylangPanel,/ISO 3063:2004/);
assert.match(ylangPanel,/ISO 3523:2002/);
assert.match(ylangPanel,/24 participantes/);
assert.match(ylangPanel,/40 participantes/);
assert.match(ylangPanel,/91 562 04 20/);
assert.match(ylangPanel,/no se recomienda ingerirlo ni aplicarlo sin diluir/);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(ylangOil))),ylangDeep.chapters);
assert.doesNotMatch(ylangPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica|Intervalos de composición recogidos por la EMA|Perfil GC-FID de la muestra omaní número 1|Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam|Cuatro ésteres de la muestra eslovaca/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel])assert.doesNotMatch(panel,/Brokl et al\. \(2013\) · fracción 1 frente a fracción 4|Denominaciones habituales de ylang-ylang/);
console.log('PASS: independent ylang-ylang chapters, 2901 words, eleven sources, seven WebP images, fractions and preserved prior editions.');

// Twelfth long-form edition: Damask rose, yield, extraction, chemistry and evidence.
const roseDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-129-rosa-damasco.json'),'utf8'));
const roseArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/rosa-damasco-image-provenance.json'),'utf8'));
assert.equal(roseDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(roseDeep.profileId,'rosa-damasco');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs['rosa-damasco'])),roseDeep.chapters);
assert.equal(roseDeep.chapters.length,12);
assert.equal(new Set(roseDeep.chapters.map(c=>c.id)).size,12);
assert.equal(roseDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,2925);
assert.equal(Object.keys(roseDeep.sources).length,13);
const roseOil=d.oils.find(o=>o.id==='rosa-damasco'),rosePanel=d.longReadPanel(roseOil);
assert.equal((rosePanel.match(/data-editorial-part="reading-/g)||[]).length,12);
assert.equal((rosePanel.match(/data-jump="reading-/g)||[]).length,12);
assert.equal(d.readerSectionsFor(roseOil).filter(x=>x[0]==='longread').length,1);
for(const c of roseDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(rosePanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(roseOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(roseDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('rosa de Damasco').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(roseArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(roseArt.images).length,7);
assert.equal((rosePanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((rosePanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((rosePanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(rosePanel,/Recreación generada por IA/);
assert.ok(roseArt.images.preparaciones);
for(const [chapter,a] of Object.entries(roseArt.images)){
 assert.ok(roseDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/rosa-damasco/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos['rosa-damasco'][chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(rosePanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(roseArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries['rosa-damasco'])),{botanica:['rosa-damasco','geranio','palmarosa','neroli','ylang-ylang'],olfato:['geranio','palmarosa','neroli','ylang-ylang','lavanda']});
assert.match(rosePanel,/3.500 kg/);
assert.match(rosePanel,/3,5 kg de flor por 1 g de aceite/);
assert.match(rosePanel,/15,9–35,3 %/);
assert.match(rosePanel,/ISO 9842:2024/);
assert.match(rosePanel,/Muy baja a moderada/);
assert.match(rosePanel,/no la proporción del líquido total/);
assert.match(rosePanel,/91 562 04 20/);
assert.match(rosePanel,/no se recomienda ingerirlo ni aplicarlo sin diluir/);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(roseOil))),roseDeep.chapters);
assert.doesNotMatch(rosePanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica|Intervalos de composición recogidos por la EMA|Perfil GC-FID de la muestra omaní número 1|Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam|Cuatro ésteres de la muestra eslovaca|Denominaciones habituales de ylang-ylang/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel])assert.doesNotMatch(panel,/La escala de la cosecha según el expediente búlgaro|Intervalos de aceites Noorjahan/);
console.log('PASS: independent Damask rose chapters, 2925 words, thirteen sources, seven WebP images, distinct preparation types and preserved prior editions.');

// Thirteenth long-form edition: neroli, organs, yield, chemistry and clinical limits.
const nerDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-130-neroli.json'),'utf8'));
const nerArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/neroli-image-provenance.json'),'utf8'));
assert.equal(nerDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(nerDeep.profileId,'neroli');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.neroli)),nerDeep.chapters);
assert.equal(nerDeep.chapters.length,13);
assert.equal(new Set(nerDeep.chapters.map(c=>c.id)).size,13);
assert.equal(nerDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,3192);
assert.equal(Object.keys(nerDeep.sources).length,11);
const nerOil=d.oils.find(o=>o.id==='neroli'),nerPanel=d.longReadPanel(nerOil);
assert.equal((nerPanel.match(/data-editorial-part="reading-/g)||[]).length,13);
assert.equal((nerPanel.match(/data-jump="reading-/g)||[]).length,13);
assert.equal(d.readerSectionsFor(nerOil).filter(x=>x[0]==='longread').length,1);
for(const c of nerDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(nerPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){
  assert.ok(d.sources[key]?.[1].startsWith('https://'),key);
  assert.ok(d.editorialReferenceKeys(nerOil).includes(key),key);
 }
}
for(const [key,value] of Object.entries(nerDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('neroli').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(nerArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(nerArt.images).length,7);
assert.equal((nerPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((nerPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((nerPanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(nerPanel,/Recreación generada por IA/);
assert.ok(nerArt.images.preparaciones);
for(const [chapter,a] of Object.entries(nerArt.images)){
 assert.ok(nerDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/neroli/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.neroli[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(nerPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(nerArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.neroli)),{botanica:['neroli','petitgrain','naranja-amarga','naranja','mandarina'],olfato:['rosa-damasco','ylang-ylang','bergamota','petitgrain','lavanda']});
assert.match(nerPanel,/0,12 mL\/100 g/);
assert.match(nerPanel,/Linalool 29,14 % · limoneno 12,04 %/);
assert.match(nerPanel,/Linalool 0,76 % · limoneno 94,67 %/);
assert.match(nerPanel,/Linalool 58,21 % · limoneno 0,53 %/);
assert.match(nerPanel,/ISO 3517:2012/);
assert.match(nerPanel,/Sin diferencias significativas entre grupos/);
assert.match(nerPanel,/91 562 04 20/);
assert.match(nerPanel,/no se recomienda ingerirlo ni aplicarlo sin diluir/);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(nerOil))),nerDeep.chapters);
assert.doesNotMatch(nerPanel,/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica|Intervalos de composición recogidos por la EMA|Perfil GC-FID de la muestra omaní número 1|Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam|Cuatro ésteres de la muestra eslovaca|Denominaciones habituales de ylang-ylang|Intervalos de aceites Noorjahan/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel,rosePanel])assert.doesNotMatch(panel,/Sarrou et al\. \(2013\) · cuatro órganos, dos componentes|Rendimientos de hidrodestilación en el estudio griego/);
console.log('PASS: independent neroli chapters, 3192 words, eleven sources, seven WebP images, distinct organs and preserved prior editions.');

// Fourteenth long-form edition: rose geranium identity, cultivation, chemistry and evidence.
const gerDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-131-geranio.json'),'utf8'));
const gerArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/geranio-image-provenance.json'),'utf8'));
assert.equal(gerDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(gerDeep.profileId,'geranio');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.geranio)),gerDeep.chapters);
assert.equal(gerDeep.chapters.length,13);
assert.equal(new Set(gerDeep.chapters.map(c=>c.id)).size,13);
assert.equal(gerDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,3265);
assert.equal(Object.keys(gerDeep.sources).length,16);
const gerOil=d.oils.find(o=>o.id==='geranio'),gerPanel=d.longReadPanel(gerOil);
assert.equal((gerPanel.match(/data-editorial-part="reading-/g)||[]).length,13);
assert.equal((gerPanel.match(/data-jump="reading-/g)||[]).length,13);
assert.equal(d.readerSectionsFor(gerOil).filter(x=>x[0]==='longread').length,1);
for(const c of gerDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(gerPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){assert.ok(d.sources[key]?.[1].startsWith('https://'),key);assert.ok(d.editorialReferenceKeys(gerOil).includes(key),key);}
}
for(const [key,value] of Object.entries(gerDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 // Palmarosa shares chemistry and allergens; vetiver shares the allergen opinion.
 const sharedWithPalmarosa=['geraniumAllergens','geraniumHsouna2012'].includes(key);
 const expectedProfiles=key==='geraniumAllergens'?3:sharedWithPalmarosa?2:1;
 assert.ok(d.sourceDirectoryMatches('geranio').some(x=>x.key===key&&x.profileCount===expectedProfiles),key);
 if(sharedWithPalmarosa){
  assert.ok(d.editorialReferenceKeys(d.oils.find(o=>o.id==='palmarosa')).includes(key),key);
  assert.ok(d.sourceDirectoryMatches('palmarosa').some(x=>x.key===key&&x.profileCount===expectedProfiles),key);
 }
 if(key==='geraniumAllergens'){
  assert.ok(d.editorialReferenceKeys(d.oils.find(o=>o.id==='vetiver')).includes(key),key);
  assert.ok(d.sourceDirectoryMatches('vetiver').some(x=>x.key===key&&x.profileCount===3),key);
 }
}
assert.equal(gerArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(gerArt.images).length,7);
assert.equal((gerPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((gerPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((gerPanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(gerPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(gerArt.images)){
 assert.ok(gerDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/geranio/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.geranio[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(gerPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(gerArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.geranio)),{"botanica":["geranio","rosa-damasco","palmarosa","neroli","ylang-ylang"],"olfato":["rosa-damasco","palmarosa","neroli","lavanda","ylang-ylang"]});
for(const term of ['Pelargonium Rosat Group','1,40 mL/planta','100,2 mL/100 kg','27,53 %','51,0–63,4 %','56,75 → 52,73','ISO 4731:2012','91 562 04 20','No fue posible'])assert.ok(gerPanel.includes(term),term);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(gerOil))),gerDeep.chapters);
assert.doesNotMatch(gerPanel,/Sarrou et al\. \(2013\) · cuatro órganos, dos componentes|Intervalos de aceites Noorjahan/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel,rosePanel,nerPanel])assert.doesNotMatch(panel,/Kholiya et al\. \(2025\) · humedad del suelo y rendimiento|Rashidi Fakari et al\. \(2015\) · puntuaciones de ansiedad de estado/);
console.log('PASS: independent geranium chapters, 3265 words, 16 sources, seven WebP images, distinct cultivars and preserved prior editions.');

// Fifteenth long-form edition: palmarosa, grass identity, harvest and organ chemistry.
const palDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-132-palmarosa.json'),'utf8'));
const palArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/palmarosa-image-provenance.json'),'utf8'));
assert.equal(palDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(palDeep.profileId,'palmarosa');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.palmarosa)),palDeep.chapters);
assert.equal(palDeep.chapters.length,13);
assert.equal(new Set(palDeep.chapters.map(c=>c.id)).size,13);
assert.equal(palDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,3123);
assert.equal(Object.keys(palDeep.sources).length,16);
const palOil=d.oils.find(o=>o.id==='palmarosa'),palPanel=d.longReadPanel(palOil);
assert.equal((palPanel.match(/data-editorial-part="reading-/g)||[]).length,13);
assert.equal((palPanel.match(/data-jump="reading-/g)||[]).length,13);
assert.equal(d.readerSectionsFor(palOil).filter(x=>x[0]==='longread').length,1);
for(const c of palDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(palPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){assert.ok(d.sources[key]?.[1].startsWith('https://'),key);assert.ok(d.editorialReferenceKeys(palOil).includes(key),key);}
}
for(const [key,value] of Object.entries(palDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('palmarosa').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(palArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(palArt.images).length,7);
assert.equal((palPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((palPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((palPanel.match(/class="reading-metrics"/g)||[]).length,4);
assert.doesNotMatch(palPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(palArt.images)){
 assert.ok(palDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/palmarosa/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.palmarosa[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(palPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(palArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.palmarosa)),{"botanica":["palmarosa","hierba-limon","hierba-limon-india","citronela","citronela-ceilan"],"olfato":["geranio","rosa-damasco","neroli","ylang-ylang","lavanda"]});
for(const term of ['ISO 4727:2021','0,85–2,72 %','63,88–90,59 %','87,9 / 76,6 %','53,1 / 36,1 %','86,2 %','parece estar intercambiada','91 562 04 20'])assert.ok(palPanel.includes(term),term);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(palOil))),palDeep.chapters);
assert.doesNotMatch(palPanel,/Sarrou et al\. \(2013\) · cuatro órganos, dos componentes|Kholiya et al\. \(2025\) · humedad del suelo y rendimiento/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel,rosePanel,nerPanel,gerPanel])assert.doesNotMatch(panel,/Smitha y Rana \(2015\) · desarrollo de la palmarosa|Dangol et al\. \(2023\) · distribución quiral del linalool/);
console.log('PASS: independent palmarosa chapters, 3123 words, 16 sources, seven WebP images, grass identity and organ-specific chemistry and preserved prior editions.');

// Sixteenth long-form edition: patchouli leaves, internal glands, drying and organ chemistry.
const patDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-133-pachuli.json'),'utf8'));
const patArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/pachuli-image-provenance.json'),'utf8'));
assert.equal(patDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(patDeep.profileId,'pachuli');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.pachuli)),patDeep.chapters);
assert.equal(patDeep.chapters.length,13);
assert.equal(new Set(patDeep.chapters.map(c=>c.id)).size,13);
assert.equal(patDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,3450);
assert.equal(Object.keys(patDeep.sources).length,20);
const patOil=d.oils.find(o=>o.id==='pachuli'),patPanel=d.longReadPanel(patOil);
assert.equal((patPanel.match(/data-editorial-part="reading-/g)||[]).length,13);
assert.equal((patPanel.match(/data-jump="reading-/g)||[]).length,13);
assert.equal(d.readerSectionsFor(patOil).filter(x=>x[0]==='longread').length,1);
for(const c of patDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(patPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){assert.ok(d.sources[key]?.[1].startsWith('https://'),key);assert.ok(d.editorialReferenceKeys(patOil).includes(key),key);}
}
for(const [key,value] of Object.entries(patDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('pachuli').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(patArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(patArt.images).length,7);
assert.equal((patPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((patPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((patPanel.match(/class="reading-metrics"/g)||[]).length,5);
assert.doesNotMatch(patPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(patArt.images)){
 assert.ok(patDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/pachuli/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.pachuli[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(patPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(patArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.pachuli)),{"botanica":["pachuli","menta","salvia-esclarea","albahaca","lavanda"],"olfato":["vetiver","sandalo","cedro","incienso","mirra"]});
for(const term of ['ISO 3757:2002','135–150 días','17,08 / 0,85 %','30,99 / 21,31 %','70,2 %','33,52–34,53 %','Sin diferencias significativas','91 562 04 20','glándulas internas'])assert.ok(patPanel.includes(term),term);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(patOil))),patDeep.chapters);
assert.doesNotMatch(patPanel,/Smitha y Rana \(2015\) · desarrollo de la palmarosa|Kholiya et al\. \(2025\) · humedad del suelo y rendimiento/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel,rosePanel,nerPanel,gerPanel,palPanel])assert.doesNotMatch(panel,/Tripathi y Hazarika \(2014\) · resultado agronómico|EFSA \(2025\) · cinco lotes de un aditivo para piensos/);
console.log('PASS: independent patchouli chapters, 3450 words, 20 sources, seven WebP images, internal glands and organ-specific chemistry and preserved prior editions.');

// Seventeenth long-form edition: vetiver roots, microbiota, field conservation and fragrance chemistry.
const vetDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-134-vetiver.json'),'utf8'));
const vetArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/vetiver-image-provenance.json'),'utf8'));
assert.equal(vetDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(vetDeep.profileId,'vetiver');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.vetiver)),vetDeep.chapters);
assert.equal(vetDeep.chapters.length,13);
assert.equal(new Set(vetDeep.chapters.map(c=>c.id)).size,13);
assert.equal(vetDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,3301);
assert.equal(Object.keys(vetDeep.sources).length,21);
const vetOil=d.oils.find(o=>o.id==='vetiver'),vetPanel=d.longReadPanel(vetOil);
assert.equal((vetPanel.match(/data-editorial-part="reading-/g)||[]).length,13);
assert.equal((vetPanel.match(/data-jump="reading-/g)||[]).length,13);
assert.equal(d.readerSectionsFor(vetOil).filter(x=>x[0]==='longread').length,1);
for(const c of vetDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(vetPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){assert.ok(d.sources[key]?.[1].startsWith('https://'),key);assert.ok(d.editorialReferenceKeys(vetOil).includes(key),key);}
}
for(const [key,value] of Object.entries(vetDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('vetiver').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(vetArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(vetArt.images).length,7);
assert.equal((vetPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((vetPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((vetPanel.match(/class="reading-metrics"/g)||[]).length,6);
assert.doesNotMatch(vetPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(vetArt.images)){
 assert.ok(vetDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/vetiver/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.vetiver[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(vetPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(vetArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.vetiver)),{"botanica":["vetiver","palmarosa","hierba-limon","hierba-limon-india","citronela"],"olfato":["pachuli","sandalo","cedro","angelica-raiz","incienso"]});
for(const term of ['ISO 4716:2013','0,02 %','0,35 %','0,65–1,45 %','3,4–13,7 %','8,4–13,3 %','29 picogramos','4 de 8','1 de 200','91 562 04 20'])assert.ok(vetPanel.includes(term),term);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(vetOil))),vetDeep.chapters);
assert.doesNotMatch(vetPanel,/Tripathi y Hazarika \(2014\) · resultado agronómico|EFSA \(2025\) · cinco lotes de un aditivo para piensos/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel,rosePanel,nerPanel,gerPanel,palPanel,patPanel])assert.doesNotMatch(panel,/Adams et al\. \(2004\) · comparación experimental|Schripsema et al\. \(2022\) · ocho aceites comerciales/);
console.log('PASS: independent vetiver chapters, 3301 words, 21 sources, seven WebP images, six contextual tables and preserved prior editions.');

// Eighteenth long-form edition: sandalwood host ecology, heartwood and fragrance chemistry.
const sandDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-135-sandalo.json'),'utf8'));
const sandArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/sandalo-image-provenance.json'),'utf8'));
assert.equal(sandDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(sandDeep.profileId,'sandalo');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.sandalo)),sandDeep.chapters);
assert.equal(sandDeep.chapters.length,13);
assert.equal(new Set(sandDeep.chapters.map(c=>c.id)).size,13);
assert.equal(sandDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,3385);
assert.equal(Object.keys(sandDeep.sources).length,18);
const sandOil=d.oils.find(o=>o.id==='sandalo'),sandPanel=d.longReadPanel(sandOil);
assert.equal((sandPanel.match(/data-editorial-part="reading-/g)||[]).length,13);
assert.equal((sandPanel.match(/data-jump="reading-/g)||[]).length,13);
assert.equal(d.readerSectionsFor(sandOil).filter(x=>x[0]==='longread').length,1);
for(const c of sandDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(sandPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){assert.ok(d.sources[key]?.[1].startsWith('https://'),key);assert.ok(d.editorialReferenceKeys(sandOil).includes(key),key);}
}
for(const [key,value] of Object.entries(sandDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('sandalo').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(sandArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(sandArt.images).length,7);
assert.equal((sandPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((sandPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((sandPanel.match(/class="reading-metrics"/g)||[]).length,7);
assert.doesNotMatch(sandPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(sandArt.images)){
 assert.ok(sandDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/sandalo/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.sandalo[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(sandPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(sandArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.sandalo)),{"botanica":["sandalo","sandalo-australiano","amyris","cedro","palo-santo"],"olfato":["vetiver","pachuli","incienso","mirra","rosa-damasco"]});
for(const term of ['ISO 3518:2025','ISO 22769:2022','5,8 kg','43,7 kg','6,2 %','2,9 %','54,0 / 38,1 %','1,6 / 25,4 %','34 intervenciones','0 de 6','1,5 %','91 562 04 20','SaCYP736A167','haustorios'])assert.ok(sandPanel.includes(term),term);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(sandOil))),sandDeep.chapters);
assert.doesNotMatch(sandPanel,/Adams et al\. \(2004\) · comparación experimental|Schripsema et al\. \(2022\) · ocho aceites comerciales/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel,rosePanel,nerPanel,gerPanel,palPanel,patPanel,vetPanel])assert.doesNotMatch(panel,/Kununurra \(2012\) · 32 árboles de 16 años|Kucharska et al\. \(2021\) · seis aceites comerciales/);
console.log('PASS: independent sandalwood chapters, 3385 words, 18 new sources, seven WebP images, seven contextual tables and preserved prior editions.');

// Nineteenth long-form edition: Atlas cedar botany, forest conservation, and olfactometry.
const atlDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-136-cedro.json'),'utf8'));
const atlArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/cedro-image-provenance.json'),'utf8'));
assert.equal(atlDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(atlDeep.profileId,'cedro');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs.cedro)),atlDeep.chapters);
assert.equal(atlDeep.chapters.length,13);
assert.equal(new Set(atlDeep.chapters.map(c=>c.id)).size,13);
assert.equal(atlDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,3485);
assert.equal(Object.keys(atlDeep.sources).length,14);
const atlOil=d.oils.find(o=>o.id==='cedro'),atlPanel=d.longReadPanel(atlOil);
assert.equal((atlPanel.match(/data-editorial-part="reading-/g)||[]).length,13);
assert.equal((atlPanel.match(/data-jump="reading-/g)||[]).length,13);
assert.equal(d.readerSectionsFor(atlOil).filter(x=>x[0]==='longread').length,1);
for(const c of atlDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(atlPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){assert.ok(d.sources[key]?.[1].startsWith('https://'),key);assert.ok(d.editorialReferenceKeys(atlOil).includes(key),key);}
}
for(const [key,value] of Object.entries(atlDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('cedro').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(atlArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(atlArt.images).length,7);
assert.equal((atlPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((atlPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((atlPanel.match(/class="reading-metrics"/g)||[]).length,7);
assert.doesNotMatch(atlPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(atlArt.images)){
 assert.ok(atlDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/cedro/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.cedro[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(atlPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(atlArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.cedro)),{"botanica":["cedro","cedro-himalaya","cedro-libano","cedro-virginia","cedro-texas"],"olfato":["sandalo","vetiver","pachuli","cipres","incienso"]});
for(const term of ["2,5–2,6 mL/100 g","7,4–16,4 %","40,19 %","10,49 %","32","4-acetil-1-metilciclohexeno","19 de 43 (44 %)","6 de 41 (15 %)","ISO 4724:2004","ISO 4725:2004","En Peligro","91 562 04 20"])assert.ok(atlPanel.includes(term),term);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(atlOil))),atlDeep.chapters);
assert.doesNotMatch(atlPanel,/Kununurra \(2012\) · 32 árboles de 16 años|Carnarvon \(2023\)/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel,rosePanel,nerPanel,gerPanel,palPanel,patPanel,vetPanel,sandPanel])assert.doesNotMatch(panel,/Uehara et al. \(2017\) · olfatometría|Linares et al. \(2011\) · sensibilidad/);
console.log('PASS: independent Atlas cedar chapters, 3485 words, 14 new sources, seven WebP images, seven contextual tables and preserved prior editions.');

// Twentieth long-form edition: sweet orange fruit anatomy, peel oil recovery and authenticity.
const oraDeep=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/premium-137-naranja.json'),'utf8'));
const oraArt=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/naranja-image-provenance.json'),'utf8'));
assert.equal(oraDeep.status,'editorial-draft-not-professionally-reviewed');
assert.equal(oraDeep.profileId,'naranja');
assert.deepEqual(JSON.parse(JSON.stringify(d.deepMonographs)),{lavanda:deep.chapters,'arbol-te':teaDeep.chapters,menta:mintDeep.chapters,eucalipto:eucDeep.chapters,romero:rozDeep.chapters,limon:lemDeep.chapters,bergamota:bergDeep.chapters,incienso:incDeep.chapters,'manzanilla-alemana':chamDeep.chapters,manzanilla:romChamDeep.chapters,'ylang-ylang':ylangDeep.chapters,'rosa-damasco':roseDeep.chapters,neroli:nerDeep.chapters,geranio:gerDeep.chapters,palmarosa:palDeep.chapters,pachuli:patDeep.chapters,vetiver:vetDeep.chapters,sandalo:sandDeep.chapters,cedro:atlDeep.chapters,naranja:oraDeep.chapters});
assert.equal(oraDeep.chapters.length,13);
assert.equal(new Set(oraDeep.chapters.map(c=>c.id)).size,13);
assert.equal(oraDeep.chapters.flatMap(c=>c.paragraphs).join(' ').split(/\s+/).length,3367);
assert.equal(Object.keys(oraDeep.sources).length,18);
const oraOil=d.oils.find(o=>o.id==='naranja'),oraPanel=d.longReadPanel(oraOil);
assert.equal((oraPanel.match(/data-editorial-part="reading-/g)||[]).length,13);
assert.equal((oraPanel.match(/data-jump="reading-/g)||[]).length,13);
assert.equal(d.readerSectionsFor(oraOil).filter(x=>x[0]==='longread').length,1);
for(const c of oraDeep.chapters){
 assert.ok(c.title.length>12&&c.paragraphs.length>=3&&c.sources.length>=2);
 assert.ok(oraPanel.includes('id="reading-'+c.id+'"'));
 for(const paragraph of c.paragraphs)assert.ok(paragraph.length>100);
 for(const key of c.sources){assert.ok(d.sources[key]?.[1].startsWith('https://'),key);assert.ok(d.editorialReferenceKeys(oraOil).includes(key),key);}
}
for(const [key,value] of Object.entries(oraDeep.sources)){
 assert.deepEqual(JSON.parse(JSON.stringify(d.sources[key])),value);
 assert.ok(d.sourceDirectoryMatches('naranja').some(x=>x.key===key&&x.profileCount===1),key);
}
assert.equal(oraArt.status,'ai-generated-editorial-recreations');
assert.equal(Object.keys(oraArt.images).length,7);
assert.equal((oraPanel.match(/class="reading-photo"/g)||[]).length,7);
assert.equal((oraPanel.match(/class="reading-gallery"/g)||[]).length,2);
assert.equal((oraPanel.match(/class="reading-metrics"/g)||[]).length,7);
assert.doesNotMatch(oraPanel,/Recreación generada por IA/);
for(const [chapter,a] of Object.entries(oraArt.images)){
 assert.ok(oraDeep.chapters.some(c=>c.id===chapter));
 assert.ok(a.path.startsWith('photos/editorial/naranja/'));
 const bytes=fs.readFileSync(path.join(root,a.path));
 assert.equal(bytes.length,a.bytes);
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),a.sha256);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.deepEqual(JSON.parse(JSON.stringify(d.chapterPhotos.naranja[chapter])),{path:a.path,alt:a.alt,caption:a.caption,width:a.width,height:a.height});
 assert.ok(oraPanel.includes('src="'+a.path+'"'));
}
assert.ok(Object.values(oraArt.images).reduce((n,a)=>n+a.bytes,0)<1500000);
assert.deepEqual(JSON.parse(JSON.stringify(d.readingGalleries.naranja)),{"botanica":["naranja","naranja-amarga","pummelo","neroli","petitgrain"],"olfato":["mandarina","limon","bergamota","pomelo","lima"]});
for(const term of ["8.000–12.000","6,7 kg/t","85,32 / 60,44 %","4,25 / 17,28 %","94,5 %","24,5 / 114,2–138,8","200 pacientes","ISO 3140:2019","91 562 04 20","Citrus × aurantium f. aurantium"])assert.ok(oraPanel.includes(term),term);
assert.deepEqual(JSON.parse(JSON.stringify(d.deepChaptersFor(oraOil))),oraDeep.chapters);
assert.doesNotMatch(oraPanel,/Linares et al. \(2011\) · sensibilidad|Uehara et al. \(2017\) · olfatometría/);
for(const panel of [deepPanel,teaPanel,mintPanel,eucPanel,rozPanel,lemPanel,bergPanel,incPanel,chamPanel,romChamPanel,ylangPanel,rosePanel,nerPanel,gerPanel,palPanel,patPanel,vetPanel,sandPanel,atlPanel])assert.doesNotMatch(panel,/Knight, Klieber y Sedgley \(2001\)|Agriculture \(2023\) · polimetoxiflavonas/);
console.log('PASS: independent sweet orange chapters, 3367 words, 18 new sources, seven WebP images, seven contextual tables and preserved prior editions.');


const directory=d.sourceDirectoryRecords();
assert.equal(directory.length,Object.keys(d.sources).length);
assert.equal(new Set(directory.map(x=>x.key)).size,directory.length);
assert.ok(directory.every(x=>x.url.startsWith('https://')&&x.title&&Number.isInteger(x.profileCount)));
assert.equal(d.sourceDirectoryMatches('   ').length,directory.length);
assert.equal(d.sourceDirectoryMatches('zz-nada-1234').length,0);
assert.ok(d.sourceDirectoryMatches('TOXICOLÓGICA').some(x=>x.key==='safetySitSpain'));
assert.ok(d.sourceDirectoryMatches('lavanda').length>0);
assert.equal(d.sourceDirectoryPage('',24).shown,24);
assert.equal(d.sourceDirectoryPage('',48).shown,48);
assert.equal(d.sourceDirectoryPage('zz-nada-1234',24).shown,0);
assert.equal(d.sourceDirectoryPage('<script> oops',24).shown,0);
assert.match(d.safetyScreen(),/91 562 04 20/);
assert.match(d.safetyScreen(),/aria-label="112"/);
assert.match(d.safetyScreen(),/No provoques el vómito/);
assert.match(d.safetyScreen(),/revisión profesional independiente permanece pendiente/);
for(const k of ['safetySitSpain','safety112EU','safetyFirstAid','safetyAnses','safetyAnsesAir'])assert.ok(d.sources[k]?.[1].startsWith('https://'));
console.log('PASS: offline safety center, official emergency contacts, full bibliography index and bounded search.');

assert.equal(d.readerTextSnippet('Ácido oleico y linoleico','acido'),'<mark>Ácido</mark> oleico y linoleico');
assert.equal(d.readerTextSnippet('Ácido y <muestra>','<muestra>'),'Ácido y <mark>&lt;muestra&gt;</mark>');
assert.equal(d.readerTextSnippet('Información sobre el aceite','no existe'),null);
assert.match(d.readerTextSnippet('inicio '.repeat(18)+'quimiotipo '+'final '.repeat(20),'quimiotipo'),/^….*<mark>quimiotipo<\/mark>.*…$/);
assert.equal(d.privateNoteCounts().total,0);
assert.equal(d.favoriteCounts().total,0);
assert.equal(d.noteWithUpdate('unknown','text'),null);
assert.equal(d.noteWithUpdate('lavanda','   ').lavanda,undefined);
assert.equal(d.noteWithUpdate('lavanda','x'.repeat(1600)).lavanda.length,1500);
assert.equal(d.noteWithUpdate('carrier-jojoba','Prueba')['carrier-jojoba'],'Prueba');
const all=[...d.oils,...d.carriers],ids=new Set(all.map(o=>o.id)),oilIds=new Set(d.oils.map(o=>o.id));
assert.equal(ids.size,all.length,'Duplicate profile ID');
const staged=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/next-oils-135.json'),'utf8'));
assert.equal(staged.status,'integrated-editorial-draft');
assert.equal(staged.profiles.length,5);
assert.equal(new Set(staged.profiles.map(o=>o.id)).size,5);
for(const o of staged.profiles){const live=d.oils.find(x=>x.id===o.id);assert.ok(live&&live.latin===o.latin&&d.oils.filter(x=>x.latin===o.latin).length===1);assert.ok(o.components.length&&o.reference&&o.url.startsWith('https://')&&o.image.filename===o.id+'.webp'&&o.image.status==='integrated-ai-editorial');assert.equal(d.chemistrySources[o.id],o.sourceKey);assert.equal(JSON.stringify(d.chemistry[o.id]),JSON.stringify(o.quantitativeSample.values));assert.equal(JSON.stringify(d.qualitativeChemistry[o.id].names),JSON.stringify(o.components));assert.ok(d.catalogMatches(live,o.alias));}

for(const o of staged.profiles){const s=o.quantitativeSample;assert.ok(s&&s.doi&&s.locator&&s.context&&s.unit==='%'&&s.interpretation&&s.values.length,'Missing sample provenance '+o.id);assert.ok(s.values.every(([n,v])=>o.components.includes(n)&&Number.isFinite(v)&&v>0&&v<=100),'Invalid sample component '+o.id);assert.equal(new Set(s.values.map(x=>x[0])).size,s.values.length);assert.ok(s.values.reduce((sum,x)=>sum+x[1],0)<=100.01);}
const batch140=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/next-oils-140.json'),'utf8'));
assert.equal(batch140.status,'integrated-editorial-draft');
assert.equal(batch140.goal,140);
assert.equal(batch140.profiles.length,5);
assert.equal(new Set(batch140.profiles.map(p=>p.id)).size,5);
for(const p of batch140.profiles){
 const live=d.oils.find(o=>o.id===p.id);
 assert.ok(live&&live.latin===p.latin&&d.oils.filter(o=>o.latin===p.latin).length===1,p.id);
 assert.equal(live.method,p.method);
 assert.equal(live.part,p.part);
 assert.equal(d.families[p.id],p.botanicalFamily);
 assert.equal(d.qualitativeChemistry[p.id].source,p.sourceKey);
 assert.equal(JSON.stringify(d.qualitativeChemistry[p.id].names),JSON.stringify(p.components));
 assert.ok(d.catalogMatches(live,p.alias)&&d.catalogMatches(live,p.latin));
 assert.ok(live.sources.includes(p.sourceKey)&&d.sources[p.sourceKey][1]===p.url);
 assert.equal(p.image.filename,p.id+'.webp');
 assert.equal(p.image.status,'integrated-ai-editorial');
 const s=p.quantitativeSample;
 if(s){assert.ok(s.doi&&s.context&&s.locator&&s.unit==='%'&&s.values.length,p.id);assert.equal(d.chemistrySources[p.id],p.sourceKey);assert.equal(JSON.stringify(d.chemistry[p.id]),JSON.stringify(s.values));assert.ok(s.values.every(([n,v])=>p.components.includes(n)&&Number.isFinite(v)&&v>0&&v<=100));assert.ok(s.values.reduce((sum,x)=>sum+x[1],0)<=100.01);}
 else {assert.equal(d.chemistry[p.id],undefined,'No invented percentages for '+p.id);assert.equal(d.chemistrySources[p.id],undefined);}
}
assert.ok(!batch140.profiles.some(p=>p.editorialBlocker));
const batch145=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/next-oils-145.json'),'utf8'));
assert.equal(batch145.status,'integrated-editorial-draft');
assert.equal(batch145.goal,145);
assert.equal(batch145.profiles.length,5);
assert.equal(new Set(batch145.profiles.map(p=>p.id)).size,5);
for(const p of batch145.profiles){
 const live=d.oils.find(o=>o.id===p.id);
 assert.ok(live&&live.latin===p.latin&&d.oils.filter(o=>o.latin===p.latin).length===1,p.id);
 assert.equal(live.method,p.method);
 assert.equal(live.part,p.part);
 assert.equal(d.families[p.id],p.botanicalFamily);
 assert.equal(d.qualitativeChemistry[p.id].source,p.sourceKey);
 assert.equal(JSON.stringify(d.qualitativeChemistry[p.id].names),JSON.stringify(p.components));
 assert.ok(d.catalogMatches(live,p.alias)&&d.catalogMatches(live,p.latin));
 assert.ok(live.sources.includes(p.sourceKey)&&d.sources[p.sourceKey][1]===p.url);
 assert.equal(p.image.filename,p.id+'.webp');
 assert.equal(p.image.status,'integrated-ai-editorial');
 const s=p.quantitativeSample;
 if(s){assert.ok(s.doi&&s.context&&s.locator&&s.unit==='%'&&s.values.length,p.id);assert.equal(d.chemistrySources[p.id],p.sourceKey);assert.equal(JSON.stringify(d.chemistry[p.id]),JSON.stringify(s.values));assert.ok(s.values.every(([n,v])=>p.components.includes(n)&&Number.isFinite(v)&&v>0&&v<=100));assert.ok(s.values.reduce((sum,x)=>sum+x[1],0)<=100.01);}
 else {assert.equal(d.chemistry[p.id],undefined,'No invented percentages for '+p.id);assert.equal(d.chemistrySources[p.id],undefined);}
}
assert.ok(!batch145.profiles.some(p=>p.editorialBlocker));

assert.ok(d.oils.some(o=>o.id==='tanaceto-azul'&&d.catalogMatches(o,'Vogtia annua')));
assert.ok(d.oils.some(o=>o.id==='tanaceto-azul'&&d.catalogMatches(o,'Tanacetum annuum')));
const batch150=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/next-oils-150.json'),'utf8'));
assert.equal(batch150.status,'integrated-editorial-draft');
assert.equal(batch150.goal,150);
assert.equal(batch150.profiles.length,5);
assert.equal(new Set(batch150.profiles.map(p=>p.id)).size,5);
for(const p of batch150.profiles){
 const live=d.oils.find(o=>o.id===p.id);
 assert.ok(live&&live.latin===p.latin&&d.oils.filter(o=>o.latin===p.latin).length===1,p.id);
 assert.equal(live.method,p.method);
 assert.equal(live.part,p.part);
 assert.equal(d.families[p.id],p.botanicalFamily);
 assert.equal(d.qualitativeChemistry[p.id].source,p.sourceKey);
 assert.equal(JSON.stringify(d.qualitativeChemistry[p.id].names),JSON.stringify(p.components));
 assert.ok(d.catalogMatches(live,p.alias)&&d.catalogMatches(live,p.latin));
 assert.ok(live.sources.includes(p.sourceKey)&&d.sources[p.sourceKey][1]===p.url);
 assert.equal(p.image.filename,p.id+'.webp');
 assert.equal(p.image.status,'integrated-ai-editorial');
 const s=p.quantitativeSample;
 if(s){assert.ok(s.doi&&s.context&&s.locator&&s.unit==='%'&&s.values.length,p.id);assert.equal(d.chemistrySources[p.id],p.sourceKey);assert.equal(JSON.stringify(d.chemistry[p.id]),JSON.stringify(s.values));assert.ok(s.values.every(([n,v])=>p.components.includes(n)&&Number.isFinite(v)&&v>0&&v<=100));assert.ok(s.values.reduce((sum,x)=>sum+x[1],0)<=100.01);}
 else {assert.equal(d.chemistry[p.id],undefined,'No invented percentages for '+p.id);assert.equal(d.chemistrySources[p.id],undefined);}
}
assert.ok(!batch150.profiles.some(p=>p.editorialBlocker));

assert.equal(d.oils.length,150,'Initial essential-oil catalog milestone');
// Editorial quality coverage is a separate milestone from catalog size.
const quality175=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/quality-chemistry-175.json'),'utf8'));
assert.equal(quality175.status,'integrated-editorial-draft');
assert.equal(quality175.profiles.length,7);
assert.equal(new Set(quality175.profiles.map(p=>p.id)).size,7);
const qCount=d.oils.filter(o=>d.chemistry[o.id]).length;
const qualitativeOnly=d.oils.filter(o=>!d.chemistry[o.id]&&d.qualitativeChemistry[o.id]).length;
assert.ok(qCount>=quality175.target.quantitative&&qCount+qualitativeOnly>=quality175.target.quantitative+quality175.target.qualitativeOnly);
for(const p of quality175.profiles){
 const live=d.oils.find(o=>o.id===p.id);
 assert.ok(live&&live.latin===p.latin&&live.part===p.catalogPart,p.id);
 assert.equal(d.sources[p.sourceKey][1],p.url,p.id);
 assert.ok(live.sources.includes(p.sourceKey)&&d.profileReferenceKeys(live).includes(p.sourceKey),p.id);
 assert.equal(live.evidence,p.evidence,p.id);
 assert.equal(d.labels[p.id][2],p.labelCheck,p.id);
 if(p.caution)assert.equal(live.caution,p.caution,p.id);
 assert.equal(d.qualitativeChemistry[p.id].source,p.sourceKey,p.id);
 assert.equal(JSON.stringify(d.qualitativeChemistry[p.id].names),JSON.stringify(p.components),p.id);
 assert.ok(p.components.every(n=>d.catalogMatches(live,n)),p.id);
 if(p.type==='quantitative-sample'){
  const s=p.quantitativeSample;
  assert.ok(s.doi&&s.locator&&s.context&&s.unit==='%'&&s.values.length,p.id);
  assert.equal(d.chemistrySources[p.id],p.sourceKey,p.id);
  assert.equal(d.chemistrySampleContext[p.id],s.context,p.id);
  assert.equal(JSON.stringify(d.chemistry[p.id]),JSON.stringify(s.values),p.id);
  assert.ok(s.values.every(([n,v])=>p.components.includes(n)&&Number.isFinite(v)&&v>0&&v<=100),p.id);
  assert.ok(s.values.reduce((total,x)=>total+x[1],0)<=100.01,p.id);
 }else{
  assert.equal(p.type,'qualitative-report');
  assert.equal(d.chemistry[p.id],undefined,'No ranges converted into samples: '+p.id);
  assert.equal(d.chemistrySources[p.id],undefined,p.id);
  assert.equal(d.qualitativeChemistry[p.id].context,p.qualitativeContext,p.id);
  assert.ok(p.locator&&p.qualitativeContext,p.id);
 }
}
const quality176=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/quality-chemistry-176.json'),'utf8'));
assert.equal(quality176.status,'integrated-editorial-draft');
assert.equal(quality176.profiles.length,8);
assert.equal(new Set(quality176.profiles.map(p=>p.id)).size,8);
assert.deepEqual(quality176.baseline,quality175.target);
assert.ok(qCount>=quality176.target.quantitative&&qCount+qualitativeOnly>=quality176.target.quantitative+quality176.target.qualitativeOnly);
for(const p of quality176.profiles){
 const live=d.oils.find(o=>o.id===p.id);
 assert.ok(live&&live.latin===p.latin&&live.part===p.catalogPart,p.id);
 assert.equal(d.sources[p.sourceKey][1],p.url,p.id);
 assert.ok(live.sources.includes(p.sourceKey)&&d.profileReferenceKeys(live).includes(p.sourceKey),p.id);
 assert.equal(live.evidence,p.evidence,p.id);
 assert.equal(d.labels[p.id][2],p.labelCheck,p.id);
 if(p.caution)assert.equal(live.caution,p.caution,p.id);
 assert.equal(d.qualitativeChemistry[p.id].source,p.sourceKey,p.id);
 assert.equal(JSON.stringify(d.qualitativeChemistry[p.id].names),JSON.stringify(p.components),p.id);
 assert.ok(p.components.every(n=>d.catalogMatches(live,n)),p.id);
 if(p.type==='quantitative-sample'){
  const s=p.quantitativeSample;
  assert.ok(s.doi&&s.locator&&s.context&&s.unit==='%'&&s.values.length,p.id);
  assert.equal(d.chemistrySources[p.id],p.sourceKey,p.id);
  assert.equal(d.chemistrySampleContext[p.id],s.context,p.id);
  assert.equal(JSON.stringify(d.chemistry[p.id]),JSON.stringify(s.values),p.id);
  assert.ok(s.values.every(([n,v])=>p.components.includes(n)&&Number.isFinite(v)&&v>0&&v<=100),p.id);
  assert.ok(s.values.reduce((total,x)=>total+x[1],0)<=100.01,p.id);
 }else{
  assert.equal(p.type,'qualitative-report');
  assert.equal(d.chemistry[p.id],undefined,'No ranges converted into samples: '+p.id);
  assert.equal(d.chemistrySources[p.id],undefined,p.id);
  assert.equal(d.qualitativeChemistry[p.id].context,p.qualitativeContext,p.id);
  assert.ok(p.locator&&p.qualitativeContext,p.id);
 }
}
for(const p of quality176.profiles){assert.ok(p.components.every(n=>d.chemicalGlossary.some(g=>g[0]===n)),p.id);}
const quality177=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/quality-chemistry-177.json'),'utf8'));
assert.equal(quality177.status,'integrated-editorial-draft');
assert.equal(quality177.profiles.length,10);
assert.equal(new Set(quality177.profiles.map(p=>p.id)).size,10);
assert.deepEqual(quality177.baseline,quality176.target);
assert.ok(qCount>=quality177.target.quantitative&&qCount+qualitativeOnly>=quality177.target.quantitative+quality177.target.qualitativeOnly);
for(const p of quality177.profiles){
 const live=d.oils.find(o=>o.id===p.id);
 assert.ok(live&&live.latin===p.latin&&live.part===p.catalogPart,p.id);
 assert.equal(d.sources[p.sourceKey][1],p.url,p.id);
 assert.ok(live.sources.includes(p.sourceKey)&&d.profileReferenceKeys(live).includes(p.sourceKey),p.id);
 assert.equal(live.evidence,p.evidence,p.id);
 assert.equal(d.labels[p.id][2],p.labelCheck,p.id);
 if(p.caution)assert.equal(live.caution,p.caution,p.id);
 assert.equal(d.qualitativeChemistry[p.id].source,p.sourceKey,p.id);
 assert.equal(JSON.stringify(d.qualitativeChemistry[p.id].names),JSON.stringify(p.components),p.id);
 assert.ok(p.components.every(n=>d.catalogMatches(live,n)),p.id);
 if(p.type==='quantitative-sample'){
  const s=p.quantitativeSample;
  assert.ok(s.doi&&s.locator&&s.context&&s.unit==='%'&&s.values.length,p.id);
  assert.equal(d.chemistrySources[p.id],p.sourceKey,p.id);
  assert.equal(d.chemistrySampleContext[p.id],s.context,p.id);
  assert.equal(JSON.stringify(d.chemistry[p.id]),JSON.stringify(s.values),p.id);
  assert.ok(s.values.every(([n,v])=>p.components.includes(n)&&Number.isFinite(v)&&v>0&&v<=100),p.id);
  assert.ok(s.values.reduce((total,x)=>total+x[1],0)<=100.01,p.id);
 }else{
  assert.equal(p.type,'qualitative-report');
  assert.equal(d.chemistry[p.id],undefined,'No ranges converted into samples: '+p.id);
  assert.equal(d.chemistrySources[p.id],undefined,p.id);
  assert.equal(d.qualitativeChemistry[p.id].context,p.qualitativeContext,p.id);
  assert.ok(p.locator&&p.qualitativeContext,p.id);
 }
}
for(const p of quality177.profiles){assert.ok(p.components.every(n=>d.chemicalGlossary.some(g=>g[0]===n)),p.id);}
const quality178=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/quality-chemistry-178.json'),'utf8'));
assert.equal(quality178.version,'0.1.78');
assert.equal(quality178.status,'integrated-editorial-draft');
assert.equal(quality178.profiles.length,12);
assert.equal(new Set(quality178.profiles.map(p=>p.id)).size,12);
assert.deepEqual(quality178.baseline,quality177.target);
assert.deepEqual({oils:d.oils.length,carriers:d.carriers.length,quantitative:qCount,qualitativeOnly,undocumented:d.oils.length-qCount-qualitativeOnly},quality178.target);
for(const p of quality178.profiles){
 const live=d.oils.find(o=>o.id===p.id);
 assert.ok(live&&live.latin===p.latin&&live.part===p.catalogPart,p.id);
 assert.equal(d.sources[p.sourceKey][1],p.url,p.id);
 assert.ok(live.sources.includes(p.sourceKey)&&d.profileReferenceKeys(live).includes(p.sourceKey),p.id);
 assert.equal(live.evidence,p.evidence,p.id);
 assert.equal(d.labels[p.id][2],p.labelCheck,p.id);
 if(p.caution)assert.equal(live.caution,p.caution,p.id);
 assert.equal(d.qualitativeChemistry[p.id].source,p.sourceKey,p.id);
 assert.equal(JSON.stringify(d.qualitativeChemistry[p.id].names),JSON.stringify(p.components),p.id);
 assert.ok(p.components.every(n=>d.catalogMatches(live,n)),p.id);
 if(p.type==='quantitative-sample'){
  const s=p.quantitativeSample;
  assert.ok(s.doi&&s.locator&&s.context&&s.unit==='%'&&s.values.length,p.id);
  assert.equal(d.chemistrySources[p.id],p.sourceKey,p.id);
  assert.equal(d.chemistrySampleContext[p.id],s.context,p.id);
  assert.equal(JSON.stringify(d.chemistry[p.id]),JSON.stringify(s.values),p.id);
  assert.ok(s.values.every(([n,v])=>p.components.includes(n)&&Number.isFinite(v)&&v>0&&v<=100),p.id);
  assert.ok(s.values.reduce((total,x)=>total+x[1],0)<=100.01,p.id);
 }else{
  assert.equal(p.type,'qualitative-report');
  assert.equal(d.chemistry[p.id],undefined,'No ranges converted into samples: '+p.id);
  assert.equal(d.chemistrySources[p.id],undefined,p.id);
  assert.equal(d.qualitativeChemistry[p.id].context,p.qualitativeContext,p.id);
  assert.ok(p.locator&&p.qualitativeContext,p.id);
 }
}
for(const p of quality178.profiles){assert.ok(p.components.every(n=>d.chemicalGlossary.some(g=>g[0]===n)),p.id);}
assert.ok(d.oils.every(o=>d.chemistry[o.id]||d.qualitativeChemistry[o.id]));
assert.match(d.chemistrySampleContext.mirra,/HPLC-DAD.*% en masa/);
assert.match(d.qualitativeChemistry['angelica-raiz'].context,/juntos β-felandreno y limoneno/);
assert.match(d.chemistrySampleContext.lima,/no se agrupan/);
assert.match(d.chemistrySampleContext['cedro-himalaya'],/38,8.*38,3/);
assert.match(d.chemistrySampleContext['pino-silvestre'],/únicamente acículas/);
assert.match(d.chemistrySampleContext['abeto-siberiano'],/WSD.*CO₂/);
assert.equal(d.families['cedro-africa'],'Cupressaceae');
assert.equal(d.families.cedro,'Pinaceae');
assert.match(d.chemistrySampleContext.palmarosa,/únicamente a hojas/);
assert.match(d.chemistrySampleContext['pimienta-negra'],/Cingapura/);
assert.match(d.chemistrySampleContext['salvia-esclarea'],/columna S/);
assert.match(d.chemistrySampleContext.petitgrain,/Old Leaves.*no incluye ramillas/);
assert.match(d.chemistrySampleContext.naranja,/Cold pressed EO.*no se incluyen/);
assert.match(d.oils.find(o=>o.id==='bergamota').caution,/fototóxica/);

assert.ok(d.oils.some(o=>o.id==='manuka'&&d.catalogMatches(o,'mānuka')));
assert.ok(d.oils.some(o=>o.id==='pimienta-jamaica'&&d.catalogMatches(o,'allspice')));
assert.ok(d.qualitativeChemistry.manuka.context.includes('No se muestran rangos'));
const unique=(items,key)=>assert.equal(new Set(items.map(x=>x[key])).size,items.length,'Duplicate '+key);
unique(d.academyModules,'id');unique(d.blendProfiles,'id');
const sourceExists=k=>assert.ok(d.sources[k]&&/^https:\/\//.test(d.sources[k][1]),'Missing or invalid source: '+k);
for(const o of d.oils){assert.ok(d.labels[o.id]&&d.families[o.id],'Incomplete identity: '+o.id);for(const k of o.sources)sourceExists(k);if(d.labels[o.id][4])sourceExists(d.labels[o.id][4]);}
for(const [id,q] of Object.entries(d.qualitativeChemistry)){assert.ok(oilIds.has(id));sourceExists(q.source);assert.ok(q.names.length);}
assert.deepEqual(Object.keys(d.chemistrySources).sort(),Object.keys(d.chemistry).sort(),'Every quantitative profile must have an explicit source');
for(const o of d.oils){const keys=d.profileReferenceKeys(o);assert.equal(new Set(keys).size,keys.length);for(const k of keys)sourceExists(k);if(d.chemistry[o.id])assert.ok(keys.includes(d.chemistrySources[o.id]));if(d.qualitativeChemistry[o.id])assert.ok(keys.includes(d.qualitativeChemistry[o.id].source));}
for(const [id,components] of Object.entries(d.chemistry)){assert.ok(oilIds.has(id));sourceExists(d.chemistrySources[id]);assert.ok(components.length);assert.ok(components.every(([n,v])=>n&&Number.isFinite(v)&&v>=0&&v<=100));assert.ok(components.reduce((s,[,v])=>s+v,0)<=100.01);}
for(const c of d.carriers){assert.ok(c.name&&c.latin&&c.part&&c.kind&&c.check,'Incomplete carrier '+c.id);sourceExists(d.carrierSources[c.id]||'skinBarrier');}
for(const c of d.carriers){const l=d.carrierLipids[c.id];assert.ok(l&&l.state&&l.summary&&l.process,'Missing lipid profile '+c.id);sourceExists(l.source);for(const [n,lo,hi] of l.acids)assert.ok(n&&Number.isFinite(lo)&&Number.isFinite(hi)&&lo>=0&&hi<=100&&lo<=hi,'Invalid lipid range '+c.id);}
assert.ok(d.oils.length>=150,'Essential oil catalog regression');
for(const id of ["helicriso-madagascar","oregano-compacto","monarda-silvestre","hisopo-anisado","albahaca-africana"]){const o=d.oils.find(x=>x.id===id);assert.ok(o&&d.qualitativeChemistry[id]&&d.catalogMatches(o,o.latin));assert.ok(o.sources.includes(d.qualitativeChemistry[id].source));assert.ok(d.labels[id]&&d.families[id]);}
for(const [q,id] of [['rambiazina','helicriso-madagascar'],['moroccan oregano','oregano-compacto'],['wild bergamot','monarda-silvestre'],['anise hyssop','hisopo-anisado'],['clove basil','albahaca-africana']])assert.ok(d.oils.some(o=>o.id===id&&d.catalogMatches(o,q)),q);
for(const id of ["tomillo-blanco","serpol","tomillo-marroqui","salvia-espanola","salvia-griega"]){const o=d.oils.find(x=>x.id===id);assert.ok(o&&o.family==='Herbal'&&d.families[id]==='Lamiaceae'&&d.qualitativeChemistry[id]&&d.catalogMatches(o,o.latin));assert.ok(o.sources.includes(d.qualitativeChemistry[id].source));}
for(const [q,id] of [['almoradux','tomillo-blanco'],['creeping thyme','serpol'],['moroccan thyme','tomillo-marroqui'],['spanish sage','salvia-espanola'],['salvia triloba','salvia-griega']])assert.ok(d.oils.some(o=>o.id===id&&d.catalogMatches(o,q)),q);
for(const id of ["pino-mugo","abeto-blanco","pino-cembro","enebro-oxicedro","enebro-marino"]){const o=d.oils.find(x=>x.id===id);assert.ok(o&&d.qualitativeChemistry[id]&&d.catalogMatches(o,o.latin));assert.ok(o.sources.includes(d.qualitativeChemistry[id].source));assert.ok(['Pinaceae','Cupressaceae'].includes(d.families[id]));}
for(const [q,id] of [['dwarf pine','pino-mugo'],['silver fir','abeto-blanco'],['swiss stone pine','pino-cembro'],['cade juniper','enebro-oxicedro'],['enebro costero','enebro-marino']])assert.ok(d.oils.some(o=>o.id===id&&d.catalogMatches(o,q)),q);
for(const id of ["citronela-ceilan","hierba-limon-india","melaleuca-leucadendra","tomillo-aceitunero","oregano-turco"]){const o=d.oils.find(x=>x.id===id);assert.ok(o&&d.qualitativeChemistry[id]&&d.catalogMatches(o,o.latin));assert.ok(o.sources.includes(d.qualitativeChemistry[id].source));assert.ok(d.labels[id]&&d.families[id]);}
for(const [q,id] of [['ceylon citronella','citronela-ceilan'],['east indian','hierba-limon-india'],['paperbark','melaleuca-leucadendra'],['spanish thyme','tomillo-aceitunero'],['turkish oregano','oregano-turco']])assert.ok(d.oils.some(o=>o.id===id&&d.catalogMatches(o,q)),q);
for(const id of ["naranja-amarga","pummelo","calamondin","mano-buda","lima-dedo"]){const o=d.oils.find(x=>x.id===id);assert.ok(o&&o.family==='Cítrico'&&o.part==='Cáscara'&&d.families[id]==='Rutaceae');assert.ok(d.qualitativeChemistry[id]&&d.catalogMatches(o,o.latin));assert.ok(o.sources.includes(d.qualitativeChemistry[id].source));}
for(const [q,id] of [['pomelo chino','pummelo'],['finger lime','lima-dedo'],['calamansi','calamondin'],['buddha hand','mano-buda'],['bitter orange','naranja-amarga']])assert.ok(d.oils.some(o=>o.id===id&&d.catalogMatches(o,q)),q);
for(const id of ["melisa","hierba-luisa","mirto","pachuli-heyneanus","tagetes-minuta"]){const o=d.oils.find(x=>x.id===id);assert.ok(o&&d.qualitativeChemistry[id]&&d.catalogMatches(o,o.latin),'New documented profile '+id);assert.ok(o.sources.includes(d.qualitativeChemistry[id].source));}
assert.ok(d.oils.find(o=>o.id==='tagetes-minuta').sources.includes('tagetesSafety'));
assert.ok(d.carriers.length>=30,'Carrier library regression');
for(const id of ["carrier-linaza","carrier-canamo","carrier-comino-negro","carrier-albaricoque","carrier-melocoton","carrier-ciruela","carrier-rosa-mosqueta","carrier-nuez","carrier-macadamia","carrier-avellana"]){const c=d.carriers.find(c=>c.id===id);assert.ok(c&&d.carrierLipids[id].acids.length>=2);assert.equal(d.carrierSources[id],d.carrierLipids[id].source);}
const pending=new Set(d.noPhoto);for(const id of pending)assert.ok(ids.has(id),'Unknown pending image');
for(const c of d.carriers){assert.ok(d.carrierPhotoMatches(c,'all'));assert.equal(d.carrierPhotoMatches(c,'photo'),!pending.has(c.id));assert.equal(d.carrierPhotoMatches(c,'missing-photo'),pending.has(c.id));assert.ok(!d.carrierPhotoMatches(c,'invalid'));}
for(const o of d.oils){
 assert.equal(d.catalogFilterMatches(o,'photo'),!pending.has(o.id));
 assert.equal(d.catalogFilterMatches(o,'missing-photo'),pending.has(o.id));
 assert.equal(d.catalogFilterMatches(o,'documented'),Boolean(d.chemistry[o.id]||d.qualitativeChemistry[o.id]));
 assert.equal(d.catalogFilterMatches(o,'undocumented'),!d.catalogFilterMatches(o,'documented'));
 assert.equal(d.catalogFilterMatches(o,'chem'),Boolean(d.chemistry[o.id]));
 assert.ok(d.catalogFilterMatches(o,'all'));
 assert.equal(d.catalogFilterMatches(o,'notes'),false);
 assert.ok(!d.catalogFilterMatches(o,'unknown'));
}
function image(id){const b=fs.readFileSync(path.join(root,'photos',id+'.webp'));assert.equal(b.toString('ascii',0,4),'RIFF',id);assert.equal(b.toString('ascii',8,12),'WEBP',id);}
for(const o of all){if(!pending.has(o.id))image(o.id);else assert.ok(!fs.existsSync(path.join(root,'photos',o.id+'.webp')),'Image present but still marked pending '+o.id);}image('portada');
const photoImport=require('../scripts/photo_import.cjs'),crypto=require('node:crypto');
for(const r of [{"id":"hierba-luisa","bytes":36674,"sha256":"2181f338fd7da9130090a81d8ab3e5b301aade9cd64cd493020acd53992feb31","width":508,"height":508},{"id":"melisa","bytes":48132,"sha256":"ec5ec048fc9d823b0c7dfefa3a2aaebd2e667b7798f632cc33b8f1613899a662","width":508,"height":508},{"id":"mirto","bytes":40556,"sha256":"2ec951aa271868bbd4194b7a815e39a4abd629a5e26bba609bcb2233a96217ae","width":508,"height":508},{"id":"pachuli-heyneanus","bytes":44566,"sha256":"7fb95e6961768ac134b2bf1987e64c8d781eaaba43de4e8fd3f6209b08cc1e1f","width":508,"height":508},{"id":"tagetes-minuta","bytes":49294,"sha256":"72becc4bf194e91ce305d476132ef4649ef1f615bcfcd3628df270c38c1ae660","width":508,"height":508}]){assert.ok(!pending.has(r.id));const b=fs.readFileSync(path.join(root,'photos',r.id+'.webp'));assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.deepEqual(photoImport.webpDimensions(b),[r.width,r.height]);}
for(const r of [{"id":"naranja-amarga","bytes":47342,"sha256":"c5556c75de63c3f892d4dda1174d9a55b6df16a9147765d48f915b6c1e302bdb","width":508,"height":508},{"id":"pummelo","bytes":49774,"sha256":"774e1b43d32effef8384449205b70fa6739811ab2a3115a57f120a7a2f44a3a0","width":508,"height":508},{"id":"mano-buda","bytes":46042,"sha256":"9571f876db1d74bb01d233e4090e3f0c0204021eea9b635006772014fe7d6624","width":508,"height":508},{"id":"lima-dedo","bytes":51494,"sha256":"fa8af1403d842e9eb5524bc9435ac0dc6b35dc20c6fb9619fe88fc69bb731833","width":508,"height":508}]){assert.ok(!pending.has(r.id));const b=fs.readFileSync(path.join(root,'photos',r.id+'.webp'));assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.deepEqual(photoImport.webpDimensions(b),[r.width,r.height]);}
for(const r of [{"id":"calamondin","bytes":52862,"sha256":"ac6e92026176a16407ebff703b9c9b781253fb9e5544b3f570f298751ae406cc","width":508,"height":508},{"id":"carrier-linaza","bytes":60840,"sha256":"4c440a8b9509afe2e16e581343970c978f008aba31987ed1330473bc9c63e0eb","width":508,"height":508},{"id":"carrier-canamo","bytes":58752,"sha256":"b51b4d04f5e26f1369bfdbf30d6829fe3583611aa250feb378a9cb4371ef7639","width":508,"height":508},{"id":"carrier-comino-negro","bytes":64652,"sha256":"8be953ae2780b0bb6e0cbabd682469b9ebe82e5648ffc930982c8a1ddb8b60f1","width":508,"height":508},{"id":"carrier-albaricoque","bytes":52246,"sha256":"20ddaaac154394cc6a34ce8bd5efd41f5295d89c1c724cb84003faf28f45790c","width":508,"height":508},{"id":"carrier-melocoton","bytes":60388,"sha256":"abe324ba70c8f4e309f13e54c51784e5637057d0452516bfa1e43296c20707af","width":508,"height":508}]){assert.ok(!pending.has(r.id));const b=fs.readFileSync(path.join(root,'photos',r.id+'.webp'));assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.deepEqual(photoImport.webpDimensions(b),[r.width,r.height]);}
for(const r of [{"id":"carrier-ciruela","bytes":54654,"sha256":"5cd1f00c848426a90df22d47c11cb0d8a8830d586358a8fb0323904d5efacf45","width":508,"height":508},{"id":"carrier-rosa-mosqueta","bytes":54994,"sha256":"be41c1835ed7d6543f2ff1e3ac5124f1dab454bd50c10de75040324c9b2f02d4","width":508,"height":508},{"id":"carrier-nuez","bytes":50926,"sha256":"b54962e26756e9f47f1446d4592139cfd1c728eda723a960f0b87e8f6fdd88b9","width":508,"height":508},{"id":"carrier-macadamia","bytes":44006,"sha256":"305e0526b05b215af7f1ecfd4803c7e590a9fafc10f1f3e950a25b5c0f55bd7c","width":508,"height":508},{"id":"carrier-avellana","bytes":53968,"sha256":"dfbe1c6df37388a82ac6379599f0630fb35db35fbf7c14cccea84cb91c705155","width":508,"height":508}]){assert.ok(!pending.has(r.id));const b=fs.readFileSync(path.join(root,'photos',r.id+'.webp'));assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.deepEqual(photoImport.webpDimensions(b),[r.width,r.height]);}
assert.ok(d.carriers.every(c=>!pending.has(c.id)),'Complete carrier photo library');
for(const r of [{"id":"citronela-ceilan","bytes":66310,"sha256":"56b8aa682287e80f81b11c08f02c038c76d05ce08fe6a83600cf25bd19ebe980","width":508,"height":508},{"id":"hierba-limon-india","bytes":65522,"sha256":"e5c6dc693b94cbccfd6031c5808337311e7d16411ea26cae0329c092949e4494","width":508,"height":508},{"id":"melaleuca-leucadendra","bytes":69768,"sha256":"ce43436b8b026bb88f7bb2afe9d519e599b08c8a0f485a530ec8649103009c47","width":508,"height":508},{"id":"tomillo-aceitunero","bytes":71302,"sha256":"0bb4f72f0bc4b587bdad91bebfc75be0183e385aa7c065c576ee6b430e883b4b","width":508,"height":508},{"id":"oregano-turco","bytes":64726,"sha256":"768d2bb120a8370a632f5bf2053338ecde667e8c51397a5d5f306825f3e69fef","width":508,"height":508}]){assert.ok(!pending.has(r.id));const b=fs.readFileSync(path.join(root,'photos',r.id+'.webp'));assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.deepEqual(photoImport.webpDimensions(b),[r.width,r.height]);}
for(const r of [{"id":"pino-mugo","bytes":60600,"sha256":"d254a32fb7266506fcccfbc78ffba33e0908e9604b2bc19a1c7cc75a454390b6","width":508,"height":508},{"id":"abeto-blanco","bytes":69792,"sha256":"ebb7113e9a6eb097e04e45c6926bffdb090d77c0676c3ccb635d19f1108cad28","width":508,"height":508},{"id":"pino-cembro","bytes":64206,"sha256":"b78430743ed6db2b987ccc20c7a08bfbc0aa9bee2147315e83a18d1eb16f944d","width":508,"height":508},{"id":"enebro-oxicedro","bytes":63398,"sha256":"e9191b50bb875fa3fbe3cfd301a47fe6d7bc0de56eccbeb2a1aaede44cfcc528","width":508,"height":508},{"id":"enebro-marino","bytes":64872,"sha256":"f7f9194e381d793b2fe9eba289d1016764506800e863d7b4a3150e4ac3683401","width":508,"height":508}]){assert.ok(!pending.has(r.id));const b=fs.readFileSync(path.join(root,'photos',r.id+'.webp'));assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.deepEqual(photoImport.webpDimensions(b),[r.width,r.height]);}
for(const r of [{"id":"tomillo-blanco","bytes":55590,"sha256":"0425490d30d40b0b9e20df6f7e283916f078be0dd3e2c714bf8d8e6983b6c793","width":508,"height":508},{"id":"serpol","bytes":51094,"sha256":"adffaa6dc1b168b23a8198adc5a0699b8985435aa942119d239e5081e6188f51","width":508,"height":508},{"id":"tomillo-marroqui","bytes":68516,"sha256":"2779501a0054af6389d4dc8adfa14f43f58b996ec59d9f3a1ec039264d529aca","width":508,"height":508},{"id":"salvia-espanola","bytes":57134,"sha256":"4ecb515f4635f095b6384a40fd442fe98ceafa67bfaa71bc33b39544a71611e1","width":508,"height":508},{"id":"salvia-griega","bytes":55930,"sha256":"02f97e2371ba18bf640456c8e6b1a0ced03471467c58388412655cfe7bf1144f","width":508,"height":508}]){assert.ok(!pending.has(r.id));const b=fs.readFileSync(path.join(root,'photos',r.id+'.webp'));assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.deepEqual(photoImport.webpDimensions(b),[r.width,r.height]);}
assert.equal(pending.size,0,'Current catalog must have complete photo coverage');
for(const r of [{"id":"helicriso-madagascar","bytes":61766,"sha256":"eedc419293e2c5eeac5f069be1065da02cb91f7e41e41d2c0522a64a548a65fd","width":508,"height":508},{"id":"oregano-compacto","bytes":64202,"sha256":"f726af3a06850307cd9bb69ba8a27a5ab0b48141b1ce503f3b10ce776e778b69","width":508,"height":508},{"id":"monarda-silvestre","bytes":55598,"sha256":"240fcc5f23b77aea3fd2cb73215c3cfaed453941c5ef04a5303b0875b95d7028","width":508,"height":508},{"id":"hisopo-anisado","bytes":57296,"sha256":"509e9e91014cd09a3eff04788de65514fcada5fe9d8cd2b208dbd89661207e7e","width":508,"height":508},{"id":"albahaca-africana","bytes":59416,"sha256":"bffc9753f4f1473bc6351e33d0f994afb10317ac4f56727cbaf74ea5630d1e19","width":508,"height":508}]){assert.ok(!pending.has(r.id));const b=fs.readFileSync(path.join(root,'photos',r.id+'.webp'));assert.equal(b.length,r.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.deepEqual(photoImport.webpDimensions(b),[r.width,r.height]);}
const sample=fs.readFileSync(path.join(root,'photos','lavanda.webp'));const [w,h]=photoImport.webpDimensions(sample);assert.ok(w>0&&h>0);
const fixture={schema:1,images:[{id:'sample-test',origin:'ai-editorial',width:w,height:h,sha256:crypto.createHash('sha256').update(sample).digest('hex'),data:sample.toString('base64')}]};
if(w===h&&w>=480&&w<=2048){assert.equal(photoImport.validateManifest(fixture,new Set(['sample-test'])).length,1);assert.throws(()=>photoImport.validateManifest({...fixture,images:[{...fixture.images[0],sha256:'bad'}]},new Set(['sample-test'])));}
// Fixtures use existing image bytes solely to test validation, never as new botanical assets.
const stagedValidationBatch={status:'editorial-draft-not-in-app',profiles:staged.profiles.map(p=>({...p,image:{...p.image,status:'pending'}}))};
for(const p of staged.profiles){const bytes=fs.readFileSync(path.join(root,'photos',p.image.filename));assert.equal(bytes.length,p.image.bytes);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),p.image.sha256);assert.deepEqual(photoImport.webpDimensions(bytes),[508,508]);}
for(const p of batch140.profiles){const bytes=fs.readFileSync(path.join(root,'photos',p.image.filename));assert.equal(bytes.length,p.image.bytes);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),p.image.sha256);assert.deepEqual(photoImport.webpDimensions(bytes),[508,508]);}
for(const p of batch145.profiles){const bytes=fs.readFileSync(path.join(root,'photos',p.image.filename));assert.equal(bytes.length,p.image.bytes);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),p.image.sha256);assert.deepEqual(photoImport.webpDimensions(bytes),[508,508]);}
for(const p of batch150.profiles){const bytes=fs.readFileSync(path.join(root,'photos',p.image.filename));assert.equal(bytes.length,p.image.bytes);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),p.image.sha256);assert.deepEqual(photoImport.webpDimensions(bytes),[508,508]);}
// Newly integrated photographs must not duplicate any other catalog asset.
const latestPhotoNames=new Set(batch145.profiles.map(p=>p.image.filename));
const priorPhotoHashes=new Set(fs.readdirSync(path.join(root,'photos')).filter(n=>n.endsWith('.webp')&&!latestPhotoNames.has(n)).map(n=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'photos',n))).digest('hex')));
const latestPhotoHashes=new Set();
for(const p of batch145.profiles){assert.ok(!priorPhotoHashes.has(p.image.sha256)&&!latestPhotoHashes.has(p.image.sha256),'Duplicate new image: '+p.id);latestPhotoHashes.add(p.image.sha256);}
// Newly integrated photographs must not duplicate any other catalog asset.
const finalBatchNames=new Set(batch150.profiles.map(p=>p.image.filename));
const priorFinalHashes=new Set(fs.readdirSync(path.join(root,'photos')).filter(n=>n.endsWith('.webp')&&!finalBatchNames.has(n)).map(n=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'photos',n))).digest('hex')));
const finalBatchHashes=new Set();
for(const p of batch150.profiles){assert.ok(!priorFinalHashes.has(p.image.sha256)&&!finalBatchHashes.has(p.image.sha256),'Duplicate final batch image: '+p.id);finalBatchHashes.add(p.image.sha256);}
const stagedFixture={schema:1,images:staged.profiles.map((p,i)=>{
 const b=fs.readFileSync(path.join(root,'photos',['hierba-luisa','melisa','mirto','pachuli-heyneanus','tagetes-minuta'][i]+'.webp'));
 const [width,height]=photoImport.webpDimensions(b);
 return {id:p.id,origin:'ai-editorial',width,height,sha256:crypto.createHash('sha256').update(b).digest('hex'),data:b.toString('base64')};
})};
const tempStageRoot=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'atlas-stage-'));
try{
 fs.mkdirSync(path.join(tempStageRoot,'photos'));
 assert.equal(photoImport.validateStagedManifest(stagedFixture,stagedValidationBatch,tempStageRoot).length,5);
 assert.throws(()=>photoImport.validateStagedManifest({...stagedFixture,images:stagedFixture.images.slice(0,4)},stagedValidationBatch,tempStageRoot),/Incomplete/);
 assert.throws(()=>photoImport.validateStagedManifest(stagedFixture,stagedValidationBatch,root),/already exists/);
 fs.copyFileSync(path.join(root,'photos','hierba-luisa.webp'),path.join(tempStageRoot,'photos','existing.webp'));
 assert.throws(()=>photoImport.validateStagedManifest(stagedFixture,stagedValidationBatch,tempStageRoot),/duplicates an existing asset/);
 fs.unlinkSync(path.join(tempStageRoot,'photos','existing.webp'));
 assert.throws(()=>photoImport.validateStagedManifest({...stagedFixture,images:stagedFixture.images.map((r,i)=>i===1?{...stagedFixture.images[0],id:r.id}:r)},stagedValidationBatch,tempStageRoot),/Duplicate image bytes/);
 assert.equal(fs.readdirSync(path.join(tempStageRoot,'photos')).length,0,'Staged validation must not write images');
}finally{fs.rmSync(tempStageRoot,{recursive:true,force:true});}
assert.throws(()=>photoImport.validateManifest(fixture,new Set()));assert.throws(()=>photoImport.validateManifest({...fixture,images:[{...fixture.images[0],id:'../test'}]},new Set(['../test'])));
for(const m of d.academyModules){assert.ok(ids.has(m.photo));assert.ok(m.questions.length);for(const q of m.questions){assert.ok(q[0]&&q[3]);assert.ok(Number.isInteger(q[2])&&q[2]>=0&&q[2]<q[1].length);}}
for(const key of ['salida','corazon','fondo']){const group=d.perfumeNotes[key];assert.ok(group&&group.length&&new Set(group).size===group.length&&group.every(id=>oilIds.has(id)),'Invalid perfume notes '+key);}
sourceExists('perfumeNotes');sourceExists('perfumeOils');
assert.equal(d.blendProfiles.length,200,'Expected 200 aromatic ideas');
for(const b of d.blendProfiles){assert.ok(b.name&&b.description&&b.ids.length>=2&&b.ids.length<=4&&new Set(b.ids).size===b.ids.length&&b.ids.every(id=>oilIds.has(id)));assert.ok(['Floral','Cítrico','Herbal','Amaderado','Especiado','Resinoso'].includes(b.family));}
const earlierBlendKeys=new Set(d.blendProfiles.slice(0,100).map(b=>b.ids.slice().sort().join('|')));
for(const b of d.blendProfiles.slice(100)){const key=b.ids.slice().sort().join('|');assert.ok(!earlierBlendKeys.has(key),'Duplicate ingredients '+b.id);earlierBlendKeys.add(key);assert.ok(b.ids.every(id=>!pending.has(id)),'Missing image '+b.id);}
for(const [q,expected] of [['azahar','neroli'],['lavanda linalool','lavanda'],['rosmarinus officinalis','romero'],['apiaceae','anis']])assert.ok(d.oils.some(o=>o.id===expected&&d.catalogMatches(o,q)),q);
const journalEntry={id:'test',date:'2026-12-15',title:'Bosque verde',ids:['cedro','lavanda'],rating:5,note:'Madera y flores'};
assert.ok(d.journalValid(journalEntry));
assert.ok(!d.journalValid({...journalEntry,ids:['cedro','cedro']}));
assert.ok(!d.journalValid({...journalEntry,ids:['unknown']}));
assert.ok(!d.journalValid({...journalEntry,rating:6}));
assert.ok(!d.journalValid({...journalEntry,date:'2026-02-30'}));
assert.ok(d.journalMatch(journalEntry,'bosque lavanda','all'));
assert.ok(d.journalMatch(journalEntry,'','liked')&&!d.journalMatch({...journalEntry,rating:3},'','liked'));
assert.ok(d.journalCard({...journalEntry,title:'<script>'}).includes('&lt;script&gt;'));
assert.ok(d.store('journal',[journalEntry])&&d.load('journal',[])[0].id==='test');
const familyIds=d.familyAtlas.flatMap(([f])=>d.familyMembers(f).map(o=>o.id));
assert.equal(familyIds.length,d.oils.length,'Family coverage');
assert.equal(new Set(familyIds).size,d.oils.length,'Family duplicates');
assert.ok(d.familyScreen().includes(d.oils.length+' perfiles'));
assert.ok(!d.relatedFamily(d.oils[0]).includes('data-oil="'+d.oils[0].id+'"'));
const components=d.componentEntries();
assert.equal(new Set(components.map(x=>x[0])).size,components.length,'Duplicate compounds');
assert.ok(components.some(x=>x[0]==='1,8-cineol'&&d.componentMatches(x,'eucaliptol')));
assert.ok(d.componentMembers('Miristicina').some(o=>o.id==='macis'));
assert.ok(d.componentMembers('Miristicina').some(o=>o.id==='nuez-moscada'));
for(const o of d.oils)for(const n of d.oilComponents(o))assert.ok(d.componentMembers(n).some(x=>x.id===o.id),'Compound reverse index '+o.id);
sourceExists('chemGlossary');sourceExists('chemOverview');
assert.equal(d.chemicalGlossary.length,d.componentEntries().length,'Incomplete molecular descriptions');
assert.ok(d.componentEntries().every(x=>x[1]!=='Componente indexado'),'Unclassified compound');
for(const [name,record] of Object.entries(d.componentRecords)){assert.ok(d.chemicalGlossary.some(x=>x[0]===name));assert.match(record.formula,/^C\d+H\d+(O\d*)?$/);assert.ok(record.cid===null||/^\d+$/.test(record.cid));assert.ok(d.componentRecordPanel(name).includes(record.formula));}
assert.ok(d.componentRecordPanel('Camazuleno').includes('10719'));
assert.equal(Object.keys(d.academyLessons).length,d.academyModules.length,'Lesson coverage');
for(const m of d.academyModules){const l=d.academyLessons[m.id];assert.ok(l&&l.title&&l.sections.length===3&&l.sections.every(x=>x[0]&&x[1]),'Incomplete lesson '+m.id);assert.ok(l.examples.length>=2&&l.examples.every(id=>ids.has(id)),'Lesson examples '+m.id);for(const k of l.sources)sourceExists(k);}
assert.ok(d.markLesson('identidad'));assert.ok(d.markLesson('identidad'));assert.equal(d.load('academyRead',[]).length,1);assert.ok(!d.markLesson('unknown'));assert.ok(d.lessonExample('carrier-jojoba').includes('data-carrier="carrier-jojoba"'));
assert.ok(d.academyModules.every(m=>m.questions.length===10),'Minimum question coverage per module');
assert.ok(d.academyModules.length>=30,'Minimum lesson count');
assert.ok(d.academyModules.reduce((sum,m)=>sum+m.questions.length,0)===300,'Minimum total question coverage');
for(const id of ["citricos-identidad","fototoxicidad","lectura-estudios"]){const m=d.academyModules.find(m=>m.id===id);assert.equal(m.questions.length,10);assert.equal(new Set(m.questions.map(q=>q[0])).size,10);assert.ok(m.questions.every(q=>q[1].length===3&&new Set(q[1]).size===3));assert.ok(new Set(m.questions.map(q=>q[2])).size===3);assert.ok(!pending.has(m.photo));}
for(const id of ["cromatogramas","oxidacion-terpenos","etiquetado-alergenos","exposiciones-accidentales","adaptacion-olfativa","oxidacion-portadores"]){const m=d.academyModules.find(m=>m.id===id);assert.ok(m);assert.equal(m.questions.length,10);assert.equal(new Set(m.questions.map(q=>q[0])).size,10);assert.ok(m.questions.every(q=>q[1].length===3&&new Set(q[1]).size===3));assert.equal(new Set(m.questions.map(q=>q[2])).size,3);assert.ok(!pending.has(m.photo));}
for(const m of d.academyModules){assert.equal(m.questions.length,10);assert.ok(m.questions.every(q=>q[0].trim()&&q[3].trim()&&q[1].length===3&&new Set(q[1]).size===3&&Number.isInteger(q[2])&&q[2]>=0&&q[2]<3));assert.equal(new Set(m.questions.map(q=>q[2])).size,3);}
for(const b of d.blendProfiles.slice(150))assert.ok(b.ids.length>=3&&b.ids.length<=4,'Advanced concept '+b.id);
assert.equal(new Set(d.blendProfiles.map(b=>b.name)).size,200,'Distinct titles');
// Editorial monographs: exact audited copy, field-specific citations and no new catalog entries.
const editorialBatches=fs.readdirSync(path.join(__dirname,'../editorial')).filter(n=>/^monographs-\d+\.json$/.test(n)).sort().map(n=>JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial',n),'utf8')));
const expectedEditorial={};
for(const batch of editorialBatches){
 assert.equal(batch.status,'integrated-editorial-draft');
 for(const [id,m] of Object.entries(batch.profiles)){assert.ok(!expectedEditorial[id],'Repeated profile '+id);expectedEditorial[id]=m;}
 for(const [k,v] of Object.entries(batch.sources))assert.equal(JSON.stringify(d.sources[k]),JSON.stringify(v),k);
}
assert.equal(JSON.stringify(d.expandedMonographs),JSON.stringify(expectedEditorial));
assert.equal(d.oils.length,150);assert.equal(d.carriers.length,30);
assert.equal(Object.keys(d.expandedMonographs).length,180);
assert.equal(d.oils.filter(o=>d.catalogFilterMatches(o,'monograph')).length,150);
assert.equal(d.oils.filter(o=>d.catalogFilterMatches(o,'deep')).length,20);
const atlasIndex=d.atlasRecords();
assert.equal(atlasIndex.profiles.length,180);
assert.equal(atlasIndex.content.filter(r=>r.kind==='chapter').length,Object.values(d.deepMonographs).flat().length);
assert.equal(atlasIndex.byKey.size,atlasIndex.profiles.length+atlasIndex.content.length);
assert.ok(atlasIndex.content.length>=1600);
assert.deepEqual(JSON.parse(JSON.stringify(d.atlasMatches('mānuka').profiles.map(x=>x.record.key))),JSON.parse(JSON.stringify(d.atlasMatches('manuka').profiles.map(x=>x.record.key))));
assert.equal(d.atlasMatches('lavanda verdadera').profiles[0].record.profileId,'lavanda');
assert.equal(d.atlasMatches('jojoba').profiles[0].record.profileId,'carrier-jojoba');
assert.equal(d.atlasMatches('cavidades ya formadas').content[0].record.key,'naranja:reading-flavedo');
const study=d.atlasMatches('41 mujeres sanas').content[0].record;
assert.equal(study.key,'bergamota:reading-investigacion');
assert.match(d.atlasSnippet(study,'41 mujeres sanas'),/<mark>41 mujeres sanas<\/mark>/);
assert.ok(d.atlasMatches('geranio citronelol').content.some(x=>x.record.profileId==='geranio'));
assert.equal(d.atlasMatches('zz-nada-1234').content.length,0);
assert.equal(d.atlasMatches('a').profiles.length,0);
for(const r of atlasIndex.content){
 assert.ok(d.oils.some(o=>o.id===r.profileId)||d.carriers.some(c=>c.id===r.profileId));
 const o=[...d.oils,...d.carriers].find(o=>o.id===r.profileId);
 if(r.kind==='chapter')assert.ok(d.deepChaptersFor(o).some(c=>'reading-'+c.id===r.target));
 else assert.ok(d.readerSectionsFor(o,r.carrier).some(([id])=>id===r.target));
}

for(const o of [...d.oils,...d.carriers]){
 const carrier=d.carriers.includes(o);
 assert.deepEqual(JSON.parse(JSON.stringify(d.readerIndexEntries(o,carrier).map(({id,label})=>[id,label]))),JSON.parse(JSON.stringify(d.readerSectionsFor(o,carrier))));
 const chapters=d.deepChaptersFor(o)||[];
 assert.deepEqual(JSON.parse(JSON.stringify(d.readerIndexEntries(o,carrier,'chapters').map(e=>[e.id,e.label]))),JSON.parse(JSON.stringify(chapters.map(c=>['reading-'+c.id,c.title]))));
 assert.equal(Boolean(d.readerResumeInfo(o)),Boolean(chapters.length));
}

assert.equal(d.carriers.filter(c=>d.carrierPhotoMatches(c,'monograph')).length,30);
const editorialBodies=new Set();
for(const o of all){
 const carrier=o.id.startsWith('carrier-'),m=d.monographFor(o);
 const nav=d.readerSectionsFor(o,carrier).map(([id])=>id);
 assert.equal(new Set(nav).size,nav.length,o.id);
 assert.ok(m,'Missing expanded monograph '+o.id);
 assert.equal(m.sections.length,3,o.id);assert.ok(nav.includes('monograph')&&nav.includes('evidence')&&nav.includes('precautions'));
 const blocks=[...m.sections,m.evidence,m.caution];
 const wordCount=blocks.reduce((n,b)=>n+b.body.trim().split(/\s+/).length,0);
 assert.ok(wordCount>=180,o.id+' content too short');
 for(const b of blocks){
   assert.ok(b.title.length>5&&b.body.length>130&&b.sources.length>0,o.id);
   assert.ok(!editorialBodies.has(b.body),'duplicate editorial paragraph '+o.id);editorialBodies.add(b.body);
   for(const k of b.sources){
     assert.ok(d.sources[k]?.[1].startsWith('https://'),o.id+' '+k);
     assert.ok(d.editorialReferenceKeys(o,carrier).includes(k),o.id+' missing citation '+k);
   }
 }
 assert.equal((d.monographPanel(o).match(/data-editorial-part=/g)||[]).length,3);
 assert.ok(d.evidencePanel(o,carrier).includes('data-editorial-part="evidence"'));
 assert.ok(d.precautionExpansion(o).includes('data-editorial-part="caution"'));
}
assert.equal(editorialBodies.size,900);
assert.equal([...editorialBodies].reduce((n,body)=>n+body.trim().split(/\s+/).length,0),53167);
// Documentary review: audit trail must correspond to the real, deployed text and sources.
const review201=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-201.json'),'utf8'));
assert.equal(review201.status,'editorial-documentary-review-not-professional');
assert.equal(review201.profileIds.length,12);assert.equal(new Set(review201.profileIds).size,12);
assert.equal(review201.modifiedBlocks,34);assert.equal(review201.changes.length,34);
assert.equal(review201.wordCountAfter,45674);
assert.equal(review201.wordCountAfter-review201.wordCountBefore,review201.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
const reviewedParts=new Set();
for(const c of review201.changes){
 assert.ok(review201.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review201.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs.bergamota.evidence.body,/insuficiente.*monografía de uso tradicional/);
assert.match(d.expandedMonographs.menta.evidence.body,/certeza muy baja/);
assert.match(d.expandedMonographs['carrier-coco'].sections[1].body,/aceite de coco tostado/);
console.log('PASS: 12 documentary review profiles, 34 revised blocks and traceable editorial changes.');
// Second review: preserve the first audit's historical count and validate the new documented edits.
const review202=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-202.json'),'utf8'));
assert.equal(review202.status,'editorial-documentary-review-not-professional');
assert.equal(review202.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds]).size,24);
assert.equal(review202.modifiedBlocks,22);
assert.equal(review202.changes.length,22);
assert.equal(review202.wordCountBefore,review201.wordCountAfter);
assert.equal(review202.wordCountAfter,45818);
assert.equal(review202.wordCountAfter-review202.wordCountBefore,review202.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review202.changes){
 assert.ok(review202.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review202.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs['carrier-oliva'].evidence.body,/dos estudios.*contralaterales/);
assert.match(d.expandedMonographs['carrier-girasol'].evidence.body,/mismos adultos.*No fue un grupo independiente/);
assert.match(d.expandedMonographs['carrier-argan'].evidence.body,/60 mujeres posmenopáusicas/);
assert.match(d.expandedMonographs.lavandin.evidence.body,/limitada o inconsistente/);
assert.match(d.expandedMonographs.clavo.caution.body,/intoxicación grave/);
console.log('PASS: 24 documentary review profiles, 56 revised blocks across two audited batches.');
// Third review: historical counts, original sources and corrections must remain traceable.
const review203=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-203.json'),'utf8'));
assert.equal(review203.status,'editorial-documentary-review-not-professional');
assert.equal(review203.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds]).size,36);
assert.equal(review203.modifiedBlocks,27);
assert.equal(review203.changes.length,27);
assert.equal(review203.wordCountBefore,review202.wordCountAfter);
assert.equal(review203.wordCountAfter,45959);
assert.equal(review203.wordCountAfter-review203.wordCountBefore,review203.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review203.changes){
 assert.ok(review203.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review203.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.equal(review203.sourceCorrections.length,2);
for(const c of review203.sourceCorrections){assert.ok(c.before!==c.after&&c.reason.length>20);assert.equal(d.sources[c.key][0],c.after);}
assert.match(d.expandedMonographs.palmarosa.sections[1].body,/tabla 4.*resumen del artículo intercambia/);
assert.match(d.expandedMonographs.neroli.evidence.body,/81 participantes iniciales, 18 abandonos y 63 mujeres/);
assert.match(d.expandedMonographs.neroli.evidence.body,/no en estrés percibido entre grupos ni en cortisol o estrógenos/);
assert.match(d.expandedMonographs['rosa-damasco'].evidence.body,/28 ensayos.*no diferencias significativas en depresión/);
assert.match(d.expandedMonographs['carrier-cartamo'].evidence.body,/formulación.*no demuestra que el cártamo aislado/);
console.log('PASS: 36 documentary review profiles, 83 revised blocks across three audited batches and corrected citation metadata.');
// Fourth review: distinguish medicinal preparations, clinical and laboratory evidence.
const review204=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-204.json'),'utf8'));
assert.equal(review204.status,'editorial-documentary-review-not-professional');
assert.equal(review204.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds]).size,48);
assert.equal(review204.modifiedBlocks,28);
assert.equal(review204.changes.length,28);
assert.equal(review204.wordCountBefore,review203.wordCountAfter);
assert.equal(review204.wordCountAfter,46486);
assert.equal(review204.wordCountAfter-review204.wordCountBefore,review204.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review204.changes){
 assert.ok(review204.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review204.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs['manzanilla'].evidence.body,/espasmódico/);
assert.match(d.expandedMonographs['manzanilla-alemana'].evidence.body,/descartado afecciones graves/);
assert.match(d.expandedMonographs['hierba-limon'].evidence.body,/No constituye un ensayo de eficacia del aceite de C\. citratus/);
assert.match(d.expandedMonographs['melisa'].caution.body,/antes de una conclusión firme/);
assert.match(d.expandedMonographs['carrier-borraja'].evidence.body,/1\.596 participantes/);
assert.match(d.expandedMonographs['citronela'].evidence.body,/AEMPS/);
console.log('PASS: 48 documentary review profiles, 111 revised blocks across four audited batches.');
// Fifth review: regulatory scope, constituent-specific safety and clinical study limitations.
const review205=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-205.json'),'utf8'));
assert.equal(review205.status,'editorial-documentary-review-not-professional');
assert.equal(review205.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds]).size,60);
assert.equal(review205.modifiedBlocks,27);
assert.equal(review205.changes.length,27);
assert.equal(review205.wordCountBefore,review204.wordCountAfter);
assert.equal(review205.wordCountAfter,47015);
assert.equal(review205.wordCountAfter-review205.wordCountBefore,review205.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review205.changes){
 assert.ok(review205.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review205.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs.tulsi.evidence.body,/24 estudios de ingestión/);
assert.match(d.expandedMonographs.tulsi.caution.body,/grupo 2A/);
assert.match(d.expandedMonographs.salvia.evidence.body,/sin una monografía adoptada/);
assert.match(d.expandedMonographs['salvia-espanola'].evidence.body,/36 adultos sanos/);
assert.match(d.expandedMonographs['canela-corteza'].evidence.body,/no a eficacia bien establecida/);
assert.match(d.expandedMonographs['canela-hoja'].sections[1].body,/93,6 % de eugenol/);
assert.match(d.expandedMonographs['carrier-canamo'].sections[1].body,/Futura y Codimono/);
console.log('PASS: 60 documentary review profiles, 138 revised blocks across five audited batches.');
// Sixth review: extraction-dependent phototoxicity and evidence specific to the tested ingredient.
const review206=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-206.json'),'utf8'));
assert.equal(review206.status,'editorial-documentary-review-not-professional');
assert.equal(review206.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds]).size,72);
assert.equal(review206.modifiedBlocks,29);
assert.equal(review206.changes.length,29);
assert.equal(review206.wordCountBefore,review205.wordCountAfter);
assert.equal(review206.wordCountAfter,47609);
assert.equal(review206.wordCountAfter-review206.wordCountBefore,review206.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review206.changes){
 assert.ok(review206.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review206.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs.mandarina.caution.body,/hidroperóxidos/);
assert.match(d.expandedMonographs.pomelo.evidence.body,/CYP3A4/);
assert.match(d.expandedMonographs.lima.caution.body,/lima destilada/);
assert.match(d.expandedMonographs.yuzu.evidence.body,/20 mujeres sanas/);
assert.match(d.expandedMonographs.calamondin.caution.body,/374 aceites/);
assert.match(d.expandedMonographs['mano-buda'].evidence.body,/alfa-glucosidasa/);
assert.match(d.expandedMonographs['carrier-ciruela'].caution.body,/amigdalina/);
for(const id of ['naranja-amarga','pummelo','calamondin','mano-buda'])assert.match(d.expandedMonographs[id].caution.title+' '+d.expandedMonographs[id].caution.body,/fototoxicidad/i,id);
console.log('PASS: 72 documentary review profiles, 167 revised blocks across six audited batches.');
// Seventh review: wood authenticity, conservation, clinical scope and carrier safety.
const review207=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-207.json'),'utf8'));
assert.equal(review207.status,'editorial-documentary-review-not-professional');
assert.equal(review207.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds]).size,84);
assert.equal(review207.modifiedBlocks,25);
assert.equal(review207.changes.length,25);
assert.equal(review207.wordCountBefore,review206.wordCountAfter);
assert.equal(review207.wordCountAfter,48079);
assert.equal(review207.wordCountAfter-review207.wordCountBefore,review207.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review207.changes){
 assert.ok(review207.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review207.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
for(const c of review207.sourceCorrections)assert.equal(d.sources[c.key][0],c.after,c.key);
assert.match(d.expandedMonographs.cedro.evidence.body,/86 personas/);
assert.match(d.expandedMonographs.cedro.caution.body,/En Peligro/);
assert.match(d.expandedMonographs.sandalo.sections[1].body,/seis aceites/);
assert.match(d.expandedMonographs['sandalo-australiano'].caution.body,/junio de 2027/);
assert.match(d.expandedMonographs['carrier-marula'].sections[2].body,/44 aceites/);
assert.match(d.expandedMonographs['carrier-kukui'].evidence.body,/24 participantes/);
assert.match(d.expandedMonographs['carrier-comino-negro'].caution.body,/atención médica urgente/);
console.log('PASS: 84 documentary review profiles, 192 revised blocks across seven audited batches.');
// Eighth documentary review: resin, wood and spice oils.
const review208=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-208.json'),'utf8'));
assert.equal(review208.status,'editorial-documentary-review-not-professional');
assert.equal(review208.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds,...review208.profileIds]).size,96);
assert.equal(review208.modifiedBlocks,25);
assert.equal(review208.changes.length,25);
assert.equal(review208.wordCountBefore,review207.wordCountAfter);
assert.equal(review208.wordCountAfter,48507);
assert.equal(review208.wordCountAfter-review208.wordCountBefore,review208.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review208.changes){
 assert.ok(review208.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review208.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
for(const c of review208.sourceCorrections)assert.equal(d.sources[c.key][0],c.after,c.key);
assert.match(d.expandedMonographs.cardamomo.evidence.body,/extractos acuosos y etanólicos, no con ese aceite/);
assert.match(d.expandedMonographs.mirra.sections[2].body,/durante la extracción/);
assert.match(d.expandedMonographs['incienso-india'].caution.body,/5,96 % de área cromatográfica relativa no corregida/);
assert.match(d.expandedMonographs.davana.sections[1].body,/66,36 %.*60,56 %.*40,54 %/);
assert.match(d.expandedMonographs['palo-santo'].sections[2].body,/68,52 % de limoneno y 20,37 % de mentofurano/);
assert.match(d.expandedMonographs['pimienta-negra'].evidence.body,/no equivale a abstinencia sostenida/);
console.log('PASS: 96 documentary review profiles, 217 revised blocks across eight audited batches.');
// Ninth documentary review: Apiaceae and Myristica.
const review209=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-209.json'),'utf8'));
assert.equal(review209.status,'editorial-documentary-review-not-professional');
assert.equal(review209.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds,...review208.profileIds,...review209.profileIds]).size,108);
assert.equal(review209.modifiedBlocks,25);
assert.equal(review209.changes.length,25);
assert.equal(review209.wordCountBefore,review208.wordCountAfter);
assert.equal(review209.wordCountAfter,49009);
assert.equal(review209.wordCountAfter-review209.wordCountBefore,review209.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review209.changes){
 assert.ok(review209.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review209.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
for(const c of review209.sourceCorrections)assert.equal(d.sources[c.key][0],c.after,c.key);
assert.match(d.expandedMonographs.anis.caution.body,/menores de 18 años/);
assert.match(d.expandedMonographs.hinojo.evidence.body,/beneficio y riesgo continuó siendo desfavorable/);
assert.match(d.expandedMonographs.eneldo.sections[1].body,/46,1 %.*43,8 %.*49,8 %.*37,8 %/);
assert.match(d.expandedMonographs['angelica-raiz'].sections[1].body,/13,2 % de una señal conjunta asignada a beta-felandreno y limoneno/);
assert.match(d.expandedMonographs['angelica-raiz'].caution.title,/fototoxicidad/i);
assert.match(d.expandedMonographs.comino.sections[2].body,/pertenecen al perfil lipídico, no a la composición del destilado/);
assert.match(d.expandedMonographs.macis.sections[2].body,/8,10 %.*6,24 %.*5,21 %.*3,16 %/);
console.log('PASS: 108 documentary review profiles, 242 revised blocks across nine audited batches.');
// Tenth documentary review: conifer oils, tissue and analytical phase.
const review210=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-210.json'),'utf8'));
assert.equal(review210.status,'editorial-documentary-review-not-professional');
assert.equal(review210.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds,...review208.profileIds,...review209.profileIds,...review210.profileIds]).size,120);
assert.equal(review210.modifiedBlocks,25);
assert.equal(review210.changes.length,25);
assert.equal(review210.wordCountBefore,review209.wordCountAfter);
assert.equal(review210.wordCountAfter,49515);
assert.equal(review210.wordCountAfter-review210.wordCountBefore,review210.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review210.changes){
 assert.ok(review210.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review210.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
for(const c of review210.sourceCorrections)assert.equal(d.sources[c.key][0],c.after,c.key);
assert.match(d.expandedMonographs.enebro.caution.body,/enfermedad renal grave/);
assert.match(d.expandedMonographs['abeto-siberiano'].sections[1].body,/30,63 %.*40 %.*34,75 %/);
assert.match(d.expandedMonographs['alerce-siberiano'].sections[2].body,/No son 233 componentes de su aceite esencial/);
assert.match(d.expandedMonographs['picea-negra'].sections[1].body,/41,8 %.*7,4 %.*29,6 %.*13,5 %/);
assert.match(d.expandedMonographs['picea-comun'].sections[2].body,/12,4 %.*11,3 %.*24,7 %.*24,8 %/);
assert.match(d.expandedMonographs['pino-cembro'].sections[1].body,/36,2 %.*34,3 %.*52,9 %.*29,3 %/);
assert.match(d.expandedMonographs['pino-silvestre'].evidence.body,/no demuestra un efecto antitumoral en seres humanos/);
console.log('PASS: 120 documentary review profiles, 267 revised blocks across ten audited batches.');
// Eleventh documentary review: Eucalyptus and Melaleuca oil identities and evidence.
const review211=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-211.json'),'utf8'));
assert.equal(review211.status,'editorial-documentary-review-not-professional');
assert.equal(review211.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds,...review208.profileIds,...review209.profileIds,...review210.profileIds,...review211.profileIds]).size,132);
assert.equal(review211.modifiedBlocks,26);
assert.equal(review211.changes.length,26);
assert.equal(review211.wordCountBefore,review210.wordCountAfter);
assert.equal(review211.wordCountAfter,50050);
assert.equal(review211.wordCountAfter-review211.wordCountBefore,review211.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review211.changes){
 assert.ok(review211.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review211.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
for(const c of review211.sourceCorrections)assert.equal(d.sources[c.key][0],c.after,c.key);
assert.match(d.expandedMonographs.niaouli.sections[1].body,/65,4 %.*24,8 %.*9,8 %.*frecuencias de muestras clasificadas/);
assert.match(d.expandedMonographs['melaleuca-ericifolia'].evidence.body,/No pudieron determinar una concentración mínima inhibitoria frente a ninguna/);
assert.match(d.expandedMonographs['eucalipto-limon'].sections[2].body,/OLE.*PMD.*destilado puro.*AEMPS/);
assert.match(d.expandedMonographs['eucalipto-smithii'].caution.body,/no provoques el vómito.*91 562 04 20/);
assert.match(d.expandedMonographs['eucalipto-polybractea'].caution.body,/menores de 30 meses.*espasmo laríngeo/);
assert.match(d.expandedMonographs['eucalipto-smithii'].evidence.body,/no dispone de ensayos clínicos controlados/);
assert.match(d.expandedMonographs['melaleuca-leucadendra'].sections[2].body,/14,11 %.*12,94 %.*11,77 %.*sin cineol registrado/);
console.log('PASS: 132 documentary review profiles, 293 revised blocks across eleven audited batches.');
// Twelfth documentary review: Lamiaceae, numerical specificity and internally inconsistent results.
const review212=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-212.json'),'utf8'));
assert.equal(review212.status,'editorial-documentary-review-not-professional');
assert.equal(review212.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds,...review208.profileIds,...review209.profileIds,...review210.profileIds,...review211.profileIds,...review212.profileIds]).size,144);
assert.equal(review212.modifiedBlocks,30);
assert.equal(review212.changes.length,30);
assert.equal(review212.wordCountBefore,review211.wordCountAfter);
assert.equal(review212.wordCountAfter,50908);
assert.equal(review212.wordCountAfter-review212.wordCountBefore,review212.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review212.changes){
 assert.ok(review212.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review212.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs['ajedrea-montana'].sections[2].body,/54,4 %.*43,72 %.*discordantes/);
assert.match(d.expandedMonographs['ajedrea-jardin'].sections[1].body,/49,0 %.*39,84 %.*0,1 %.*No se trata de dos estudios independientes/);
assert.match(d.expandedMonographs['tomillo-aceitunero'].evidence.body,/reducía|reducía la viabilidad de fibroblastos/);
assert.match(d.expandedMonographs['tomillo-blanco'].evidence.body,/No incluye T\. mastichina/);
assert.match(d.expandedMonographs['menta-campo'].sections[2].body,/TRPM8/);
assert.match(d.expandedMonographs['tomillo-cabezudo'].sections[0].body,/Coridothymus capitatus.*Thymus capitatus.*Origanum capitatum/);
assert.match(d.expandedMonographs.serpol.sections[1].body,/o-cimeno, no p-cimeno/);
assert.match(d.expandedMonographs['tomillo-marroqui'].sections[2].body,/19,3 %.*10,0 %.*3,8 %.*37 %.*13,7 %/);
console.log('PASS: 144 documentary review profiles, 323 revised blocks across twelve audited batches.');
// Thirteenth documentary review: source discrepancies, sample-specific chemistry, and evidence boundaries.
const review213=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-213.json'),'utf8'));
assert.equal(review213.status,'editorial-documentary-review-not-professional');
assert.equal(review213.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds,...review208.profileIds,...review209.profileIds,...review210.profileIds,...review211.profileIds,...review212.profileIds,...review213.profileIds]).size,156);
assert.equal(review213.modifiedBlocks,28);
assert.equal(review213.changes.length,28);
assert.equal(review213.wordCountBefore,review212.wordCountAfter);
assert.equal(review213.wordCountAfter,51766);
assert.equal(review213.wordCountAfter-review213.wordCountBefore,review213.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review213.changes){
 assert.ok(review213.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review213.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs['menta-silvestre'].sections[2].body,/14,36 %.*16,11 %.*41,73 %.*origen del ftalato no puede establecerse/);
assert.match(d.expandedMonographs['menta-acuatica'].sections[2].body,/12,12 %.*7,96 %.*31,89 %.*No puede concluirse/);
assert.match(d.expandedMonographs.mastranzo.sections[1].body,/74,69 %.*60,3 %.*60,4 %.*discrepancia/);
assert.match(d.expandedMonographs.mastranzo.evidence.body,/40,10 %.*17 % para ftalato de dietilo/);
assert.match(d.expandedMonographs['menta-silvestre'].evidence.body,/Ames positivo previsto.*No significa que se hayan realizado esas pruebas/);
assert.match(d.expandedMonographs['hisopo-anisado'].evidence.body,/Aromat de Buzău.*no demuestra que el producto trate cáncer/);
assert.match(d.expandedMonographs['monarda-silvestre'].sections[1].body,/54,3 %, 62,2 % y 8,9 %.*8,4 %, 2,3 % y 41,3 %/);
assert.match(d.expandedMonographs['pachuli-heyneanus'].sections[2].body,/no encontró correlaciones estadísticamente significativas/);
console.log('PASS: 156 documentary review profiles, 351 revised blocks across thirteen audited batches.');
// Supplemental precision review: existing profiles are not counted twice.
const supplement214=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-214-supplement.json'),'utf8'));
assert.equal(supplement214.status,'editorial-documentary-review-not-professional');
assert.equal(supplement214.profileIds.length,6);
assert.ok(supplement214.profileIds.every(id=>review213.profileIds.includes(id)));
assert.equal(supplement214.modifiedBlocks,6);
assert.equal(supplement214.changes.length,6);
assert.equal(supplement214.wordCountBefore,review213.wordCountAfter);
assert.equal(supplement214.wordCountAfter,51945);
assert.equal(supplement214.wordCountAfter-supplement214.wordCountBefore,supplement214.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of supplement214.changes){
 assert.ok(supplement214.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of supplement214.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs['hisopo-anisado'].sections[1].body,/63,27 %.*63,37 %.*discrepancia interna/);
assert.match(d.expandedMonographs['pachuli-heyneanus'].evidence.body,/no mostraron actividad.*tampoco se redujo la migración de leucocitos/);
assert.match(d.expandedMonographs['pachuli-heyneanus'].evidence.body,/r = 0,73.*r = −0,73.*discrepancia de signo/);
assert.match(d.expandedMonographs['albahaca-africana'].evidence.body,/filetes de tilapia.*interacción aditiva/);
assert.match(d.expandedMonographs['menta-silvestre'].sections[1].body,/hidrodestilación y destilación-extracción simultánea/);
console.log('PASS: 156 documentary review profiles, 357 revised blocks including six supplementary blocks.');
// Fourteenth documentary review: organ-specific data, corrected source and conflicting primary-study tables.
const review215=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-215.json'),'utf8'));
assert.equal(review215.status,'editorial-documentary-review-not-professional');
assert.equal(review215.profileIds.length,12);
assert.equal(new Set([...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds,...review208.profileIds,...review209.profileIds,...review210.profileIds,...review211.profileIds,...review212.profileIds,...review213.profileIds,...review215.profileIds]).size,168);
assert.equal(review215.modifiedBlocks,29);
assert.equal(review215.changes.length,29);
assert.equal(review215.wordCountBefore,supplement214.wordCountAfter);
assert.equal(review215.wordCountAfter,52691);
assert.equal(review215.wordCountAfter-review215.wordCountBefore,review215.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review215.changes){
 assert.ok(review215.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review215.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
for(const c of review215.sourceCorrections)assert.equal(d.sources[c.key][0],c.after,c.key);
assert.match(d.expandedMonographs.litsea.sections[1].body,/3,04 %.*3,14 %.*discrepancia/);
assert.match(d.expandedMonographs['pimienta-jamaica'].evidence.body,/solo del aceite de hojas/);
assert.match(d.expandedMonographs.cubeba.evidence.body,/340,56.*259,6.*discordancia/);
assert.match(d.expandedMonographs['helicriso-madagascar'].sections[1].body,/47,4 %.*47,7 %.*discrepancia/);
assert.match(d.expandedMonographs['citronela-ceilan'].caution.body,/abril de 2025/);
assert.equal(reviewedParts.size,386);
console.log('PASS: 168 documentary review profiles, 386 revised blocks including supplemental audit.');
// Fifteenth documentary review: complete first-pass coverage, not professional or clinical approval.
const review216=JSON.parse(fs.readFileSync(path.join(__dirname,'../editorial/review-216.json'),'utf8'));
assert.equal(review216.status,'editorial-documentary-review-not-professional');
assert.equal(review216.profileIds.length,12);
const auditedProfiles=[...review201.profileIds,...review202.profileIds,...review203.profileIds,...review204.profileIds,...review205.profileIds,...review206.profileIds,...review207.profileIds,...review208.profileIds,...review209.profileIds,...review210.profileIds,...review211.profileIds,...review212.profileIds,...review213.profileIds,...review215.profileIds,...review216.profileIds];
assert.equal(auditedProfiles.length,180);
assert.deepEqual([...new Set(auditedProfiles)].sort(),Object.keys(d.expandedMonographs).sort());
assert.equal(review216.modifiedBlocks,29);
assert.equal(review216.changes.length,29);
assert.equal(review216.wordCountBefore,review215.wordCountAfter);
assert.equal(review216.wordCountAfter,53167);
assert.equal(review216.wordCountAfter-review216.wordCountBefore,review216.changes.reduce((n,c)=>n+c.newWords-c.oldWords,0));
for(const c of review216.changes){
 assert.ok(review216.profileIds.includes(c.id)&&c.reason.length>20);
 const key=c.id+':'+c.part;assert.ok(!reviewedParts.has(key));reviewedParts.add(key);
 const m=d.expandedMonographs[c.id];assert.ok(m);
 const block=c.part.startsWith('section-')?m.sections[Number(c.part.slice(8))]:m[c.part];
 assert.ok(block,key);assert.deepEqual(JSON.parse(JSON.stringify(block.sources)),c.referenceKeys,key);
 assert.equal(block.body.trim().split(/\s+/).length,c.newWords,key);
}
for(const k of review216.newReferences)assert.ok(d.sources[k]?.[1].startsWith('https://'),k);
assert.match(d.expandedMonographs.ravintsara.sections[0].body,/Cryptocarya agathophylla/);
assert.match(d.expandedMonographs['cedro-texas'].evidence.body,/CO₂ supercrítico.*no al cedro de Texas/);
assert.match(d.expandedMonographs['cedro-china'].sections[0].body,/Platycladus orientalis/);
assert.match(d.expandedMonographs['enebro-marino'].sections[1].body,/3,2 %.*13,2 %.*discordancia/);
assert.match(d.expandedMonographs['enebro-oxicedro'].sections[1].body,/intercambia las cifras.*0,7 % de sabineno/);
assert.match(d.expandedMonographs['jengibre-blanco-rizoma'].sections[2].body,/8,77 %.*5,66 %.*Bageshwar/);
assert.match(d.expandedMonographs['mirto-limon'].sections[1].body,/52,13 %.*37,65 %.*89,78 %/);
assert.match(d.expandedMonographs['hinoki-hojas'].evidence.body,/WI38.*ratas.*no ensayos en pacientes/);
assert.equal(reviewedParts.size,415);
console.log('PASS: all 180 profiles covered by documentary review; 415 distinct revised blocks including supplemental audit.');
// Hazelnut: the published table includes the bleached sample omitted in the narrative.
assert.deepEqual(JSON.parse(JSON.stringify(d.carrierLipids['carrier-avellana'].acids)),[['Oleico',83.76,84.68],['Linoleico',6.79,8.56]]);
assert.match(d.carrierLipids['carrier-avellana'].summary,/tabla 2.*83,76.*84,08/);
assert.ok(all.every(o=>d.monographFor(o)),'Every oil must have an expanded monograph');
console.log('PASS: 180 expanded monographs, 900 distinct paragraphs with field-specific references, 150 essential and 30 carrier oils unchanged.');
console.log(`PASS: ${d.oils.length} essential oils, ${d.carriers.length} carriers, ${all.length-pending.size+1} WebP assets, ${pending.size} pending, ${d.academyModules.length} modules, ${d.blendProfiles.length} aromatic ideas.`);

// Reader continuity remains a local validated preference; chapter navigation never edits editorial records.
assert.equal(d.homeResumeCard(),'');
assert.equal(d.validatedLastReading({id:'__proto__',chapter:'botanica'}),null);
assert.equal(d.validatedLastReading({id:'lavanda',chapter:'missing'}),null);
assert.deepEqual(JSON.parse(JSON.stringify(d.validatedLastReading({id:'lavanda',chapter:deep.chapters[0].id,ignored:'private'}))),{id:'lavanda',chapter:deep.chapters[0].id});
for(const o of d.oils.filter(o=>d.deepChaptersFor(o))){
 const chapters=d.deepChaptersFor(o),panel=d.longReadPanel(o);
 assert.equal((panel.match(/class="chapter-steps"/g)||[]).length,chapters.length);
 assert.equal((panel.match(/data-reader-chapter="monograph"/g)||[]).length,1);
 assert.ok(panel.includes('data-reader-chapter="reading-'+chapters[1].id+'"'));
 for(const c of chapters){for(const id of d.readingGalleries[o.id]?.[c.id]||[]){
  if(id===o.id)assert.ok(!panel.includes('data-related-key="'+c.id+':'+id+'"'));
  else assert.ok(panel.includes('data-related-key="'+c.id+':'+id+'"'));
 }}
}
console.log('PASS: validated local read position, adjacent chapter links and real cross-referenced profiles.');

// Important reference fields precede long-form reading; all IDs and navigation targets stay intact.
for(const o of all){
 const carrier=o.id.startsWith('carrier-'),nav=d.readerSectionsFor(o,carrier).map(([id])=>id);
 assert.ok(nav.indexOf('precautions')<nav.indexOf(carrier?'lipids':'chemistry'));
 assert.ok(nav.indexOf('identity')<nav.indexOf(carrier?'lipids':'chemistry'));
 if(d.deepChaptersFor(o))assert.equal(nav.indexOf('longread'),nav.indexOf('monograph')+1);
 assert.equal(nav.at(-1),'my-note');
 assert.ok(d.readerQuickLinks(carrier).includes('data-jump="precautions"'));
 assert.ok(d.readerQuickLinks(carrier).includes('data-jump="identity"'));
 assert.ok(d.readerQuickLinks(carrier).includes('data-jump="'+(carrier?'lipids':'chemistry')+'"'));
}
console.log('PASS: all 180 profiles retain direct access to essential reference sections.');

// The dedicated personal index is a deduplicated union; note text is never a search field.
vm.runInContext("saved=['lavanda','carrier-jojoba'];notes={lavanda:'QA private phrase',romero:'QA private phrase'}",ctx);
const personalIds=(...args)=>Array.from(d.collectionProfiles(...args),o=>o.id).sort();
assert.deepEqual(personalIds('','all','all'),['carrier-jojoba','lavanda','romero']);
assert.deepEqual(personalIds('','saved','all'),['carrier-jojoba','lavanda']);
assert.deepEqual(personalIds('','notes','all'),['lavanda','romero']);
assert.deepEqual(personalIds('','all','carrier'),['carrier-jojoba']);
assert.deepEqual(personalIds('rÓméro','notes','essential'),['romero']);
assert.deepEqual(personalIds('QA private phrase','all','all'),[]);
console.log('PASS: personal profile identity index, deduplication, filters and private text isolation.');

// The area model is deterministic, complete and shares the same index targets for both profile types.
for(const o of all){
 const carrier=o.id.startsWith('carrier-'),areas=d.readerAreaSections(o,carrier),nav=d.readerSectionsFor(o,carrier);
 assert.deepEqual(Array.from(areas,a=>a.key),['consult','reading','science','personal']);
 assert.deepEqual(JSON.parse(JSON.stringify(areas.flatMap(a=>a.sections))),JSON.parse(JSON.stringify(nav)));
 assert.ok(areas[0].sections.some(([id])=>id==='precautions')&&areas[0].sections.some(([id])=>id==='identity'));
 assert.ok(areas[1].sections.some(([id])=>id==='monograph'));
 assert.equal(areas[1].sections.some(([id])=>id==='longread'),Boolean(d.deepChaptersFor(o)));
 assert.ok(areas[2].sections.some(([id])=>id===(carrier?'lipids':'chemistry'))&&areas[2].sections.some(([id])=>id==='evidence')&&areas[2].sections.some(([id])=>id==='references'));
 assert.deepEqual(Array.from(areas[3].sections,x=>x[0]),['storage','my-note']);
 assert.equal(d.readerAreaFor(o),'consult');
 assert.ok(d.readerAreaPanel(o,'reading','CONTENT').includes('hidden'));
 assert.ok(!d.readerAreaPanel(o,'consult','CONTENT').includes('hidden'));
}
console.log('PASS: four coherent areas, default consultation and complete indexes for all 180 profiles.');

// Chapter focus uses the original complete article DOM and explicit directory/photo targets.
let chapterCount=0,photoActionCount=0;
for(const o of all){
 const chapters=d.deepChaptersFor(o),panel=d.longReadPanel(o);
 assert.equal(d.readerReadingFor(o),chapters?'directory':'summary');
 if(!chapters)continue;
 assert.equal((panel.match(/class="chapter-header"/g)||[]).length,chapters.length);
 assert.equal((panel.match(/class="chapter-index-copy"/g)||[]).length,chapters.length);
 for(const [i,c] of chapters.entries()){
  assert.ok(d.chapterMinutes(c)>=1);
  assert.ok(panel.includes('Capítulo '+(i+1)+' de '+chapters.length+' · ≈ '+d.chapterMinutes(c)+' min'));
  const picture=d.chapterPhotos[o.id]?.[c.id];
  if(picture){assert.ok(panel.includes('data-reading-photo="'+c.id+'"'));assert.ok(panel.includes('<figcaption>'+d.esc(picture.caption)+'</figcaption>'));photoActionCount++;}
  chapterCount++;
 }
 assert.equal((panel.match(/data-reading-photo="/g)||[]).length,Object.keys(d.chapterPhotos[o.id]||{}).length);
}
assert.ok(chapterCount>=240&&photoActionCount>=140);
console.log('PASS: '+chapterCount+' chapter entries with reading time/position and '+photoActionCount+' original image links.');

// Shared FAQ retains general guidance while data and specific precautions remain in place.
assert.equal(d.faqTopics.length,14);
assert.equal(new Set(d.faqTopics.map(x=>x.id)).size,14);
assert.equal(d.faqMatches('COMPATIBILIDAD','comparador').length,1);
assert.ok(d.faqMatches('composicion').some(x=>x.id==='datos'));
assert.equal(d.faqMatches('zzzz-no-existe').length,0);
assert.deepEqual(Array.from(d.faqMatches('IA'),x=>x.id),['fotografias']);
assert.deepEqual(Array.from(d.faqMatches('inteligencia artificial'),x=>x.id),['fotografias']);
assert.match(d.faqTopics.find(x=>x.id==='comparador').answer.join(' '),/No determina compatibilidad ni seguridad de mezclas/);
assert.match(d.faqTopics.find(x=>x.id==='edicion').answer.join(' '),/revisión profesional independiente sigue pendiente/);
assert.match(d.faqTopics.find(x=>x.id==='fotografias').answer.join(' '),/no deben utilizarse para identificar especies/);
assert.match(d.homeScreen(),/data-faq-open="all"/);
assert.doesNotMatch(d.homeScreen(),/Recreaciones editoriales generadas por IA/);
assert.match(d.faqTopics.find(x=>x.id==='fotografias').answer.join(' '),/generadas mediante inteligencia artificial/);
for(const o of [...d.oils,...d.carriers]){
 const hero=d.profileHero(o,o.id.startsWith('carrier-'));
 assert.doesNotMatch(hero,/class="profile-notice"|Recreación generada por IA/);
 assert.doesNotMatch(hero,/Borrador · revisión profesional pendiente/);
}
assert.match(d.safetyScreen(),/Exposición accidental/);
assert.match(d.safetyScreen(),/data-faq-open="all"/);
assert.match(html,/No recomienda una dilución segura/);
console.log('PASS: shared offline FAQ, retained safety entry points and 180 compact profile headers.');
// Chapter bookmarks are ordered, deduplicated and scoped to real long-form chapters.
const bookmarkA={id:'lavanda',chapter:d.deepMonographs.lavanda[0].id},bookmarkB={id:'romero',chapter:d.deepMonographs.romero[0].id};
const originalBookmarks=memory.get('eoa.readingBookmarks');
assert.deepEqual(JSON.parse(JSON.stringify(d.validatedReadingBookmarks([bookmarkA,bookmarkA,null,{id:'invalid',chapter:'bad'},bookmarkB]))),[bookmarkA,bookmarkB]);
assert.equal(d.validatedReadingBookmarks({bad:true}).length,0);
assert.equal(memory.get('eoa.readingBookmarks'),originalBookmarks,'validation must not overwrite storage');
assert.equal(d.readingBookmarkRecords().length,0);
assert.equal(d.isReadingBookmarked(bookmarkA.id,bookmarkA.chapter),false);
assert.match(d.bookmarkButton(d.oils.find(o=>o.id===bookmarkA.id),d.deepMonographs.lavanda[0]),/aria-pressed="false"/);
for(const o of d.oils){
 const chapters=d.deepChaptersFor(o)||[],panel=d.longReadPanel(o);
 assert.equal((panel.match(/data-reading-bookmark="/g)||[]).length,chapters.length);
 assert.equal((panel.match(/data-reading-bookmark-mark="/g)||[]).length,chapters.length);
}
console.log('PASS: valid chapter bookmark identities, duplicate isolation, no storage rewrite and one control per complete chapter.');
