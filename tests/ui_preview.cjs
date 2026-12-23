const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const root = path.resolve('app/src/main/assets');
const dest = path.resolve('build/ui-previews');
(async()=>{
 await fs.mkdir(dest,{recursive:true});
 const server=http.createServer(async(req,res)=>{
   try{
     const rel=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
     const file=path.resolve(root,rel);
     if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
     const data=await fs.readFile(file);
     res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.webp')?'image/webp':'application/octet-stream'});
     res.end(data);
   }catch{res.writeHead(404);res.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
   browser=await chromium.launch({headless:true});
   const newContinuousPage=async()=>{
     const p=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'es-ES'});
     await p.addInitScript(()=>{if(location.protocol==='http:'&&localStorage.getItem('eoa.readerLayout')===null)localStorage.setItem('eoa.readerLayout',JSON.stringify('full'));});
     return p;
   };
   const page=await newContinuousPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   const capture=async name=>{await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(dest,name+'.png')});};
   const jumpIndex=async(page,id)=>{
     await page.locator('#readerSection').click();
     const wanted=id.startsWith('reading-')?'chapters':'sections';
     const tab=page.locator('#readerIndexTabs [data-reader-index-view="'+wanted+'"]');
     if(await tab.isVisible()&&await tab.getAttribute('aria-pressed')!=='true')await tab.click();
     await page.locator('#readerIndexList [data-reader-index-target="'+id+'"]').click();
     assert.equal(await page.locator('#readerIndexDialog').evaluate(d=>d.open),false);
   };
   const ensureCatalogFilters=async()=>{if(await page.locator('#catalogFiltersToggle').getAttribute('aria-expanded')==='false')await page.locator('#catalogFiltersToggle').click();};
   const ensureCarrierFilters=async()=>{if(await page.locator('#carrierFiltersToggle').getAttribute('aria-expanded')==='false')await page.locator('#carrierFiltersToggle').click();};
   const openJournal=async()=>{await page.locator('#nav [data-go="collection"]').click();await page.locator('[data-go="journal"]').click();};
   await page.goto('http://127.0.0.1:'+server.address().port);
   await capture('01-inicio');
   // Editorial home, direct search, persistent catalog views and return position.
   assert.equal(await page.locator('#homeSearchForm').count(),1);
   assert.equal(await page.locator('.home-gallery .home-card').count(),2);
   for(const width of [320,360,393,480,768]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Home overflow at '+width);
   }
   await page.setViewportSize({width:393,height:852});
   await capture('53-inicio-editorial');
   await page.locator('[data-open-deep-catalog]').click();
   assert.equal(await page.locator('#catalogFilter').inputValue(),'deep');
   assert.equal(await page.locator('#results .catalog-card').count(),20);
   assert.equal(await page.locator('#results .catalog-depth').count(),20);
   await page.locator('#results [data-oil=lavanda]').click();
   assert.equal(await page.locator('[data-reader-resume]').count(),1);
   await page.evaluate(()=>window.atlasBack());
   assert.equal(await page.locator('#catalogFilter').inputValue(),'deep');
   assert.equal(await page.locator('#results .catalog-card').count(),20);
   await page.locator('#nav [data-go=home]').click();
   await page.screenshot({path:path.join(dest,'126-inicio-acceso-monografias.png')});

   await page.evaluate(()=>{query='obsoleta';family='Especiado';catalogFilter='missing-photo';sort='family';});
   await page.locator('#homeSearch').fill('mānuka');
   await page.locator('#homeSearchForm button[type=submit]').click();
   assert.equal(await page.evaluate(()=>screen),'atlas-search');
   assert.equal(await page.locator('#atlasQuery').inputValue(),'mānuka');
   assert.equal(await page.locator('[data-atlas-hit="manuka:profile"]').count(),1);
   await page.locator('[data-atlas-hit="manuka:profile"]').click();
   assert.equal(await page.evaluate(()=>current.id),'manuka');
   await page.locator('#main .back').click();
   assert.equal(await page.locator('#atlasQuery').inputValue(),'mānuka');
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.atlasHit),'manuka:profile');
   await page.evaluate(()=>window.atlasBack());
   assert.equal(await page.locator('#homeSearch').inputValue(),'mānuka');
   await page.locator('#nav [data-go="library"]').click();
   // Searching the whole atlas must not overwrite the independent catalog filters.
   assert.equal(await page.locator('#search').inputValue(),'obsoleta');
   await page.locator('[data-catalog-reset]').first().click();
   await page.locator('#search').fill('mānuka');
   assert.equal(await page.locator('#search').inputValue(),'mānuka');
   assert.equal(await page.locator('#catalogFilter').inputValue(),'all');
   assert.equal(await page.locator('#sort').inputValue(),'relevance');
   assert.equal(await page.locator('[data-family="Todas"]').getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('#results .catalog-card').count(),1);
   assert.equal(await page.locator('#results [data-oil="manuka"]').count(),1);
   assert.equal(await page.locator('#catalogFiltersToggle').getAttribute('aria-expanded'),'false');
   assert.equal(await page.locator('#catalogFilterPanel').isVisible(),false);
   await ensureCatalogFilters();
   assert.equal(await page.locator('#catalogFilterPanel').isVisible(),true);
   await page.locator('#sort').selectOption('name');
   assert.match(await page.locator('#catalogFiltersToggle').innerText(),/Filtros \(1\)/);
   await page.locator('#sort').selectOption('relevance');
   await page.locator('#catalogFiltersToggle').click();
   assert.equal(await page.locator('#catalogFilterPanel').isVisible(),false);

   assert.equal(await page.locator('#results').getAttribute('data-layout'),'list');
   await page.locator('[data-catalog-layout="grid"]').click();
   assert.equal(await page.locator('#results').getAttribute('data-layout'),'grid');
   assert.equal(await page.locator('[data-catalog-layout="grid"]').getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('#search').inputValue(),'mānuka');
   await page.locator('#main [data-catalog-reset]').click();
   assert.equal(await page.locator('#results .catalog-card').count(),150);
   for(const width of [320,360,393,480,768]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Grid catalog overflow at '+width);
     assert.equal(await page.locator('#results .catalog-card').count(),150);
   }
   await page.setViewportSize({width:393,height:852});
   await page.locator('#search').blur();
   await capture('54-catalogo-cuadricula');
   const origin=page.locator('#results .catalog-open').nth(38);
   const originId=await origin.getAttribute('data-oil');
   await origin.evaluate(el=>el.scrollIntoView({block:'center'}));
   const previousY=await page.evaluate(()=>window.scrollY);
   assert.ok(previousY>500,'Catalog return test must start below the fold');
   await origin.locator('img').click();
   assert.equal(await page.evaluate(()=>screen),'detail');
   assert.equal(await page.evaluate(()=>window.atlasBack()),true);
   assert.equal(await page.locator('#results').getAttribute('data-layout'),'grid');
   assert.ok(Math.abs((await page.evaluate(()=>window.scrollY))-previousY)<=4,'Catalog scroll position not restored');
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.oil),originId);
   await page.reload();
   await page.locator('#main [data-go="library"]').click();
   assert.equal(await page.locator('#results').getAttribute('data-layout'),'grid');
   await page.locator('[data-catalog-layout="list"]').click();
   assert.equal(await page.locator('#results').getAttribute('data-layout'),'list');
   assert.equal(await page.locator('[data-catalog-layout="list"]').getAttribute('aria-pressed'),'true');
   for(const width of [320,360,393,480,768]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'List catalog overflow at '+width);
   }
   await page.setViewportSize({width:393,height:852});
   await capture('55-catalogo-lista');
   // Family chips retain focus on selection; search returns to full catalog.
   await page.locator('[data-family="Resinoso"]').click();
   assert.equal(await page.locator('[data-family="Resinoso"]').getAttribute('aria-pressed'),'true');
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.family),'Resinoso');
   await page.locator('#main [data-catalog-reset]').click();
   assert.equal(await page.locator('#results .catalog-card').count(),150);
   await page.locator('#nav [data-go="home"]').click();
   console.log('PASS: editorial home, direct search, responsive list/grid, collapsible filters, persisted view and restored catalog position.');


   // Documentation of seven already-present profiles: source context and correct evidence type.
   const quality175=JSON.parse(await fs.readFile(path.resolve('editorial/quality-chemistry-175.json'),'utf8'));
   for(const p of quality175.profiles){
     await page.evaluate(id=>detail(id),p.id);
     const panel=page.locator('#chemistry');
     assert.ok((await panel.locator('[data-component]').count())>=2,p.id);
     assert.equal(await panel.locator('a[href="'+p.url+'"]').count(),1,p.id);
     assert.ok((await page.locator('#references a[href="'+p.url+'"]').count())>=1,p.id);
     if(p.type==='quantitative-sample'){
       assert.equal(await panel.locator('.chem-row').count(),p.quantitativeSample.values.length,p.id);
       assert.ok((await panel.innerText()).includes(p.quantitativeSample.context),p.id);
       assert.equal(await panel.locator('[data-faq-open=datos]').count(),1);
       assert.match(await panel.innerText(),/Componentes seleccionados de la muestra citada/);
     }else{
       assert.equal(await panel.locator('.chem-row').count(),0,p.id);
       assert.match(await panel.innerText(),/Identificación cualitativa/);
       assert.ok((await panel.innerText()).includes(p.qualitativeContext),p.id);
     }
     if(['bergamota','petitgrain','eucalipto'].includes(p.id)){
       await panel.scrollIntoViewIfNeeded();
       await page.screenshot({path:path.join(dest,'56-calidad-'+p.id+'.png')});
     }
   }
   await page.evaluate(()=>detail('bergamota'));
   const bergamotPrecautions=await page.locator('#precautions').innerText();
   assert.match(bergamotPrecautions,/bergapteno.*furocumarina/i);
   assert.match(bergamotPrecautions,/radiación ultravioleta.*reacciones fototóxicas/i);
   assert.match(bergamotPrecautions,/FCF.*no[s]?|no interpretes una declaración FCF como garantía absoluta de seguridad/i);
   assert.match(bergamotPrecautions,/No utilices el concentrado sobre la piel/i);
   await page.locator('#nav [data-go="home"]').click();
   console.log('PASS: seven existing profiles enriched, sample provenance and qualitative sources displayed without fabricated values.');
   const quality176=JSON.parse(await fs.readFile(path.resolve('editorial/quality-chemistry-176.json'),'utf8'));
   assert.equal(quality176.version,'0.1.76');
   assert.equal(quality176.profiles.length,8);
   for(const p of quality176.profiles){
     await page.evaluate(id=>detail(id),p.id);
     const panel=page.locator('#chemistry');
     assert.ok((await panel.locator('[data-component]').count())>=2,p.id);
     assert.equal(await panel.locator('a[href="'+p.url+'"]').count(),1,p.id);
     assert.ok((await page.locator('#references a[href="'+p.url+'"]').count())>=1,p.id);
     if(p.type==='quantitative-sample'){
       assert.equal(await panel.locator('.chem-row').count(),p.quantitativeSample.values.length,p.id);
       assert.ok((await panel.innerText()).includes(p.quantitativeSample.context),p.id);
       assert.equal(await panel.locator('[data-faq-open=datos]').count(),1);
       assert.match(await panel.innerText(),/Componentes seleccionados de la muestra citada/);
     }else{
       assert.equal(await panel.locator('.chem-row').count(),0,p.id);
       assert.match(await panel.innerText(),/Identificación cualitativa/);
       assert.ok((await panel.innerText()).includes(p.qualitativeContext),p.id);
     }
     if(['hierba-limon','mejorana','jengibre'].includes(p.id)){
       await panel.scrollIntoViewIfNeeded();
       await page.screenshot({path:path.join(dest,'57-calidad-'+p.id+'.png')});
     }
   }
   await page.locator('#nav [data-go="home"]').click();
   console.log('PASS: eight existing chemical profiles with source-specific sample data and contextual limitations.');
   const quality177=JSON.parse(await fs.readFile(path.resolve('editorial/quality-chemistry-177.json'),'utf8'));
   assert.equal(quality177.version,'0.1.77');
   assert.equal(quality177.profiles.length,10);
   for(const p of quality177.profiles){
     await page.evaluate(id=>detail(id),p.id);
     const panel=page.locator('#chemistry');
     assert.ok((await panel.locator('[data-component]').count())>=2,p.id);
     assert.equal(await panel.locator('a[href="'+p.url+'"]').count(),1,p.id);
     assert.ok((await page.locator('#references a[href="'+p.url+'"]').count())>=1,p.id);
     if(p.type==='quantitative-sample'){
       assert.equal(await panel.locator('.chem-row').count(),p.quantitativeSample.values.length,p.id);
       assert.ok((await panel.innerText()).includes(p.quantitativeSample.context),p.id);
       assert.equal(await panel.locator('[data-faq-open=datos]').count(),1);
       assert.match(await panel.innerText(),/Componentes seleccionados de la muestra citada/);
     }else{
       assert.equal(await panel.locator('.chem-row').count(),0,p.id);
       assert.match(await panel.innerText(),/Identificación cualitativa/);
       assert.ok((await panel.innerText()).includes(p.qualitativeContext),p.id);
     }
     if(['cedro','cedro-africa','picea-comun'].includes(p.id)){
       await panel.scrollIntoViewIfNeeded();
       await page.screenshot({path:path.join(dest,'58-calidad-'+p.id+'.png')});
     }
   }
   await page.locator('#nav [data-go="home"]').click();
   console.log('PASS: ten conifer profiles with exact source links and correctly distinguished quantitative and qualitative presentations.');
   const quality178=JSON.parse(await fs.readFile(path.resolve('editorial/quality-chemistry-178.json'),'utf8'));
   assert.equal(quality178.version,'0.1.78');
   assert.equal(quality178.profiles.length,12);
   for(const p of quality178.profiles){
     await page.evaluate(id=>detail(id),p.id);
     const panel=page.locator('#chemistry');
     assert.ok((await panel.locator('[data-component]').count())>=2,p.id);
     assert.equal(await panel.locator('a[href="'+p.url+'"]').count(),1,p.id);
     assert.ok((await page.locator('#references a[href="'+p.url+'"]').count())>=1,p.id);
     if(p.type==='quantitative-sample'){
       assert.equal(await panel.locator('.chem-row').count(),p.quantitativeSample.values.length,p.id);
       assert.ok((await panel.innerText()).includes(p.quantitativeSample.context),p.id);
       assert.equal(await panel.locator('[data-faq-open=datos]').count(),1);
       assert.match(await panel.innerText(),/Componentes seleccionados de la muestra citada/);
     }else{
       assert.equal(await panel.locator('.chem-row').count(),0,p.id);
       assert.match(await panel.innerText(),/Identificación cualitativa/);
       assert.ok((await panel.innerText()).includes(p.qualitativeContext),p.id);
     }
     if(['manzanilla','mirra','incienso-papyrifera'].includes(p.id)){
       await panel.scrollIntoViewIfNeeded();
       await page.screenshot({path:path.join(dest,'59-calidad-'+p.id+'.png')});
     }
   }
   await page.locator('#nav [data-go="home"]').click();
   console.log('PASS: remaining twelve chemical profiles with source-specific quantitative or qualitative presentation.');

   // Shared botanical reader: useful summary, accessible navigation, and exact return.
   for(const [id,carrier] of [['rosa-damasco',false],['mirra',false],['manzanilla',false],['abeto-balsamico-corteza',false],['carrier-jojoba',true]]){
     await page.evaluate(([id,carrier])=>{if(carrier){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else detail(id);},[id,carrier]);
     await page.waitForFunction(()=>document.querySelector('.detail-photo')?.naturalWidth>0);
     assert.equal(await page.locator('.reader-hero h1').count(),1);
     assert.equal(await page.locator('.reader-action').count(),3);
     assert.equal(await page.locator('.reader-facts dt').count(),2);
     assert.equal(await page.locator('#references [data-faq-open=edicion]').count(),1);
     assert.equal(await page.locator('.reader-hero .profile-notice,.reader-hero .photo-credit').count(),0);
     for(const width of [320,360,393,480,768]){
       await page.setViewportSize({width,height:852});
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Reader overflow '+id+' at '+width);
       const actions=await page.locator('.reader-action').evaluateAll(nodes=>nodes.map(x=>[x.getBoundingClientRect().width,x.getBoundingClientRect().height]));
       assert.ok(actions.every(([w,h])=>w>=44&&h>=44),id+' inadequate touch target');
     }
     await page.setViewportSize({width:393,height:852});
     await capture('60-ficha-'+id);
     await page.locator('#readerSection').click();
     const quickTab=page.locator('#readerIndexTabs [data-reader-index-view=sections]');
     if(await quickTab.isVisible()&&await quickTab.getAttribute('aria-pressed')!=='true')await quickTab.click();
     const sections=await page.locator('#readerIndexList [data-reader-index-target]').evaluateAll(nodes=>nodes.map(n=>n.dataset.readerIndexTarget));
     await page.locator('[data-reader-index-close]').click();
     const expectedReaderSections=carrier?['identity','precautions','monograph','lipids','physical','evidence','references','storage','my-note']:['aroma','precautions','identity','monograph',...(['rosa-damasco','manzanilla'].includes(id)?['longread']:[]),'chemistry','evidence','references','storage','my-note'];
     assert.deepEqual(sections,expectedReaderSections,id+' reader sections');
     assert.deepEqual(await page.locator('#main .reader-section[id]').evaluateAll(nodes=>nodes.map(n=>n.id)),expectedReaderSections,id+' rendered section order');
     assert.deepEqual(await page.locator('.reader-quick [data-jump]').evaluateAll(nodes=>nodes.map(n=>n.dataset.jump)),['precautions','identity',carrier?'lipids':'chemistry']);
     for(const target of ['precautions','identity',carrier?'lipids':'chemistry']){
       await page.evaluate(()=>window.scrollTo(0,0));
       await page.locator('.reader-quick [data-jump="'+target+'"]').click();
       assert.equal(await page.evaluate(()=>document.activeElement.id),target);
     }
     for(const section of sections){
       await jumpIndex(page,section);
       assert.equal(await page.evaluate(()=>document.activeElement.id),section,'Focus on section '+section);
       assert.equal(await page.locator('#readerIndexDialog').evaluate(d=>d.open),false);
       const geometry=await page.evaluate(section=>{
         const b=document.getElementById(section).getBoundingClientRect(),nav=document.querySelector('.reader-sticky').getBoundingClientRect(),header=document.querySelector('header').getBoundingClientRect(),bottom=document.querySelector('#nav').getBoundingClientRect();
         return {sectionTop:b.top,sectionBottom:b.bottom,indexTop:nav.top,indexBottom:nav.bottom,headerBottom:header.bottom,bottom:bottom.top};
       },section);
       assert.ok(geometry.indexTop>=geometry.headerBottom-2,JSON.stringify(geometry));
       assert.ok(geometry.sectionTop>=geometry.indexBottom-2&&geometry.sectionTop<geometry.bottom,section+' obscured '+JSON.stringify(geometry));
     }
     await jumpIndex(page,carrier?'lipids':'chemistry');
     if(!carrier){
       const type=await page.locator('#chemistry .chem-profile-type').innerText();
       assert.equal(type,await page.evaluate(id=>chemistry[id]?'Muestra cuantitativa':'Identificación cualitativa',id));
       const hasContext=await page.evaluate(id=>Boolean(chemistrySampleContext[id]||qualitativeChemistry[id]?.context),id);
       assert.equal(await page.locator('#chemistry .chem-provenance').count(),Number(hasContext));
       if(hasContext)assert.ok(await page.locator('#chemistry .chem-provenance').evaluate(el=>el.getBoundingClientRect().top>el.parentElement.querySelector('[data-component]').getBoundingClientRect().top));
     }
     await page.screenshot({path:path.join(dest,'61-composicion-'+id+'.png')});
     await page.locator('[data-reader-top]').click();
     assert.equal(await page.evaluate(()=>window.scrollY),0);
     if(carrier){
       await page.locator('[data-compare-carrier="'+id+'"]').click();
       assert.equal(await page.locator('#cpa').inputValue(),id);
       await page.evaluate(id=>{carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail')},id);
       await page.locator('.reader-action[data-jump="my-note"]').click();
       assert.equal(await page.evaluate(()=>document.activeElement.id),'my-note');
     }else{
       await jumpIndex(page,'chemistry');
       const component=page.locator('#chemistry [data-component]').first();
       await component.scrollIntoViewIfNeeded();
       const position=await page.evaluate(()=>window.scrollY);
       const name=await component.getAttribute('data-component');
       await component.click();
       assert.equal(await page.evaluate(()=>screen),'chem-detail');
       await page.locator('[data-component-back]').click();
       assert.equal(await page.evaluate(()=>screen),'detail');
       assert.ok(Math.abs((await page.evaluate(()=>window.scrollY))-position)<=4,'Reader position not restored '+id);
       assert.equal(await page.evaluate(()=>document.activeElement.dataset.component),name);
     }
   }
   await page.locator('#nav [data-go="home"]').click();
   console.log('PASS: shared botanical reader, three 44px+ touch actions, section focus and sticky navigation at five widths, component return and carrier comparison.');

   // Search in the current public reader document, not the user's collection.
   await page.evaluate(()=>detail('ravintsara'));
   for(const width of [320,360,393,480,768]){
     await page.setViewportSize({width,height:852});
     const controls=await page.locator('.reader-sticky select,.reader-sticky button').evaluateAll(nodes=>nodes.map(el=>[el.getBoundingClientRect().width,el.getBoundingClientRect().height]));
     assert.ok(controls.every(([w,h])=>w>=44&&h>=44),'Reader search touch target '+width);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Reader controls overflow '+width);
   }
   await page.setViewportSize({width:393,height:852});
   await page.locator('[data-reader-search-open]').click();
   assert.equal(await page.locator('#readerSearchDialog').evaluate(d=>d.open),true);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'readerTextQuery');
   await page.locator('#readerTextQuery').fill('quimiotipo');
   assert.ok(await page.locator('.reader-search-result').count()>0);
   assert.ok(await page.locator('.reader-search-result mark').count()>0);
   await page.screenshot({path:path.join(dest,'80-busqueda-ficha-ravintsara.png')});
   await page.locator('.reader-search-result').first().click();
   assert.equal(await page.locator('#readerSearchDialog').evaluate(d=>d.open),false);
   assert.equal(await page.locator('[data-reader-match]').count(),1);
   assert.equal(await page.evaluate(()=>document.activeElement.hasAttribute('data-reader-match')),true);
   assert.ok(await page.evaluate(()=>document.activeElement.getBoundingClientRect().top>=document.querySelector('.reader-sticky').getBoundingClientRect().bottom-2));
   await page.locator('[data-reader-top]').click();
   assert.equal(await page.locator('[data-reader-match]').count(),0);
   await page.locator('#note').fill('secretoatlas349');
   await page.locator('[data-reader-search-open]').click();
   await page.locator('#readerTextQuery').fill('secretoatlas349');
   assert.match(await page.locator('#readerSearchStatus').innerText(),/Sin coincidencias/);
   await page.locator('#readerTextQuery').fill('<img src=x>');
   assert.equal(await page.locator('#readerSearchResults img').count(),0);
   await page.evaluate(()=>window.atlasBack());
   await page.waitForFunction(()=>!document.querySelector('#readerSearchDialog').open&&document.activeElement.hasAttribute('data-reader-search-open'));
   // Closing dispatches a queued close event. Rapid navigation afterwards must keep the new section focused.
   for(let attempt=0;attempt<5;attempt++){
     const settled=await page.evaluate(async()=>{
       const origin=document.querySelector('[data-reader-search-open]'),dialog=document.querySelector('#readerSearchDialog');
       origin.click();
       const closed=new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
       window.atlasBack();
       document.querySelector('#readerSection').click();
       document.querySelector('#readerIndexList [data-reader-index-target=monograph]').click();
       await closed;
       return {open:dialog.open,active:document.activeElement.id};
     });
     assert.deepEqual(settled,{open:false,active:'monograph'},'Deferred dialog close stole section focus');
   }
   assert.equal(await page.locator('#note').inputValue(),'secretoatlas349');
   await page.locator('#note').fill('');
   await page.evaluate(()=>{carrierCurrent=carriers.find(c=>c.id==='carrier-argan');go('carrier-detail');changeAppearance('theme','dark');changeAppearance('text','large')});
   await page.locator('[data-reader-search-open]').click();
   await page.locator('#readerTextQuery').fill('acido');
   assert.ok(await page.locator('.reader-search-result').count()>0);
   assert.ok(await page.locator('.reader-search-result mark').evaluateAll(items=>items.some(el=>/ácido/i.test(el.textContent))));
   await page.screenshot({path:path.join(dest,'81-busqueda-ficha-portador-oscura.png')});
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>!document.querySelector('#readerSearchDialog').open&&document.activeElement.hasAttribute('data-reader-search-open'));
   await page.locator('[data-reader-search-open]').click();
   await page.locator('[data-reader-search-close]').click();
   await page.waitForFunction(()=>!document.querySelector('#readerSearchDialog').open&&document.activeElement.hasAttribute('data-reader-search-open'));
   await page.evaluate(()=>{changeAppearance('theme','system');changeAppearance('text','normal')});
   console.log('PASS: local document search, accent-insensitive matching, excerpts, precise focus, private notes excluded, native back, dark/large text and responsive controls.');
   await page.locator('#nav [data-go="home"]').click();
   // Compare documented profiles without suggesting equivalence or compatibility.
   await page.locator('#main [data-go="compare"]').click();
   await page.locator('#ca').selectOption('lavanda');
   await page.locator('#cb').selectOption('romero');
   assert.equal(await page.locator('.comparison-cards .compare-photo').count(),2);
   assert.equal(await page.locator('.compare-profile-chem').count(),2);
   assert.match(await page.locator('#compareShared').innerText(),/Componentes coincidentes/);
   await page.locator('[data-compare-swap="essential"]').click();
   assert.equal(await page.locator('#ca').inputValue(),'romero');
   assert.equal(await page.locator('#cb').inputValue(),'lavanda');
   await page.locator('#cb').selectOption('romero');
   assert.match(await page.locator('#compareShared').innerText(),/El mismo perfil/);
   await page.locator('#cb').selectOption('lavanda');
   for(const width of [320,360,393,480]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Compare overflow at '+width);
   }
   await page.setViewportSize({width:393,height:852});
   await capture('51-comparador-esenciales');
   for(const width of [320,393,768]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.compare-values')].every(row=>{const [a,b]=row.children;return Math.abs(a.getBoundingClientRect().top-b.getBoundingClientRect().top)<1&&a.getBoundingClientRect().right<=b.getBoundingClientRect().left;})),'Compare properties align at '+width);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Compare responsive width '+width);
   }
   await page.setViewportSize({width:393,height:852});
   const qualitativeId=await page.evaluate(()=>oils.find(o=>!chemistry[o.id]&&qualitativeChemistry[o.id]?.context).id);
   await page.locator('#cb').selectOption(qualitativeId);
   assert.match(await page.locator('.compare-profile-chem').nth(1).innerText(),/Identificación cualitativa.*Contexto documental/s);
   assert.ok(await page.locator('.compare-profile-chem').nth(1).locator('a[href]').count()>0);
   await page.locator('#cb').selectOption('lavanda');
   await page.locator('.compare-profile-chem').first().scrollIntoViewIfNeeded();
   await page.screenshot({path:path.join(dest,'53-comparador-quimica-documentada.png')});
   await page.locator('[data-go="carrier-compare"]').click();
   await page.locator('#cpa').selectOption('carrier-jojoba');
   await page.locator('#cpb').selectOption('carrier-almendra');
   assert.match(await page.locator('#compareShared').innerText(),/Ácidos grasos coincidentes/);
   await page.locator('[data-compare-swap="carrier"]').click();
   assert.equal(await page.locator('#cpa').inputValue(),'carrier-almendra');
   assert.equal(await page.locator('#cpb').inputValue(),'carrier-jojoba');
   for(const width of [320,360,393,480]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Carrier compare overflow at '+width);
   }
   await page.setViewportSize({width:393,height:852});
   await capture('52-comparador-portadores');
   await page.locator('#nav [data-go="home"]').click();
   // Inventory integrates with both profile types and isolates exact profile filters.
   const showStockProfile=async id=>page.evaluate(id=>{if(id.startsWith('carrier-')){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else{detail(id);}},id);
   for(const [id,brand] of [['lavanda','Lote prueba A'],['carrier-jojoba','Lote prueba B']]){
     await showStockProfile(id);
     assert.match(await page.locator('#profileStockCount').innerText(),/0 frascos/);
     await page.locator('[data-stock-new="'+id+'"]').click();
     assert.equal(await page.locator('#invOil').inputValue(),id);
     await page.locator('#brand').fill(brand);
     await page.locator('#amount').fill('10');
     await page.locator('#inventoryForm button[type=submit]').click();
     assert.ok(await page.locator('.stock-card').filter({hasText:brand}).count());
   }
   await page.reload();
   for(const [id,brand] of [['lavanda','Lote prueba A'],['carrier-jojoba','Lote prueba B']]){
     await showStockProfile(id);
     assert.match(await page.locator('#profileStockCount').innerText(),/1 frasco registrado/);
     await page.locator('[data-stock-profile="'+id+'"]').click();
     assert.equal(await page.locator('.stock-card').count(),1);
     assert.match(await page.locator('.stock-card').innerText(),new RegExp(brand));
     await page.locator('.stock-card [data-'+(id.startsWith('carrier-')?'carrier':'oil')+'="'+id+'"]').click();
     assert.equal(await page.locator('#profileStockCount').count(),1);
     await page.locator('[data-stock-profile="'+id+'"]').click();
     await page.locator('[data-stock-profile-clear]').click();
     assert.equal(await page.locator('.stock-card').count(),2);
   }
   await page.locator('#stockFilter').selectOption('essential');
   assert.equal(await page.locator('.stock-card').count(),1);
   await page.locator('#stockFilter').selectOption('carrier');
   assert.equal(await page.locator('.stock-card').count(),1);
   await page.locator('#stockFilter').selectOption('all');
   await page.locator('#stockSearch').fill('lote B');
   assert.equal(await page.locator('.stock-card').count(),1);
   assert.match(await page.locator('.stock-card').innerText(),/Lote prueba B/);
   await page.locator('#stockSearch').fill('lote A');
   assert.equal(await page.locator('.stock-card').count(),1);
   assert.match(await page.locator('.stock-card').innerText(),/Lote prueba A/);
   await page.locator('#stockSearch').fill('lav');
   assert.equal(await page.locator('.stock-card').count(),1);
   assert.match(await page.locator('.stock-card').innerText(),/Lote prueba A/);
   await page.locator('#stockSearch').fill('');
   await capture('50-inventario-conectado');
   for(let i=0;i<2;i++){
     page.once('dialog',d=>d.accept());
     await page.locator('.stock-card [data-remove]').first().click();
   }
   assert.equal(await page.locator('.stock-card').count(),0);
   await page.locator('#nav [data-go="home"]').click();
   // Safety references must return to the exact originating profile or home.
   for(const [id,origin] of [['lavanda','detail'],['carrier-jojoba','carrier-detail']]){
     await page.evaluate(id=>{if(id.startsWith('carrier-')){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else{detail(id);}},id);
     const title=await page.locator('.detail-hero h1').innerText();
     await page.locator('#main [data-go="safety"]').click();
     assert.equal(await page.locator('#main .back').getAttribute('data-go'),origin);
     await page.locator('#main .back').click();
     assert.equal(await page.locator('.detail-hero h1').innerText(),title);
     await page.locator('#main [data-go="safety"]').click();
     assert.equal(await page.evaluate(()=>window.atlasBack()),true);
     assert.equal(await page.locator('.detail-hero h1').innerText(),title);
   }
   await page.locator('#nav [data-go="home"]').click();
   await page.locator('header [data-go="safety"]').click();
   assert.equal(await page.locator('#main .back').getAttribute('data-go'),'home');
   assert.equal(await page.evaluate(()=>window.atlasBack()),true);
   assert.equal(await page.evaluate(()=>screen),'home');
   // Unsaved notes are isolated by profile and survive navigation, not a reload.
   const showNote=async id=>page.evaluate(id=>{if(id.startsWith('carrier-')){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else{detail(id);}},id);
   for(const id of ['lavanda','carrier-jojoba']){
     await showNote(id);
     await page.locator('#note').fill('Borrador '+id);
     assert.match(await page.locator('#noteDraftStatus').innerText(),/sin guardar/);
     await page.locator('#main [data-go="safety"]').click();
     await page.locator('#main .back').click();
     assert.equal(await page.locator('#note').inputValue(),'Borrador '+id);
   }
   await page.locator('#nav [data-go="collection"]').click();
   assert.match(await page.locator('#private-note-count').innerText(),/0 fichas/);
   assert.doesNotMatch(await page.locator('#main').innerText(),/Borrador lavanda/);
   for(const id of ['lavanda','carrier-jojoba']){
     await showNote(id);
     assert.equal(await page.locator('#note').inputValue(),'Borrador '+id);
     if(id==='lavanda'){
       await page.locator('#noteDiscard').click();
       assert.equal(await page.locator('#note').inputValue(),'');
     }else{
       await page.locator('[data-note="'+id+'"]').click();
       assert.equal(await page.locator('#noteDiscard').isVisible(),false);
       await page.reload();
       await showNote(id);
       assert.equal(await page.locator('#note').inputValue(),'Borrador '+id);
       await page.locator('#note').fill('');
       await page.locator('[data-note="'+id+'"]').click();
     }
     assert.equal(await page.locator('#noteDiscard').isVisible(),false);
   }
   // Toggling favorites must not replace the note editor or silently discard its draft.
   for(const id of ['lavanda','carrier-jojoba']){
     await page.evaluate(id=>{if(id.startsWith('carrier-')){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else{detail(id);}},id);
     const favorite=page.locator('[data-save="'+id+'"]');
     const note=page.locator('#note');
     await note.fill('Borrador privado sin guardar');
     await favorite.click();
     assert.equal(await favorite.getAttribute('aria-pressed'),'true');
     assert.equal(await note.inputValue(),'Borrador privado sin guardar');
     assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('eoa.saved')).includes(document.querySelector('[data-save]').dataset.save)),true);
     await favorite.click();
     assert.equal(await favorite.getAttribute('aria-pressed'),'false');
     assert.equal(await note.inputValue(),'Borrador privado sin guardar');
     await favorite.click();
     await page.reload();
     await page.evaluate(id=>{if(id.startsWith('carrier-')){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else{detail(id);}},id);
     assert.equal(await favorite.getAttribute('aria-pressed'),'true');
     assert.equal(await note.inputValue(),'');
     await favorite.click();
     assert.equal(await favorite.getAttribute('aria-pressed'),'false');
   }
   // Collection shortcuts show both types and reset previously active search/filter state.
   for(const id of ['lavanda','carrier-jojoba']){
     await page.evaluate(id=>{if(id.startsWith('carrier-')){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else{detail(id);}},id);
     await page.locator('#note').fill('Anotación privada para comprobar accesos');
     await page.locator('[data-note="'+id+'"]').click();
     await page.locator('[data-save="'+id+'"]').click();
   }
   await page.locator('#nav [data-go="collection"]').click();
   assert.match(await page.locator('#private-note-count').innerText(),/2 fichas/);
   for(const width of [320,393,768]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Collection overflow at '+width);
     assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.collection-actions button')].every(b=>b.getBoundingClientRect().height>=44)));
   }
   await page.setViewportSize({width:393,height:852});

   assert.doesNotMatch(await page.locator('#main').innerText(),/Anotación privada para comprobar accesos/);
   await capture('49-coleccion-notas');
   for(const [kind,id] of [['essential','lavanda'],['carrier','carrier-jojoba']]){
     const carrier=kind==='carrier';
     await page.evaluate(carrier=>{if(carrier){carrierQuery='inexistente';carrierFilter='missing-photo';}else{query='inexistente';family='Especiado';catalogFilter='missing-photo';}},carrier);
     await page.locator('.collection-library-shortcuts summary').click();
     await page.locator('[data-collection-filter="'+kind+'-notes"]').click();
     assert.equal(await page.locator(carrier?'#carrierFilter':'#catalogFilter').inputValue(),'notes');
     assert.equal(await page.locator(carrier?'#carrierSearch':'#search').inputValue(),'');
     assert.equal(await page.locator('[data-'+(carrier?'carrier':'oil')+'="'+id+'"]').count(),1);
     await page.locator('#nav [data-go="collection"]').click();
     await page.locator('.collection-library-shortcuts summary').click();
     await page.locator('[data-collection-filter="'+kind+'-saved"]').click();
     assert.equal(await page.locator(carrier?'#carrierFilter':'#catalogFilter').inputValue(),'saved');
     await page.locator('[data-'+(carrier?'carrier':'oil')+'="'+id+'"]').click();
     assert.equal(await page.locator('#note').inputValue(),'Anotación privada para comprobar accesos');
     await page.locator('#note').fill('   ');
     await page.locator('[data-note="'+id+'"]').click();
     assert.equal(await page.locator('#note').inputValue(),'');
     assert.equal(await page.evaluate(id=>Object.hasOwn(JSON.parse(localStorage.getItem('eoa.notes')),id),id),false);
     await page.locator('[data-save="'+id+'"]').click();
     await page.locator('#nav [data-go="collection"]').click();
   }
   assert.match(await page.locator('#private-note-count').innerText(),/0 fichas/);
   await page.evaluate(()=>{query='';family='Todas';sort='relevance';catalogFilter='all';carrierQuery='';carrierFilter='all';});
   // A saved note is discoverable in the respective library, without revealing its contents in cards.
   for(const id of ['lavanda','carrier-jojoba']){
     const carrier=id.startsWith('carrier-');
     const open=()=>page.evaluate(id=>{if(id.startsWith('carrier-')){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else{detail(id);}},id);
     await open();
     await page.locator('#note').fill('Mi observación privada de prueba');
     await page.locator('[data-note="'+id+'"]').click();
     await page.reload();
     await page.evaluate(carrier=>go(carrier?'carriers':'library'),carrier);
     const filter=page.locator(carrier?'#carrierFilter':'#catalogFilter');
     if(carrier)await ensureCarrierFilters();else await ensureCatalogFilters();
     await filter.selectOption('notes');
     const results=page.locator(carrier?'#carrierResults':'#results');
     assert.equal(await results.locator('[data-'+(carrier?'carrier':'oil')+'="'+id+'"]').count(),1);
     assert.match(await results.innerText(),/Nota privada/);
     assert.doesNotMatch(await results.innerText(),/Mi observación privada de prueba/);
     await capture(carrier?'48-notas-portadores':'48-notas-esenciales');
     await open();
     assert.equal(await page.locator('#note').inputValue(),'Mi observación privada de prueba');
     await page.locator('#note').fill('   ');
     await page.locator('[data-note="'+id+'"]').click();
     await page.evaluate(carrier=>go(carrier?'carriers':'library'),carrier);
     if(carrier)await ensureCarrierFilters();else await ensureCatalogFilters();
     await page.locator(carrier?'#carrierFilter':'#catalogFilter').selectOption('notes');
     assert.equal(await page.locator(carrier?'#carrierResults .carrier-entry':'#results .catalog-card').count(),0);
     await page.locator(carrier?'#carrierFilter':'#catalogFilter').selectOption('all');
   }
   for(const id of ["naranja-amarga","pummelo","calamondin","mano-buda","lima-dedo"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     assert.ok(await page.locator('#chemistry [data-component]').count()>0);
     assert.match(await page.locator('#precautions').innerText(),/fototoxicidad/i);
     if(await page.evaluate(id=>noPhoto.has(id),id)){assert.equal(await page.locator('.detail-hero .missing-photo').count(),1);}else{await page.waitForFunction(()=>{const i=document.querySelector('.detail-photo');return i&&i.complete&&i.naturalWidth>0;});}
     if(id==='mano-buda'||id==='lima-dedo')await capture('22-'+id);
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('#search').fill('finger lime');
   assert.equal(await page.locator('#results [data-oil="lima-dedo"]').count(),1);
   await page.locator('[data-catalog-reset]').click();
   await page.locator('#nav [data-go="library"]').click();
   const counts=await page.evaluate(()=>({documented:oils.filter(o=>chemistry[o.id]||qualitativeChemistry[o.id]).length,missing:oils.filter(o=>noPhoto.has(o.id)).length,total:oils.length}));
   await ensureCatalogFilters();
   await page.locator('#catalogFilter').selectOption('documented');
   assert.equal(await page.locator('#results .catalog-card').count(),counts.documented);
   await page.locator('#catalogFilter').selectOption('undocumented');
   assert.equal(await page.locator('#results .catalog-card').count(),counts.total-counts.documented);
   await page.locator('#catalogFilter').selectOption('missing-photo');
   assert.equal(await page.locator('#results .catalog-card').count(),counts.missing);
   assert.equal(await page.locator('#results .missing-photo').count(),counts.missing);
   await capture('21-catalogo-imagen-pendiente');
   await page.locator('#catalogFilter').selectOption('photo');
   assert.equal(await page.locator('#results .catalog-card').count(),counts.total-counts.missing);
   await page.locator('[data-catalog-reset]').click();
   assert.equal(await page.locator('#results .catalog-card').count(),counts.total);
   for(const id of ["melisa","hierba-luisa","mirto","pachuli-heyneanus","tagetes-minuta"]) {
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     assert.equal(await page.locator('#chemistry [data-component]').count()>0,true);
     if(await page.evaluate(id=>noPhoto.has(id),id)) {
       assert.equal(await page.locator('.detail-hero .missing-photo').count(),1);
       assert.equal(await page.locator('.detail-hero .photo-open').count(),0);
     } else {
       await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img && img.complete && img.naturalWidth>0;});
     }
     if(id==='tagetes-minuta')assert.match(await page.locator('#precautions').innerText(),/fototoxicidad/i);
     if(id==='melisa'||id==='tagetes-minuta')await capture('20-'+id);
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('#search').fill('Aloysia citrodora');
   assert.equal(await page.locator('#results [data-oil="hierba-luisa"]').count(),1);
   await page.locator('[data-catalog-reset]').click();
   await openJournal();
   await page.locator('[data-journal-new]').click();
   await page.locator('#journalTitle').fill('Bosque verde');
   await page.locator('#journalOil0').selectOption('cedro');
   await page.locator('#journalOil1').selectOption('lavanda');
   assert.match(await page.locator('#journalSelection').innerText(),/Cedro.*Lavanda/s);
   await page.locator('#journalOil2').selectOption('lavanda');
   assert.equal(await page.locator('#journalDuplicate').isVisible(),true);
   assert.equal(await page.locator('#journalSave').isDisabled(),true);
   await page.locator('#journalOil2').selectOption('');
   assert.equal(await page.locator('#journalDuplicate').isVisible(),false);
   assert.equal(await page.locator('#journalSave').isEnabled(),true);
   for(const width of [320,393,768]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Journal editor overflow at '+width);
   }
   await page.setViewportSize({width:393,height:852});
   await page.locator('[name=journalRating][value="5"]').check();
   await page.locator('#journalNote').fill('Madera seca y facetas florales. Observación ficticia para pruebas.');
   await capture('02-editor-diario');
   await page.locator('#journalForm button[type=submit]').click();
   assert.match(await page.locator('#journalCount').innerText(),/1 de 1/);
   await capture('03-diario');
   await page.reload();
   await openJournal();
   assert.match(await page.locator('#journalCount').innerText(),/1 de 1/);
   await page.locator('#journalSearch').fill('lavanda');
   assert.match(await page.locator('#journalCount').innerText(),/1 de 1/);
   await page.locator('#journalSearch').fill('sin coincidencia');
   assert.match(await page.locator('#journalCount').innerText(),/0 de 1/);
   await page.locator('#journalSearch').fill('');
   await page.locator('[data-journal-edit]').click();
   await page.locator('#journalTitle').fill('Bosque revisado');
   await page.locator('[name=journalRating][value="3"]').check();
   await page.locator('#journalForm button[type=submit]').click();
   assert.match(await page.locator('#journalResults').innerText(),/Bosque revisado/);
   await page.locator('#journalFilter').selectOption('liked');
   assert.match(await page.locator('#journalCount').innerText(),/0 de 1/);
   await page.locator('#journalFilter').selectOption('all');
   page.once('dialog',d=>d.accept());
   await page.locator('[data-journal-delete]').click();
   assert.match(await page.locator('#journalCount').innerText(),/0 de 0/);
   await page.locator('#nav [data-go="blends"]').click();
   await page.locator('[data-go="perfume"]').click();
   await capture('04-perfumeria');
   for(const id of ["lavandin","espliego","cantueso","hierbabuena","menta-campo","cajeput","albahaca","tulsi","manzanilla-alemana","helicriso","cilantro-hoja"]) {
     await page.evaluate(id=>detail(id),id);
     await page.locator('.detail-photo').waitFor();
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img && img.complete && img.naturalWidth>0;});
     await page.locator('[data-photo="'+id+'"]').click();
     await page.locator('#photoViewer[open]').waitFor();
     await page.locator('[data-close-photo]').click();
     if(['cantueso','albahaca','helicriso'].includes(id))await capture('05-'+id);
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-go="families"]').click();
   assert.equal(await page.locator('[data-family-open]').count(),6);
   await capture('06-familias');
   await page.locator('[data-family-open="Floral"]').click();
   const floralCounts=await page.evaluate(()=>({floral:oils.filter(o=>o.family==='Floral').length,total:oils.length}));
   assert.ok(floralCounts.total>=150&&floralCounts.floral>=9,'Catalog must not lose documented profiles');
   assert.equal(await page.locator('#count').innerText(),floralCounts.floral+' de '+floralCounts.total+' fichas');
   assert.equal(await page.locator('#results .catalog-card').count(),floralCounts.floral);
   await capture('07-familia-floral');
   await page.locator('#results [data-oil="rosa-damasco"]').click();
   assert.match(await page.locator('h1').innerText(),/Rosa de Damasco/);
   assert.equal(await page.locator('.related-family [data-oil]').count(),4);
   assert.equal(await page.locator('.photo-open').count(),1);
   await capture('08-rosa-ficha');
   await page.locator('[data-family-open="Floral"]').click();
   assert.equal(await page.locator('#count').innerText(),floralCounts.floral+' de '+floralCounts.total+' fichas');
   assert.equal(await page.locator('#results .catalog-card').count(),floralCounts.floral);
   for(const id of ["alerce-europeo","canela-corteza","canela-hoja","curcuma","douglas","eucalipto-limon","eucalipto-radiata","galanga","hisopo","laurel","litsea","picea-comun","picea-negra","rosa-damasco"]) {
     await page.evaluate(id=>detail(id),id);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img && img.complete && img.naturalWidth>0;});
     await page.locator('[data-photo="'+id+'"]').click();
     await page.locator('#photoViewer[open]').waitFor();
     await page.locator('[data-close-photo]').click();
     if(['rosa-damasco','curcuma','picea-negra'].includes(id))await capture('09-'+id);
   }
   // Regression for portrait botanical images overflowing the blend card.
   await page.locator('#nav [data-go="blends"]').click();
   await page.locator('[data-blend-filter="Todas"]').click();
   for(const width of [320,360,393,480]) {
     await page.setViewportSize({width,height:852});
     await page.locator('#blendIdeas img').evaluateAll(imgs=>{imgs.forEach(img=>img.loading='eager');});
     await page.waitForFunction(()=>[...document.querySelectorAll('#blendIdeas img')].every(i=>i.complete&&i.naturalWidth>0));
     const failures=await page.locator('#blendIdeas .blend-card').evaluateAll(cards=>cards.flatMap(card=>{
       const photos=card.querySelector('.blend-pictures').getBoundingClientRect();
       const body=card.querySelector('.blend-body').getBoundingClientRect();
       const rect=card.getBoundingClientRect();
       const bad=body.top<photos.bottom-1||photos.height>133||[...card.querySelectorAll('.blend-pictures img,.blend-pictures .missing-photo')].some(el=>{
         const b=el.getBoundingClientRect();return b.bottom>photos.bottom+1||b.top<photos.top-1||b.right>photos.right+1||b.left<photos.left-1;
       })||rect.right>document.documentElement.clientWidth+1;
       return bad?[card.querySelector('h2').textContent]:[];
     }));
     assert.deepEqual(failures,[],'Overlapping blend cards at '+width+'px');
     assert.equal(await page.locator('#blendIdeas .blend-card').count(),200);
   }
   await page.setViewportSize({width:393,height:852});
   await page.locator('[data-blend-filter="Floral"]').click();
   await page.locator('#blendIdeas .blend-card').first().scrollIntoViewIfNeeded();
   await page.screenshot({path:path.join(dest,'10-mezclas-florales.png')});
   await page.locator('#nav [data-go="academy"]').click();
   await page.locator('[data-go="chem-index"]').click();
   const glossaryTotal=await page.evaluate(()=>componentEntries().length);
   assert.ok(glossaryTotal>=79,'Chemical glossary must not lose indexed entries');
   assert.equal(await page.locator('#componentCount').innerText(),glossaryTotal+' de '+glossaryTotal+' componentes');
   assert.equal(await page.locator('#componentResults [data-component]').count(),glossaryTotal);
   await capture('11-glosario-quimico');
   await page.locator('#componentSearch').fill('eucaliptol');
   assert.equal(await page.locator('#componentCount').innerText(),'1 de '+glossaryTotal+' componentes');
   assert.equal(await page.locator('#componentResults [data-component]').count(),1);
   await page.locator('#componentResults [data-component]').click();
   assert.match(await page.locator('h1').innerText(),/1,8-cineol/);
   await capture('12-componente-cineol');
   await page.locator('[data-component-back]').click();
   assert.equal(await page.locator('#componentSearch').inputValue(),'eucaliptol');
   await page.evaluate(()=>detail('nuez-moscada'));
   await page.locator('#chemistry [data-component="Miristicina"]').click();
   assert.match(await page.locator('h1').innerText(),/Miristicina/);
   assert.equal(await page.locator('[data-oil="macis"]').count(),1);
   await page.locator('[data-component-back]').click();
   assert.match(await page.locator('h1').innerText(),/Nuez moscada/);
   await page.locator('#nav [data-go="academy"]').click();
   await page.locator('[data-go="chem-index"]').click();
   await page.locator('#componentSearch').fill('camazuleno');
   assert.equal(await page.locator('#componentCount').innerText(),'1 de '+glossaryTotal+' componentes');
   assert.equal(await page.locator('#componentResults [data-component]').count(),1);
   await page.locator('#componentResults [data-component]').click();
   assert.match(await page.locator('h1').innerText(),/Camazuleno/);
   assert.equal(await page.locator('.molecular-formula').innerText(),'C14H16');
   assert.equal(await page.locator('a[href="https://pubchem.ncbi.nlm.nih.gov/compound/10719"]').count(),1);
   await capture('13-camazuleno');
   for(const id of ["jara","angelica-raiz","nuez-moscada","macis","pimienta-rosa-molle","pimienta-rosa-brasil","cubeba","ajedrea-montana","ajedrea-jardin","tomillo-cabezudo"]) {
     await page.evaluate(id=>detail(id),id);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img && img.complete && img.naturalWidth>0;});
     await page.locator('[data-photo="'+id+'"]').click();
     await page.locator('#photoViewer[open]').waitFor();
     await page.locator('[data-close-photo]').click();
     if(['jara','macis','tomillo-cabezudo'].includes(id))await capture('14-'+id);
   }
   await page.evaluate(()=>detail('cedro-virginia'));
   assert.match(await page.locator('h1').innerText(),/Cedro de Virginia/);
   assert.equal(await page.locator('.photo-open').count(),1);
   await page.locator('#chemistry [data-component="Cedrol"]').click();
   assert.match(await page.locator('h1').innerText(),/Cedrol/);
   assert.equal(await page.locator('[data-oil="cedro-texas"]').count(),1);
   await capture('15-cedrol');
   await page.locator('#nav [data-go="blends"]').click();
   await page.locator('[data-blend-filter="Todas"]').click();
   await page.locator('#blendSearch').fill('Cedros del mundo');
   assert.equal(await page.locator('#blendIdeas .blend-card').count(),1);
   await capture('16-cedros-idea');
   await page.locator('#nav [data-go="academy"]').click();
   assert.equal(await page.locator('#academyResults .academy-module').count(),30);
   await page.locator('#academySearch').fill('identidad botanica');
   assert.ok(await page.locator('#academyResults [data-lesson="identidad"]').count()>0);
   await page.locator('#academyResults [data-lesson="identidad"]').click();
   await page.locator('.back[data-go="academy"]').click();
   assert.equal(await page.locator('#academySearch').inputValue(),'identidad botanica');
   await page.locator('#academySearch').fill('zzzz módulo inexistente');
   assert.match(await page.locator('#academyResults').innerText(),/No hay módulos/);
   await page.locator('#academySearch').fill('');
   await page.locator('#academyFilter').selectOption('complete');
   assert.equal(await page.locator('#academyResults .academy-module').count(),0);
   await page.locator('#academyFilter').selectOption('all');
   assert.equal(await page.locator('#academyResults .academy-module').count(),30);
   for(const width of [320,393,768]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Academy overflow at '+width);
     assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.academy-module-actions button')].every(b=>b.getBoundingClientRect().height>=44)),'Academy actions are touch-friendly at '+width);
   }
   await page.setViewportSize({width:393,height:852});
   await capture('54-academia-buscador-y-modulos');
   await page.locator('#academyResults .academy-module').first().scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const img=document.querySelector('#academyResults .academy-module img');return img&&img.complete&&img.naturalWidth>0;});
   await page.screenshot({path:path.join(dest,'55-academia-tarjetas.png')});
   await page.locator('[data-lesson="identidad"]').first().click();
   assert.match(await page.locator('h1').innerText(),/Identidad botánica/);
   assert.equal(await page.locator('.lesson-section').count(),3);
   await page.waitForFunction(()=>{const img=document.querySelector('.lesson-hero img');return img&&img.complete&&img.naturalWidth>0;});
   await capture('17-leccion-identidad');
   await page.locator('[data-lesson-read="identidad"]').click();
   assert.match(await page.locator('.lesson-hero .tag').innerText(),/Leída/);
   await page.locator('.lesson-actions [data-quiz-start="identidad"]').click();
   assert.match(await page.locator('h1').innerText(),/Identidad botánica/);
   await page.reload();
   await page.locator('#nav [data-go="academy"]').click();
   assert.match(await page.locator('.academy-hero').innerText(),/1 \/ 30 lecciones leídas/);
   await page.locator('[data-lesson="portadores"]').first().click();
   assert.equal(await page.locator('[data-carrier="carrier-jojoba"]').count(),1);
   await capture('18-leccion-portadores');
   await page.locator('[data-carrier="carrier-jojoba"]').click();
   assert.match(await page.locator('h1').innerText(),/Jojoba/);
   for(const id of ["cedro-virginia","cedro-texas","cedro-china","cedro-himalaya","cedro-libano","cedro-africa","eucalipto-smithii","eucalipto-polybractea","eucalipto-dives","eucalipto-leucoxylon","eucalipto-maidenii","incienso-india","incienso-frereana","incienso-papyrifera","melaleuca-ericifolia"]) {
     await page.evaluate(id=>detail(id),id);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img && img.complete && img.naturalWidth>0;});
     await page.locator('[data-photo="'+id+'"]').click();
     await page.locator('#photoViewer[open]').waitFor();
     await page.locator('[data-close-photo]').click();
     if(['cedro-virginia','eucalipto-dives','incienso-india'].includes(id))await capture('19-'+id);
   }
   await page.locator('#nav [data-go="academy"]').click();
   assert.match(await page.locator('.academy-hero').innerText(),/0 \/ 300/);
   await page.locator('[data-lesson="identidad"]').first().click();
   await page.locator('.lesson-actions [data-quiz-start="identidad"]').click();
   assert.match(await page.locator('h1').innerText(),/Identidad botánica/);
   assert.match(await page.locator('.eyebrow').last().innerText(),/Pregunta 1 de 10/i);
   await page.locator('[data-quiz-choice="1"]').click();
   await page.locator('[data-quiz-submit]').click();
   assert.match(await page.locator('.quiz-feedback').innerText(),/Respuesta correcta/);
   await page.locator('[data-quiz-next]').click();
   assert.match(await page.locator('.eyebrow').last().innerText(),/Pregunta 2 de 10/i);
   await page.locator('#nav [data-go="academy"]').click();
   for(const id of ["citricos-identidad","fototoxicidad","lectura-estudios"]){
     await page.locator('[data-lesson="'+id+'"]').first().click();
     assert.equal(await page.locator('.lesson-section').count(),3);
     assert.ok(await page.locator('[data-oil], [data-carrier]').count()>=2);
     await capture('23-'+id);
     await page.locator('[data-lesson-read="'+id+'"]').click();
     assert.match(await page.locator('.lesson-hero .tag').innerText(),/Leída/);
     await page.locator('.lesson-actions [data-quiz-start="'+id+'"]').click();
     assert.match(await page.locator('.eyebrow').last().innerText(),/Pregunta 1 de 10/i);
     await page.locator('[data-quiz-choice="0"]').click();
     await page.locator('[data-quiz-submit]').click();
     assert.match(await page.locator('.quiz-feedback').innerText(),/Respuesta correcta/);
     await page.locator('#nav [data-go="academy"]').click();
   }
   await page.reload();
   await page.locator('#nav [data-go="academy"]').click();
   assert.match(await page.locator('.academy-hero').innerText(),/4 \/ 300/);
   assert.match(await page.locator('.academy-hero').innerText(),/4 \/ 30 lecciones leídas/);
   await capture('24-academia-ampliada');
   for(const id of ["cromatogramas","oxidacion-terpenos","etiquetado-alergenos","exposiciones-accidentales","adaptacion-olfativa","oxidacion-portadores"]){
     await page.locator('[data-lesson="'+id+'"]').first().click();
     assert.equal(await page.locator('.lesson-section').count(),3);
     assert.ok(await page.locator('.lesson-example').count()>=2);
     await capture('25-'+id);
     await page.locator('[data-lesson-read="'+id+'"]').click();
     await page.locator('.lesson-actions [data-quiz-start="'+id+'"]').click();
     assert.match(await page.locator('.eyebrow').last().innerText(),/Pregunta 1 de 10/i);
     await page.locator('[data-quiz-choice="0"]').click();
     await page.locator('[data-quiz-submit]').click();
     assert.match(await page.locator('.quiz-feedback').innerText(),/Respuesta correcta/);
     await page.locator('#nav [data-go="academy"]').click();
   }
   await page.reload();
   await page.locator('#nav [data-go="academy"]').click();
   assert.match(await page.locator('.academy-hero').innerText(),/10 \/ 300/);
   assert.match(await page.locator('.academy-hero').innerText(),/10 \/ 30 lecciones leídas/);
   await capture('26-academia-30-lecciones');
   await page.locator('[data-lesson="identidad"]').first().click();
   await page.locator('.lesson-actions [data-quiz-start="identidad"]').click();
   for(let i=0;i<10;i++){
     assert.match(await page.locator('.eyebrow').last().innerText(),new RegExp('Pregunta '+(i+1)+' de 10','i'));
     const right=await page.evaluate(i=>academyModules.find(m=>m.id==='identidad').questions[i][2],i);
     await page.locator('[data-quiz-choice="'+right+'"]').click();
     await page.locator('[data-quiz-submit]').click();
     assert.match(await page.locator('.quiz-feedback').innerText(),/Respuesta correcta/);
     if(i===9)await capture('27-pregunta-nueva');
     await page.locator('[data-quiz-next]').click();
   }
   assert.match(await page.locator('.quiz-result').innerText(),/10 \/ 10/);
   await capture('28-cuestionario-completado');
   await page.reload();
   await page.locator('#nav [data-go="academy"]').click();
   assert.match(await page.locator('.academy-hero').innerText(),/19 \/ 300/);
   await capture('29-academia-300-preguntas');
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-go="carriers"]').click();
   assert.equal(await page.locator('#carrierResults .carrier-entry').count(),30);
   for(const id of ["carrier-linaza","carrier-canamo","carrier-comino-negro","carrier-albaricoque","carrier-melocoton","carrier-ciruela","carrier-rosa-mosqueta","carrier-nuez","carrier-macadamia","carrier-avellana"]){
     await page.locator('#carrierSearch').fill('');
     await page.locator('#carrierResults [data-carrier="'+id+'"]').click();
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     assert.ok(await page.locator('#lipids .chem-row').count()>=2);
     assert.equal(await page.locator('#physical').count(),1);
     if(await page.evaluate(id=>noPhoto.has(id),id))assert.equal(await page.locator('.detail-hero .missing-photo').count(),1);
     if(id==='carrier-rosa-mosqueta'||id==='carrier-macadamia')await capture('30-'+id);
     await page.locator('[data-go="carriers"]').first().click();
   }
   await page.locator('#carrierSearch').fill('Rosa canina');
   assert.equal(await page.locator('#carrierResults .carrier-entry').count(),1);
   await page.locator('#carrierSearch').fill('');
   await page.locator('[data-go="carrier-compare"]').click();
   await page.locator('#cpa').selectOption('carrier-rosa-mosqueta');
   await page.locator('#cpb').selectOption('carrier-macadamia');
   assert.equal(await page.locator('.carrier-compare .panel').count(),2);
   assert.match(await page.locator('.carrier-compare').innerText(),/Palmitoleico/);
   await capture('31-comparador-portadores');
   await page.locator('#nav [data-go="blends"]').click();
   await page.locator('[data-blend-filter="Todas"]').click();
   await page.locator('#blendSearch').fill('Azahar sobre raíces');
   assert.equal(await page.locator('#blendIdeas .blend-card').count(),1);
   assert.match(await page.locator('#blendIdeas').innerText(),/Neroli.*Vetiver/s);
   await capture('32-nueva-composicion');
   await page.locator('#blendSearch').fill('');
   assert.match(await page.locator('#blendResultsCount').innerText(),/200 de 200/);
   await capture('33-composiciones-200');
   await page.locator('#blendSearch').fill('Invernadero de flores');
   assert.equal(await page.locator('#blendIdeas .blend-card').count(),1);
   assert.match(await page.locator('#blendIdeas .blend-card .eyebrow').innerText(),/4 aceites/i);
   assert.equal(await page.locator('#blendIdeas .blend-card .blend-pictures img').count(),4);
   assert.ok(await page.evaluate(()=>document.querySelector('#blendOwn').compareDocumentPosition(document.querySelector('#blendIdeas'))&Node.DOCUMENT_POSITION_FOLLOWING),'Private notebook precedes inspiration');

   assert.match(await page.locator('#blendIdeas').innerText(),/Geranio.*Palmarosa.*Petitgrain.*Bergamota/s);
   await capture('34-composicion-cuatro-aceites');
   await page.locator('#blendIdeas .blend-card').evaluate(e=>e.scrollIntoView({block:'center'}));
   await page.waitForFunction(()=>[...document.querySelectorAll('#blendIdeas .blend-pictures img')].every(i=>i.complete&&i.naturalWidth>0));
   await page.screenshot({path:path.join(dest,'58-mezcla-cuatro-imagenes.png')});
   await page.locator('#blendIdeas [data-idea="floral-luz-verde"]').click();
   assert.equal(await page.locator('#blendName').inputValue(),'Invernadero de flores');
   assert.equal(await page.locator('#blendForm input[name="blendOil"]:checked').count(),4);
   assert.equal(await page.locator('#blendSelection .selection-chip').count(),4);
   await page.locator('#blendPickerSearch').fill('bergamota');
   assert.ok(await page.locator('#blendPickList .blend-pick:visible input[value="bergamota"]').count()===1);
   assert.equal(await page.locator('#blendForm input[name="blendOil"]:checked').count(),4);
   await page.locator('#blendPickerSearch').fill('zzzz aceite inexistente');
   assert.equal(await page.locator('#blendPickerEmpty').isVisible(),true);
   assert.equal(await page.locator('#blendForm input[name="blendOil"]:checked').count(),4);
   await page.locator('#blendPickerSearch').fill('');
   await page.locator('#blendSelectedOnly').check();
   assert.equal(await page.locator('#blendPickList .blend-pick:visible').count(),4);
   await page.locator('#blendSelection [data-blend-remove="bergamota"]').click();
   assert.equal(await page.locator('#blendPickList .blend-pick:visible').count(),3);
   await page.locator('#blendSelectedOnly').uncheck();
   await page.locator('#blendPickerSearch').fill('bergamota');
   await page.locator('#blendPickList input[value="bergamota"]').check();
   assert.equal(await page.locator('#blendForm input[name="blendOil"]:checked').count(),4);
   for(const width of [320,393,768]){
     await page.setViewportSize({width,height:852});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Blend editor overflow at '+width);
     assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#blendSelection button')].every(b=>b.getBoundingClientRect().height>=44)));
   }
   await page.setViewportSize({width:393,height:852});
   await capture('56-editor-mezcla-selector');
   await page.locator('#blendPickList').evaluate(e=>e.scrollIntoView({block:'start'}));
   await page.waitForFunction(()=>{const img=document.querySelector('#blendPickList .blend-pick:not([hidden]) img');return img&&img.complete&&img.naturalWidth>0;});
   await page.screenshot({path:path.join(dest,'57-editor-mezcla-busqueda.png')});

   await page.locator('#blendForm button[type="submit"]').click();
   await page.locator('#blendSearch').fill('Invernadero de flores');
   assert.equal(await page.locator('#blendOwn .blend-card').count(),1);
   await page.reload();
   await page.locator('#nav [data-go="blends"]').click();
   await page.locator('#blendSearch').fill('Invernadero de flores');
   assert.equal(await page.locator('#blendOwn .blend-card').count(),1);
   for(const id of ["citronela-ceilan","hierba-limon-india","melaleuca-leucadendra","tomillo-aceitunero","oregano-turco"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     assert.ok(await page.locator('#chemistry [data-component]').count()>0);
     if(await page.evaluate(id=>noPhoto.has(id),id))assert.equal(await page.locator('.detail-hero .missing-photo').count(),1);
     if(id==='citronela-ceilan'||id==='tomillo-aceitunero')await capture('35-'+id);
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-catalog-reset]').click();
   await page.locator('#search').fill('turkish oregano');
   assert.equal(await page.locator('#results [data-oil="oregano-turco"]').count(),1);
   for(const id of ["pino-mugo","abeto-blanco","pino-cembro","enebro-oxicedro","enebro-marino"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     assert.ok(await page.locator('#chemistry [data-component]').count()>0);
     if(await page.evaluate(id=>noPhoto.has(id),id))assert.equal(await page.locator('.detail-hero .missing-photo').count(),1);
     if(id==='pino-mugo'||id==='enebro-oxicedro')await capture('36-'+id);
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-catalog-reset]').click();
   await page.locator('#search').fill('swiss stone pine');
   assert.equal(await page.locator('#results [data-oil="pino-cembro"]').count(),1);
   for(const id of ["tomillo-blanco","serpol","tomillo-marroqui","salvia-espanola","salvia-griega"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     assert.ok(await page.locator('#chemistry [data-component]').count()>0);
     if(await page.evaluate(id=>noPhoto.has(id),id))assert.equal(await page.locator('.detail-hero .missing-photo').count(),1);
     if(id==='tomillo-blanco'||id==='salvia-espanola')await capture('37-'+id);
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-catalog-reset]').click();
   await page.locator('#search').fill('salvia triloba');
   assert.equal(await page.locator('#results [data-oil="salvia-griega"]').count(),1);
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-go="carriers"]').click();
   await page.locator('#carrierSearch').fill('');
   const pendingCarriers=await page.evaluate(()=>carriers.filter(c=>noPhoto.has(c.id)).length);
   const carrierTotal=await page.evaluate(()=>carriers.length);
   await ensureCarrierFilters();
   await page.locator('#carrierFilter').selectOption('missing-photo');
   assert.equal(await page.locator('#carrierResults .carrier-entry').count(),pendingCarriers);
   assert.equal(await page.locator('#carrierResults .missing-photo').count(),pendingCarriers);
   await capture('38-portadores-imagen-pendiente');
   await ensureCarrierFilters();
   await page.locator('#carrierFilter').selectOption('photo');
   assert.equal(await page.locator('#carrierResults .carrier-entry').count(),carrierTotal-pendingCarriers);
   assert.equal(await page.locator('#carrierResults .missing-photo').count(),0);
   await ensureCarrierFilters();
   await page.locator('#carrierFilter').selectOption('all');
   assert.equal(await page.locator('#carrierResults .carrier-entry').count(),carrierTotal);
   for(const id of ["hierba-luisa","melisa","mirto","pachuli-heyneanus","tagetes-minuta"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero .missing-photo').count(),0);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     if(id==='melisa'||id==='mirto')await capture('39-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   for(const id of ["naranja-amarga","pummelo","mano-buda","lima-dedo"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero .missing-photo').count(),0);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('40-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   for(const id of ["calamondin","carrier-linaza","carrier-canamo","carrier-comino-negro","carrier-albaricoque","carrier-melocoton"]){
     if(id.startsWith('carrier-')){
       await page.locator('#nav [data-go="library"]').click();
       await page.locator('[data-go="carriers"]').click();
       await ensureCarrierFilters();
       await page.locator('#carrierFilter').selectOption('all');
       await page.locator('#carrierSearch').fill('');
       await page.locator('#carrierResults [data-carrier="'+id+'"]').click();
       assert.ok(await page.locator('#lipids .chem-row').count()>=2);
     }else await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero .missing-photo').count(),0);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('41-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-go="carriers"]').click();
   await ensureCarrierFilters();
   await page.locator('#carrierFilter').selectOption('all');
   await page.locator('#carrierSearch').fill('');
   const carrierIds=await page.evaluate(()=>carriers.map(c=>c.id));
   assert.equal(carrierIds.length,30);
   for(const id of carrierIds){
     await page.locator('#carrierResults [data-carrier="'+id+'"]').click();
     assert.equal(await page.locator('.detail-hero .missing-photo').count(),0);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth>0&&img.naturalHeight>0;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth>0;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     if(["carrier-ciruela","carrier-rosa-mosqueta","carrier-nuez","carrier-macadamia","carrier-avellana"].includes(id))await capture('42-foto-'+id);
     await page.locator('[data-close-photo]').click();
     await page.locator('[data-go="carriers"]').first().click();
   }
   await ensureCarrierFilters();
   await page.locator('#carrierFilter').selectOption('photo');
   assert.equal(await page.locator('#carrierResults .carrier-entry').count(),30);
   await ensureCarrierFilters();
   await page.locator('#carrierFilter').selectOption('missing-photo');
   assert.equal(await page.locator('#carrierResults .carrier-entry').count(),0);
   await ensureCarrierFilters();
   await page.locator('#carrierFilter').selectOption('all');
   await capture('43-portadores-ilustrados');
   for(const id of ["citronela-ceilan","hierba-limon-india","melaleuca-leucadendra","tomillo-aceitunero","oregano-turco"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero .missing-photo').count(),0);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('44-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   for(const id of ["pino-mugo","abeto-blanco","pino-cembro","enebro-oxicedro","enebro-marino"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero .missing-photo').count(),0);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('45-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   for(const id of ["tomillo-blanco","serpol","tomillo-marroqui","salvia-espanola","salvia-griega"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero .missing-photo').count(),0);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('46-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   for(const id of ["helicriso-madagascar","oregano-compacto","monarda-silvestre","hisopo-anisado","albahaca-africana"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     assert.ok(await page.locator('#chemistry [data-component]').count()>0);
     assert.equal(await page.locator('.detail-hero .missing-photo').count(),0);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('47-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-catalog-reset]').click();
   await page.locator('#search').fill('wild bergamot');
   assert.equal(await page.locator('#results [data-oil="monarda-silvestre"]').count(),1);
   for(const id of ["menta-silvestre","menta-acuatica","mastranzo","monarda-roja","lavanda-dentada"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('#chemistry .chem-row').count(),await page.evaluate(id=>chemistry[id].length,id));
     assert.match(await page.locator('#chemistry').innerText(),/muestra citada/);
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('53-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   for(const id of ["amyris","elemi","copaiba-langsdorffii","abeto-balsamico-corteza","eucalipto-rojo"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     if(id==='copaiba-langsdorffii'){
       assert.equal(await page.locator('#chemistry .chem-row').count(),0);
       assert.match(await page.locator('#chemistry').innerText(),/Identificación cualitativa/);
       assert.equal(await page.locator('#chemistry [data-component]').count(),3);
     }else{
       assert.equal(await page.locator('#chemistry .chem-row').count(),await page.evaluate(id=>chemistry[id].length,id));
       assert.match(await page.locator('#chemistry').innerText(),/muestra citada/);
     }
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('54-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   for(const id of ["davana","tanaceto-azul","hinoki-hojas","sandalo-australiano","palo-santo"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     if(['davana','sandalo-australiano'].includes(id)){
       assert.equal(await page.locator('#chemistry .chem-row').count(),0);
       assert.match(await page.locator('#chemistry').innerText(),/Identificación cualitativa/);
       assert.equal(await page.locator('#chemistry [data-component]').count(),await page.evaluate(id=>qualitativeChemistry[id].names.length,id));
     }else{
       assert.equal(await page.locator('#chemistry .chem-row').count(),await page.evaluate(id=>chemistry[id].length,id));
       assert.match(await page.locator('#chemistry').innerText(),/muestra citada/);
     }
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('55-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   for(const id of ["mirto-limon","manuka","pimienta-jamaica","lippia-alba","jengibre-blanco-rizoma"]){
     await page.evaluate(id=>detail(id),id);
     assert.equal(await page.locator('.detail-hero h1').count(),1);
     if(id==='manuka'){
       assert.equal(await page.locator('#chemistry .chem-row').count(),0);
       assert.match(await page.locator('#chemistry').innerText(),/Identificación cualitativa/);
       assert.match(await page.locator('#chemistry').innerText(),/No se muestran rangos de aceptación/);
       assert.equal(await page.locator('#chemistry [data-component]').count(),await page.evaluate(id=>qualitativeChemistry[id].names.length,id));
     }else{
       assert.equal(await page.locator('#chemistry .chem-row').count(),await page.evaluate(id=>chemistry[id].length,id));
       assert.match(await page.locator('#chemistry').innerText(),/muestra citada/);
     }
     await page.waitForFunction(()=>{const img=document.querySelector('.detail-photo');return img&&img.complete&&img.naturalWidth===508&&img.naturalHeight===508;});
     await page.locator('.detail-hero [data-photo="'+id+'"]').click();
     await page.waitForFunction(()=>{const img=document.querySelector('#photoViewer img');return img&&img.complete&&img.naturalWidth===508;});
     assert.doesNotMatch(await page.locator('#photoViewer').innerText(),/generad[ao] por IA/i);
     assert.ok((await page.locator('#photoViewerCaption').innerText()).trim().length>0);
     await capture('56-foto-'+id);
     await page.locator('[data-close-photo]').click();
   }
   await page.locator('#nav [data-go="library"]').click();
   await page.locator('[data-catalog-reset]').click();
   await page.locator('#search').fill('river red gum');
   assert.equal(await page.locator('#results [data-oil="eucalipto-rojo"]').count(),1);
   await page.locator('#search').fill("Vogtia annua");
   assert.equal(await page.locator('#results [data-oil="tanaceto-azul"]').count(),1);
   await page.locator('#search').fill("Tanacetum annuum");
   assert.equal(await page.locator('#results [data-oil="tanaceto-azul"]').count(),1);
   await page.locator('#search').fill("mānuka");
   assert.equal(await page.locator('#results [data-oil="manuka"]').count(),1);
   await page.locator('#search').fill("allspice");
   assert.equal(await page.locator('#results [data-oil="pimienta-jamaica"]').count(),1);
   // Appearance choices are local, system-aware, accessible and do not replace the current page.
   await page.emulateMedia({colorScheme:'light'});
   await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
   const appearanceOpen=async()=>page.locator('[data-appearance-open]').click();
   const appearanceClose=async()=>page.locator('#appearanceDialog [data-appearance-close]').last().click();
   await appearanceOpen();
   assert.equal(await page.locator('#appearanceDialog').evaluate(d=>d.open),true);
   assert.equal(await page.locator('[name=atlasTheme][value=system]').isChecked(),true);
   await page.emulateMedia({colorScheme:'dark'});
   await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
   await page.locator('[name=atlasTheme][value=light]').check();
   assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
   await page.emulateMedia({colorScheme:'light'});
   await page.emulateMedia({colorScheme:'dark'});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
   await page.locator('[name=atlasTheme][value=dark]').check();
   await page.locator('[name=atlasText][value=large]').check();
   assert.equal(await page.locator('html').getAttribute('data-text-size'),'large');
   await page.screenshot({path:path.join(dest,'70-apariencia-oscura.png')});
   assert.equal(await page.evaluate(()=>window.atlasBack()),true);
   assert.equal(await page.locator('#appearanceDialog').evaluate(d=>d.open),false);
   assert.equal(await page.locator('#search').inputValue(),'allspice','Appearance preserves the current filter');
   await page.reload();
   assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
   assert.equal(await page.locator('html').getAttribute('data-text-size'),'large');
   const contrast=async(fg,bg)=>page.evaluate(([f,b])=>{const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number);const lum=v=>rgb(v).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0);const a=lum(getComputedStyle(document.querySelector(f)).color),z=lum(getComputedStyle(document.querySelector(b)).backgroundColor);return (Math.max(a,z)+.05)/(Math.min(a,z)+.05);},[fg,bg]);
   const darkViews=[
     ['inicio',()=>page.evaluate(()=>go('home'))],
     ['biblioteca',()=>page.evaluate(()=>{query='';family='Todas';catalogFilter='all';go('library')})],
     ['ficha',()=>page.evaluate(()=>detail('lavanda'))],
     ['portador',()=>page.evaluate(()=>{carrierCurrent=carriers.find(c=>c.id==='carrier-jojoba');go('carrier-detail')})],
     ['comparador',()=>page.evaluate(()=>go('compare'))],
     ['academia',()=>page.evaluate(()=>go('academy'))],
     ['mezclas',()=>page.evaluate(()=>{blendQuery='';go('blends')})],
     ['coleccion',()=>page.evaluate(()=>go('collection'))],
     ['seguridad',()=>page.evaluate(()=>go('safety'))]
   ];
   for(const [name,open] of darkViews){
     await open();
     for(const width of [320,393,768]){
       await page.setViewportSize({width,height:852});
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Dark large overflow '+name+' '+width);
       assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.header-actions button')].every(b=>b.getBoundingClientRect().height>=44)));
     }
     await page.setViewportSize({width:393,height:852});
     if(name==='biblioteca'){
       assert.ok(await contrast('.catalog-name','.catalog-card')>=4.5);
       assert.ok(await contrast('.catalog-latin','.catalog-card')>=4.5);
       assert.ok(await contrast('.catalog-family','.catalog-family')>=4.5);
       assert.ok(await contrast('.catalog-evidence','.catalog-evidence')>=4.5);
       assert.ok(await contrast('#search','#search')>=4.5);
     }
     if(name==='ficha'){
       assert.ok(await contrast('#aroma h2','#aroma')>=4.5);
       assert.ok(await contrast('.reader-action','.reader-action')>=4.5);
       assert.ok(await page.locator('#aroma h2').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=16),'Aromatic descriptor at least 16px');
       assert.ok(await page.locator('#evidence > p, #evidence .editorial-copy').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=18),'Main reading copy at least 18px');
       await page.waitForFunction(()=>document.querySelector('.detail-photo').complete&&document.querySelector('.detail-photo').naturalWidth>0);
     }
     if(name==='seguridad'){assert.ok(await contrast('.safety-emergency p','.safety-emergency')>=4.5);assert.ok(await contrast('.safety-emergency .muted','.safety-emergency')>=4.5);}
     await capture('71-oscuro-grande-'+name);
   }
   await appearanceOpen();
   await page.locator('[name=atlasText][value=normal]').check();
   await page.locator('[name=atlasTheme][value=system]').check();
   await appearanceClose();
   await page.emulateMedia({colorScheme:'light'});
   await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
   assert.equal(await page.locator('html').getAttribute('data-text-size'),'normal');
   console.log('PASS: theme persistence, live system switching, modal return, large typography, dark contrast and widths 320/393/768 across nine views.');
   const imageAudit=await page.evaluate(async()=>{const ids=[...oils,...carriers].map(o=>o.id).concat('portada'),bad=[];for(let i=0;i<ids.length;i+=12){await Promise.all(ids.slice(i,i+12).map(id=>new Promise(resolve=>{const img=new Image();img.onload=()=>{if(!img.naturalWidth||!img.naturalHeight)bad.push(id);resolve();};img.onerror=()=>{bad.push(id);resolve();};img.src='photos/'+id+'.webp';})));}return {total:ids.length,bad};});
   assert.equal(imageAudit.total,await page.evaluate(()=>oils.length+carriers.length+1));
   assert.deepEqual(imageAudit.bad,[]);
   console.log('PASS: decoded all '+imageAudit.total+' catalog and cover images');
   assert.deepEqual(errors,[]);
   // Independent browser storage fixture: valid local records survive alongside malformed entries.
   const recoveryPage=await newContinuousPage();
   const recoveryErrors=[];
   recoveryPage.on('pageerror',e=>recoveryErrors.push(String(e)));
   await recoveryPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await recoveryPage.goto('http://127.0.0.1:'+server.address().port);
   await recoveryPage.evaluate(()=>{
     localStorage.setItem('eoa.saved',JSON.stringify(['lavanda',null,'unknown']));
     localStorage.setItem('eoa.notes',JSON.stringify({lavanda:'QA válida',romero:null}));
     localStorage.setItem('eoa.inventory',JSON.stringify([null,{id:'valid',oil:'lavanda',amount:10,brand:'QA válido',opened:'',limit:''},{id:'invalid',oil:'unknown',amount:10}]));
     localStorage.setItem('eoa.blends',JSON.stringify([null,{id:'valid',name:'QA válido',ids:['lavanda','romero'],note:''},{id:'broken',name:'Broken',ids:['unknown'],note:''}]));
     localStorage.setItem('eoa.journal',JSON.stringify([null,{id:'valid',title:'QA válido',date:'2026-01-01',ids:['lavanda'],rating:3,note:''}]));
   });
   await recoveryPage.reload();
   assert.deepEqual(await recoveryPage.evaluate(()=>({saved:saved.length,notes:privateNoteCounts().total,inventory:inventory.length,blends:blends.length,journal:journal.length,untouched:JSON.parse(localStorage.getItem('eoa.inventory')).length})),{saved:1,notes:1,inventory:1,blends:1,journal:1,untouched:3});
   await recoveryPage.locator('#nav [data-go="collection"]').click();
   assert.match(await recoveryPage.locator('#storageRecoveryNotice').innerText(),/registros válidos siguen disponibles/);
   await recoveryPage.screenshot({path:path.join(dest,'72-registros-locales-recuperados.png')});
   await recoveryPage.locator('[data-go="inventory"]').click();
   assert.equal(await recoveryPage.locator('.stock-card').count(),1);
   await recoveryPage.locator('#nav [data-go="blends"]').click();
   assert.equal(await recoveryPage.locator('#blendOwn .blend-card').count(),1);
   assert.deepEqual(recoveryErrors,[]);
   await recoveryPage.close();
   console.log('PASS: malformed local records isolated across five collections without startup writes.');
   // Language and keyboard/screen-reader focus contract; entirely isolated private QA data.
   const a11yPage=await newContinuousPage();
   const a11yErrors=[];
   a11yPage.on('pageerror',e=>a11yErrors.push(String(e)));
   await a11yPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await a11yPage.goto('http://127.0.0.1:'+server.address().port);
   for(const n of [0,1,2]){
     await a11yPage.evaluate(n=>{
       const ids=['lavanda','romero'].slice(0,n);
       saved=ids.slice();
       notes=Object.fromEntries(ids.map(id=>[id,'Nota QA']));
       inventory=ids.map((oil,i)=>({id:'qa-stock-'+i,oil,amount:10,brand:'QA',opened:'',limit:''}));
       journal=ids.map((id,i)=>({id:'qa-journal-'+i,title:'QA',date:'2026-01-01',ids:[id],rating:3,note:''}));
       go('collection');
     },n);
     assert.equal(await a11yPage.locator('#private-note-count').innerText(),n+' '+(n===1?'ficha con anotaciones':'fichas con anotaciones'));
     assert.equal(await a11yPage.locator('.collection-actions [data-go=inventory] small').innerText(),n+' '+(n===1?'frasco registrado':'frascos registrados'));
     assert.deepEqual(await a11yPage.locator('.collection-overview span').allTextContents(),n===1?['Favorito','Frasco','Observación']:['Favoritos','Frascos','Observaciones']);
     await a11yPage.locator('#nav [data-go=home]').click();
     assert.equal(await a11yPage.locator('#main [data-go=collection], #main [data-go=inventory]').count(),0);
     await a11yPage.locator('#nav [data-go=collection]').click();
     assert.deepEqual(await a11yPage.locator('.collection-overview strong').allTextContents(),[String(n),String(n),String(n)]);
     assert.equal(await a11yPage.locator('.collection-actions [data-go=inventory] small').innerText(),n+' '+(n===1?'frasco registrado':'frascos registrados'));
     if(n===1){await a11yPage.evaluate(()=>go('collection'));await a11yPage.screenshot({path:path.join(dest,'73-coleccion-singular.png')});}
   }
   await a11yPage.locator('#nav [data-go=library]').click();
   assert.equal(await a11yPage.evaluate(()=>document.activeElement?.textContent),'Aceites esenciales');
   assert.equal(await a11yPage.locator('#count').getAttribute('aria-atomic'),'true');
   await a11yPage.evaluate(()=>detail('lavanda'));
   assert.equal(await a11yPage.evaluate(()=>document.activeElement?.textContent),'Lavanda verdadera');
   await a11yPage.locator('[data-photo=lavanda]').click();
   assert.equal(await a11yPage.locator('#photoViewer').getAttribute('aria-labelledby'),'photoViewerTitle');
   assert.equal(await a11yPage.locator('#photoViewer').getAttribute('aria-describedby'),'photoViewerCaption');
   await a11yPage.waitForFunction(()=>document.activeElement?.hasAttribute('data-close-photo'));
   await a11yPage.keyboard.press('Escape');
   await a11yPage.waitForFunction(()=>!document.querySelector('#photoViewer').open&&document.activeElement?.dataset.photo==='lavanda');
   await a11yPage.locator('[data-appearance-open]').click();
   await a11yPage.waitForFunction(()=>document.activeElement?.name==='atlasTheme'&&document.activeElement.checked);
   await a11yPage.keyboard.press('Escape');
   await a11yPage.waitForFunction(()=>!document.querySelector('#appearanceDialog').open&&document.activeElement?.hasAttribute('data-appearance-open'));
   for(const [screenId,first,second] of [['compare','ca','cb'],['carrier-compare','cpa','cpb']]){
     await a11yPage.evaluate(screenId=>go(screenId),screenId);
     for(const id of [first,second]){
       const select=a11yPage.locator('#'+id);
       const value=await select.evaluate(el=>[...el.options].find(o=>o.value!==el.value).value);
       await select.focus();
       await select.selectOption(value);
       assert.equal(await a11yPage.evaluate(()=>document.activeElement?.id),id);
     }
     await a11yPage.locator('[data-compare-swap]').click();
     assert.equal(await a11yPage.evaluate(()=>document.activeElement?.hasAttribute('data-compare-swap')),true);
   }
   await a11yPage.evaluate(()=>startQuiz('identidad'));
   await a11yPage.locator('[data-quiz-choice="0"]').focus();
   await a11yPage.keyboard.press('Space');
   assert.equal(await a11yPage.evaluate(()=>document.activeElement?.dataset.quizChoice),'0');
   assert.equal(await a11yPage.locator('[data-quiz-choice="0"]').getAttribute('aria-pressed'),'true');
   await a11yPage.locator('[data-quiz-submit]').focus();
   await a11yPage.keyboard.press('Enter');
   assert.equal(await a11yPage.evaluate(()=>document.activeElement?.id),'quizFeedback');
   await a11yPage.screenshot({path:path.join(dest,'74-cuestionario-retroalimentacion.png')});
   await a11yPage.locator('[data-quiz-next]').focus();
   await a11yPage.keyboard.press('Enter');
   assert.equal(await a11yPage.evaluate(()=>document.activeElement?.id),'quizQuestion');
   await a11yPage.evaluate(()=>go('blends'));
   await a11yPage.locator('[data-blend-filter="Floral"]').click();
   assert.equal(await a11yPage.evaluate(()=>document.activeElement?.dataset.blendFilter),'Floral');
   await a11yPage.locator('[data-new-blend]').click();
   assert.equal(await a11yPage.locator('#blendCount').innerText(),'0 seleccionados');
   await a11yPage.locator('#blendPickList input[value="lavanda"]').check();
   assert.equal(await a11yPage.locator('#blendCount').innerText(),'1 seleccionado');
   await a11yPage.locator('#blendPickList input[value="romero"]').check();
   assert.equal(await a11yPage.locator('#blendCount').innerText(),'2 seleccionados');
   await a11yPage.evaluate(()=>notify('Mensaje QA'));
   assert.equal(await a11yPage.locator('#messageStatus').textContent(),'Mensaje QA');
   assert.equal(await a11yPage.locator('#messageStatus').getAttribute('role'),'status');
   assert.equal(await a11yPage.locator('#toast').getAttribute('aria-hidden'),'true');
   assert.deepEqual(a11yErrors,[]);
   await a11yPage.close();
   console.log('PASS: singular/plural at 0/1/2, heading and dialog focus, both comparators, quiz keyboard, blend selection and live status.');
   // Carrier catalog shares the visual system, with independent view choice and return context.
   const carrierPage=await newContinuousPage();
   const carrierErrors=[];
   carrierPage.on('pageerror',e=>carrierErrors.push(String(e)));
   await carrierPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await carrierPage.goto('http://127.0.0.1:'+server.address().port);
   await carrierPage.locator('.home-gallery [data-go="carriers"]').click();
   assert.match(await carrierPage.locator('.back').innerText(),/Inicio/);
   assert.equal(await carrierPage.locator('#carrierResults .carrier-entry').count(),30);
   assert.equal(await carrierPage.locator('#carrierCount').innerText(),'30 de 30 fichas');
   assert.equal(await carrierPage.locator('#carrierResults').getAttribute('data-layout'),'list');
   assert.equal(await carrierPage.locator('#carrierFiltersToggle').getAttribute('aria-expanded'),'false');
   assert.equal(await carrierPage.locator('#carrierFilterPanel').isVisible(),false);
   for(const width of [320,360,393,480,768]){
     await carrierPage.setViewportSize({width,height:852});
     assert.ok(await carrierPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Carrier list overflow '+width);
     assert.ok(await carrierPage.evaluate(()=>[...document.querySelectorAll('#carrierResults .catalog-open')].every(b=>b.getBoundingClientRect().height>=44&&b.getBoundingClientRect().width>=44)));
   }
   await carrierPage.setViewportSize({width:393,height:852});
   await carrierPage.evaluate(()=>window.scrollTo(0,0));
   await carrierPage.waitForFunction(()=>{const img=document.querySelector('#carrierResults img');return img?.complete&&img.naturalWidth>0;});
   await carrierPage.screenshot({path:path.join(dest,'75-portadores-lista.png')});
   await carrierPage.locator('#carrierFiltersToggle').click();
   await carrierPage.locator('#carrierSort').selectOption('kind');
   assert.equal(await carrierPage.locator('#carrierFiltersToggle').innerText(),'Filtros (1)');
   const ordered=await carrierPage.locator('#carrierResults [data-carrier]').evaluateAll(nodes=>nodes.map(n=>n.dataset.carrier));
   const expectedOrder=await carrierPage.evaluate(()=>[...carriers].sort((a,b)=>a.kind.localeCompare(b.kind,'es')||a.name.localeCompare(b.name,'es')).map(c=>c.id));
   assert.deepEqual(ordered,expectedOrder);
   await carrierPage.locator('#carrierFiltersToggle').click();
   await carrierPage.locator('[data-carrier-layout="grid"]').click();
   assert.equal(await carrierPage.locator('#carrierResults').getAttribute('data-layout'),'grid');
   for(const width of [320,360,393,480,768]){
     await carrierPage.setViewportSize({width,height:852});
     assert.ok(await carrierPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Carrier grid overflow '+width);
     assert.equal(await carrierPage.locator('#carrierResults .carrier-entry').count(),30);
   }
   await carrierPage.setViewportSize({width:393,height:852});
   await carrierPage.evaluate(()=>window.scrollTo(0,0));
   await carrierPage.waitForFunction(()=>{const img=document.querySelector('#carrierResults img');return img?.complete&&img.naturalWidth>0;});
   await carrierPage.screenshot({path:path.join(dest,'76-portadores-cuadricula.png')});
   const originCarrier=carrierPage.locator('#carrierResults .catalog-open').nth(22);
   const carrierId=await originCarrier.getAttribute('data-carrier');
   await originCarrier.evaluate(e=>e.scrollIntoView({block:'center'}));
   const carrierY=await carrierPage.evaluate(()=>window.scrollY);
   assert.ok(carrierY>500);
   await originCarrier.locator('img').click();
   assert.equal(await carrierPage.evaluate(()=>screen),'carrier-detail');
   assert.equal(await carrierPage.evaluate(()=>window.atlasBack()),true);
   assert.equal(await carrierPage.locator('#carrierResults').getAttribute('data-layout'),'grid');
   assert.equal(await carrierPage.locator('#carrierSort').inputValue(),'kind');
   assert.equal(await carrierPage.evaluate(()=>document.activeElement?.dataset.carrier),carrierId);
   assert.ok(Math.abs((await carrierPage.evaluate(()=>window.scrollY))-carrierY)<=4,'Carrier list position was not restored');
   await carrierPage.locator('#carrierSearch').fill('Rosa canina');
   assert.equal(await carrierPage.locator('#carrierResults .carrier-entry').count(),1);
   await carrierPage.locator('#carrierResults [data-carrier="carrier-rosa-mosqueta"] img').click();
   await carrierPage.locator('.back').click();
   assert.equal(await carrierPage.locator('#carrierSearch').inputValue(),'Rosa canina');
   assert.equal(await carrierPage.evaluate(()=>document.activeElement?.dataset.carrier),'carrier-rosa-mosqueta');
   await carrierPage.locator('#carrierSearch').fill('zzzz-no-existe');
   assert.equal(await carrierPage.locator('#carrierResults .carrier-entry').count(),0);
   await carrierPage.locator('#carrierResults [data-carrier-reset]').click();
   assert.equal(await carrierPage.locator('#carrierCount').innerText(),'30 de 30 fichas');
   assert.equal(await carrierPage.locator('#carrierSort').inputValue(),'name');
   assert.equal(await carrierPage.locator('#carrierResults').getAttribute('data-layout'),'grid');
   assert.equal(await carrierPage.evaluate(()=>document.activeElement?.id),'carrierSearch');
   // Removal of the only favorite from a filtered view must not restore a nonexistent card.
   await carrierPage.locator('#carrierSearch').fill('jojoba');
   await carrierPage.locator('#carrierResults [data-carrier="carrier-jojoba"]').click();
   await carrierPage.locator('[data-save="carrier-jojoba"]').click();
   await carrierPage.locator('#nav [data-go="collection"]').click();
   await carrierPage.locator('.collection-library-shortcuts summary').click();
   await carrierPage.locator('[data-collection-filter="carrier-saved"]').click();
   assert.equal(await carrierPage.locator('#carrierResults .carrier-entry').count(),1);
   assert.match(await carrierPage.locator('.back').innerText(),/Mi colección/);
   await carrierPage.locator('#carrierResults [data-carrier="carrier-jojoba"]').click();
   await carrierPage.locator('[data-save="carrier-jojoba"]').click();
   await carrierPage.locator('.back').click();
   assert.equal(await carrierPage.locator('#carrierResults .carrier-entry').count(),0);
   assert.equal(await carrierPage.evaluate(()=>document.activeElement?.textContent),'Aceites portadores');
   await carrierPage.locator('.back').click();
   assert.equal(await carrierPage.evaluate(()=>screen),'collection');
   await carrierPage.reload();
   await carrierPage.locator('#nav [data-go=library]').click();
   assert.equal(await carrierPage.locator('#results').getAttribute('data-layout'),'list');
   await carrierPage.locator('[data-go=carriers]').click();
   assert.equal(await carrierPage.locator('#carrierResults').getAttribute('data-layout'),'grid');
   await carrierPage.emulateMedia({colorScheme:'dark'});
   await carrierPage.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
   await carrierPage.locator('#carrierFiltersToggle').click();
   await carrierPage.screenshot({path:path.join(dest,'77-portadores-filtros-oscuro.png')});
   assert.deepEqual(carrierErrors,[]);
   await carrierPage.close();
   console.log('PASS: 30 carrier cards, independent persisted list/grid, sorting, filters, full-card touch, restored search/position/focus, back origin and safe removal.');
   // Source-linked monographs: every paragraph rendered, citations discoverable and reader navigation.
   const editorialPage=await newContinuousPage();
   const editorialErrors=[];
   editorialPage.on('pageerror',e=>editorialErrors.push(String(e)));
   await editorialPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await editorialPage.goto('http://127.0.0.1:'+server.address().port);
   await editorialPage.locator('#nav [data-go="library"]').click();
   await editorialPage.locator('#catalogFiltersToggle').click();
   await editorialPage.locator('#catalogFilter').selectOption('monograph');
   assert.equal(await editorialPage.locator('#results .catalog-card').count(),150);
   await editorialPage.locator('[data-go="carriers"]').click();
   await editorialPage.locator('#carrierFiltersToggle').click();
   await editorialPage.locator('#carrierFilter').selectOption('monograph');
   assert.equal(await editorialPage.locator('#carrierResults .carrier-entry').count(),30);
   const expanded=Object.assign({},...await Promise.all((await fs.readdir('editorial')).filter(n=>/^monographs-\d+\.json$/.test(n)).sort().map(async n=>JSON.parse(await fs.readFile('editorial/'+n,'utf8')).profiles)));
   for(const [id,m] of Object.entries(expanded)){
     const carrier=id.startsWith('carrier-');
     await editorialPage.evaluate(([id,carrier])=>{if(carrier){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else detail(id);},[id,carrier]);
     await jumpIndex(editorialPage,'monograph');
     assert.equal(await editorialPage.evaluate(()=>document.activeElement.id),'monograph');
     const sections=editorialPage.locator('#monograph .editorial-block');
     assert.equal(await sections.count(),3);
     for(const [i,b] of m.sections.entries()){
       assert.equal(await sections.nth(i).locator('h3').innerText(),b.title);
       assert.equal(await sections.nth(i).locator('.editorial-copy').innerText(),b.body);
     }
     assert.equal(await editorialPage.locator('#evidence .editorial-copy').innerText(),m.evidence.body);
     assert.equal(await editorialPage.locator('#precautions .editorial-copy').innerText(),m.caution.body);
     for(const [i,b] of [...m.sections,m.evidence,m.caution].entries()){
       const tag=i<3?'section-'+i:i===3?'evidence':'caution';
       const item=editorialPage.locator('[data-editorial-part="'+tag+'"]');
       assert.equal(await item.locator('details[open]').count(),0);
       await item.locator('summary').click();
       assert.equal(await item.locator('details[open]').count(),1);
       const hrefs=await editorialPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),b.sources);
       assert.deepEqual(await item.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),hrefs);
       for(const url of hrefs)assert.ok(await editorialPage.locator('#references a[href="'+url+'"]').count());
       await item.locator('summary').click();
     }
     if(['lavanda','carrier-jojoba','lavandin','carrier-argan','neroli','carrier-karite','manzanilla-alemana','carrier-borraja','canela-hoja','carrier-canamo','yuzu','carrier-albaricoque','sandalo','carrier-avellana','mirra','incienso-papyrifera','hinojo','angelica-raiz','macis','cipres','picea-negra','pino-mugo','eucalipto-limon','melaleuca-ericifolia','eucalipto-dives','cantueso','hisopo','tomillo-cabezudo','menta-acuatica','hisopo-anisado','lippia-alba','tagetes-minuta','cubeba','tanaceto-azul','ravintsara','mirto-limon','manuka'].includes(id)){
       for(const width of [320,360,393,480,768]){
         await editorialPage.setViewportSize({width,height:852});
         assert.ok(await editorialPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Monograph overflow '+id+' '+width);
       }
       await editorialPage.setViewportSize({width:393,height:852});
       await jumpIndex(editorialPage,'monograph');
       await editorialPage.screenshot({path:path.join(dest,'78-monografia-'+id+'.png')});
       assert.ok(await sections.first().locator('.editorial-copy').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=18));
       if(id==='carrier-jojoba'){
         await editorialPage.evaluate(()=>{changeAppearance('theme','dark');changeAppearance('text','large')});
         await jumpIndex(editorialPage,'monograph');
         assert.ok(await sections.first().locator('.editorial-copy').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=21));
         await sections.first().locator('summary').click();
         await editorialPage.screenshot({path:path.join(dest,'79-monografia-oscura-fuentes.png')});
         await editorialPage.evaluate(()=>{changeAppearance('theme','system');changeAppearance('text','normal')});
       }
     }
   }
   await editorialPage.evaluate(()=>detail('ravintsara'));
   assert.equal(await editorialPage.locator('#monograph .editorial-block').count(),3);
   await editorialPage.locator('#readerSection').click();
   assert.equal(await editorialPage.locator('#readerIndexList [data-reader-index-target=monograph]').count(),1);
   assert.equal(await editorialPage.locator('#readerIndexTabs').isVisible(),false);
   await editorialPage.locator('[data-reader-index-close]').click();
   assert.equal(Object.keys(expanded).length,180);
   assert.deepEqual(editorialErrors,[]);
   await editorialPage.close();
   console.log('PASS: 180 extended monographs, 900 field-specific source disclosures, filters, navigation, responsive reading and dark/large text.');
   // Long-form chapter index, search in later paragraphs, linked sources and small screens.
   const deepPage=await newContinuousPage();
   const deepErrors=[];deepPage.on('pageerror',e=>deepErrors.push(String(e)));
   await deepPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await deepPage.goto('http://127.0.0.1:'+server.address().port);
   await deepPage.evaluate(()=>detail('lavanda'));
   const deep=JSON.parse(await fs.readFile('editorial/premium-118-lavanda.json','utf8'));
   const firstChapter='reading-'+deep.chapters[0].id,lastChapter='reading-'+deep.chapters.at(-1).id;
   assert.match(await deepPage.locator('[data-reader-resume]').innerText(),/Leer monografía/);
   await deepPage.locator('[data-reader-resume]').click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),firstChapter);
   assert.match(await deepPage.locator('#readerLocation').innerText(),/Cap\. 1 de 12/);
   await deepPage.locator('#readerSection').click();
   assert.equal(await deepPage.locator('#readerIndexTabs [data-reader-index-view=chapters]').getAttribute('aria-pressed'),'true');
   assert.deepEqual(await deepPage.locator('#readerIndexList [data-reader-index-target] span:last-child').allTextContents(),deep.chapters.map(c=>c.title));
   assert.equal(await deepPage.locator('#readerIndexList [aria-current=location]').getAttribute('data-reader-index-target'),firstChapter);
   for(const [textSize,theme] of [['normal','light'],['large','dark']]){
     await deepPage.evaluate(([size,theme])=>{changeAppearance('text',size);changeAppearance('theme',theme)},[textSize,theme]);
     for(const width of [320,360,393,480,768]){
       await deepPage.setViewportSize({width,height:852});
       assert.ok(await deepPage.evaluate(()=>{
         const d=document.getElementById('readerIndexDialog'),l=document.getElementById('readerIndexList'),box=d.getBoundingClientRect();
         return box.left>=-1&&box.right<=innerWidth+1&&box.top>=-1&&box.bottom<=innerHeight+1&&l.clientHeight>0&&l.scrollWidth<=l.clientWidth+1&&[...l.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44);
       }),'Reader index geometry '+width+' '+textSize);
     }
   }
   await deepPage.evaluate(()=>{changeAppearance('text','normal');changeAppearance('theme','light')});
   await deepPage.setViewportSize({width:393,height:852});
   await deepPage.screenshot({path:path.join(dest,'127-indice-capitulos.png')});
   await deepPage.locator('#readerIndexList [data-reader-index-target="'+lastChapter+'"]').click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),lastChapter);
   assert.match(await deepPage.locator('#readerLocation').innerText(),/Cap\. 12 de 12/);
   await deepPage.locator('#readerSection').click();
   const yBeforeClose=await deepPage.evaluate(()=>window.scrollY);
   await deepPage.evaluate(()=>window.atlasBack());
   assert.equal(await deepPage.locator('#readerIndexDialog').evaluate(d=>d.open),false);
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'readerSection');
   assert.equal(await deepPage.evaluate(()=>window.scrollY),yBeforeClose);
   await deepPage.locator('[data-reader-top]').click();
   assert.match(await deepPage.locator('[data-reader-resume]').innerText(),/Continuar lectura/);
   await deepPage.reload();
   await deepPage.evaluate(()=>detail('lavanda'));
   assert.match(await deepPage.locator('[data-reader-resume]').innerText(),/Cap\. 12 de 12/);
   await deepPage.locator('[data-reader-resume]').click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),lastChapter);
   await deepPage.locator('#readerSection').click();
   await deepPage.locator('#readerIndexTabs [data-reader-index-view=sections]').click();
   await deepPage.screenshot({path:path.join(dest,'128-indice-consulta-rapida.png')});
   await deepPage.locator('#readerIndexList [data-reader-index-target=precautions]').click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'precautions');
   await deepPage.evaluate(()=>detail('bergamota'));
   assert.match(await deepPage.locator('[data-reader-resume]').innerText(),/Leer monografía/);
   await deepPage.evaluate(()=>detail('lavanda'));

   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),8);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing editorial photo or alternative text: '+img.src);}
   });
   assert.ok(await deepPage.locator('#longread .reading-photo figcaption').allTextContents().then(captions=>captions.every(c=>c.trim()&&!/generad[ao] por IA/i.test(c))));
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'85-lavanda-fotografia-editorial.png')});

   await deepPage.locator('#longread .reading-toc summary').click();
   assert.equal(await deepPage.locator('#longread .reading-toc button').count(),12);
   await deepPage.screenshot({path:path.join(dest,'82-lavanda-indice-profundo.png')});
   await deepPage.locator('[data-jump="reading-autenticidad"]').click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-autenticidad');
   for(const c of deep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('especulares');
   assert.equal(await deepPage.locator('#readerSearchResults [data-reader-search-result]').count(),1);
   await deepPage.locator('#readerSearchResults [data-reader-search-result]').click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-autenticidad');
   await deepPage.screenshot({path:path.join(dest,'83-lavanda-investigacion-fraude.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Long read overflow '+width);
   }
   await deepPage.setViewportSize({width:393,height:852});
   await deepPage.evaluate(()=>{changeAppearance('theme','dark');changeAppearance('text','large')});
   await jumpIndex(deepPage,'longread');
   assert.ok(await deepPage.locator('#reading-descubrir .editorial-copy').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=21));
   assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
   await deepPage.screenshot({path:path.join(dest,'84-lavanda-lectura-oscura.png')});
   // Second edition uses the same accessible reader without leaking lavender-specific data.
   await deepPage.evaluate(()=>detail('arbol-te'));
   const teaDeep=JSON.parse(await fs.readFile('editorial/premium-119-arbol-te.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),9);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),3);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing tea-tree photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'86-arbol-te-lectura.png')});
   for(const c of teaDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-autenticidad .reading-metrics').innerText(),/Muestras auténticas conocidas/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/51 productos etiquetados/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('enantioméricas');
   assert.ok(await deepPage.locator('#readerSearchResults [data-reader-search-result]').count()>=1);
   await deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Cuando una molécula tiene una imagen especular'}).click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-autenticidad');
   await deepPage.screenshot({path:path.join(dest,'87-arbol-te-autenticidad.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Tea tree read overflow '+width);
   }
   console.log('PASS: second illustrated monograph, chapter isolation, search, images, citations and mobile layout.');
   // Third edition: verify all sources and paragraphs, images, search and responsive layout.
   await deepPage.evaluate(()=>detail('menta'));
   const mintDeep=JSON.parse(await fs.readFile('editorial/premium-120-menta.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),6);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),3);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing peppermint photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'88-menta-lectura.png')});
   for(const c of mintDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/29\/62 \(46,8 %\)/);
   assert.match(await deepPage.locator('#reading-autenticidad .reading-metrics').innerText(),/53 %/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/51 productos etiquetados|Muestras auténticas conocidas/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('quimiometría');
   assert.ok(await deepPage.locator('#readerSearchResults [data-reader-search-result]').count()>=1);
   await deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'La quimiometría emplea herramientas estadísticas'}).click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-autenticidad');
   await deepPage.screenshot({path:path.join(dest,'89-menta-autenticidad.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Peppermint read overflow '+width);
   }
   console.log('PASS: third illustrated monograph, chapter isolation, search, images, citations and mobile layout.');
   // Fourth edition: verify separate growth stages, all sources, images, search and responsive layout.
   await deepPage.evaluate(()=>detail('eucalipto'));
   const eucDeep=JSON.parse(await fs.readFile('editorial/premium-121-eucalipto.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),9);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),3);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing eucalyptus photo or alternative text: '+img.src);}
   });
   assert.notEqual(await deepPage.locator('#reading-botanica .reading-photo img').getAttribute('src'),await deepPage.locator('#reading-madurez .reading-photo img').getAttribute('src'));
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'90-eucalipto-lectura.png')});
   for(const c of eucDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/Ensayo con cineol aislado/);
   assert.match(await deepPage.locator('#reading-destilacion .reading-metrics').innerText(),/8,96 %/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('heteroblastia');
   assert.ok(await deepPage.locator('#readerSearchResults [data-reader-search-result]').count()>=1);
   await deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'El fenómeno se conoce como heteroblastia'}).click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-botanica');
   await deepPage.screenshot({path:path.join(dest,'91-eucalipto-follaje.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Eucalyptus read overflow '+width);
   }
   console.log('PASS: fourth illustrated monograph, chapter isolation, search, images, citations and mobile layout.');
   // Fifth edition: verify chemical profile variation, all references, photos and responsive layout.
   await deepPage.evaluate(()=>detail('romero'));
   const rozDeep=JSON.parse(await fs.readFile('editorial/premium-122-romero.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing rosemary photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'92-romero-lectura.png')});
   for(const c of rozDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-quimiotipos .reading-metrics').innerText(),/Cinco agrupaciones de Satyal/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/Sin placebo inerte/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('setenta y dos');
   assert.ok(await deepPage.locator('#readerSearchResults [data-reader-search-result]').count()>=1);
   const rosemarySearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Por qué tres etiquetas no describen toda la diversidad'});
   assert.equal(await rosemarySearch.count(),1);
   assert.match(await rosemarySearch.innerText(),/setenta y dos/i);
   await rosemarySearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-quimiotipos');
   await deepPage.screenshot({path:path.join(dest,'93-romero-quimiotipos.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Rosemary read overflow '+width);
   }
   console.log('PASS: fifth illustrated monograph, chapter isolation, search, images, citations and mobile layout.');
   // Sixth edition: lemon extraction, safety, references, photos and responsive layout.
   await deepPage.evaluate(()=>detail('limon'));
   const lemDeep=JSON.parse(await fs.readFile('editorial/premium-123-limon.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),3);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing lemon photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'94-limon-lectura.png')});
   for(const c of lemDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/70,7 %/);
   assert.match(await deepPage.locator('#reading-variabilidad .reading-metrics').innerText(),/Extracción y evaluación de fototoxicidad/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/No establece seguridad a largo plazo/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('radiación ultravioleta');
   const lemonSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Por qué el método modifica el riesgo de luz solar'});
   assert.equal(await lemonSearch.count(),1);
   assert.match(await lemonSearch.innerText(),/radiación ultravioleta/i);
   await lemonSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-variabilidad');
   await deepPage.screenshot({path:path.join(dest,'95-limon-fototoxicidad.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Lemon read overflow '+width);
   }
   console.log('PASS: sixth illustrated monograph, chapter isolation, search, images, citations and mobile layout.');
   // Seventh edition: bergamot chemical fraction distinctions, citations, photos and responsive layout.
   await deepPage.evaluate(()=>detail('bergamota'));
   const bergDeep=JSON.parse(await fs.readFile('editorial/premium-124-bergamota.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),3);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing bergamot photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'96-bergamota-lectura.png')});
   for(const c of bergDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/23–35 %/);
   assert.match(await deepPage.locator('#reading-fototoxicidad .reading-metrics').innerText(),/Dos fracciones con relevancia analítica distinta/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/41 mujeres sanas/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('cuarenta y una');
   const bergSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'El experimento que comparó tres situaciones de reposo'});
   assert.equal(await bergSearch.count(),1);
   assert.match(await bergSearch.innerText(),/cuarenta y una/i);
   await bergSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-investigacion');
   await deepPage.screenshot({path:path.join(dest,'97-bergamota-investigacion.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Bergamot read overflow '+width);
   }
   console.log('PASS: seventh illustrated monograph, chapter isolation, search, images, citations and mobile layout.');
   // Eighth edition: frankincense, unique analytical data, citations, photos and responsive layout.
   await deepPage.evaluate(()=>detail('incienso'));
   const incDeep=JSON.parse(await fs.readFile('editorial/premium-125-incienso.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing frankincense photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'98-incienso-lectura.png')});
   for(const c of incDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/71,44 %/);
   assert.match(await deepPage.locator('#reading-preparaciones .reading-metrics').innerText(),/Por debajo del límite de cuantificación/);
   assert.match(await deepPage.locator('#reading-conservacion .reading-metrics').innerText(),/3\.465 km²/);
   assert.match(await deepPage.locator('#reading-conservacion .reading-metrics').innerText(),/97 %/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica|Intervalos de composición recogidos por la EMA/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('brinzales');
   const incSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Lo que nos cuentan los árboles jóvenes de Dhofar'});
   assert.equal(await incSearch.count(),1);
   assert.match(await incSearch.innerText(),/brinzales/i);
   await incSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-conservacion');
   await deepPage.screenshot({path:path.join(dest,'99-incienso-conservacion.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Frankincense read overflow '+width);
   }
   console.log('PASS: eighth illustrated monograph, chapter isolation, search, images, citations and mobile layout.');
   // Ninth edition: German chamomile, botanical differences, citations, photos and responsive layout.
   await deepPage.evaluate(()=>detail('manzanilla-alemana'));
   const chamDeep=JSON.parse(await fs.readFile('editorial/premium-126-manzanilla-alemana.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing German chamomile photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'100-manzanilla-alemana-lectura.png')});
   for(const c of chamDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-diferencias .reading-metrics').innerText(),/receptáculo hueco/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/0,7–15,3 %/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/Extracto oral, no aceite esencial/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/51 productos etiquetados|Muestras auténticas conocidas|Respuesta al dolor abdominal en el ensayo de Weerts|Ensayo con cineol aislado|Cinco agrupaciones de Satyal|Muestra expresada y referencia farmacopéica|Intervalos de composición recogidos por la EMA|Perfil GC-FID de la muestra omaní número 1/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('cincuenta y siete');
   const chamSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Tradición documentada y evidencia clínica no significan lo mismo'});
   assert.equal(await chamSearch.count(),1);
   assert.match(await chamSearch.innerText(),/cincuenta y siete/i);
   await chamSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-investigacion');
   await deepPage.screenshot({path:path.join(dest,'101-manzanilla-alemana-investigacion.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'German chamomile read overflow '+width);
   }
   console.log('PASS: ninth illustrated monograph, distinct Roman chamomile, search, images, citations and mobile layout.');
   // Tenth edition: Roman chamomile, plant preparations, composition, citations and mobile layout.
   await deepPage.evaluate(()=>detail('manzanilla'));
   const romChamDeep=JSON.parse(await fs.readFile('editorial/premium-127-manzanilla.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing Roman chamomile photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'102-manzanilla-romana-lectura.png')});
   for(const c of romChamDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-cultivo .reading-metrics').innerText(),/0,80 %/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/53,5 %/);
   assert.match(await deepPage.locator('#reading-autenticidad .reading-metrics').innerText(),/ISO 24600:2025/);
   assert.match(await deepPage.locator('#reading-preparaciones .reading-metrics').innerText(),/No incluido/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('treinta y seis');
   const romChamSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'La firma de los angelatos'});
   assert.equal(await romChamSearch.count(),1);
   assert.match(await romChamSearch.innerText(),/treinta y seis/i);
   await romChamSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-quimica');
   await deepPage.screenshot({path:path.join(dest,'103-manzanilla-romana-quimica.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Roman chamomile read overflow '+width);
   }
   console.log('PASS: tenth illustrated monograph, distinct German chamomile, search, images, citations and mobile layout.');
   // Eleventh edition: ylang-ylang, oil fractions, chemistry, citations and mobile layout.
   await deepPage.evaluate(()=>detail('ylang-ylang'));
   const ylangDeep=JSON.parse(await fs.readFile('editorial/premium-128-ylang-ylang.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing ylang-ylang photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'104-ylang-ylang-lectura.png')});
   for(const c of ylangDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-fracciones .reading-metrics').innerText(),/Fracción temprana/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/27,48 %/);
   assert.match(await deepPage.locator('#reading-autenticidad .reading-metrics').innerText(),/ISO 3523:2002/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/40 participantes/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam|Cuatro ésteres de la muestra eslovaca/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('veinticuatro voluntarios');
   const ylangSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Dos estudios en voluntarios'});
   assert.equal(await ylangSearch.count(),1);
   assert.match(await ylangSearch.innerText(),/veinticuatro voluntarios/i);
   await ylangSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-investigacion');
   await deepPage.screenshot({path:path.join(dest,'105-ylang-ylang-investigacion.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Ylang-ylang read overflow '+width);
   }
   console.log('PASS: eleventh illustrated monograph, fraction comparisons, search, images, citations and mobile layout.');
   // Twelfth edition: Damask rose, yield, preparation types, citations and mobile layout.
   await deepPage.evaluate(()=>detail('rosa-damasco'));
   const roseDeep=JSON.parse(await fs.readFile('editorial/premium-129-rosa-damasco.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),12);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing Damask rose photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'106-rosa-damasco-lectura.png')});
   for(const c of roseDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-rendimiento .reading-metrics').innerText(),/3,5 kg de flor por 1 g de aceite/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/15,9–35,3 %/);
   assert.match(await deepPage.locator('#reading-preparaciones .reading-metrics').innerText(),/Hidrolato/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/Muy baja a moderada/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam|Cuatro ésteres de la muestra eslovaca|Denominaciones habituales de ylang-ylang/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('tres kilogramos y medio');
   const roseSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Cuántas flores se esconden en un pequeño vial'});
   assert.equal(await roseSearch.count(),1);
   assert.match(await roseSearch.innerText(),/tres kilogramos y medio/i);
   await roseSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-rendimiento');
   await deepPage.screenshot({path:path.join(dest,'107-rosa-damasco-rendimiento.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Damask rose read overflow '+width);
   }
   console.log('PASS: twelfth illustrated monograph, preparation differences, search, images, citations and mobile layout.');
   // Thirteenth edition: neroli, four organs, clinical study, citations and mobile layout.
   await deepPage.evaluate(()=>detail('neroli'));
   const nerDeep=JSON.parse(await fs.readFile('editorial/premium-130-neroli.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),13);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing neroli photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'108-neroli-lectura.png')});
   for(const c of nerDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-rendimiento .reading-metrics').innerText(),/0,12 mL\/100 g/);
   assert.match(await deepPage.locator('#reading-organos .reading-metrics').innerText(),/Petitgrain bigarade/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/94,67 %/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/Sin diferencias significativas entre grupos/);
   assert.doesNotMatch(await deepPage.locator('#longread').innerText(),/Intervalos observados por Orav|Ensayo de extracto oral de Amsterdam|Cuatro ésteres de la muestra eslovaca|Denominaciones habituales de ylang-ylang|Intervalos de aceites Noorjahan/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('noventa y dos mujeres');
   const nerSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Sesenta y tres participantes y un resultado que exige matices'});
   assert.equal(await nerSearch.count(),1);
   assert.match(await nerSearch.innerText(),/noventa y dos mujeres/i);
   await nerSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-investigacion');
   await deepPage.screenshot({path:path.join(dest,'109-neroli-investigacion.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Neroli read overflow '+width);
   }
   console.log('PASS: thirteenth illustrated monograph, organ comparison, clinical distinctions, search, images, citations and mobile layout.');
   // Fourteenth edition: rose geranium, cultivar identity, chemistry and mobile layout.
   await deepPage.evaluate(()=>detail('geranio'));
   const gerDeep=JSON.parse(await fs.readFile('editorial/premium-131-geranio.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),13);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing geranium photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'110-geranio-lectura.png')});
   for(const c of gerDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-cultivo .reading-metrics').innerText(),/1,40 mL\/planta/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/51,0–63,4 %/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/No fue posible/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('enzimas PhCIR');
   const gerSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Las pequeñas fábricas químicas de la superficie vegetal'});
   assert.equal(await gerSearch.count(),1);
   await gerSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-hoja');
   await deepPage.screenshot({path:path.join(dest,'111-geranio-hoja.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Geranium read overflow '+width);
   }
   console.log('PASS: fourteenth illustrated monograph, cultivars, clinical limits, search, images, citations and mobile layout.');
   // Fifteenth edition: palmarosa, harvest stages, organ chemistry and mobile layout.
   await deepPage.evaluate(()=>detail('palmarosa'));
   const palDeep=JSON.parse(await fs.readFile('editorial/premium-132-palmarosa.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),13);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),4);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing palmarosa photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'112-palmarosa-lectura.png')});
   for(const c of palDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-floracion .reading-metrics').innerText(),/0,85–2,72 %/);
   assert.match(await deepPage.locator('#reading-organos .reading-metrics').innerText(),/87,9 \/ 76,6 %/);
   assert.match(await deepPage.locator('#reading-olfato .reading-metrics').innerText(),/53,1 \/ 36,1 %/);
   assert.match(await deepPage.locator('#reading-autenticidad .reading-metrics').innerText(),/86,2 %/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('parece estar intercambiada');
   const palSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Geraniol y acetato de geranilo'});
   assert.equal(await palSearch.count(),1);
   await palSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-quimica');
   await deepPage.screenshot({path:path.join(dest,'113-palmarosa-quimica.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Palmarosa read overflow '+width);
   }
   console.log('PASS: fifteenth illustrated monograph, harvest, organ chemistry, search, images, citations and mobile layout.');
   // Sixteenth edition: patchouli, internal glands, drying, organ chemistry and mobile layout.
   await deepPage.evaluate(()=>detail('pachuli'));
   const patDeep=JSON.parse(await fs.readFile('editorial/premium-133-pachuli.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),13);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),5);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing pachuli photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'114-pachuli-lectura.png')});
   for(const c of patDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-secado .reading-metrics').innerText(),/135–150 días/);
   assert.match(await deepPage.locator('#reading-organos .reading-metrics').innerText(),/17,08 \/ 0,85 %/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/33,52–34,53 %/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/Sin diferencias significativas/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('células especializadas');
   const patSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'La reserva de esencia que no se ve desde fuera'});
   assert.equal(await patSearch.count(),1);
   await patSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-glandulas');
   await deepPage.screenshot({path:path.join(dest,'115-pachuli-glandulas.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Patchouli read overflow '+width);
   }
   console.log('PASS: sixteenth illustrated monograph, drying, organ chemistry, search, images, citations and mobile layout.');
   // Seventeenth edition: vetiver roots, soil conservation, fragrance chemistry and mobile layout.
   await deepPage.evaluate(()=>detail('vetiver'));
   const vetDeep=JSON.parse(await fs.readFile('editorial/premium-134-vetiver.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),13);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),6);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing vetiver photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'116-vetiver-lectura.png')});
   for(const c of vetDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-cosecha .reading-metrics').innerText(),/0,65–1,45 %/);
   assert.match(await deepPage.locator('#reading-raices .reading-metrics').innerText(),/0,02 %/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/8,4–13,3 %/);
   assert.match(await deepPage.locator('#reading-autenticidad .reading-metrics').innerText(),/4 de 8/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('cavidades donde se acumula');
   const vetSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'El pequeño ecosistema que participa en una gran fragancia'});
   assert.equal(await vetSearch.count(),1);
   await vetSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-raices');
   await deepPage.screenshot({path:path.join(dest,'117-vetiver-raices.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Vetiver read overflow '+width);
   }
   console.log('PASS: seventeenth illustrated monograph, roots, oil chemistry, search, images, citations and mobile layout.');
   // Eighteenth edition: sandalwood host ecology, heartwood, chemistry and mobile layout.
   await deepPage.evaluate(()=>detail('sandalo'));
   const sandDeep=JSON.parse(await fs.readFile('editorial/premium-135-sandalo.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),13);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),7);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing sandalo photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'118-sandalo-lectura.png')});
   for(const c of sandDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-duramen .reading-metrics').innerText(),/5,8 kg/);
   assert.match(await deepPage.locator('#reading-cultivo .reading-metrics').innerText(),/158,7 mm/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/1,6 \/ 25,4 %/);
   assert.match(await deepPage.locator('#reading-autenticidad .reading-metrics').innerText(),/0 de 6/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/34 intervenciones completadas/);
   assert.match(await deepPage.locator('#reading-seguridad .reading-metrics').innerText(),/1,5 %/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('estructuras de contacto');
   const sandSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'El árbol que necesita vecinos para crecer'});
   assert.equal(await sandSearch.count(),1);
   await sandSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-cultivo');
   await deepPage.screenshot({path:path.join(dest,'119-sandalo-cultivo.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Sandalwood read overflow '+width);
   }
   console.log('PASS: eighteenth illustrated monograph, host ecology, heartwood chemistry, search, images, citations and mobile layout.');
   // Nineteenth edition: Atlas cedar forest, chemical variability, olfactometry and mobile layout.
   await deepPage.evaluate(()=>detail('cedro'));
   const atlDeep=JSON.parse(await fs.readFile('editorial/premium-136-cedro.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),13);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),7);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing cedro photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'120-cedro-lectura.png')});
   for(const c of atlDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-bosque .reading-metrics').innerText(),/Cedros vivos muestreados/);
   assert.match(await deepPage.locator('#reading-destilacion .reading-metrics').innerText(),/2,5–2,6 mL/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/40,19 %/);
   assert.match(await deepPage.locator('#reading-olfato .reading-metrics').innerText(),/Vestitenona/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/19 de 43/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('doce evaluadores');
   const atlSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Aprender a distinguir las maderas con la nariz'});
   assert.equal(await atlSearch.count(),1);
   await atlSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-olfato');
   await deepPage.screenshot({path:path.join(dest,'121-cedro-olfato.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Atlas cedar read overflow '+width);
   }
   console.log('PASS: nineteenth illustrated monograph, forest ecology, wood chemistry, search, images, citations and mobile layout.');
   // Twentieth edition: sweet orange peel anatomy, expression, chemistry and mobile layout.
   await deepPage.evaluate(()=>detail('naranja'));
   const oraDeep=JSON.parse(await fs.readFile('editorial/premium-137-naranja.json','utf8'));
   await jumpIndex(deepPage,'longread');
   assert.equal(await deepPage.locator('#longread article.editorial-block').count(),13);
   assert.equal(await deepPage.locator('#longread .reading-photo img').count(),7);
   assert.equal(await deepPage.locator('#longread .reading-gallery img').count(),10);
   assert.equal(await deepPage.locator('#longread .reading-metrics').count(),7);
   await deepPage.evaluate(async()=>{
     const imgs=[...document.querySelectorAll('#longread .reading-photo img,#longread .reading-gallery img')];
     for(const img of imgs){img.loading='eager';await img.decode();if(!img.naturalWidth||!img.alt)throw Error('Missing naranja photo or alternative text: '+img.src);}
   });
   await jumpIndex(deepPage,'longread');
   await deepPage.screenshot({path:path.join(dest,'122-naranja-lectura.png')});
   for(const c of oraDeep.chapters){
     const block=deepPage.locator('#reading-'+c.id);
     assert.deepEqual(await block.locator('.editorial-copy').allTextContents(),c.paragraphs);
     await block.locator('summary').click();
     const expected=await deepPage.evaluate(keys=>keys.map(k=>SOURCES[k][1]),c.sources);
     assert.deepEqual(await block.locator('.editorial-reference-list a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
     await block.locator('summary').click();
   }
   assert.match(await deepPage.locator('#reading-flavedo .reading-metrics').innerText(),/8\.000–12\.000/);
   assert.match(await deepPage.locator('#reading-cosecha .reading-metrics').innerText(),/6,7 kg\/t/);
   assert.match(await deepPage.locator('#reading-quimica .reading-metrics').innerText(),/85,32 \/ 60,44 %/);
   assert.match(await deepPage.locator('#reading-olfato .reading-metrics').innerText(),/55 con actividad olfativa/);
   assert.match(await deepPage.locator('#reading-autenticidad .reading-metrics').innerText(),/24,5 \/ 114,2–138,8/);
   assert.match(await deepPage.locator('#reading-investigacion .reading-metrics').innerText(),/200 pacientes/);
   await deepPage.locator('[data-reader-search-open]').click();
   await deepPage.locator('#readerTextQuery').fill('cavidades ya formadas');
   const oraSearch=deepPage.locator('#readerSearchResults [data-reader-search-result]').filter({hasText:'Las miles de cámaras aromáticas de la cáscara'});
   assert.equal(await oraSearch.count(),1);
   await oraSearch.click();
   assert.equal(await deepPage.evaluate(()=>document.activeElement.id),'reading-flavedo');
   await deepPage.screenshot({path:path.join(dest,'123-naranja-flavedo.png')});
   for(const width of [320,360,393,480,768]){
     await deepPage.setViewportSize({width,height:852});
     assert.ok(await deepPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Sweet orange read overflow '+width);
   }
   console.log('PASS: twentieth illustrated monograph, fruit anatomy, peel oil recovery, search, images, citations and mobile layout.');
   // Regression from a physical Samsung: a long dd squeezed the dt "Límite" into one letter per line.
   const metricProfiles=await deepPage.evaluate(()=>Object.keys(deepMonographs));
   assert.ok(metricProfiles.length>=20);
   let metricTables=0,metricRows=0;
   for(const id of metricProfiles){
     await deepPage.evaluate(id=>detail(id),id);
     for(const [textSize,theme] of [['normal','light'],['large','dark']]){
       await deepPage.evaluate(([size,theme])=>{changeAppearance('text',size);changeAppearance('theme',theme)},[textSize,theme]);
       for(const width of [320,360,393,480,768]){
         await deepPage.setViewportSize({width,height:852});
         const result=await deepPage.evaluate(()=>{
           const rows=[...document.querySelectorAll('#longread .reading-metrics dl>div')];
           const issues=[];
           const minimum=7.5*parseFloat(getComputedStyle(document.documentElement).fontSize);
           for(const row of rows){
             const dt=row.querySelector('dt'),dd=row.querySelector('dd');
             const label=dt.getBoundingClientRect(),value=dd.getBoundingClientRect(),bounds=row.getBoundingClientRect();
             const inside=box=>box.width>0&&box.left>=bounds.left-1&&box.right<=bounds.right+1&&box.top>=bounds.top-1&&box.bottom<=bounds.bottom+1;
             const adjacent=label.right<=value.left+1||label.bottom<=value.top+1;
             if(!inside(label)||!inside(value)||!adjacent||label.width+1<Math.min(minimum,bounds.width)||dt.scrollWidth>dt.clientWidth+1||dd.scrollWidth>dd.clientWidth+1){
               issues.push({label:dt.textContent,value:dd.textContent,labelWidth:label.width,valueWidth:value.width,rowWidth:bounds.width});
             }
           }
           return {issues,rows:rows.length,tables:document.querySelectorAll('#longread .reading-metrics').length};
         });
         assert.ok(result.rows>0,id+' missing metrics');
         assert.deepEqual(result.issues,[],id+' metrics '+width+'px '+textSize);
         if(width===320&&textSize==='normal'){metricRows+=result.rows;metricTables+=result.tables;}
       }
     }
   }
   await deepPage.evaluate(()=>{detail('bergamota');changeAppearance('text','normal');changeAppearance('theme','light')});
   const wat=deepPage.locator('#reading-investigacion .reading-metrics').filter({hasText:'Estudio cruzado de Watanabe et al. (2015)'});
   assert.equal(await wat.count(),1);
   const limit=wat.locator('dl>div').filter({has:deepPage.locator('dt',{hasText:/^Límite$/})});
   assert.equal(await limit.count(),1);
   assert.equal(await limit.locator('dd').innerText(),'Resultados transitorios, no eficacia clínica sostenida');
   await deepPage.setViewportSize({width:320,height:852});
   await deepPage.evaluate(()=>{changeAppearance('text','large')});
   assert.ok(await limit.evaluate(row=>{
     const dt=row.querySelector('dt'),dd=row.querySelector('dd');
     const label=dt.getBoundingClientRect(),value=dd.getBoundingClientRect();
     return label.height<=parseFloat(getComputedStyle(dt).lineHeight)+1&&value.top>=label.bottom-1;
   }),'Bergamot label must stay on one line with the long value below at 320px');
   await wat.evaluate(el=>el.scrollIntoView({block:'center'}));
   await wat.screenshot({path:path.join(dest,'124-bergamota-tabla-320-grande.png')});
   await deepPage.setViewportSize({width:393,height:852});
   await deepPage.evaluate(()=>{changeAppearance('text','normal')});
   await wat.evaluate(el=>el.scrollIntoView({block:'center'}));
   await wat.screenshot({path:path.join(dest,'125-bergamota-tabla-393.png')});
   // Keep compact numeric pairs aligned when enough room exists.
   await deepPage.setViewportSize({width:768,height:852});
   const participant=wat.locator('dl>div').first();
   assert.ok(await participant.evaluate(row=>{
     const a=row.querySelector('dt').getBoundingClientRect(),b=row.querySelector('dd').getBoundingClientRect();
     return Math.abs(a.top-b.top)<=1&&a.right<=b.left;
   }),'Short pairs must still align on a single row');
   console.log('PASS: responsive editorial metrics, '+metricTables+' tables / '+metricRows+' rows, all premium profiles, five widths and two appearances.');
   await deepPage.evaluate(()=>detail('lavandin'));
   assert.equal(await deepPage.locator('#longread').count(),0);
   assert.deepEqual(deepErrors,[]);
   await deepPage.close();
   console.log('PASS: lavender long-form layout, chapter jumps, all paragraph search, citations, accessible text and mobile widths.');
   // Offline safety center and responsive indexed bibliography.
   const safetyPage=await newContinuousPage();
   const safetyErrors=[];safetyPage.on('pageerror',e=>safetyErrors.push(String(e)));
   await safetyPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await safetyPage.goto('http://127.0.0.1:'+server.address().port);
   await safetyPage.locator('header [data-go=safety]').click();
   assert.match(await safetyPage.locator('.safety-emergency').innerText(),/91 562 04 20/);
   assert.match(await safetyPage.locator('.safety-emergency').innerText(),/112/);
   assert.equal(await safetyPage.locator('#sourceDirectory').getAttribute('open'),null);
   await safetyPage.screenshot({path:path.join(dest,'80-seguridad-contactos.png')});
   await safetyPage.locator('#sourceDirectory summary').click();
   assert.equal(await safetyPage.locator('#sourceResults [data-source-key]').count(),24);
   await safetyPage.locator('[data-source-more]').click();
   assert.equal(await safetyPage.locator('#sourceResults [data-source-key]').count(),48);
   assert.ok(await safetyPage.evaluate(()=>document.activeElement?.dataset.sourceKey));
   await safetyPage.locator('#sourceSearch').fill('toxicologica');
   assert.ok(await safetyPage.locator('[data-source-key=safetySitSpain]').count());
   await safetyPage.locator('#sourceSearch').fill('lavanda');
   assert.ok(await safetyPage.locator('#sourceResults [data-source-key]').count()>0);
   await safetyPage.locator('#sourceSearch').fill('zz-no-existe-123456');
   assert.equal(await safetyPage.locator('#sourceResults [data-source-key]').count(),0);
   assert.match(await safetyPage.locator('#sourceCount').innerText(),/0 de 0/);
   assert.equal(await safetyPage.locator('[data-source-more]').isVisible(),false);
   await safetyPage.locator('[data-source-clear]').click();
   assert.equal(await safetyPage.locator('#sourceSearch').inputValue(),'');
   assert.equal(await safetyPage.locator('#sourceResults [data-source-key]').count(),24);
   assert.equal(await safetyPage.evaluate(()=>document.activeElement?.id),'sourceSearch');
   for(const width of [320,360,393,480,768]){
     await safetyPage.setViewportSize({width,height:852});
     assert.ok(await safetyPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Safety overflow at '+width);
   }
   await safetyPage.setViewportSize({width:393,height:852});
   await safetyPage.evaluate(()=>{changeAppearance('theme','dark');changeAppearance('text','large')});
   assert.ok(await safetyPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Dark/large safety overflow');
   await safetyPage.locator('#sourceDirectory summary').scrollIntoViewIfNeeded();
   await safetyPage.screenshot({path:path.join(dest,'81-fuentes-buscador-oscuro.png')});
   await safetyPage.locator('#main .back').click();
   assert.equal(await safetyPage.evaluate(()=>screen),'home');
   await safetyPage.evaluate(()=>detail('lavanda'));
   await safetyPage.locator('#precautions [data-go=safety]').click();
   await safetyPage.locator('#main .back').click();
   assert.equal(await safetyPage.evaluate(()=>screen),'detail');
   assert.equal(await safetyPage.evaluate(()=>document.activeElement?.dataset.go),'safety');
   assert.deepEqual(safetyErrors,[]);
   await safetyPage.close();
   console.log('PASS: safety contacts, bibliography pagination, normalized matching, empty results, focus, back navigation, responsive and dark/large views.');

   // Global atlas search finds public content and preserves the exact results route.
   const atlasPage=await newContinuousPage();
   const atlasErrors=[];atlasPage.on('pageerror',e=>atlasErrors.push(String(e)));
   await atlasPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await atlasPage.goto('http://127.0.0.1:'+server.address().port);
   await atlasPage.locator('#homeSearch').fill('fototoxicidad');
   await atlasPage.locator('#homeSearchForm button[type=submit]').click();
   assert.equal(await atlasPage.locator('#atlasQuery').inputValue(),'fototoxicidad');
   assert.ok(await atlasPage.locator('#atlasSearchResults [data-atlas-hit]').count()>0);
   assert.ok(await atlasPage.locator('#atlasSearchResults [data-atlas-hit]').count()<=14);
   await atlasPage.locator('.atlas-search-tabs [data-atlas-scope=content]').click();
   assert.ok(await atlasPage.locator('#atlasSearchResults [data-atlas-hit]').count()>0);
   for(const [textSize,theme] of [['normal','light'],['large','dark']]){
     await atlasPage.evaluate(([size,theme])=>{changeAppearance('text',size);changeAppearance('theme',theme)},[textSize,theme]);
     for(const width of [320,360,393,480,768]){
       await atlasPage.setViewportSize({width,height:852});
       assert.ok(await atlasPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Global search overflow '+width+' '+textSize);
       assert.ok(await atlasPage.locator('.atlas-hit,.atlas-search-tabs button').evaluateAll(nodes=>nodes.every(x=>x.getBoundingClientRect().height>=44)));
     }
   }
   await atlasPage.setViewportSize({width:393,height:852});
   await atlasPage.evaluate(()=>{changeAppearance('text','normal');changeAppearance('theme','light')});
   await atlasPage.screenshot({path:path.join(dest,'129-busqueda-global-fototoxicidad.png')});
   await atlasPage.locator('#atlasQuery').fill('linalool');
   await atlasPage.locator('[data-atlas-more]').waitFor();
   assert.equal(await atlasPage.locator('[data-atlas-hit]').count(),24);
   await atlasPage.locator('[data-atlas-more]').click();
   assert.equal(await atlasPage.locator('[data-atlas-hit]').count(),48);
   const laterHit=atlasPage.locator('[data-atlas-hit]').nth(28);
   const laterKey=await laterHit.getAttribute('data-atlas-hit');
   await laterHit.evaluate(el=>el.scrollIntoView({block:'center'}));
   const atlasY=await atlasPage.evaluate(()=>window.scrollY);
   assert.ok(atlasY>500);
   await laterHit.click();
   await atlasPage.evaluate(()=>window.atlasBack());
   assert.equal(await atlasPage.locator('#atlasQuery').inputValue(),'linalool');
   assert.equal(await atlasPage.locator('[data-atlas-hit]').count(),48);
   assert.equal(await atlasPage.evaluate(()=>document.activeElement.dataset.atlasHit),laterKey);
   assert.ok(Math.abs((await atlasPage.evaluate(()=>window.scrollY))-atlasY)<=4,'Global result scroll not restored');
   await atlasPage.locator('#atlasQuery').fill('jojoba');
   await atlasPage.locator('.atlas-search-tabs [data-atlas-scope=profiles]').click();
   await atlasPage.locator('[data-atlas-hit="carrier-jojoba:profile"]').click();
   assert.equal(await atlasPage.evaluate(()=>carrierCurrent.id),'carrier-jojoba');
   await atlasPage.evaluate(()=>window.atlasBack());
   assert.equal(await atlasPage.locator('#atlasQuery').inputValue(),'jojoba');
   await atlasPage.locator('.atlas-search-tabs [data-atlas-scope=content]').click();

   await atlasPage.locator('#atlasQuery').fill('cavidades ya formadas');
   const chapter=atlasPage.locator('[data-atlas-hit="naranja:reading-flavedo"]');
   await chapter.waitFor();
   assert.match(await chapter.innerText(),/cavidades ya formadas/i);
   assert.ok(await chapter.locator('mark').count());
   await chapter.click();
   assert.equal(await atlasPage.evaluate(()=>current.id),'naranja');
   assert.equal(await atlasPage.evaluate(()=>document.activeElement.id),'reading-flavedo');
   assert.equal(await atlasPage.locator('#reading-flavedo[data-reader-match]').count(),1);
   assert.ok(await atlasPage.evaluate(()=>document.activeElement.getBoundingClientRect().top>=document.querySelector('.reader-sticky').getBoundingClientRect().bottom-2));
   await atlasPage.evaluate(()=>window.atlasBack());
   assert.equal(await atlasPage.locator('#atlasQuery').inputValue(),'cavidades ya formadas');
   assert.equal(await atlasPage.evaluate(()=>document.activeElement.dataset.atlasHit),'naranja:reading-flavedo');
   assert.equal(await atlasPage.locator('.atlas-search-tabs [data-atlas-scope=content]').getAttribute('aria-pressed'),'true');
   // A carrier's specific editorial block opens within its own reader, not the essential library.
   await atlasPage.locator('#atlasQuery').fill('ésteres de cera');
   const carrierHit=atlasPage.locator('[data-atlas-hit^="carrier-jojoba:monograph:"]').first();
   await carrierHit.waitFor();
   const carrierKey=await carrierHit.getAttribute('data-atlas-hit');
   await carrierHit.click();
   assert.equal(await atlasPage.evaluate(()=>carrierCurrent.id),'carrier-jojoba');
   assert.equal(await atlasPage.evaluate(()=>document.activeElement.dataset.editorialPart),carrierKey.split(':').at(-1));
   await atlasPage.locator('#main .back').click();
   assert.equal(await atlasPage.evaluate(()=>document.activeElement.dataset.atlasHit),carrierKey);
   // Exact number in a scientific table, not a generated answer.
   await atlasPage.locator('#atlasQuery').fill('41 mujeres sanas');
   await atlasPage.locator('[data-atlas-hit="bergamota:reading-investigacion"]').click();
   assert.equal(await atlasPage.evaluate(()=>document.activeElement.id),'reading-investigacion');
   // A private note can never enter index results, even after the index has been built.
   await atlasPage.locator('#note').fill('secretoatlasglobal776');
   await atlasPage.locator('[data-note=bergamota]').click();
   await atlasPage.evaluate(()=>window.atlasBack());
   await atlasPage.locator('#atlasQuery').fill('secretoatlasglobal776');
   await atlasPage.waitForFunction(()=>document.querySelector('#atlasSearchStatus').textContent.includes('No se han encontrado'));
   assert.equal(await atlasPage.locator('[data-atlas-hit]').count(),0);
   await atlasPage.locator('#atlasQuery').fill('<img src=x>');
   await atlasPage.waitForFunction(()=>document.querySelector('#atlasSearchStatus').textContent.includes('No se han encontrado'));
   assert.equal(await atlasPage.locator('#atlasSearchResults img').count(),0);
   await atlasPage.locator('[data-atlas-clear]').click();
   assert.equal(await atlasPage.locator('#atlasQuery').inputValue(),'');
   assert.match(await atlasPage.locator('#atlasSearchStatus').innerText(),/al menos dos/);
   await atlasPage.evaluate(()=>window.atlasBack());
   await atlasPage.locator('#nav [data-go=library]').click();
   await atlasPage.locator('#search').fill('lavanda');
   assert.equal(await atlasPage.locator('[data-atlas-open]').count(),1);
   await atlasPage.locator('[data-atlas-open]').click();
   assert.equal(await atlasPage.locator('#atlasQuery').inputValue(),'lavanda');
   await atlasPage.evaluate(()=>window.atlasBack());
   assert.equal(await atlasPage.locator('#search').inputValue(),'lavanda');
   await atlasPage.locator('[data-go=carriers]').click();
   await atlasPage.locator('#carrierSearch').fill('jojoba');
   assert.equal(await atlasPage.locator('[data-atlas-open]').count(),1);
   await atlasPage.locator('[data-atlas-open]').click();
   assert.equal(await atlasPage.locator('#atlasQuery').inputValue(),'jojoba');
   await atlasPage.evaluate(()=>window.atlasBack());
   assert.equal(await atlasPage.locator('#carrierSearch').inputValue(),'jojoba');
   assert.equal(await atlasPage.evaluate(()=>document.activeElement.dataset.atlasOpen),'1');
   assert.deepEqual(atlasErrors,[]);
   await atlasPage.close();
   console.log('PASS: global search, direct chapter/section jumps, carrier results, table values, privacy, responsive layout and return state.');
   const uxPage=await newContinuousPage();
   const uxErrors=[];uxPage.on('pageerror',e=>uxErrors.push(String(e)));
   await uxPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await uxPage.goto('http://127.0.0.1:'+server.address().port);
   assert.equal(await uxPage.locator('#main h1').innerText(),'Biblioteca');
   assert.equal(await uxPage.locator('#main [data-go=library]').count(),1);
   assert.equal(await uxPage.locator('#main [data-go=carriers]').count(),1);
   assert.equal(await uxPage.locator('#main [data-open-deep-catalog]').count(),1);
   assert.equal(await uxPage.locator('#main [data-go=blends], #main [data-go=academy], #main [data-go=collection], #main [data-go=inventory], #main [data-go=perfume], #main [data-go=calculator], #main [data-go=safety]').count(),0);
   for(const [theme,size] of [['light','normal'],['dark','large']]){
     await uxPage.evaluate(([theme,size])=>{changeAppearance('theme',theme);changeAppearance('text',size)},[theme,size]);
     for(const width of [320,360,393,480,768]){
       await uxPage.setViewportSize({width,height:852});
       assert.ok(await uxPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Home overflow '+theme+'/'+width);
       assert.ok(await uxPage.evaluate(()=>[...document.querySelectorAll('.home-primary,.home-gallery button,.home-quick-tools button')].every(b=>b.getBoundingClientRect().height>=44&&b.getBoundingClientRect().width>=44)));
     }
     await uxPage.setViewportSize({width:393,height:852});
     await uxPage.waitForFunction(()=>[...document.querySelectorAll('.home-primary img,.home-gallery img')].length===3&&[...document.querySelectorAll('.home-primary img,.home-gallery img')].every(img=>img.complete&&img.naturalWidth>0));
     await uxPage.screenshot({path:path.join(dest,'135-inicio-compacto-'+theme+'.png')});
   }
   await uxPage.locator('.home-primary').click();
   assert.match(await uxPage.locator('.library-switch [aria-current=page]').innerText(),/Esenciales.*150/s);
   await uxPage.locator('#search').fill('lavanda');
   await uxPage.locator('.library-switch [data-go=carriers]').click();
   assert.match(await uxPage.locator('.library-switch [aria-current=page]').innerText(),/Portadores.*30/s);
   assert.equal(await uxPage.locator('#nav [aria-current=page]').getAttribute('data-go'),'library');
   await uxPage.locator('#carrierSearch').fill('jojoba');
   await uxPage.screenshot({path:path.join(dest,'136-biblioteca-portadores.png')});
   await uxPage.locator('.library-switch [data-go=library]').click();
   assert.equal(await uxPage.locator('#search').inputValue(),'lavanda');
   await uxPage.locator('.library-switch [data-go=carriers]').click();
   assert.equal(await uxPage.locator('#carrierSearch').inputValue(),'jojoba');
   await uxPage.evaluate(()=>window.atlasBack());
   assert.equal(await uxPage.evaluate(()=>screen),'library');
   await uxPage.locator('#nav [data-go=blends]').click();
   assert.equal(await uxPage.locator('[data-go=perfume]').count(),1);
   await uxPage.locator('[data-go=calculator]').click();
   assert.equal(await uxPage.locator('#nav [aria-current=page]').getAttribute('data-go'),'blends');
   assert.match(await uxPage.locator('#main .warn').innerText(),/No recomienda una dilución segura/);
   await uxPage.locator('#vol').fill('100');await uxPage.locator('#pct').fill('2');
   await uxPage.locator('#calc button[type=submit]').click();
   assert.ok(await uxPage.locator('#calcResult').isVisible());
   await uxPage.locator('#main .back').click();
   assert.equal(await uxPage.evaluate(()=>screen),'blends');
   await uxPage.locator('[data-go=calculator]').click();
   await uxPage.evaluate(()=>window.atlasBack());
   assert.equal(await uxPage.evaluate(()=>screen),'blends');
   assert.deepEqual(uxErrors,[]);await uxPage.close();
   console.log('PASS: compact home, retained section routes, image decoding, responsive controls, independent library search and calculator return.');
   // Reading continuity and genuinely navigable cross-references, including the original search result.
   const continuityPage=await newContinuousPage();
   const continuityErrors=[];continuityPage.on('pageerror',e=>continuityErrors.push(String(e)));
   await continuityPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await continuityPage.goto('http://127.0.0.1:'+server.address().port);
   assert.equal(await continuityPage.locator('[data-home-resume]').count(),0);
   await continuityPage.locator('#homeSearch').fill('lavanda verdadera');
   await continuityPage.locator('#homeSearchForm button[type=submit]').click();
   await continuityPage.locator('[data-atlas-hit="lavanda:profile"]').click();
   const chapters=await continuityPage.evaluate(()=>deepMonographs.lavanda.map(c=>c.id));
   await continuityPage.locator('[data-reader-resume]').click();
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.id),'reading-'+chapters[0]);
   await continuityPage.locator('#reading-'+chapters[0]+' [data-reader-chapter="reading-'+chapters[1]+'"]').click();
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.id),'reading-'+chapters[1]);
   await continuityPage.locator('#reading-'+chapters[1]+' [data-reader-chapter="reading-'+chapters[0]+'"]').click();
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.id),'reading-'+chapters[0]);
   await continuityPage.evaluate(()=>readerJump('reading-botanica'));
   const related=continuityPage.locator('#reading-botanica [data-related-profile=espliego]');
   assert.equal(await continuityPage.locator('#reading-botanica [data-related-profile=lavanda]').count(),0);
   await continuityPage.locator('#reading-botanica .editorial-citations summary').click();
   await related.evaluate(el=>el.scrollIntoView({block:'center'}));
   await continuityPage.screenshot({path:path.join(dest,'137-galeria-enlazada.png')});
   await related.click();
   assert.equal(await continuityPage.evaluate(()=>current.id),'espliego');
   assert.match(await continuityPage.locator('#main .back').innerText(),/Lavanda verdadera/);
   const familyLink=continuityPage.locator('.related-family [data-related-profile]').first();
   const familyKey=await familyLink.getAttribute('data-related-key');
   const familyId=await familyLink.getAttribute('data-related-profile');
   await familyLink.click();assert.equal(await continuityPage.evaluate(()=>current.id),familyId);
   await continuityPage.locator('#main [data-reader-return]').click();
   assert.equal(await continuityPage.evaluate(()=>current.id),'espliego');
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.dataset.relatedKey),familyKey);
   await continuityPage.evaluate(()=>window.atlasBack());
   assert.equal(await continuityPage.evaluate(()=>current.id),'lavanda');
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.dataset.relatedKey),'botanica:espliego');
   assert.equal(await continuityPage.locator('#reading-botanica .editorial-citations').evaluate(d=>d.open),true);
   await continuityPage.evaluate(()=>window.atlasBack());
   assert.equal(await continuityPage.evaluate(()=>screen),'atlas-search');
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.dataset.atlasHit),'lavanda:profile');
   // Resume from the last exact chapter after reloading the document.
   await continuityPage.locator('[data-atlas-hit="lavanda:profile"]').click();
   await continuityPage.evaluate(()=>readerJump('reading-'+deepMonographs.lavanda.at(-1).id));
   const lastId='reading-'+chapters.at(-1);
   await continuityPage.locator('#'+lastId+' [data-reader-chapter=monograph]').click();
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.id),'monograph');
   await continuityPage.locator('#nav [data-go=home]').click();
   assert.match(await continuityPage.locator('[data-home-resume]').innerText(),/Lavanda verdadera/);
   await continuityPage.reload();
   assert.match(await continuityPage.locator('[data-home-resume]').innerText(),/Continuar lectura/);
   await continuityPage.locator('[data-home-resume]').click();
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.id),lastId);
   assert.match(await continuityPage.locator('#main .back').innerText(),/Inicio/);
   await continuityPage.evaluate(()=>window.atlasBack());
   assert.equal(await continuityPage.evaluate(()=>screen),'home');
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.dataset.homeResume),'1');
   for(const [theme,size] of [['light','normal'],['dark','large']]){
     await continuityPage.evaluate(([theme,size])=>{changeAppearance('theme',theme);changeAppearance('text',size)},[theme,size]);
     for(const width of [320,360,393,480,768]){
       await continuityPage.setViewportSize({width,height:852});
       assert.ok(await continuityPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Resume card overflow '+theme+'/'+width);
     }
     await continuityPage.setViewportSize({width:393,height:852});
     await continuityPage.screenshot({path:path.join(dest,'138-retomar-lectura-'+theme+'.png')});
     await continuityPage.locator('[data-home-resume]').click();
     await continuityPage.evaluate(()=>readerJump('reading-'+deepMonographs.lavanda[1].id));
     for(const width of [320,360,393,480,768]){
       await continuityPage.setViewportSize({width,height:852});
       assert.ok(await continuityPage.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth&&[...document.querySelectorAll('.chapter-step')].every(b=>b.getBoundingClientRect().height>=44&&b.getBoundingClientRect().width>=44)),'Chapter step layout '+theme+'/'+width);
     }
     await continuityPage.setViewportSize({width:393,height:852});
     await continuityPage.locator('#reading-'+chapters[1]+' .chapter-steps').evaluate(e=>e.scrollIntoView({block:'center'}));
     await continuityPage.screenshot({path:path.join(dest,'139-capitulos-anterior-siguiente-'+theme+'.png')});
     await continuityPage.evaluate(()=>window.atlasBack());
     assert.equal(await continuityPage.evaluate(()=>screen),'home');
   }
   // Catalog context is restored too, and an intentional module switch discards the temporary trail.
   await continuityPage.locator('#nav [data-go=library]').click();
   await continuityPage.locator('#search').fill('lavanda verdadera');
   await continuityPage.locator('#results [data-oil=lavanda]').click();
   await continuityPage.locator('#reading-botanica [data-related-profile=espliego]').click();
   await continuityPage.evaluate(()=>window.atlasBack());
   await continuityPage.evaluate(()=>window.atlasBack());
   assert.equal(await continuityPage.locator('#search').inputValue(),'lavanda verdadera');
   assert.equal(await continuityPage.evaluate(()=>document.activeElement.dataset.oil),'lavanda');
   await continuityPage.locator('#results [data-oil=lavanda]').click();
   await continuityPage.locator('#reading-botanica [data-related-profile=espliego]').click();
   await continuityPage.locator('#nav [data-go=academy]').click();
   assert.equal(await continuityPage.evaluate(()=>relatedTrail.length),0);
   await continuityPage.evaluate(()=>{localStorage.setItem('eoa.lastReading',JSON.stringify({id:'invalid',chapter:'invalid'}))});
   await continuityPage.reload();assert.equal(await continuityPage.locator('[data-home-resume]').count(),0);
   assert.deepEqual(continuityErrors,[]);await continuityPage.close();
   console.log('PASS: persistent exact-chapter resume, adjacent chapter controls, live gallery links, nested native back, source disclosure and original search/catalog context.');
   const readerDesignPage=await newContinuousPage();
   const readerDesignErrors=[];readerDesignPage.on('pageerror',e=>readerDesignErrors.push(String(e)));
   await readerDesignPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await readerDesignPage.goto('http://127.0.0.1:'+server.address().port);
   for(const [id,carrier] of [['lavanda',false],['abeto-balsamico-corteza',false],['carrier-jojoba',true]]){
     await readerDesignPage.evaluate(([id,carrier])=>{if(carrier){carrierCurrent=carriers.find(c=>c.id===id);go('carrier-detail');}else detail(id)},[id,carrier]);
     for(const [theme,size] of [['light','normal'],['dark','large']]){
       await readerDesignPage.evaluate(([theme,size])=>{changeAppearance('theme',theme);changeAppearance('text',size)},[theme,size]);
       for(const width of [320,360,393,480,768]){
         await readerDesignPage.setViewportSize({width,height:852});
         assert.ok(await readerDesignPage.evaluate(()=>{
           const hero=document.querySelector('.reader-hero'),image=hero.querySelector('.photo-open,.missing-photo'),identity=hero.querySelector('.detail-copy'),facts=hero.querySelector('.reader-facts'),photo=image.getBoundingClientRect(),copy=identity.getBoundingClientRect(),info=facts.getBoundingClientRect(),frame=hero.getBoundingClientRect();
           const touch=[...hero.querySelectorAll('button'),...document.querySelectorAll('.reader-quick-link')];
           return document.documentElement.scrollWidth<=innerWidth&&photo.width>=44&&photo.height>=44&&copy.left>=photo.right-1&&info.top>=Math.max(photo.bottom,copy.bottom)-1&&info.width>=frame.width-3&&touch.every(b=>b.getBoundingClientRect().width>=44&&b.getBoundingClientRect().height>=44)&&[...hero.querySelectorAll('h1,em,.reader-facts>div,.reader-action,.reader-quick-link')].every(e=>e.scrollWidth<=e.clientWidth+1);
         }),'Compact profile geometry '+id+'/'+theme+'/'+size+'/'+width);
       }
       await readerDesignPage.setViewportSize({width:393,height:852});
       await readerDesignPage.evaluate(()=>window.scrollTo(0,0));
       await readerDesignPage.waitForFunction(()=>document.querySelector('.detail-photo')?.complete&&document.querySelector('.detail-photo')?.naturalWidth>0);
       await readerDesignPage.screenshot({path:path.join(dest,'140-ficha-reorganizada-'+id+'-'+theme+'.png')});
       if(id==='lavanda'){
         const sectionOrder=await readerDesignPage.locator('#main .reader-section[id]').evaluateAll(nodes=>nodes.map(x=>x.id));
         assert.ok(sectionOrder.indexOf('precautions')<sectionOrder.indexOf('monograph')&&sectionOrder.indexOf('monograph')<sectionOrder.indexOf('longread')&&sectionOrder.indexOf('longread')<sectionOrder.indexOf('chemistry')&&sectionOrder.indexOf('references')<sectionOrder.indexOf('my-note'));
         await readerDesignPage.locator('.reader-quick [data-jump=precautions]').click();
         assert.equal(await readerDesignPage.evaluate(()=>document.activeElement.id),'precautions');
         await readerDesignPage.locator('[data-reader-top]').click();
         await readerDesignPage.locator('[data-reader-resume]').click();
         assert.ok(await readerDesignPage.evaluate(()=>document.activeElement.id.startsWith('reading-')));
         assert.ok(await readerDesignPage.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('#longread .editorial-copy')).lineHeight)>=29));
         await readerDesignPage.screenshot({path:path.join(dest,'141-lectura-lavanda-'+theme+'.png')});
         await readerDesignPage.locator('[data-reader-top]').click();
       }
     }
   }
   assert.deepEqual(readerDesignErrors,[]);await readerDesignPage.close();
   console.log('PASS: compact portrait and readable facts, quick access, actual index order, unchanged reading route and dark/large layout at five widths.');
   const contextPage=await newContinuousPage();
   const contextErrors=[];contextPage.on('pageerror',e=>contextErrors.push(String(e)));
   await contextPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await contextPage.goto('http://127.0.0.1:'+server.address().port);
   // Home → comparator → profile → nested comparator → same profile → original pair → Home.
   await contextPage.locator('#main [data-go=compare]').click();
   assert.match(await contextPage.locator('#main .back').innerText(),/Inicio/);
   await contextPage.locator('#ca').selectOption('lavanda');await contextPage.locator('#cb').selectOption('romero');
   const compared= contextPage.locator('.comparison-cards [data-oil=romero]');
   await compared.evaluate(el=>el.scrollIntoView({block:'center'}));
   const comparedY=await contextPage.evaluate(()=>window.scrollY);
   await compared.click();assert.equal(await contextPage.evaluate(()=>current.id),'romero');
   assert.match(await contextPage.locator('#main .back').innerText(),/Comparador/);
   await contextPage.locator('[data-compare-oil=romero]').click();
   await contextPage.locator('#cb').selectOption('limon');
   await contextPage.locator('#main [data-comparison-return]').click();
   assert.equal(await contextPage.evaluate(()=>current.id),'romero');
   assert.equal(await contextPage.evaluate(()=>document.activeElement.dataset.compareOil),'romero');
   await contextPage.evaluate(()=>window.atlasBack());
   assert.equal(await contextPage.locator('#ca').inputValue(),'lavanda');assert.equal(await contextPage.locator('#cb').inputValue(),'romero');
   assert.equal(await contextPage.evaluate(()=>document.activeElement.dataset.oil),'romero');
   assert.ok(Math.abs((await contextPage.evaluate(()=>window.scrollY))-comparedY)<=4,'Comparison result position not restored');
   await contextPage.locator('.compare-switch [data-go=carrier-compare]').click();
   assert.match(await contextPage.locator('#main .back').innerText(),/Inicio/);
   await contextPage.locator('#main [data-comparison-return]').click();
   assert.equal(await contextPage.evaluate(()=>screen),'home');
   assert.equal(await contextPage.evaluate(()=>document.activeElement.dataset.go),'compare');
   // Global search remains the origin after a cross-reference and a comparison.
   await contextPage.locator('#homeSearch').fill('lavanda verdadera');
   await contextPage.locator('#homeSearchForm button[type=submit]').click();
   await contextPage.locator('[data-atlas-hit="lavanda:profile"]').click();
   await contextPage.locator('#reading-botanica [data-related-profile=espliego]').click();
   assert.equal(await contextPage.evaluate(()=>current.id),'espliego');
   await contextPage.locator('[data-compare-oil=espliego]').click();
   assert.match(await contextPage.locator('#main .back').innerText(),/Espliego/);
   await contextPage.evaluate(()=>window.atlasBack());
   assert.equal(await contextPage.evaluate(()=>current.id),'espliego');
   await contextPage.evaluate(()=>window.atlasBack());
   assert.equal(await contextPage.evaluate(()=>current.id),'lavanda');
   assert.equal(await contextPage.evaluate(()=>document.activeElement.dataset.relatedKey),'botanica:espliego');
   await contextPage.evaluate(()=>window.atlasBack());
   assert.equal(await contextPage.evaluate(()=>screen),'atlas-search');
   assert.equal(await contextPage.evaluate(()=>document.activeElement.dataset.atlasHit),'lavanda:profile');
   await contextPage.evaluate(()=>window.atlasBack());
   // Carrier comparisons use the same return contract, including the original carrier catalog.
   await contextPage.locator('.home-gallery [data-go=carriers]').click();
   await contextPage.locator('#carrierSearch').fill('jojoba');
   await contextPage.locator('#carrierResults [data-carrier=carrier-jojoba]').click();
   await contextPage.locator('[data-compare-carrier=carrier-jojoba]').click();
   await contextPage.locator('#cpb').selectOption('carrier-almendra');
   await contextPage.locator('.comparison-cards [data-carrier=carrier-almendra]').click();
   assert.equal(await contextPage.evaluate(()=>carrierCurrent.id),'carrier-almendra');
   assert.match(await contextPage.locator('#main .back').innerText(),/Comparar portadores/);
   await contextPage.evaluate(()=>window.atlasBack());
   assert.equal(await contextPage.locator('#cpa').inputValue(),'carrier-jojoba');
   assert.equal(await contextPage.locator('#cpb').inputValue(),'carrier-almendra');
   await contextPage.locator('#main [data-comparison-return]').click();
   assert.equal(await contextPage.evaluate(()=>carrierCurrent.id),'carrier-jojoba');
   await contextPage.evaluate(()=>window.atlasBack());
   assert.equal(await contextPage.locator('#carrierSearch').inputValue(),'jojoba');
   assert.match(await contextPage.locator('#main .back').innerText(),/Inicio/);
   assert.equal(await contextPage.evaluate(()=>document.activeElement.dataset.carrier),'carrier-jojoba');
   // Fixed bottom navigation restores list positions without retaining unsafe/hidden detail routes.
   await contextPage.locator('#nav [data-go=library]').click();
   await contextPage.locator('#search').fill('');
   await contextPage.locator('#results .catalog-open').nth(30).evaluate(el=>el.scrollIntoView({block:'center'}));
   const oilsY=await contextPage.evaluate(()=>window.scrollY);assert.ok(oilsY>500);
   await contextPage.locator('#nav [data-go=blends]').click();
   await contextPage.locator('#blendIdeas .blend-card').nth(15).evaluate(el=>el.scrollIntoView({block:'center'}));
   const blendsY=await contextPage.evaluate(()=>window.scrollY);assert.ok(blendsY>500);
   await contextPage.locator('#nav [data-go=library]').click();
   assert.ok(Math.abs((await contextPage.evaluate(()=>window.scrollY))-oilsY)<=4,'Essential list position not restored on tab switch');
   assert.equal(await contextPage.evaluate(()=>document.activeElement.dataset.go),'library');
   await contextPage.locator('#nav [data-go=blends]').click();
   assert.ok(Math.abs((await contextPage.evaluate(()=>window.scrollY))-blendsY)<=4,'Blend list position not restored on tab switch');
   await contextPage.locator('#nav [data-go=blends]').click();assert.equal(await contextPage.evaluate(()=>window.scrollY),0);
   await contextPage.locator('#nav [data-go=library]').click();
   await contextPage.locator('#nav [data-go=library]').click();assert.equal(await contextPage.evaluate(()=>window.scrollY),0);
   // A changed result set cannot inherit an old scroll coordinate.
   await contextPage.locator('#results .catalog-open').nth(25).evaluate(el=>el.scrollIntoView({block:'center'}));
   await contextPage.locator('#nav [data-go=academy]').click();
   await contextPage.evaluate(()=>{query='lavanda verdadera'});
   await contextPage.locator('#nav [data-go=library]').click();
   assert.equal(await contextPage.evaluate(()=>window.scrollY),0);
   await contextPage.locator('#results [data-oil=lavanda]').click();
   await contextPage.locator('[data-compare-oil=lavanda]').click();
   await contextPage.locator('#nav [data-go=collection]').click();
   assert.equal(await contextPage.evaluate(()=>contextTrail.length),0);
   await contextPage.locator('#nav [data-go=home]').click();
   await contextPage.locator('#main [data-go=compare]').click();
   await contextPage.screenshot({path:path.join(dest,'142-comparador-regreso-contextual.png')});
   assert.deepEqual(contextErrors,[]);await contextPage.close();
   console.log('PASS: nested essential/carrier comparison routes, selected pair and focus, search and gallery origin, native back, list tab scroll and state invalidation.');
   const personalPage=await newContinuousPage();
   const personalErrors=[];personalPage.on('pageerror',e=>personalErrors.push(String(e)));
   await personalPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await personalPage.goto('http://127.0.0.1:'+server.address().port);
   await personalPage.evaluate(()=>{localStorage.setItem('eoa.saved',JSON.stringify(['lavanda','carrier-jojoba']));localStorage.setItem('eoa.notes',JSON.stringify({lavanda:'Privado QA secreto',romero:'Privado QA secreto'}));});
   await personalPage.reload();
   await personalPage.locator('#nav [data-go=collection]').click();
   assert.equal(await personalPage.locator('#collectionProfiles .catalog-card').count(),3);
   assert.equal(await personalPage.locator('#collectionProfiles [data-oil=lavanda]').count(),1);
   assert.doesNotMatch(await personalPage.locator('#main').innerText(),/Privado QA secreto/);
   await personalPage.locator('#collectionProfileSearch').fill('Privado QA secreto');
   assert.equal(await personalPage.locator('#collectionProfiles .catalog-card').count(),0);
   await personalPage.locator('[data-collection-reset]').click();
   await personalPage.locator('#collectionProfileFilter').selectOption('notes');
   assert.equal(await personalPage.locator('#collectionProfiles .catalog-card').count(),2);
   await personalPage.locator('#collectionProfileType').selectOption('carrier');
   assert.equal(await personalPage.locator('#collectionProfiles .catalog-card').count(),0);
   await personalPage.locator('#collectionProfileType').selectOption('essential');
   await personalPage.locator('#collectionProfileSearch').fill('rÓméro');
   assert.equal(await personalPage.locator('#collectionProfileCount').innerText(),'1 de 3 perfiles');
   await personalPage.locator('#collectionProfiles [data-oil=romero]').click();
   assert.match(await personalPage.locator('#main [data-personal-return]').innerText(),/Mi colección/);
   await personalPage.evaluate(()=>window.atlasBack());
   assert.equal(await personalPage.locator('#collectionProfileSearch').inputValue(),'rÓméro');
   assert.equal(await personalPage.locator('#collectionProfileFilter').inputValue(),'notes');
   assert.equal(await personalPage.locator('#collectionProfileType').inputValue(),'essential');
   assert.equal(await personalPage.evaluate(()=>document.activeElement.dataset.oil),'romero');
   await personalPage.locator('#collectionProfiles [data-oil=romero]').click();
   await personalPage.locator('[data-stock-new=romero]').click();
   assert.match(await personalPage.locator('#main [data-personal-return]').innerText(),/Romero/);
   await personalPage.evaluate(()=>window.atlasBack());
   assert.equal(await personalPage.evaluate(()=>current.id),'romero');
   assert.equal(await personalPage.evaluate(()=>document.activeElement.dataset.stockNew),'romero');
   await personalPage.locator('[data-stock-new=romero]').click();
   await personalPage.locator('#brand').fill('Lote personal QA');
   await personalPage.locator('#amount').fill('10');
   await personalPage.locator('#inventoryForm button[type=submit]').click();
   assert.match(await personalPage.locator('#main [data-personal-return]').innerText(),/Romero/);
   await personalPage.locator('#stockSearch').fill('Lote personal QA');
   await personalPage.locator('.stock-card [data-oil=romero]').click();
   assert.match(await personalPage.locator('#main [data-personal-return]').innerText(),/Mi inventario/);
   await personalPage.evaluate(()=>window.atlasBack());
   assert.equal(await personalPage.locator('#stockSearch').inputValue(),'Lote personal QA');
   assert.equal(await personalPage.evaluate(()=>document.activeElement.dataset.oil),'romero');
   await personalPage.evaluate(()=>window.atlasBack());
   assert.equal(await personalPage.evaluate(()=>current.id),'romero');
   await personalPage.locator('[data-journal-oil=romero]').click();
   assert.equal(await personalPage.locator('#journalOil0').inputValue(),'romero');
   await personalPage.locator('#journalTitle').fill('Nota de campo QA');
   await personalPage.locator('#journalNote').fill('Impresión de prueba');
   await personalPage.locator('#journalForm button[type=submit]').click();
   await personalPage.locator('#journalSearch').fill('Nota de campo QA');
   const linkedProfile=personalPage.locator('.journal-profile-link[data-oil=romero]');
   assert.ok((await linkedProfile.boundingBox()).height>=44);
   await linkedProfile.click();
   assert.match(await personalPage.locator('#main [data-personal-return]').innerText(),/Diario olfativo/);
   await personalPage.evaluate(()=>window.atlasBack());
   assert.equal(await personalPage.locator('#journalSearch').inputValue(),'Nota de campo QA');
   assert.equal(await personalPage.evaluate(()=>document.activeElement.dataset.oil),'romero');
   await personalPage.evaluate(()=>window.atlasBack());
   assert.equal(await personalPage.evaluate(()=>current.id),'romero');
   await personalPage.evaluate(()=>window.atlasBack());
   assert.equal(await personalPage.locator('#collectionProfileSearch').inputValue(),'rÓméro');
   await personalPage.locator('#collectionProfileSearch').fill('');
   await personalPage.locator('#collectionProfileFilter').selectOption('all');
   await personalPage.locator('#collectionProfileType').selectOption('all');
   for(const [theme,size] of [['light','normal'],['dark','large']]){
     await personalPage.evaluate(([theme,size])=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.textSize=size;},[theme,size]);
     for(const width of [320,360,393,480,768]){
       await personalPage.setViewportSize({width,height:852});
       assert.ok(await personalPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Personal collection overflow at '+width+' '+theme);
       assert.ok(await personalPage.evaluate(()=>[...document.querySelectorAll('#collectionProfiles button,.collection-profile-tools select')].every(b=>b.getBoundingClientRect().height>=44)));
     }
     await personalPage.setViewportSize({width:393,height:852});
     await personalPage.evaluate(()=>window.scrollTo(0,0));
     await personalPage.screenshot({path:path.join(dest,'143-coleccion-privada-'+theme+'.png')});
   }
   assert.deepEqual(personalErrors,[]);await personalPage.close();
   console.log('PASS: unified private profiles, private note isolation, filters, linked inventory/journal and return focus at five widths.');
   // Clean install: area view is the default, with only relevant content visible. All sections stay indexed.
   const areasPage=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'es-ES'});
   const areaErrors=[];areasPage.on('pageerror',e=>areaErrors.push(String(e)));
   await areasPage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
   await areasPage.goto('http://127.0.0.1:'+server.address().port);
   const visibleAreas=()=>areasPage.locator('.reader-area:visible').evaluateAll(els=>els.map(el=>el.dataset.readerArea));
   const selectArea=async(key)=>{
     await areasPage.locator('[data-reader-area-open="'+key+'"]').click();
     assert.deepEqual(await visibleAreas(),[key]);
     assert.equal(await areasPage.locator('[data-reader-area-open="'+key+'"]').getAttribute('aria-pressed'),'true');
     assert.equal(await areasPage.evaluate(()=>document.activeElement.id),'reader-area-'+key);
   };
   await areasPage.evaluate(()=>detail('lavanda'));
   assert.deepEqual(await visibleAreas(),['consult']);
   assert.equal(await areasPage.locator('#precautions').isVisible(),true);
   assert.equal(await areasPage.locator('#longread').isVisible(),false);
   assert.equal(await areasPage.locator('#my-note').isVisible(),false);
   assert.equal(await areasPage.locator('#longread article.editorial-block').count(),12);
   const visibleReadingChapters=()=>areasPage.locator('#longread article.editorial-block:visible').evaluateAll(els=>els.map(el=>el.id));
   await selectArea('reading');
   assert.equal(await areasPage.locator('#longread .reading-directory').isVisible(),true);
   assert.equal(await areasPage.locator('#longread .reading-toc').evaluate(el=>el.open),true);
   assert.equal(await areasPage.locator('#longread .reading-toc button:visible').count(),12);
   assert.equal(await areasPage.locator('#monograph').isVisible(),false);
   assert.deepEqual(await visibleReadingChapters(),[]);
   await areasPage.screenshot({path:path.join(dest,'145-lectura-directorio-lavanda.png')});
   await areasPage.locator('.reading-summary-link').click();
   assert.equal(await areasPage.locator('#monograph').isVisible(),true);
   assert.equal(await areasPage.locator('#longread').isVisible(),false);
   await areasPage.locator('.reading-summary-back button').click();
   assert.deepEqual(await visibleReadingChapters(),[]);
   const focusedChapterIds=await areasPage.evaluate(()=>deepMonographs.lavanda.map(c=>'reading-'+c.id));
   await areasPage.locator('.reading-toc [data-jump="'+focusedChapterIds[0]+'"]').click();
   assert.deepEqual(await visibleReadingChapters(),[focusedChapterIds[0]]);
   assert.equal(await areasPage.evaluate(()=>document.activeElement.id),focusedChapterIds[0]);
   assert.equal(await areasPage.locator('.reading-directory').isVisible(),false);
   assert.equal(await areasPage.locator('#monograph').isVisible(),false);
   assert.match(await areasPage.locator('#'+focusedChapterIds[0]+' .chapter-meta').innerText(),/Capítulo 1 de 12/);
   await areasPage.screenshot({path:path.join(dest,'146-lectura-capitulo-lavanda.png')});
   const focusedPhoto=areasPage.locator('#'+focusedChapterIds[0]+' [data-reading-photo]');
   const sourcePhotoPath=await focusedPhoto.locator('img').getAttribute('src');
   await focusedPhoto.click();
   assert.equal(await areasPage.locator('#photoViewer').evaluate(el=>el.open),true);
   assert.equal(await areasPage.locator('#photoViewer img').getAttribute('src'),sourcePhotoPath);
   assert.equal(await areasPage.locator('#photoViewerCaption').innerText(),await areasPage.locator('#'+focusedChapterIds[0]+' figcaption').innerText());
   assert.doesNotMatch(await areasPage.locator('#photoViewerCaption').innerText(),/generad[ao] por IA/i);
   await areasPage.waitForFunction(()=>document.querySelector('#photoViewer img').complete&&document.querySelector('#photoViewer img').naturalWidth>0);
   await areasPage.evaluate(()=>window.atlasBack());
   assert.equal(await areasPage.locator('#photoViewer').evaluate(el=>el.open),false);
   assert.equal(await areasPage.evaluate(()=>document.activeElement.dataset.readingPhoto),focusedChapterIds[0].slice(8));
   assert.deepEqual(await visibleReadingChapters(),[focusedChapterIds[0]]);
   await areasPage.locator('#'+focusedChapterIds[0]+' [data-reader-chapter="'+focusedChapterIds[1]+'"]').click();
   assert.deepEqual(await visibleReadingChapters(),[focusedChapterIds[1]]);
   assert.match(await areasPage.locator('#'+focusedChapterIds[1]+' .chapter-meta').innerText(),/Capítulo 2 de 12/);
   await areasPage.locator('#'+focusedChapterIds[1]+' [data-reader-chapter="'+focusedChapterIds[0]+'"]').click();
   assert.deepEqual(await visibleReadingChapters(),[focusedChapterIds[0]]);
   await areasPage.evaluate(()=>window.atlasBack());
   assert.deepEqual(await visibleReadingChapters(),[]);
   assert.equal(await areasPage.locator('.reading-directory').isVisible(),true);
   assert.equal(await areasPage.locator('[data-reader-resume]').isVisible(),true);
   await selectArea('consult');
   await areasPage.locator('#readerSection').click();
   assert.equal(await areasPage.locator('#readerIndexList .reader-index-area-label').count(),4);
   assert.equal(await areasPage.locator('#readerIndexList [data-reader-index-target]').count(),10);
   await areasPage.locator('[data-reader-index-target=chemistry]').click();
   assert.deepEqual(await visibleAreas(),['science']);
   assert.equal(await areasPage.evaluate(()=>document.activeElement.id),'chemistry');
   assert.equal(await areasPage.locator('#precautions').isVisible(),false);
   await jumpIndex(areasPage,'precautions');
   assert.deepEqual(await visibleAreas(),['consult']);
   assert.equal(await areasPage.evaluate(()=>document.activeElement.id),'precautions');
   // Hidden chapters are still searchable, and opening their result reveals the reading area.
   const areaChapter=await areasPage.evaluate(()=>deepMonographs.lavanda.find(c=>c.id==='botanica'));
   await areasPage.locator('[data-reader-search-open]').click();
   await areasPage.locator('#readerTextQuery').fill(areaChapter.paragraphs[0].split(/\s+/).slice(0,5).join(' '));
   const areaChapterHit=areasPage.locator('.reader-search-result').filter({has:areasPage.locator('strong',{hasText:areaChapter.title})});
   assert.equal(await areaChapterHit.count(),1);
   await areaChapterHit.click();
   assert.deepEqual(await visibleAreas(),['reading']);
   assert.equal(await areasPage.evaluate(()=>document.activeElement.id),'reading-botanica');
   assert.deepEqual(await visibleReadingChapters(),['reading-botanica']);
   const areaRelated=areasPage.locator('#reading-botanica [data-related-profile=espliego]');
   await areaRelated.click();
   assert.deepEqual(await visibleAreas(),['consult']);
   await areasPage.evaluate(()=>window.atlasBack());
   assert.deepEqual(await visibleAreas(),['reading']);
   assert.equal(await areasPage.evaluate(()=>document.activeElement.dataset.relatedKey),'botanica:espliego');
   assert.deepEqual(await visibleReadingChapters(),['reading-botanica']);
   await selectArea('science');
   await areasPage.locator('[data-compare-oil=lavanda]').click();
   await areasPage.evaluate(()=>window.atlasBack());
   assert.deepEqual(await visibleAreas(),['science']);
   await selectArea('personal');
   await areasPage.locator('#note').fill('Texto privado QA excluido del índice');
   await areasPage.locator('[data-note=lavanda]').click();
   await areasPage.locator('[data-stock-new=lavanda]').click();
   await areasPage.evaluate(()=>window.atlasBack());
   assert.deepEqual(await visibleAreas(),['personal']);
   assert.equal(await areasPage.evaluate(()=>document.activeElement.dataset.stockNew),'lavanda');
   assert.equal(await areasPage.locator('#note').inputValue(),'Texto privado QA excluido del índice');
   await areasPage.locator('[data-reader-search-open]').click();
   await areasPage.locator('#readerTextQuery').fill('Texto privado QA excluido del índice');
   assert.equal(await areasPage.locator('.reader-search-result').count(),0);
   await areasPage.evaluate(()=>window.atlasBack());
   // All four areas remain readable and thumb-sized at five widths and with enlarged text.
   for(const [id,carrier] of [['lavanda',false],['abeto-balsamico-corteza',false],['carrier-jojoba',true]]){
     await areasPage.evaluate(([id,carrier])=>{if(carrier)openCarrier(id);else detail(id)},[id,carrier]);
     for(const [theme,size] of [['light','normal'],['dark','large']]){
       await areasPage.evaluate(([theme,size])=>{changeAppearance('theme',theme);changeAppearance('text',size)},[theme,size]);
       for(const key of ['consult','reading','science','personal']){
         await selectArea(key);
         for(const width of [320,360,393,480,768]){
           await areasPage.setViewportSize({width,height:852});
           assert.ok(await areasPage.evaluate(()=>{
             const active=document.querySelector('.reader-area:not([hidden])');
             const bar=document.querySelector('.reader-sticky');
             return document.documentElement.scrollWidth<=innerWidth&&active.scrollWidth<=active.clientWidth+1&&[...bar.querySelectorAll('button')].every(b=>b.getBoundingClientRect().width>=44&&b.getBoundingClientRect().height>=44&&b.scrollWidth<=b.clientWidth+1);
           }),'Grouped reader overflow or touch target '+id+'/'+key+'/'+theme+'/'+size+'/'+width);
         }
         if(id==='lavanda'){
           await areasPage.setViewportSize({width:393,height:852});
           await areasPage.evaluate(key=>selectReaderArea(key),key);
           await areasPage.screenshot({path:path.join(dest,'144-ficha-'+key+'-'+theme+'.png')});
         }
       }
     }
   }
   const premiumReadingIds=await areasPage.evaluate(()=>Object.keys(deepMonographs));
   for(const id of premiumReadingIds){
     await areasPage.evaluate(id=>detail(id),id);
     await selectArea('reading');
     const expected=await areasPage.evaluate(()=>deepChaptersFor(current).map(c=>'reading-'+c.id));
     assert.deepEqual(await areasPage.locator('.reading-toc button').evaluateAll(nodes=>nodes.map(el=>el.dataset.jump)),expected);
     assert.deepEqual(await visibleReadingChapters(),[]);
     for(const target of [expected[0],expected.at(-1)]){
       await areasPage.locator('.reading-toc [data-jump="'+target+'"]').click();
       assert.deepEqual(await visibleReadingChapters(),[target]);
       assert.equal(await areasPage.evaluate(()=>document.activeElement.id),target);
       assert.equal(await areasPage.locator('#'+target+' .editorial-copy').count(),await areasPage.evaluate(target=>deepChaptersFor(current).find(c=>'reading-'+c.id===target).paragraphs.length,target));
       for(const width of [320,393,768]){
         await areasPage.setViewportSize({width,height:852});
         assert.ok(await areasPage.evaluate(target=>{
           const chapter=document.getElementById(target);
           const mainWidth=document.documentElement.scrollWidth;
           return mainWidth<=innerWidth&&chapter.scrollWidth<=chapter.clientWidth+1&&[...chapter.querySelectorAll('button')].filter(el=>el.getClientRects().length).every(el=>el.getBoundingClientRect().height>=44&&el.getBoundingClientRect().width>=44);
         },target),id+' isolated chapter overflow/touch '+width);
       }
       if(target===expected.at(-1)){
         await areasPage.locator('#'+target+' [data-reader-chapter=monograph]').click();
         assert.equal(await areasPage.locator('#monograph').isVisible(),true);
         assert.deepEqual(await visibleReadingChapters(),[]);
         await areasPage.locator('.reading-summary-back button').click();
       }else await areasPage.locator('#'+target+' .reading-directory-back').click();
       assert.equal(await areasPage.locator('.reading-directory').isVisible(),true);
     }
   }
   await areasPage.setViewportSize({width:393,height:852});
   await areasPage.locator('[data-reader-layout=full]').click();
   assert.deepEqual(await visibleAreas(),['consult','reading','science','personal']);
   await areasPage.reload();await areasPage.evaluate(()=>detail('lavanda'));
   assert.deepEqual(await visibleAreas(),['consult','reading','science','personal']);
   assert.equal((await visibleReadingChapters()).length,12);
   await areasPage.locator('[data-reader-layout=groups]').click();
   assert.deepEqual(await visibleAreas(),['consult']);
   await areasPage.reload();await areasPage.evaluate(()=>detail('lavanda'));
   assert.deepEqual(await visibleAreas(),['consult']);
   // Global search opens a chapter in the correct area directly, not the initial consultation panel.
   await areasPage.locator('#nav [data-go=home]').click();
   await areasPage.locator('#homeSearch').fill('cavidades ya formadas');
   await areasPage.locator('#homeSearchForm button[type=submit]').click();
   await areasPage.locator('[data-atlas-hit="naranja:reading-flavedo"]').click();
   assert.deepEqual(await visibleAreas(),['reading']);
   assert.equal(await areasPage.evaluate(()=>document.activeElement.id),'reading-flavedo');
   assert.deepEqual(await visibleReadingChapters(),['reading-flavedo']);
   await areasPage.evaluate(()=>window.atlasBack());
   assert.equal(await areasPage.locator('#atlasQuery').inputValue(),'cavidades ya formadas');
   assert.deepEqual(areaErrors,[]);await areasPage.close();
   console.log('PASS: grouped reader default, single-chapter index, previous/next, editorial photo viewer, back restoration, all premium editions, full reading and hidden-content search.');
   // Central FAQ: contextual help does not change screen state or weaken specific precautions.
   {
     const faqPage=await browser.newPage({viewport:{width:393,height:852}}),errors=[];faqPage.on('pageerror',e=>errors.push(String(e)));
     await faqPage.goto('http://127.0.0.1:'+server.address().port);
     const dialog=faqPage.locator('#faqDialog');
     assert.equal(await faqPage.locator('.home-photo-credit').count(),0);
     await faqPage.locator('.home-faq').click();
     assert.equal(await dialog.isVisible(),true);assert.equal(await dialog.locator('.faq-item').count(),14);
     await dialog.locator('#faqSearch').fill('valores universales');assert.equal(await dialog.locator('[data-faq-id=datos]').count(),1);
     assert.match(await dialog.locator('[data-faq-id=datos]').innerText(),/valores universales/);
     await dialog.locator('#faqSearch').fill('IA');assert.equal(await dialog.locator('.faq-item').count(),1);
     assert.equal(await dialog.locator('[data-faq-id=fotografias]').count(),1);
     await dialog.locator('#faqSearch').fill('inteligencia artificial');assert.equal(await dialog.locator('[data-faq-id=fotografias]').count(),1);
     assert.match(await dialog.locator('[data-faq-id=fotografias]').innerText(),/generadas mediante inteligencia artificial/);
     assert.match(await dialog.locator('[data-faq-id=fotografias]').innerText(),/no deben utilizarse para identificar especies/);
     await dialog.locator('#faqSearch').fill('zzzz-no-existe');assert.match(await dialog.locator('#faqResults').innerText(),/No hay preguntas/);
     await dialog.locator('#faqAll').click();assert.equal(await dialog.locator('.faq-item').count(),14);assert.equal(await dialog.locator('#faqSearch').inputValue(),'');
     await faqPage.keyboard.press('Escape');assert.equal(await dialog.isVisible(),false);assert.equal(await faqPage.evaluate(()=>document.activeElement.dataset.faqOpen),'all');
     // The general atlas search offers matching FAQ without mixing it with profile or chapter results.
     await faqPage.locator('#homeSearch').fill('IA');
     await faqPage.locator('#homeSearchForm button[type=submit]').click();
     const faqHit=faqPage.locator('#atlasFaqResults [data-atlas-faq]');
     await faqHit.waitFor({state:'visible'});
     assert.match(await faqHit.innerText(),/Cómo se han creado las imágenes/);
     await faqHit.click();
     assert.equal(await dialog.locator('#faqSearch').inputValue(),'IA');
     assert.equal(await dialog.locator('.faq-item[open]').count(),1);
     assert.match(await dialog.innerText(),/generadas mediante inteligencia artificial/);
     await faqPage.evaluate(()=>window.atlasBack());
     assert.equal(await dialog.isVisible(),false);
     assert.equal(await faqPage.locator('#atlasQuery').inputValue(),'IA');
     assert.equal(await faqPage.evaluate(()=>document.activeElement.dataset.atlasFaq),'1');
     await faqPage.locator('.atlas-search-tabs [data-atlas-scope=profiles]').click();
     assert.equal(await faqHit.count(),0);
     await faqPage.locator('.atlas-search-tabs [data-atlas-scope=all]').click();
     await faqHit.waitFor({state:'visible'});
     // A FAQ-only lookup must not present a contradictory empty result card.
     await faqPage.locator('#atlasQuery').fill('cómo se han creado las imágenes');
     await faqPage.waitForFunction(()=>document.querySelector('#atlasSearchStatus').textContent.includes('Sin coincidencias en fichas ni textos.'));
     assert.equal(await faqHit.count(),1);
     assert.equal(await faqPage.locator('#atlasSearchResults').innerHTML(),'');
     await faqPage.locator('#atlasQuery').fill('zzzz-no-existe');
     await faqPage.waitForFunction(()=>document.querySelector('#atlasSearchStatus').textContent.includes('No se han encontrado'));
     assert.equal(await faqHit.count(),0);
     await faqPage.locator('#nav [data-go=home]').click();
     await faqPage.locator('#main [data-go=compare]').click();await faqPage.locator('#cb').selectOption('clavo');
     assert.doesNotMatch(await faqPage.locator('#main').innerText(),/Contrasta perfiles documentados/);
     await faqPage.locator('[data-faq-open=comparador]').click();assert.equal(await dialog.locator('.faq-item[open]').count(),1);assert.match(await dialog.innerText(),/No determina compatibilidad ni seguridad de mezclas/);
     for(const [theme,size] of [['light','normal'],['dark','large']]) {
      await faqPage.evaluate(([t,s])=>{changeAppearance('theme',t);changeAppearance('text',s)},[theme,size]);
      if(size==='large'){
       assert.ok(await dialog.locator('.faq-item summary').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=18));
       assert.ok(await dialog.locator('.faq-answer p').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=18));
      }
      for(const width of [320,360,393,480,768]){await faqPage.setViewportSize({width,height:852});assert.ok(await dialog.evaluate(d=>{const r=d.getBoundingClientRect();return r.width<=innerWidth&&r.left>=0&&r.right<=innerWidth&&d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('button:not([hidden]),input,summary')].every(e=>e.getBoundingClientRect().height>=44)}),theme+'/'+size+'/'+width);}
     }
     await faqPage.setViewportSize({width:393,height:852});await faqPage.evaluate(()=>window.atlasBack());assert.equal(await dialog.isVisible(),false);assert.equal(await faqPage.locator('#cb').inputValue(),'clavo');assert.equal(await faqPage.evaluate(()=>document.activeElement.dataset.faqOpen),'comparador');
     await faqPage.locator('.comparison-cards [data-oil=lavanda]').click();assert.equal(await faqPage.locator('.reader-hero .profile-notice,.reader-hero .photo-credit').count(),0);
     await faqPage.locator('[data-reader-area-open=science]').click();
     await faqPage.locator('#references [data-faq-open=edicion]').click();assert.match(await dialog.innerText(),/revisión profesional independiente sigue pendiente/);
     await dialog.locator('[data-faq-close]').click();
     await faqPage.locator('[data-reader-area-open=consult]').click();assert.ok(await faqPage.locator('#precautions').isVisible());assert.ok(await faqPage.locator('#precautions').innerText());
     await faqPage.locator('header [data-go=safety]').click();assert.match(await faqPage.locator('#main').innerText(),/Exposición accidental/);
     await faqPage.locator('#main [data-faq-open=all]').click();assert.equal(await dialog.locator('.faq-item').count(),14);await dialog.locator('[data-faq-close]').click();
     await faqPage.locator('#nav [data-go=blends]').click();await faqPage.locator('[data-go=calculator]').click();assert.match(await faqPage.locator('#main .warn').innerText(),/No recomienda una dilución segura/);
     assert.deepEqual(errors,[]);await faqPage.close();console.log('PASS: Chromium FAQ interaction, filtering, Escape, Android back bridge, focus, selected comparison, precaution and calculator, 10 layout combinations.');
   }
   // Chapter bookmarks: independent of favorites and last-read position, persistent and contextual.
   {
    const p=await browser.newPage({viewport:{width:393,height:852}}),errors=[];
    p.on('pageerror',e=>errors.push(String(e)));
    const url='http://127.0.0.1:'+server.address().port;
    await p.goto(url);
    const bookmarks=await p.evaluate(()=>[{id:'lavanda',chapter:deepMonographs.lavanda[0].id},{id:'lavanda',chapter:deepMonographs.lavanda[1].id},{id:'romero',chapter:deepMonographs.romero[0].id}]);
    for(const entry of bookmarks){
     await p.evaluate(({id,chapter})=>{detail(id);readerJump('reading-'+chapter)},entry);
     const toggle=p.locator('#reading-'+entry.chapter+' [data-reading-bookmark]');
     assert.equal(await toggle.getAttribute('aria-pressed'),'false');
     await toggle.click();
     assert.equal(await toggle.getAttribute('aria-pressed'),'true');
     assert.match(await toggle.innerText(),/Guardado/);
     assert.equal(await p.locator('#longread [data-reading-bookmark-mark="'+entry.chapter+'"]').getAttribute('hidden'),null);
     assert.equal(await p.evaluate(()=>document.activeElement.dataset.readingBookmark),entry.chapter);
    }
    assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('eoa.readingBookmarks'))),[...bookmarks].reverse());
    // The modal chapter index also exposes the saved state.
    await p.locator('#readerSection').click();
    await p.locator('#readerIndexTabs [data-reader-index-view=chapters]').click();
    assert.equal(await p.locator('#readerIndexList [data-reading-bookmark-mark]').count(),1);
    await p.evaluate(()=>window.atlasBack());
    await p.reload();
    await p.locator('#nav [data-go=collection]').click();
    const shortcut=p.locator('.collection-actions [data-go=reading-bookmarks]');
    assert.match(await shortcut.innerText(),/3 capítulos guardados/);
    await shortcut.click();
    assert.equal(await p.locator('[data-bookmark-open]').count(),3);
    await p.locator('#bookmarkSearch').fill('LAVANDA');
    assert.equal(await p.locator('[data-bookmark-open]').count(),2);
    const target=bookmarks[1],key=target.id+':'+target.chapter;
    const card=p.locator('[data-bookmark-open="'+key+'"]');
    await card.click();
    assert.equal(await p.locator('#reading-'+target.chapter).isVisible(),true);
    assert.equal(await p.locator('#longread article:visible').count(),1);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'reading-'+target.chapter);
    for(const [theme,size] of [['light','normal'],['dark','large']]){
     await p.evaluate(([t,s])=>{changeAppearance('theme',t);changeAppearance('text',s)},[theme,size]);
     for(const width of [320,360,393,480,768]){
      await p.setViewportSize({width,height:852});
      assert.ok(await p.locator('#reading-'+target.chapter+' .chapter-title-row').evaluate(row=>{const b=row.querySelector('button').getBoundingClientRect(),r=row.getBoundingClientRect();return b.width>=44&&b.height>=44&&r.right<=innerWidth+1&&row.scrollWidth<=row.clientWidth+1}),theme+'/'+size+'/'+width);
     }
    }
    await p.setViewportSize({width:393,height:852});
    await p.evaluate(()=>window.atlasBack());
    assert.equal(await p.locator('#bookmarkSearch').inputValue(),'LAVANDA');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.bookmarkOpen),key);
    for(const width of [320,360,393,480,768]){
     await p.setViewportSize({width,height:852});
     assert.ok(await p.locator('.bookmark-results').evaluate(list=>list.scrollWidth<=list.clientWidth+1&&[...list.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44&&b.scrollWidth<=b.clientWidth+1)),String(width));
    }
    await p.setViewportSize({width:393,height:852});
    await card.click();
    const toggle=p.locator('#reading-'+target.chapter+' [data-reading-bookmark]');
    await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    await p.evaluate(()=>window.atlasBack());
    assert.equal(await p.locator('[data-bookmark-open]').count(),1);
    assert.equal(await p.locator('#bookmarkSearch').inputValue(),'LAVANDA');
    await p.locator('#bookmarkSearch').fill('sin coincidencia zzzz');
    assert.equal(await p.locator('[data-bookmark-open]').count(),0);
    assert.match(await p.locator('#bookmarkResults').innerText(),/No hay marcadores/);
    await p.evaluate(()=>window.atlasBack());
    assert.match(await shortcut.innerText(),/2 capítulos guardados/);
    const malformed=JSON.stringify([bookmarks[0],bookmarks[0],null,{id:'invalid',chapter:'unknown'}]);
    await p.evaluate(raw=>localStorage.setItem('eoa.readingBookmarks',raw),malformed);
    await p.reload();
    await p.locator('#nav [data-go=collection]').click();
    assert.equal(await p.evaluate(()=>localStorage.getItem('eoa.readingBookmarks')),malformed);
    assert.match(await shortcut.innerText(),/1 capítulo guardado/);
    assert.ok(await p.locator('#storageRecoveryNotice').isVisible());
    await shortcut.click();
    await p.locator('[data-bookmark-open]').click();
    await p.locator('#reading-'+bookmarks[0].chapter+' [data-reading-bookmark]').click();
    await p.evaluate(()=>window.atlasBack());
    assert.match(await p.locator('#bookmarkResults').innerText(),/Explorar monografías/);
    assert.equal(await p.locator('#bookmarkSearch').isVisible(),false);
    assert.equal(await p.evaluate(()=>localStorage.getItem('eoa.readingBookmarks')),'[]');
    assert.deepEqual(errors,[]);
    await p.close();console.log('PASS: chapter bookmarks, persistent storage, exact chapter entry, filter/focus return, malformed record recovery and responsive layout.');
   }
   console.log('PASS: journal create, reload, search, edit, filter, delete and UI screenshots.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});
