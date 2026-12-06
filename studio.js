/* Public editorial shell. The sample delivery service remains unchanged. */
(() => {
  const copy = {
  "it": [
    "",
    "Libri da colorare, quaderni e libri-gioco.",
    "Esplora la collezione →",
    "IN PRIMO PIANO · EDIZIONE ITALIANA",
    "10 casi investigativi da risolvere in coppia.",
    "Quaderni e agende",
    "Senza date, da iniziare quando vuoi.",
    "Libri e libri-gioco",
    "Indagini e giochi da condividere.",
    "LA COLLEZIONE",
    "Il catalogo.",
    "Sfoglia gli interni, scopri le edizioni e scegli dove acquistare.",
    "Lingua dei libri",
    "Marketplace Amazon",
    "Le due scelte sono indipendenti dalla lingua del sito."
  ],
  "en": [
    "",
    "Coloring books, notebooks and gamebooks.",
    "Explore the collection →",
    "IN THE SPOTLIGHT · ITALIAN EDITION",
    "10 mystery cases to solve as a couple.",
    "Notebooks & planners",
    "Undated, ready whenever you are.",
    "Stories & gamebooks",
    "Investigations and games to share.",
    "THE COLLECTION",
    "The catalog.",
    "Explore the pages, discover editions and choose your bookstore.",
    "Book language",
    "Amazon marketplace",
    "Both choices are independent of the website language."
  ],
  "de": [
    "",
    "Malbücher, Notizbücher und Spielbücher.",
    "Kollektion entdecken →",
    "IM FOKUS · ITALIENISCHE AUSGABE",
    "10 Kriminalfälle für zwei Personen.",
    "Notizbücher & Planer",
    "Undatiert, jederzeit beginnen.",
    "Geschichten & Spielbücher",
    "Gemeinsam ermitteln und spielen.",
    "DIE KOLLEKTION",
    "Der Katalog.",
    "Seiten ansehen, Ausgaben entdecken und Buchhandlung wählen.",
    "Buchsprache",
    "Amazon-Marktplatz",
    "Beide Einstellungen sind unabhängig von der Website-Sprache."
  ],
  "fr": [
    "",
    "Livres de coloriage, carnets et livres-jeux.",
    "Explorer la collection →",
    "À LA UNE · ÉDITION ITALIENNE",
    "10 enquêtes à résoudre à deux.",
    "Carnets et agendas",
    "Non datés, à commencer à tout moment.",
    "Histoires et livres-jeux",
    "Des enquêtes et des jeux à partager.",
    "LA COLLECTION",
    "Le catalogue.",
    "Découvrez les pages, les éditions et les librairies.",
    "Langue des livres",
    "Boutique Amazon",
    "Ces choix sont indépendants de la langue du site."
  ],
  "es": [
    "",
    "Libros para colorear, cuadernos y libros-juego.",
    "Explorar la colección →",
    "DESTACADO · EDICIÓN ITALIANA",
    "10 casos de investigación para resolver en pareja.",
    "Cuadernos y agendas",
    "Sin fechas, para empezar cuando quieras.",
    "Historias y libros-juego",
    "Investigaciones y juegos para compartir.",
    "LA COLECCIÓN",
    "El catálogo.",
    "Descubre las páginas, las ediciones y dónde comprar.",
    "Idioma de los libros",
    "Tienda Amazon",
    "Ambas opciones son independientes del idioma del sitio."
  ],
  "nl": [
    "",
    "Kleurboeken, notitieboeken en spelboeken.",
    "Bekijk de collectie →",
    "UITGELICHT · ITALIAANSE EDITIE",
    "10 mysteries om samen op te lossen.",
    "Notitieboeken & planners",
    "Ongedateerd, begin wanneer je wilt.",
    "Verhalen & spelboeken",
    "Samen onderzoeken en spelen.",
    "DE COLLECTIE",
    "De catalogus.",
    "Bekijk de pagina’s, edities en winkels.",
    "Boektaal",
    "Amazon-winkel",
    "Beide keuzes staan los van de taal van de website."
  ],
  "pl": [
    "",
    "Kolorowanki, notesy i gry książkowe.",
    "Odkryj kolekcję →",
    "POLECAMY · WYDANIE WŁOSKIE",
    "10 spraw kryminalnych do rozwiązania we dwoje.",
    "Notesy i planery",
    "Bez dat, zacznij w dowolnym momencie.",
    "Opowieści i gry książkowe",
    "Śledztwa i gry do wspólnej zabawy.",
    "KOLEKCJA",
    "Katalog.",
    "Poznaj wnętrza, wydania i księgarnie.",
    "Język książek",
    "Sklep Amazon",
    "Oba wybory są niezależne od języka strony."
  ],
  "sv": [
    "",
    "Målarböcker, anteckningsböcker och spelböcker.",
    "Utforska samlingen →",
    "I FOKUS · ITALIENSK UTGÅVA",
    "10 kriminalfall att lösa tillsammans.",
    "Anteckningsböcker & kalendrar",
    "Odaterade, börja när du vill.",
    "Berättelser & spelböcker",
    "Utredningar och spel att dela.",
    "SAMLINGEN",
    "Katalogen.",
    "Se sidorna, utgåvorna och butikerna.",
    "Böckernas språk",
    "Amazon-butik",
    "Båda valen är oberoende av webbplatsens språk."
  ],
  "ja": [
    "",
    "塗り絵、ノート、ゲームブック。",
    "コレクションを見る →",
    "注目の一冊 · イタリア語版",
    "二人で解く10の事件。",
    "ノートと手帳",
    "日付なし、いつでも使い始められます。",
    "物語とゲームブック",
    "一緒に楽しむ捜査とゲーム。",
    "コレクション",
    "カタログ。",
    "中身と各言語の版を確認して、購入先を選べます。",
    "本の言語",
    "Amazonストア",
    "サイトの言語とは別々に選択できます。"
  ]
};
  const keys=["eyebrow", "intro", "explore", "newBook", "alibiLine", "planners", "plannersNote", "reading", "readingNote", "catalogEyebrow", "catalog", "catalogNote", "editionLabel", "marketLabel", "independent"];
  function refresh() {
    const pref = window.CCCPreferences.state;
    const words = copy[pref.uiLocale] || copy.en;
    const types={it:['Libri da colorare','Linee semplici, pixel art e umorismo.'],en:['Coloring books','Bold lines, pixel art and humor.'],de:['Malbücher','Klare Linien, Pixelkunst und Humor.'],fr:['Livres de coloriage','Traits simples, pixel art et humour.'],es:['Libros para colorear','Líneas sencillas, pixel art y humor.'],nl:['Kleurboeken','Duidelijke lijnen, pixelkunst en humor.'],pl:['Kolorowanki','Proste linie, pixel art i humor.'],sv:['Målarböcker','Tydliga linjer, pixelkonst och humor.'],ja:['塗り絵の本','太い線、ピクセルアートとユーモア。']};
    document.querySelectorAll('[data-studio]').forEach(el => {if(el.dataset.studio==='illustratedCollection'){el.textContent=types[pref.uiLocale][0];return;} if(el.dataset.studio==='pixelCollection'){el.textContent=({it:'Pixel art e color by number',en:'Pixel art & color by number',fr:'Pixel art et coloriage numéroté',es:'Pixel art y colorear por números',de:'Pixelkunst & Malen nach Zahlen',nl:'Pixelkunst & kleuren op nummer',pl:'Pixel art i kolorowanie po numerach',sv:'Pixelkonst & måla efter nummer',ja:'ピクセルアートと数字塗り絵'})[pref.uiLocale];return;} el.textContent=el.dataset.studio==='coloring' ? types[pref.uiLocale][0] : el.dataset.studio==='coloringNote' ? types[pref.uiLocale][1] : words[keys.indexOf(el.dataset.studio)] || '';});
    const internationalNote={it:'I libri da colorare internazionali sono sempre visibili.',en:'International coloring books are always shown.',de:'Internationale Malbücher werden immer angezeigt.',fr:'Les livres de coloriage internationaux restent toujours visibles.',es:'Los libros para colorear internacionales se muestran siempre.',nl:'Internationale kleurboeken zijn altijd zichtbaar.',pl:'Międzynarodowe kolorowanki są zawsze widoczne.',sv:'Internationella målarböcker visas alltid.',ja:'国際版の塗り絵の本は常に表示されます。'};
    document.querySelectorAll('[data-studio="independent"]').forEach(el=>el.textContent+=' '+internationalNote[pref.uiLocale]);
    const edition=document.getElementById('edition-choice'); if(edition) {edition.value=pref.bookLanguage;edition.options[0].textContent=({it:'Tutte le lingue',en:'All languages',de:'Alle Sprachen',fr:'Toutes les langues',es:'Todos los idiomas',nl:'Alle talen',pl:'Wszystkie języki',sv:'Alla språk',ja:'すべての言語'})[pref.uiLocale];}
    const market=document.getElementById('market-choice'); if(market) market.value=pref.marketplace;
    document.querySelectorAll('.brand-subtitle').forEach(el => el.textContent=words[0]);
    const title=document.querySelector('title'); if(location.pathname.endsWith('/') || location.pathname.endsWith('index.html')) title.textContent='Cozy Coloring Chaos | '+words[keys.indexOf('catalogEyebrow')];
  }
  function start() {
    const simulation = new URL(location.href).searchParams.get('simulateSample');
    if (['localhost','127.0.0.1'].includes(location.hostname) && ['success','error'].includes(simulation)) {
      EMAIL_CONFIG.apiEndpoint = '/__preview/sample?result=' + simulation;
      const notice = document.createElement('p');
      notice.className = 'preview-notice'; notice.setAttribute('role','status');
      notice.textContent = 'TEST LOCALE — Invio email simulato. Nessuna email reale viene spedita.';
      document.body.prepend(notice);
    }
    const market=document.getElementById('market-choice');
    if(market) {
      for(const [key,info] of Object.entries(AMAZON_MARKETS)) market.add(new Option(info.name,key));
      market.addEventListener('change',()=>window.CCCPreferences.set('marketplace',market.value));
      document.getElementById('edition-choice').addEventListener('change',e=>window.CCCPreferences.set('bookLanguage',e.target.value));
    }
    document.querySelectorAll('[data-home-filter]').forEach(a=>a.addEventListener('click',()=>{
      // Keep explicitly selected edition language and store during collection navigation.
      currentSearchQuery=''; const search=document.getElementById('book-search-input'); if(search) search.value='';
      setBookFilter(a.dataset.homeFilter);
    }));
    window.CCCPreferences.subscribe(()=>{refresh();if(typeof updateCampaignTranslations==='function') updateCampaignTranslations(window.CCCPreferences.state.uiLocale);}); refresh();
    document.querySelectorAll('[data-book-detail]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();openSampleModal(link.dataset.bookDetail,'preview');}));
    const hash=location.hash; if(hash.startsWith('#card-')) requestAnimationFrame(()=>{const card=document.getElementById(hash.slice(1));if(card)card.scrollIntoView();else {const book=window.BOOKS.find(b=>b.id===hash.slice(6));if(book)openSampleModal(book.id,'preview');}});
    // Focus containment applies to existing dialogs, without changing submission handlers.
    let outsideOpener=null;
    const rememberOpener=e=>{if(!e.target.closest('[role="dialog"]')) outsideOpener=e.target.closest('button,a,[role="button"]') || document.activeElement;};
    document.addEventListener('click',rememberOpener,true);
    document.addEventListener('keydown',rememberOpener,true);
    for(const id of ['sample-modal','free-sample-modal','fan-video-modal']) {
      let previous=null;
      const modal=document.getElementById(id); if(!modal) continue;
      const observer=new MutationObserver(()=>{
        const open=modal.classList.contains('open') || modal.classList.contains('active');
        if(open && !modal.dataset.focusManaged) {previous=modal.contains(document.activeElement)?outsideOpener:document.activeElement;modal.dataset.focusManaged='true';modal.querySelector('button:not([disabled]),input')?.focus();}
        else if(!open && modal.dataset.focusManaged) {delete modal.dataset.focusManaged;previous?.focus();}
      });observer.observe(modal,{attributes:true,attributeFilter:['class']});
      modal.addEventListener('keydown',e=>{
        if(e.key!=='Tab') return;
        const list=[...modal.querySelectorAll('button:not([disabled]),a[href],input,select,[tabindex="0"]')].filter(el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden');
        if(!list.length) return;
        const first=list[0],last=list.at(-1);
        if(e.shiftKey && document.activeElement===first) {e.preventDefault();last.focus();}
        if(!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus();}
      });
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);else start();
})();
