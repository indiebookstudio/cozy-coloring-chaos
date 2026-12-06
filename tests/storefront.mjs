import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n');
const baseline=p=>execFileSync('git',['show',`bd3c2ed4cb4ca66b00bb064f62770d8ad3b5cbcc:${p}`],{encoding:'utf8'});
function books(source){const context={window:{}};const start=source.indexOf('window.BOOKS = [');const end=source.indexOf('\n];',start)+3;vm.runInNewContext(source.slice(start,end),context);return JSON.parse(JSON.stringify(context.window.BOOKS));}
const old=books(baseline('script.js')),current=books(read('catalog.js'));
for(const original of old) assert.deepEqual(current.find(b=>b.id===original.id),original,`Existing book changed: ${original.id}`);
assert.equal(read('api/send-free-sample.js'),baseline('api/send-free-sample.js'));
for(const p of ['admin.js','api/admin-import.js','api/admin-videos.js','api/admin-auth.js','api/fan-videos.js']) assert.equal(read(p),baseline(p),`Video workflow changed: ${p}`);
execFileSync('git',['diff','--exit-code','bd3c2ed4cb4ca66b00bb064f62770d8ad3b5cbcc','--','alibi-per-due']);
let resolveCountry;const pending=new Promise(resolve=>resolveCountry=resolve);
const ctx={window:{},navigator:{language:'en-US'},location:{href:'https://example.test/'},URL,AbortController,document:{documentElement:{dataset:{}}},localStorage:{getItem:()=>null,setItem(){}},setTimeout,clearTimeout,fetch:()=>pending};
vm.runInNewContext(read('preferences.js'),ctx);
const pref=ctx.window.CCCPreferences;
assert.equal(pref.state.marketplace,'us');
pref.set('bookLanguage','it');pref.set('marketplace','es');pref.set('uiLocale','fr');
assert.equal(pref.state.bookLanguage,'it');assert.equal(pref.state.marketplace,'es');
resolveCountry({ok:true,json:async()=>({country:'GB'})});await new Promise(r=>setTimeout(r,0));
assert.equal(pref.state.uiLocale,'fr');assert.equal(pref.state.bookLanguage,'it');assert.equal(pref.state.marketplace,'es');
for(const [country,lang,market] of [['US','en','us'],['GB','en','uk'],['IT','it','it'],['CA','en','ca'],['AU','en','au'],['JP','ja','jp']]){assert.equal(pref.countryDefaults(country).uiLocale,lang);assert.equal(pref.countryDefaults(country).marketplace,market);}
assert.equal(read('admin.html').replace('  <script src="catalog.js"></script>\n  <script src="purchase.js"></script>\n',''),baseline('admin.html'));
const catalogContext={window:{}};vm.runInNewContext(read('catalog.js'),catalogContext);
const catalog=catalogContext.window.CCCCatalog;
const alibi=catalog.books.find(b=>b.id==='alibi-for-two');
assert.deepEqual(JSON.parse(JSON.stringify(catalog.offers[alibi.id])),{it:'https://www.amazon.it/dp/B0HTYGJWXG'});
assert.equal(catalog.offer(alibi,'es').exact,false);assert.equal(catalog.offer(alibi,'es').url,'https://www.amazon.it/dp/B0HTYGJWXG');
for(const book of catalog.books){assert(catalog.offer(book,'us').url,book.id);for(const field of ['cover','samplePdf'])if(book[field])assert(fs.existsSync(book[field]),book[field]);for(const file of [...(book.preview||[]),...(book.colored||[])])assert(fs.existsSync(file),file);}
assert.equal(catalog.books.filter(b=>catalog.offer(b,'it').lulu).length,3);
for(const page of ['index.html','authors.html','fan-videos.html','admin.html'])assert(read(page).indexOf('catalog.js')<read(page).indexOf('src="script.js'));
console.log('PASS: verified offers, Alibi Italian-only destination, original Lulu offers and all catalog assets.');
const route=JSON.parse(read('alibi-per-due/config/permanent-routes.json')).editions.it;
for(const p of ['index.html','script.js','catalog.js','purchase.js','studio.js','preferences.js']) {assert(!read(p).includes(route.code));assert(!read(p).includes('/alibi-per-due/'));}
console.log('PASS: existing books, email handler, TikTok upload/import/auth, all QR files, country defaults and independent preferences.');
// Exercise actual email handler with a mocked provider: no real email can be sent.
process.env.BREVO_API_KEY='regression-test-key';
const realFetch=globalThis.fetch;let payload;
globalThis.fetch=async(url,options)=>{assert(String(url).includes('api.brevo.com'));payload=JSON.parse(options.body);return new Response(JSON.stringify({messageId:'mock'}),{status:201});};
try {
 const {default:handler}=await import('../api/send-free-sample.js');
 for(const book of old.filter(b=>b.samplePdf)) {
  const response=await handler(new Request('https://example.test/api/send-free-sample',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://cozycoloringchaos.com','x-forwarded-for':`192.0.2.${old.indexOf(book)+1}`},body:JSON.stringify({bookId:book.id,firstName:'Sample',lastName:'Regression',email:'test@example.com',countryCode:'it',lang:'it'})}));
  assert.equal(response.status,200,book.id);assert(payload.attachment.some(a=>a.url.endsWith(book.samplePdf)),book.id);
 }
 console.log('PASS: all 16 sample requests produce the original PDF attachments with the email provider mocked.');
} finally {globalThis.fetch=realFetch;}

// Exercise the restored hero's real edition resolver independently from UI/store choices.
const heroCtx={window:{BOOKS:catalog.books,CCCCatalog:catalog,CCCPreferences:{state:{uiLocale:'de',bookLanguage:'fr',marketplace:'es'}}},sessionStorage:{getItem:()=>null,setItem(){}},currentLanguage:'de'};
const heroSource=read('campaign.js');vm.runInNewContext(heroSource.slice(0,heroSource.indexOf('// 7. CAROUSEL RUNTIME')),heroCtx);
assert.equal(vm.runInNewContext('getResolvedPlannerId("de")',heroCtx),'jai-une-memoire-de-merde');
assert(vm.runInNewContext('getOrderForLocale("de").includes("02-lucas-agenda")',heroCtx));
assert(vm.runInNewContext('resolveSlide("02-lucas-agenda","de").desktopAsset',heroCtx).includes('-fr-desktop'));
heroCtx.window.CCCPreferences.state.bookLanguage='it';
assert(vm.runInNewContext('resolveSlide("02-lucas-agenda","fr").desktopAsset',heroCtx).endsWith('02-lucas-agenda-desktop.webp'));
assert(!read('index.html').includes('data-home-filter="isaac'));assert(!read('studio.js').includes('Pixel art · Lucia'));
console.log('PASS: original hero resolves book editions independently of interface language and marketplace; category entrances use book types.');

for(const ui of ['it','en','de','fr','es','nl','pl','sv','ja'])for(const edition of ['all','en','it','fr','es']){
 heroCtx.window.CCCPreferences.state.bookLanguage=edition;
 const slides=vm.runInNewContext(`getOrderForLocale("${ui}").map(id=>resolveSlide(id,"${ui}"))`,heroCtx);
 assert(slides.length,`${ui}/${edition}`);
 for(const slide of slides){assert(slide.title&&slide.cta,`${ui}/${edition}`);assert(fs.existsSync(slide.desktopAsset),slide.desktopAsset);assert(fs.existsSync(slide.mobileAsset),slide.mobileAsset);}
}
console.log('PASS: all 45 interface/edition combinations resolve complete hero copy and existing desktop/mobile assets.');

const international=catalog.books.filter(book=>['Isaac McClour','Lucia C. Marcos'].includes(book.author));
assert.equal(international.length,11);
for(const edition of ['en','it','fr','es','all']){
 for(const book of international)assert(catalog.isVisible(book,edition),`${book.id}/${edition}`);
 for(const book of catalog.books.filter(b=>!international.includes(b)))assert.equal(catalog.isVisible(book,edition),edition==='all'||book.langCode===edition);
 heroCtx.window.CCCPreferences.state.bookLanguage=edition;
 for(const locale of ['it','en','de','fr','es','nl','pl','sv','ja']){
  const ids=vm.runInNewContext(`getOrderForLocale("${locale}")`,heroCtx);
  for(const id of ['03-isaac-cozy','04-lucia-pixel','06-italian-girls','07-paws-duo','08-regali-internazionali'])assert(ids.includes(id),`${locale}/${edition}/${id}`);
 }
}
console.log('PASS: all 11 international coloring books and their hero banners remain visible in every interface/edition combination.');
