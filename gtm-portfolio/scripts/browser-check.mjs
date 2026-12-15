import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = 'http://127.0.0.1:4317';
await mkdir(`${root}evidence/browser`, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = []; const errors = []; const requests = new Set();
const pages = [['home','/'],['leadpilot','/cases/leadpilot'],['routing','/cases/lead-routing'],['prospecting','/cases/ki-prospecting'],['certificates','/nachweise'],['notes','/hinweise'],['404','/gibt-es-nicht']];
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(15000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if(!r.url().startsWith(base) && !r.url().startsWith('data:')) requests.add(new URL(r.url()).origin); });
  for(const width of [1440,768,375,320]) {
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
  const homeChecks = [];
  for (const width of [1440,768,375,320]) {
    console.log(`Startseite: Interaktionen bei ${width}px`);
    await page.setViewportSize({width,height:1000});
    await page.goto(base+'/');
    const demo=page.locator('.compact-demo');
    const disclosure=demo.locator('.routing-evidence');
    await disclosure.locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await disclosure.evaluate(el=>el.open),true,'Eingangsgrundlage per Tastatur erreichbar');
    assert.ok((await disclosure.innerText()).includes('42 Beschäftigte'));
    assert.ok((await disclosure.innerText()).includes('ab 50'));
    for (const [scenario,label,counts] of [
      ['new','Sauber übergeben',['1','1']],
      ['duplicate','Dublette abgefangen',['1','1']],
      ['missing','Manuelle Prüfung',['0','0']],
      ['error','Übergabe unvollständig',['1','0']],
    ]) {
      await demo.getByLabel('Testfall',{exact:true}).selectOption(scenario);
      assert.equal(await demo.locator('.result-counts').count(),0,'Testfallwechsel entfernt altes Ergebnis');
      await demo.getByRole('button',{name:'Anfrage prüfen',exact:true}).click();
      await demo.getByText(label,{exact:true}).waitFor();
      assert.deepEqual(await demo.locator('.result-counts strong').allTextContents(),counts);
      if(scenario==='missing') {
        assert.ok((await disclosure.innerText()).includes('Fehlt in diesem Testfall'),JSON.stringify({width,open:await disclosure.evaluate(el=>el.open),text:await disclosure.innerText()}));
        assert.ok((await demo.locator('.demo-result').innerText()).includes('Unternehmensangabe fehlt'));
      }
      if(scenario==='error') {
        assert.ok((await demo.locator('.routing-recovery').innerText()).includes('neuen Demolauf'));
        assert.equal(await demo.locator('.result-heading .lucide-circle-alert').count(),1);
      }
    }
    const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    assert.deepEqual(axe.violations.map(v=>v.id),[],'Startseite mit geöffneten Daten und Fehlerzustand');
    await demo.getByRole('button',{name:'Demo zurücksetzen'}).click();
    assert.equal(await demo.getByLabel('Testfall',{exact:true}).inputValue(),'new');
    await demo.getByText('Bereit für den Testlauf',{exact:true}).waitFor();
    await disclosure.locator('summary').click();
    const metrics=await page.evaluate(()=>({
      width:innerWidth,height:document.documentElement.scrollHeight,
      overflow:document.documentElement.scrollWidth>innerWidth,
      controls:[...document.querySelectorAll('.compact-demo select,.compact-demo .button,.compact-demo .text-action,.compact-demo summary,.project-action')].map(el=>({label:el.textContent.trim(),height:el.getBoundingClientRect().height,font:getComputedStyle(el).fontSize})),
    }));
    assert.equal(metrics.overflow,false);
    assert.ok(metrics.controls.every(c=>c.height>=44),'Bedienflächen mindestens 44 px hoch');
    assert.equal(await page.locator('.project-card').count(),3);
    assert.equal(await page.locator('.lp-jump').count(),0);
    homeChecks.push(metrics);
  }
  await page.setViewportSize({width:1440,height:1000});
  console.log('Routing-Unterseite: vier Testfälle und Live-Pipeline');
  const routingMediaRequests=[];
  page.on('request', r => { if(/lead-routing\.(mp4|vtt)/.test(r.url())) routingMediaRequests.push(r.url()); });
  await page.goto(base+'/cases/lead-routing');
  assert.equal(await page.locator('#arbeitsprobe video').count(),0,'Lead-Routing: kein Videoplayer');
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
  await page.getByText('Übergabe unvollständig',{exact:true}).waitFor();
  const flow=page.locator('.routing-flow');
  await flow.scrollIntoViewIfNeeded();
  await flow.getByRole('button',{name:'Speicher der Pipeline-Simulation leeren'}).click();
  await flow.getByRole('button',{name:'Anfrage senden'}).click();
  await flow.locator('.flow-status-head strong').getByText('HTTP 201',{exact:true}).waitFor();
  await flow.getByRole('button',{name:'Anfrage senden'}).click();
  await flow.locator('.flow-status-head strong').getByText('HTTP 200',{exact:true}).waitFor();
  await flow.getByRole('button',{name:'120 MA (≥ 50)'}).click();
  await flow.getByRole('button',{name:'Anfrage senden'}).click();
  await flow.locator('.flow-counters').getByText('Account Management',{exact:true}).waitFor();
  await flow.getByRole('button',{name:'Ohne Unternehmen'}).click();
  await flow.locator('.flow-status-head strong').getByText('HTTP 422',{exact:true}).waitFor();
  await flow.getByRole('button',{name:'CRM-Ausfall testen'}).click();
  await flow.locator('.flow-status-head strong').getByText('HTTP 503',{exact:true}).waitFor();
  await flow.getByRole('button',{name:'Vorgang fortsetzen'}).click();
  await flow.locator('.flow-status-head strong').getByText('HTTP 201',{exact:true}).waitFor();
  assert.deepEqual(await flow.locator('.flow-counters dd').allInnerTexts(),['6','3','3','Inside Sales']);
  await page.setViewportSize({width:375,height:900});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'kein horizontaler Überlauf bei Live-Pipeline');
  assert.deepEqual(routingMediaRequests,[],'Lead-Routing fordert weder MP4 noch VTT an');
  await page.setViewportSize({width:1440,height:1000});
  console.log('Diagramme und Downloads prüfen');
  const media=JSON.parse(await readFile(`${root}../inhalte/public/data/media.json`,'utf8'));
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
  await page.getByLabel('Profile filtern').selectOption('priority');
  assert.equal(await page.locator('.score-row').count(),25);
  await page.getByLabel('Testprofile durchsuchen').fill('Testunternehmen 01');
  assert.equal(await page.locator('.score-row').count(),1);
  await page.getByLabel('Testprofile durchsuchen').fill('nichtvorhanden');
  await page.getByText('Keine passenden Testprofile.').waitFor();
  await page.goto(base+'/nachweise');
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
  await page.getByRole('button',{name:'Menü öffnen'}).click();
  assert.equal(await page.locator('#main-nav').isVisible(),true);
  await page.keyboard.press('Escape'); assert.equal(await page.locator('#main-nav').isVisible(),false);
  assert.equal(await page.getByRole('button',{name:'Menü öffnen'}).evaluate(el=>el===document.activeElement),true);
  const keyboardPage=await context.newPage();await keyboardPage.goto(base+'/');await keyboardPage.locator('h1').waitFor();await keyboardPage.keyboard.press('Tab');
  assert.equal(await keyboardPage.getByRole('link',{name:'Zum Inhalt'}).evaluate(el=>el===document.activeElement),true);await keyboardPage.close();
  console.log('Videos prüfen');
  for(const slug of ['leadpilot','lead-routing','ki-prospecting']) {
    if(!media[slug].video) continue;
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
  await writeFile(`${root}evidence/browser-results.json`,JSON.stringify({generatedAt:new Date().toISOString(),results,homeChecks,interactionTests:['Startseite: vier Routing-Fälle, Daten/Regel per Tastatur, Fehlerhilfe, Reset und 44-px-Bedienflächen bei vier Breiten','Routing: vier Fälle','Scoring: Filter, Suche, Leerzustand','Arbeitsproben: Video-Reihenfolge, weitere Ansichten, Bildvergrößerung mobil, Profilvergleich 75 Punkte, blockierter Laufbericht','Nachweise: Filter und alle Dateien','Diagramme: drei SVGs, Textfassung, Download, Zoom, Einpassen, Escape und Fokusrückgabe; mobile Vergrößerung','Mobiles Menü, Escape, Fokus','Sprunglink','Direkte Seitenaufrufe','MP4-Wiedergabe, Dauer, Untertitelspur','Keine externen Datenaufrufe'],errors,externalRequests:[...requests]},null,2));
  console.log(JSON.stringify({views:results.length,failures:failures.map(r=>({name:r.name,width:r.width,overflow:r.overflow,violations:r.violations})),errors,externalRequests:[...requests]},null,2));
  assert.equal(failures.length,0,'Darstellungs- oder Accessibility-Fehler');
} finally { await browser.close(); }
