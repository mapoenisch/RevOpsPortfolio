import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = 'http://127.0.0.1:4321';
await mkdir(`${root}evidence/browser`, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const interactionsOnly=process.argv.includes('--interactions-only');
const results = interactionsOnly ? JSON.parse(await readFile(`${root}evidence/browser-results.json`,'utf8')).results : []; const errors = []; const requests = new Set();
const pages = [['home','/'],['leadpilot','/cases/leadpilot'],['routing','/cases/lead-routing'],['prospecting','/cases/ki-prospecting'],['chronicle','/leadpilot'],['certificates','/nachweise'],['notes','/hinweise'],['404','/gibt-es-nicht']];
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(20000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if(!r.url().startsWith(base) && !r.url().startsWith('data:')) requests.add(new URL(r.url()).origin); });
  for(const width of (interactionsOnly ? [] : [1440,768,375,320])) {
    await page.setViewportSize({ width, height: 1000 });
    for(const [name,path] of pages) {
      await page.goto(base+path); await page.locator('h1').waitFor(); await page.evaluate(()=>document.fonts.ready);
      for(const picture of await page.locator('img[loading="lazy"]:visible').all()) { await picture.scrollIntoViewIfNeeded(); await picture.evaluate(img=>img.decode().catch(()=>undefined)); }
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.locator('body').evaluate(async () => { await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); });
      const metrics=await page.evaluate(()=>({ overflow:document.documentElement.scrollWidth>innerWidth, brokenImages:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src), h1:document.querySelectorAll('h1').length }));
      const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
      const image=`evidence/browser/${name}-${width}.png`;
      await page.screenshot({path:root+image,fullPage:true});
      results.push({name,path,width,...metrics,violations:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})),screenshot:image});
    }
  }
  await writeFile(`${root}evidence/browser-results.json`,JSON.stringify({generatedAt:new Date().toISOString(),results,interactionTests:'running'},null,2));
  console.log(`Ansichten geprüft: ${results.length}; Routing prüfen`);
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base+'/cases/lead-routing');
  await page.getByRole('button',{name:'Anfrage prüfen'}).click();
  await page.getByText('Sauber übergeben',{exact:true}).waitFor();
  await page.getByLabel('Testfall',{exact:true}).selectOption('duplicate');
  await page.getByRole('button',{name:'Anfrage prüfen'}).click();
  await page.getByText('Dublette abgefangen',{exact:true}).waitFor();
  await page.getByLabel('Testfall',{exact:true}).selectOption('missing');
  await page.getByRole('button',{name:'Anfrage prüfen'}).click();
  await page.getByText('Manuelle Prüfung',{exact:true}).first().waitFor();
  await page.getByLabel('Testfall',{exact:true}).selectOption('error');
  await page.getByRole('button',{name:'Anfrage prüfen'}).click();
  await page.getByText('Zwischenstand gesichert',{exact:true}).waitFor();
  const media=JSON.parse(await readFile(`${root}../inhalte/public/data/media.json`,'utf8'));
  console.log('Routing geprüft; Diagramme prüfen');
  for(const slug of ['leadpilot','lead-routing','ki-prospecting']) {
    const diagram=media[slug].diagram;assert.ok(diagram,slug+': Diagramm vorhanden');
    await page.goto(base+`/cases/${slug}`);
    const trigger=page.locator('.diagram-trigger');await trigger.waitFor();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.locator('img').evaluate(img=>img.decode());
    assert.equal(await page.getByText('Architekturdiagramm in Vorbereitung',{exact:true}).count(),0);
    const response=await page.request.get(base+diagram.src);assert.equal(response.status(),200);assert.ok(response.headers()['content-type'].includes('image/svg+xml'));
    await page.locator('.diagram-viewer').screenshot({path:root+`evidence/diagrams/${slug}-desktop.png`});
    await trigger.focus();await page.keyboard.press('Enter');
    const dialog=page.getByRole('dialog',{name:'Diagramm vergrößert'});assert.ok(await dialog.isVisible());
    await page.getByRole('button',{name:'Diagramm weiter vergrößern',exact:true}).click();
    assert.equal(await dialog.locator('output').textContent(),'150 %');
    await page.getByRole('button',{name:'Einpassen',exact:true}).click();assert.equal(await dialog.locator('output').textContent(),'100 %');
    await page.keyboard.press('Escape');assert.equal(await dialog.isVisible(),false);assert.ok(await trigger.evaluate(el=>el===document.activeElement));
    await page.locator('.diagram-description summary').click();assert.equal(await page.locator('.diagram-description li').count(),diagram.description.length);
    await page.setViewportSize({width:375,height:900});await trigger.click();
    assert.equal(await dialog.locator('output').textContent(),'250 %');
    assert.ok(await page.locator('.diagram-stage').evaluate(el=>el.scrollWidth>el.clientWidth));
    await dialog.screenshot({path:root+`evidence/diagrams/${slug}-mobile-zoom.png`});
    await page.getByRole('button',{name:'Diagrammansicht schließen',exact:true}).click();assert.equal(await dialog.isVisible(),false);
    await page.setViewportSize({width:1440,height:1000});
  }
  await page.goto(base+'/cases/ki-prospecting');
  console.log('Diagramme geprüft; Scoring prüfen');
  await page.getByLabel('Profile filtern').selectOption('priority');
  assert.equal(await page.locator('.score-row').count(),25);
  await page.getByLabel('Testprofile durchsuchen').fill('Testunternehmen 01');
  assert.equal(await page.locator('.score-row').count(),1);
  await page.getByLabel('Testprofile durchsuchen').fill('nichtvorhanden');
  await page.getByText('Keine passenden Testprofile.').waitFor();
  await page.goto(base+'/nachweise');
  console.log('Scoring geprüft; Nachweise prüfen');
  await page.getByRole('button',{name:'Reporting',exact:true}).click();
  assert.equal(await page.locator('.certificate-grid article').count(),1);
  await page.getByRole('button',{name:'Alle',exact:true}).click();
  const assetSources=JSON.parse(await readFile(`${root}evidence/asset-sources.json`,'utf8'));
  assert.equal(await page.locator('.certificate-grid article').count(),assetSources.certificates.length);
  await page.getByRole('button',{name:'KI & Umsetzung',exact:true}).click();
  assert.equal(await page.locator('.certificate-grid article').count(),6);
  assert.equal(await page.locator('.certificate-grid .certificate-provider').filter({hasText:/^Anthropic Academy$/}).count(),6);
  await page.getByRole('button',{name:'Alle',exact:true}).click();
  const links = await page.locator('.certificate-grid a').evaluateAll(items=>items.map(a=>a.getAttribute('href')));
  for(const link of [...links,'/downloads/Marc-Poenisch-Lebenslauf.pdf','/downloads/lead-routing.n8n.json','/data/prospecting-report.json','/data/routing-report.json']) {
    const response=await page.request.get(base+link); assert.equal(response.status(),200,link); assert.ok((await response.body()).length>20,link);
    if(link==='/data/routing-report.json'){const receipt=await response.json();assert.equal(receipt.passed,true);assert.equal(receipt.n8n.integrationPassed,true);}
  }
  await page.setViewportSize({width:375,height:900}); await page.goto(base+'/');
  console.log('Nachweise geprüft; mobiles Menü prüfen');
  await page.getByRole('button',{name:'Menü öffnen'}).click();
  assert.equal(await page.locator('#mecha-main-nav').isVisible(),true);
  await page.keyboard.press('Escape'); assert.equal(await page.locator('#mecha-main-nav').isVisible(),false);
  assert.equal(await page.getByRole('button',{name:'Menü öffnen'}).evaluate(el=>el===document.activeElement),true);
  const keyboardPage=await context.newPage();await keyboardPage.goto(base+'/');await keyboardPage.locator('h1').waitFor();await keyboardPage.keyboard.press('Tab');
  assert.equal(await keyboardPage.getByRole('link',{name:'Zum Inhalt'}).evaluate(el=>el===document.activeElement),true);await keyboardPage.close();
  for(const slug of ['leadpilot','lead-routing','ki-prospecting']) {
    if(!media[slug].video) continue;
    console.log(`Video prüfen: ${slug}`);
    await page.goto(base+`/cases/${slug}`);
    const video=page.locator('video'); await video.waitFor();
    const playback=await video.evaluate(async el=>{el.muted=true;await el.play();await new Promise(resolve=>el.addEventListener('timeupdate',resolve,{once:true}));el.pause();return{duration:el.duration,time:el.currentTime,error:el.error?.code||null,tracks:el.textTracks.length};});
    assert.ok(Math.abs(playback.duration-media[slug].video.duration)<1);assert.ok(playback.time>0);assert.equal(playback.error,null);assert.equal(playback.tracks,1);
  }
  console.log('Arbeitsproben: Video-Reihenfolge, Bildansicht und Profilvergleich prüfen');
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base+'/cases/leadpilot'); await page.locator('h1').waitFor();
  const order=await page.locator('#arbeitsprobe').evaluate(section=>{
    const video=section.querySelector('video'); const grid=section.querySelector('.screenshot-grid');
    const firstMedium=section.querySelector('.walkthrough, .screenshot-grid, .routing-demo, .prospecting-demo');
    return {videoBeforeGrid:!!video&&!!grid&&!!(video.compareDocumentPosition(grid)&Node.DOCUMENT_POSITION_FOLLOWING),firstMedium:firstMedium?.className||''};
  });
  assert.equal(order.videoBeforeGrid,true,'LeadPilot: Video steht vor der Galerie');
  assert.ok(order.firstMedium.includes('walkthrough'),'LeadPilot: Video ist das erste Medium');
  const more=page.locator('.more-screenshots');
  assert.equal(await more.evaluate(el=>el.open),false,'Weitere Ansichten sind standardmäßig geschlossen');
  assert.equal(await more.locator('figure').count(),4);
  await more.locator('summary').focus(); await page.keyboard.press('Enter'); assert.equal(await more.evaluate(el=>el.open),true);
  for(const picture of await more.locator('img').all()) { await picture.scrollIntoViewIfNeeded(); await picture.evaluate(img=>img.decode().catch(()=>undefined)); }
  assert.ok((await more.innerText()).includes('LeadPilot v2.5.0'));
  const imageDims=await page.locator('.screenshot-grid').first().locator('img').evaluateAll(imgs=>imgs.map(i=>[Number(i.getAttribute('width')),Number(i.getAttribute('height'))]));
  assert.deepEqual(imageDims,media['leadpilot'].screenshots.map(s=>[s.width,s.height]));
  await page.setViewportSize({width:375,height:900});
  await page.locator('.screenshot-button').first().click();
  const imageDialog=page.locator('.image-dialog'); assert.equal(await imageDialog.isVisible(),true);
  await imageDialog.screenshot({path:root+'evidence/browser/leadpilot-image-mobile.png'});
  await page.keyboard.press('Escape'); assert.equal(await imageDialog.isVisible(),false);
  const mediaRequests=[];
  page.on('request', r => { if(/ki-prospecting\.(mp4|vtt)/.test(r.url())) mediaRequests.push(r.url()); });
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base+'/cases/ki-prospecting'); await page.locator('h1').waitFor();
  assert.equal(await page.locator('#arbeitsprobe video').count(),0,'KI-Prospecting: kein Videoplayer');
  const compareButton=page.getByRole('button',{name:'Bewertung vergleichen',exact:true});
  assert.equal(await compareButton.getAttribute('aria-expanded'),'false');
  assert.equal(await compareButton.getAttribute('aria-controls'),'prospect-compare');
  await compareButton.focus(); await page.keyboard.press('Enter');
  assert.equal(await compareButton.getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#prospect-compare').isVisible(),true);
  assert.equal(await page.locator('#prospect-compare .score-compare-card').count(),2);
  assert.equal(await page.locator('#prospect-compare .score-compare-card .criteria li').count(),12);
  const compareText=await page.locator('#prospect-compare').innerText();
  for(const needle of ['75 Punkte','Im gespeicherten Lauf stuft die KI beide Profile als relevant ein. Nur Testunternehmen 04 erreicht die Schwelle von 75 Punkten und erhält einen Kontaktentwurf.','Kein Kontaktentwurf','Kontaktentwurf vorhanden · nicht versandt']) assert.ok(compareText.includes(needle),needle);
  await page.getByLabel('Testprofile durchsuchen').fill('Testunternehmen 01');
  assert.equal((await page.locator('#prospect-compare .score-compare-card header strong').allInnerTexts()).join('|'),'Testunternehmen 03|Testunternehmen 04');
  await page.setViewportSize({width:375,height:900});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'kein horizontaler Überlauf beim Vergleich');
  assert.equal(await page.locator('#prospect-compare .score-compare-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),1,'mobil untereinander');
  await page.locator('#prospect-compare').screenshot({path:root+'evidence/browser/prospecting-compare-mobile.png'});
  await page.route('**/prospecting-report.json', route=>route.abort());
  await page.goto(base+'/cases/ki-prospecting'); await page.locator('h1').waitFor();
  await page.getByLabel('Testprofile durchsuchen').fill('Testunternehmen 02');
  await page.getByRole('button',{name:/Testunternehmen 02/}).first().click();
  await page.getByRole('button',{name:'Bewertung vergleichen',exact:true}).click();
  await page.getByText('Laufbericht nicht verfügbar.').first().waitFor();
  assert.ok((await page.locator('#prospect-compare').innerText()).includes('Laufbericht nicht verfügbar.'));
  await page.getByLabel('Profile filtern').selectOption('priority');
  assert.ok(await page.locator('.score-row').count()>0,'Suche und Filter bleiben ohne Bericht nutzbar');
  await page.unroute('**/prospecting-report.json');
  assert.deepEqual(mediaRequests,[],'KI-Prospecting fordert weder MP4 noch VTT an');
  await page.setViewportSize({width:1440,height:1000});
  assert.deepEqual(errors,[],'JavaScript-Fehler'); assert.deepEqual([...requests],[],'Unerwartete externe Netzwerkaufrufe');
  const failures=results.filter(r=>r.overflow||r.brokenImages.length||r.h1!==1||r.violations.length);
  await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/');await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:root+'evidence/browser/portfolio-desktop.png'});
  await page.setViewportSize({width:375,height:1000});await page.screenshot({path:root+'evidence/browser/portfolio-mobile.png'});
  await writeFile(`${root}evidence/browser-results.json`,JSON.stringify({generatedAt:new Date().toISOString(),results,interactionTests:['Routing: vier Fälle','Scoring: Filter, Suche, Leerzustand','Arbeitsproben: Video-Reihenfolge, weitere Ansichten, Bildvergrößerung mobil, Profilvergleich 75 Punkte, blockierter Laufbericht','Nachweise: Filter und alle Dateien','Diagramme: drei SVGs, Textfassung, Download, Zoom, Einpassen, Escape und Fokusrückgabe; mobile Vergrößerung','Mobiles Menü, Escape, Fokus','Sprunglink','Direkte Seitenaufrufe','MP4-Wiedergabe, Dauer, Untertitelspur','Keine externen Datenaufrufe'],errors,externalRequests:[...requests]},null,2));
  console.log(JSON.stringify({views:results.length,failures:failures.map(r=>({name:r.name,width:r.width,overflow:r.overflow,violations:r.violations})),errors,externalRequests:[...requests]},null,2));
  assert.equal(failures.length,0,'Darstellungs- oder Accessibility-Fehler');
} finally { await browser.close(); }
