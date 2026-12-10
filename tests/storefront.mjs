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
const preferencesSource = read('preferences.js');
const stored = new Map();
const session = new Map();
const nav = new Map();
function visitor({browserLanguage = 'en-US', country, url = 'https://example.test/'} = {}) {
 const context = {
  window:{}, navigator:{languages:[browserLanguage]}, location:{href:url}, URL, AbortSignal,
  document:{
   documentElement:{classList:{add(){}}},
   querySelector:()=>null,
   querySelectorAll:selector=>[{set textContent(text){nav.set(selector,text);},closest:()=>null}]
  },
  localStorage:{getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)},
  sessionStorage:{getItem:key=>session.get(key),setItem:(key,value)=>session.set(key,value)},
  fetch: async request => {
   assert.equal(request,'https://api.country.is/');
   return {ok:Boolean(country),json:async()=>({country})};
  }
 };
 vm.runInNewContext(preferencesSource,context);
 return context.window.CCCPreferences;
}

const netherlands = visitor({country:'NL'});
await new Promise(resolve=>setImmediate(resolve));
assert.equal(netherlands.state.uiLocale,'nl');
assert.equal(netherlands.state.marketplace,'nl');
assert.equal(nav.get('[data-i18n="navBooks"]'),'Boeken');
const authors = visitor({url:'https://example.test/authors.html'});
authors.localizeNavigation();
assert.equal(authors.state.uiLocale,'nl');
assert.equal(authors.state.marketplace,'nl');
assert.equal(nav.get('[data-i18n="navAuthors"]'),'Auteurs');

session.clear();
const italy = visitor({browserLanguage:'en-US',country:'IT'});
await new Promise(resolve=>setImmediate(resolve));
assert.equal(italy.state.uiLocale,'it');
assert.equal(italy.state.marketplace,'it');
italy.set('bookLanguage','en');
italy.set('marketplace','ca');
italy.set('uiLocale','fr');
const reloaded = visitor({country:'NL'});
assert.equal(reloaded.state.uiLocale,'fr');
assert.equal(reloaded.state.bookLanguage,'en');
assert.equal(reloaded.state.marketplace,'ca');
assert.equal(visitor({url:'https://example.test/?lang=it'}).state.uiLocale,'it');

stored.clear();
session.clear();
const abroad = visitor({browserLanguage:'sv-SE'});
await new Promise(resolve=>setImmediate(resolve));
assert.equal(abroad.state.uiLocale,'sv');
assert.equal(abroad.state.bookLanguage,'en');
assert.equal(abroad.state.marketplace,'se');

const pendingLookup = visitor({country:'NL'});
pendingLookup.set('uiLocale','it');
pendingLookup.set('marketplace','es');
await new Promise(resolve=>setImmediate(resolve));
assert.equal(pendingLookup.state.uiLocale,'it');
assert.equal(pendingLookup.state.marketplace,'es');
console.log('PASS: country sets language and marketplace, page navigation uses cached labels, and manual choices win.');

assert.equal(read('admin.html').replace('  <script src="catalog.js"></script>\n  <script src="purchase.js"></script>\n',''),baseline('admin.html'));
const catalogContext={window:{}};vm.runInNewContext(read('catalog.js'),catalogContext);
const catalog=catalogContext.window.CCCCatalog;
const alibi=catalog.books.find(b=>b.id==='alibi-for-two');
assert.deepEqual(JSON.parse(JSON.stringify(catalog.offers[alibi.id])),{it:'https://www.amazon.it/dp/B0HTYGJWXG'});
assert.equal(catalog.offer(alibi,'es').exact,false);assert.equal(catalog.offer(alibi,'es').url,'https://www.amazon.it/dp/B0HTYGJWXG');
assert(!catalog.isVisible(alibi,abroad.state.bookLanguage));
assert(catalog.isVisible(alibi,'it'));
const paws = catalog.books.find(book=>book.id==='innocent-paws');
assert.equal(catalog.editionLabel(paws,'it'),'In inglese');
assert.equal(catalog.offer(paws,'ca').exact,Boolean(catalog.offers[paws.id].ca));
const marketSource = read('script.js').match(/const AMAZON_MARKETS = \{[\s\S]*?\n\};/)[0];
const purchaseContext = {window:{CCCCatalog:catalog},URL,AMAZON_ICON_SVG:'',LULU_FULL_LOGO_SVG:''};
vm.runInNewContext(marketSource + '\n' + read('purchase.js'), purchaseContext);
const markets = vm.runInNewContext('AMAZON_MARKETS',purchaseContext);
const purchase = purchaseContext.window.CCCPurchase;
for (const book of catalog.books) {
 for (const [market, info] of Object.entries(markets)) {
  const markup = purchase.renderOffers(book,market,'it');
  const target = new URL(markup.match(/class="btn-buy btn-buy-amazon" href="([^"]+)"/)[1]);
  assert.equal(target.hostname,'www.' + info.domain);
  const directUrl = catalog.offers[book.id][market];
  if (directUrl) assert.equal(target.href,directUrl);
  else {
   assert.equal(target.pathname,'/s');
   assert.equal(target.searchParams.get('k'),book.title + ' ' + book.author);
   assert(markup.includes('Cerca su'));
  }
  const luluUrl = catalog.offer(book,market).lulu;
  if (luluUrl) assert(markup.includes(`class="btn-buy btn-buy-lulu" href="${luluUrl.replaceAll('&','&amp;')}"`));
  else assert(markup.includes('class="btn-buy btn-buy-lulu" disabled'));
 }
}
console.log('PASS: every edition has an active link on every selected Amazon marketplace.');
for(const book of catalog.books){assert(catalog.offer(book,'us').url,book.id);for(const field of ['cover','samplePdf'])if(book[field])assert(fs.existsSync(book[field]),book[field]);for(const file of [...(book.preview||[]),...(book.colored||[])])assert(fs.existsSync(file),file);}
assert.equal(catalog.books.filter(b=>catalog.offer(b,'it').lulu).length,3);
for(const page of ['index.html','authors.html','fan-videos.html','admin.html'])assert(read(page).indexOf('catalog.js')<read(page).indexOf('src="script.js'));
console.log('PASS: verified offers, Alibi Italian-only destination, original Lulu offers and all catalog assets.');
const route=JSON.parse(read('alibi-per-due/config/permanent-routes.json')).editions.it;
for(const p of ['index.html','script.js','catalog.js','purchase.js','studio.js','preferences.js']) {assert(!read(p).includes(route.code));assert(!read(p).includes('/alibi-per-due/'));}
console.log('PASS: existing books, email handler, TikTok upload/import/auth, all QR files and independent preferences.');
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
assert.equal(vm.runInNewContext('getResolvedPlannerId("de")',heroCtx),'i-cant-remember-jack-shit');
assert(vm.runInNewContext('getOrderForLocale("de").includes("02-lucas-agenda")',heroCtx));
assert(vm.runInNewContext('resolveSlide("02-lucas-agenda","de").desktopAsset',heroCtx).includes('-en-desktop'));
heroCtx.window.CCCPreferences.state.bookLanguage='it';
assert(vm.runInNewContext('resolveSlide("02-lucas-agenda","fr").desktopAsset',heroCtx).endsWith('02-lucas-agenda-fr-desktop.webp'));
assert(!read('index.html').includes('data-home-filter="isaac'));assert(!read('studio.js').includes('Pixel art · Lucia'));
console.log('PASS: hero uses the site language for the planner, independently of marketplace; category entrances use book types.');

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
