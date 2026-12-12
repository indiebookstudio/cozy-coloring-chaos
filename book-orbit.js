(() => {
  const host = document.getElementById('storefront-orbit');
  const root = host.shadowRoot;
  const experience = root.querySelector('.orbit-experience');
  const get = id => root.getElementById(id);
  const stage = get('stage');
  const dialog = get('detail');
  const readingBook = get('reading-book');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = new Map([
    ['alibi-for-two', '#7b2832'], ['cozy-terror', '#40324a'], ['the-cyberpunk-pixel-show', '#164f60'],
    ['innocent-paws', '#766447'], ['non-mi-ricordo-mai-un-cazzo', '#443d65'], ['cozy-and-doomed', '#392b4a'],
    ['homer-in-circles', '#a04d31'], ['crazy-cozy', '#624278'], ['the-horror-pixel-show', '#573039'],
    ['non-rompetemi-i-coglioni', '#654237'], ['impossible-worlds', '#31595c'], ['killer-paws', '#6d3444']
  ]);
  const categories = {
    'bold-and-easy': 'Bold & Easy', 'pixel-art': 'Pixel Art', planners: '', reading: ''
  };
  const words = {
    it: ['Il lato <em>cozy</em><br> del <em>caos.</em>', 'Colora, pianifica o risolvi un mistero.', 'Esplora i libri', 'Torna all’orbita', 'Agende', 'Libri-gioco', 'Orbita', 'Griglia', 'Nessun libro trovato.', 'Chiudi', 'Apri copertina', 'Chiudi copertina', 'Sfoglia', 'Vedi il libro', 'Libro precedente', 'Libro successivo'],
    en: ['The <em>cozy</em> side<br> of <em>chaos.</em>', 'Color, plan, or solve a mystery.', 'Explore books', 'Back to orbit', 'Planners', 'Gamebooks', 'Orbit', 'Grid', 'No books found.', 'Close', 'Open cover', 'Close cover', 'Preview', 'View book', 'Previous book', 'Next book'],
    fr: ['Le côté <em>cosy</em><br> du <em>chaos.</em>', 'Coloriez, planifiez ou résolvez un mystère.', 'Explorer les livres', 'Retour à l’orbite', 'Agendas', 'Livres-jeux', 'Orbite', 'Grille', 'Aucun livre trouvé.', 'Fermer', 'Ouvrir la couverture', 'Fermer la couverture', 'Feuilleter', 'Voir le livre', 'Livre précédent', 'Livre suivant'],
    es: ['El lado <em>cozy</em><br> del <em>caos.</em>', 'Colorea, planifica o resuelve un misterio.', 'Explorar libros', 'Volver a la órbita', 'Agendas', 'Libros-juego', 'Órbita', 'Cuadrícula', 'No se encontraron libros.', 'Cerrar', 'Abrir portada', 'Cerrar portada', 'Hojear', 'Ver el libro', 'Libro anterior', 'Libro siguiente'],
    de: ['Die <em>gemütliche</em><br> Seite des <em>Chaos.</em>', 'Male aus, plane oder löse ein Rätsel.', 'Bücher entdecken', 'Zurück zur Umlaufbahn', 'Planer', 'Spielbücher', 'Umlaufbahn', 'Raster', 'Keine Bücher gefunden.', 'Schließen', 'Umschlag öffnen', 'Umschlag schließen', 'Leseprobe', 'Zum Buch', 'Vorheriges Buch', 'Nächstes Buch'],
    nl: ['De <em>knusse</em> kant<br> van <em>chaos.</em>', 'Kleur, plan of los een mysterie op.', 'Ontdek de boeken', 'Terug naar de baan', 'Planners', 'Spelboeken', 'Baan', 'Raster', 'Geen boeken gevonden.', 'Sluiten', 'Omslag openen', 'Omslag sluiten', 'Inkijken', 'Bekijk het boek', 'Vorig boek', 'Volgend boek'],
    pl: ['<em>Przytulna</em> strona<br> <em>chaosu.</em>', 'Koloruj, planuj lub rozwiąż zagadkę.', 'Odkryj książki', 'Powrót na orbitę', 'Planery', 'Gry książkowe', 'Orbita', 'Siatka', 'Nie znaleziono książek.', 'Zamknij', 'Otwórz okładkę', 'Zamknij okładkę', 'Zajrzyj do środka', 'Zobacz książkę', 'Poprzednia książka', 'Następna książka'],
    sv: ['Den <em>mysiga</em> sidan<br> av <em>kaos.</em>', 'Färglägg, planera eller lös ett mysterium.', 'Upptäck böckerna', 'Tillbaka till omloppsbanan', 'Kalendrar', 'Spelböcker', 'Omloppsbana', 'Rutnät', 'Inga böcker hittades.', 'Stäng', 'Öppna omslaget', 'Stäng omslaget', 'Bläddra', 'Visa boken', 'Föregående bok', 'Nästa bok'],
    ja: ['<em>カオス</em>の中の<br> <em>くつろぎ。</em>', '塗り絵を楽しむ、予定を立てる、謎を解く。', '本を探す', '軌道に戻る', '手帳', 'ゲームブック', '軌道', '一覧', '本が見つかりませんでした。', '閉じる', '表紙を開く', '表紙を閉じる', '試し読み', '本を見る', '前の本', '次の本']
  };
  let copy;
  const copyKeys = ['headline', 'intro', 'explore', 'return', 'planners', 'games',
    'orbit', 'grid', 'empty', 'close', 'openCover', 'closeCover', 'preview', 'view',
    'previous', 'next'];
  function currentCopy(locale) {
    return Object.fromEntries(copyKeys.map((key, index) => [key, (words[locale] || words.en)[index]]));
  }
  function categoryLabel(category) {
    return ({ planners: copy.planners, reading: copy.games })[category] || categories[category];
  }
  let locale = window.CCCPreferences?.state.uiLocale || document.documentElement.lang;
  copy = currentCopy(locale);
  const tilts = [-15, 11, -9, 14, -12, 9, -15, 11, -7, 15, -12, 7];
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const axes = {
    x: [125, 19], y: [125, 19], z: [145, 20], rx: [155, 19], ry: [155, 19],
    rz: [120, 17], scale: [160, 20], opacity: [100, 19], open: [120, 19]
  };
  const axisNames = Object.keys(axes);
  const books = window.CCCCatalog.books.map((entry, index) => {
    const cloth = colors.get(entry.id) || colors.get(window.CCCCatalog.editions(entry)[0].id) || '#654752';
    const category = entry.category === 'notebooks' ? 'planners'
      : entry.category === 'humour' ? 'bold-and-easy' : entry.category;
    const book = {
      ...entry, category, cloth, index, tilt: tilts[index % tilts.length],
      image: window.CCCCatalog.coverImage(entry),
      ratio: ['planners', 'reading'].includes(category) ? 1.48 : 1.04,
      position: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: .18, opacity: 0, open: 0 },
      velocity: Object.fromEntries(axisNames.map(axis => [axis, 0]))
    };
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'book';
    button.setAttribute('aria-label', book.title + ', ' + book.author);
    const volume = makeVolume(book);
    volume.querySelector('img').addEventListener('load', event => {
      const { naturalWidth, naturalHeight } = event.target;
      book.ratio = naturalHeight / naturalWidth;
      resize();
    });
    button.append(volume);
    button.addEventListener('click', event => {
      if (event.detail === 0) openBook(book);
    });
    stage.append(button);
    book.button = button;
    book.volume = volume;
    return book;
  });
  const filterButtons = Object.entries(categories).map(([category, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.category = category;
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      activeCategory = activeCategory === category ? '' : category;
      filterBooks();
    });
    get('filters').append(button);
    return button;
  });

  let active = books;
  let activeCategory = '';
  let layout = 'orbit';
  let hovered = null;
  let drag = null;
  let selected = null;
  let detailSequence = [];
  let previousFocus = null;
  let width, height, mobile, orbit, orbitLength;
  let phase = 0.045;
  let spin = 0;
  let pointer = null;
  let started = performance.now();
  let lastFrame = started;
  let turnTimer;
  let frame;

  function makeVolume(book) {
    const volume = get('book-template').content.firstElementChild.cloneNode(true);
    volume.style.setProperty('--cloth', book.cloth);
    volume.querySelector('img').src = book.image;
    const page = volume.querySelector('.book-page');
    page.querySelector('span').textContent = categoryLabel(book.category);
    page.querySelector('strong').textContent = book.title;
    page.querySelector('small').textContent = book.author;
    return volume;
  }

  function sizeVolume(element, w, h) {
    element.style.setProperty('--w', w + 'px');
    element.style.setProperty('--h', h + 'px');
    element.style.setProperty('--d', Math.max(w * .087, 5) + 'px');
  }

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    mobile = width <= 700;
    const baseHeight = mobile ? clamp(height * .135, 47, 85) : clamp(Math.min(width * .137, height * .255), 75, 186);
    for (const book of books) {
      book.h = baseHeight * (book.ratio > 1.26 ? 1.08 : .96);
      book.w = Math.min(book.h / book.ratio, baseHeight * 1.04);
      book.h = book.w * book.ratio;
      sizeVolume(book.button, book.w, book.h);
    }
    const rx = width / 2 - (mobile ? baseHeight * .42 + 7 : baseHeight * .64 + 20);
    const ry = height / 2 - (mobile ? baseHeight * .56 + 8 : baseHeight * .62 + 10);
    orbitLength = 0;
    orbit = Array.from({ length: 721 }, (_, i) => {
      const theta = i / 720 * 2 * Math.PI;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      return { x: rx * Math.sign(cos) * Math.abs(cos) ** .48, y: ry * Math.sign(sin) * Math.abs(sin) ** .48, length: 0 };
    });
    for (let i = 1; i < orbit.length; i++) {
      orbitLength += Math.hypot(orbit[i].x - orbit[i - 1].x, orbit[i].y - orbit[i - 1].y);
      orbit[i].length = orbitLength;
    }
    if (selected) sizeReadingBook();
  }

  function pointAt(fraction) {
    const distance = ((fraction % 1 + 1) % 1) * orbitLength;
    let low = 1;
    let high = orbit.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (orbit[mid].length < distance) low = mid + 1;
      else high = mid;
    }
    const before = orbit[low - 1];
    const after = orbit[low];
    const t = (distance - before.length) / (after.length - before.length || 1);
    return { x: before.x + (after.x - before.x) * t, y: before.y + (after.y - before.y) * t };
  }

  function filterBooks() {
    const visibleIds = new Set(window.getCatalogHomeBooks(locale).map(book => book.id));
    if (activeCategory && !books.some(book => visibleIds.has(book.id) && book.category === activeCategory)) {
      activeCategory = '';
    }
    active = books.filter(book => visibleIds.has(book.id) && (!activeCategory || book.category === activeCategory));
    for (const book of books) {
      const visible = active.includes(book);
      book.button.disabled = !visible;
      book.button.toggleAttribute('inert', !visible);
      if (!visible && hovered === book) hovered = null;
    }
    for (const button of filterButtons) {
      button.hidden = !books.some(book => visibleIds.has(book.id) && book.category === button.dataset.category);
      button.setAttribute('aria-pressed', String(button.dataset.category === activeCategory));
    }
    get('empty').hidden = active.length > 0;
  }

  function setLayout(next) {
    if (layout === next) return;
    layout = next;
    experience.dataset.layout = next;
    get('layout-cta').firstChild.textContent = (layout === 'orbit' ? copy.explore : copy.return) + ' ';
    for (const button of root.querySelectorAll('.layout button')) {
      button.setAttribute('aria-pressed', String(button.dataset.layout === next));
    }
    for (const book of books) {
      book.velocity.z = book.index % 2 ? 110 : -80;
      book.velocity.rz = book.tilt * 3;
    }
  }

  function gridPosition(book, index) {
    const columns = Math.min(mobile ? 3 : 6, active.length);
    const rows = Math.ceil(active.length / columns);
    const row = Math.floor(index / columns);
    const count = Math.min(columns, active.length - row * columns);
    const top = mobile ? Math.max(118, height * .25) : Math.max(137, height * .32);
    const cellH = (height - top - 12) / rows;
    const cellW = Math.min(width * (mobile ? .90 : .84) / columns, mobile ? 118 : 179);
    return {
      x: width / 2 + (index % columns - (count - 1) / 2) * cellW,
      y: top + (row + .5) * cellH,
      scale: Math.min(1.05, cellH * .84 / book.h, cellW * .79 / book.w)
    };
  }

  function targetFor(book, index, seconds) {
    const target = { x: width / 2, y: height / 2, z: 0, rx: 0, ry: 0, rz: 0, scale: 1, opacity: 1, open: 0 };
    if (index < 0 && drag?.book !== book) {
      return { ...target, x: book.position.x, y: height + book.h, scale: .67, rz: book.tilt * 2, opacity: 0 };
    }
    if (!reducedMotion.matches && seconds < .14 + book.index * .055) {
      return { ...target, scale: .18, opacity: 0 };
    }
    if (drag?.book === book && drag.moved) {
      return {
        ...target, x: drag.x - drag.offsetX, y: drag.y - drag.offsetY, z: 95,
        rx: clamp(-drag.vy / 55, -18, 18), ry: clamp(drag.vx / 55, -18, 18),
        rz: book.tilt * .5 + clamp(drag.vx / 54, -24, 24), scale: 1.07
      };
    }
    if (layout === 'grid') {
      Object.assign(target, gridPosition(book, index));
      target.rz = book.tilt * .14;
    } else {
      const point = pointAt(phase + index / active.length);
      const mx = pointer ? (pointer.x / width - .5) : 0;
      const my = pointer ? (pointer.y / height - .5) : 0;
      const wave = reducedMotion.matches ? 0 : Math.sin(seconds * 1.45 + book.index * 1.8);
      target.x += point.x - mx * 16;
      const center = clamp(1 - Math.abs(point.x) / (width * .37), 0, 1);
      target.y += point.y + Math.sign(point.y) * center * (mobile ? 3 : 21) + wave * 4 - my * 10;
      target.scale = 1 - center * (mobile ? .14 : .26);
      target.rz = book.tilt + wave * 2.7;
      target.rx = 6 - my * 16;
      target.ry = -point.x / width * 19 + mx * 18;
      target.z = mobile ? 0 : 4 + point.y / height * 24;
    }
    if (hovered === book && !drag && !reducedMotion.matches) {
      target.z += 38;
      target.scale *= 1.06;
      target.rz *= .53;
      target.open = -8;
    }
    return target;
  }

  function animate(now) {
    const dt = Math.min(.032, (now - lastFrame) / 1000);
    lastFrame = now;
    const seconds = (now - started) / 1000;
    if (layout === 'orbit' && !drag && !dialog.open && !reducedMotion.matches) {
      phase += (spin + (hovered ? 0 : .010)) * dt;
      spin *= Math.exp(-dt * 4.5);
    }
    for (const book of books) {
      const target = targetFor(book, active.indexOf(book), seconds);
      const p = book.position;
      const v = book.velocity;
      if (reducedMotion.matches || drag?.book === book && drag.moved) {
        Object.assign(p, target);
      } else {
        const step = dt / 4;
        for (let i = 0; i < 4; i++) {
          for (const axis of axisNames) {
            const [k, friction] = axes[axis];
            v[axis] += ((target[axis] - p[axis]) * k - v[axis] * friction) * step;
            p[axis] += v[axis] * step;
          }
        }
      }
      const { x, y, z, rx, ry, rz, scale, opacity, open } = p;
      book.button.style.transform = 'translate3d(' + (x - book.w / 2) + 'px,' + (y - book.h / 2) + 'px,' + z +
        'px) rotateZ(' + rz + 'deg) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) scale(' + scale + ')';
      book.button.style.zIndex = String(Math.round(z + 150));
      book.button.style.opacity = String(clamp(opacity, 0, 1));
      book.button.style.visibility = opacity < .012 ? 'hidden' : 'visible';
      book.volume.style.setProperty('--open', open + 'deg');
    }
    frame = requestAnimationFrame(animate);
  }

  function coordinates(event) {
    const bounds = stage.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  stage.addEventListener('pointerover', event => {
    if (event.pointerType === 'mouse') hovered = books.find(book => book.button === event.target.closest('.book')) ?? null;
  });
  stage.addEventListener('pointerleave', () => { pointer = null; hovered = null; });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    const book = books.find(item => item.button === event.target.closest('.book'));
    if (!book && layout !== 'orbit') return;
    const { x, y } = coordinates(event);
    drag = {
      id: event.pointerId, book, x, y, startX: x, startY: y, at: event.timeStamp, vx: 0, vy: 0,
      offsetX: book ? x - book.position.x : 0, offsetY: book ? y - book.position.y : 0, moved: false
    };
    if (book) book.button.focus({ preventScroll: true });
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    pointer = coordinates(event);
    if (!drag || drag.id !== event.pointerId) return;
    const dx = pointer.x - drag.x;
    const dy = pointer.y - drag.y;
    const dt = Math.max(.008, (event.timeStamp - drag.at) / 1000);
    drag.vx = drag.vx * .35 + dx / dt * .65;
    drag.vy = drag.vy * .35 + dy / dt * .65;
    drag.moved ||= Math.hypot(pointer.x - drag.startX, pointer.y - drag.startY) > 6;
    if (!drag.book && drag.moved) phase += dx / width * .88;
    Object.assign(drag, pointer, { at: event.timeStamp });
  });
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const { book, moved, vx, vy, at } = drag;
    drag = null;
    if (event.type !== 'pointerup') return;
    if (book && !moved) {
      openBook(book);
    } else if (book && !reducedMotion.matches) {
      const fresh = event.timeStamp - at < 90;
      book.velocity.x = fresh ? clamp(vx * .88, -1450, 1450) : 0;
      book.velocity.y = fresh ? clamp(vy * .88, -1450, 1450) : 0;
      book.velocity.rz = clamp(book.velocity.x * .15, -160, 160);
    } else if (!book && moved && !reducedMotion.matches) {
      spin += clamp(vx / width, -2, 2);
    }
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);

  function sizeReadingBook() {
    const bookH = Math.min(innerHeight * (mobile ? .23 : .45), mobile ? 210 : 365);
    const bookW = Math.min(bookH / selected.ratio, width * (mobile ? .36 : .205));
    sizeVolume(readingBook, bookW, bookW * selected.ratio);
  }
  function turnCover(open) {
    readingBook.classList.toggle('is-open', open);
    get('turn-cover').textContent = open ? copy.closeCover : copy.openCover;
    get('turn-cover').setAttribute('aria-pressed', String(open));
  }
  function openBook(book) {
    if (!dialog.open) {
      previousFocus = root.activeElement;
      detailSequence = active.slice();
      dialog.showModal();
    }
    selected = book;
    hovered = null;
    clearTimeout(turnTimer);
    turnCover(false);
    readingBook.replaceChildren(makeVolume(book));
    sizeReadingBook();
    get('detail-title').textContent = book.title;
    get('detail-author').textContent = book.author;
    const language = new Intl.DisplayNames([locale], {type: 'language'}).of(book.langCode);
    get('detail-category').textContent = categoryLabel(book.category) + ' · ' + language;
    get('detail-cover').src = book.image;
    get('sample').hidden = !book.preview?.length;
    get('previous').disabled = detailSequence.length < 2;
    get('next').disabled = detailSequence.length < 2;
    if (reducedMotion.matches) turnCover(true);
    else turnTimer = setTimeout(() => turnCover(true), 390);
  }

  function stepBook(step) {
    const length = detailSequence.length;
    if (length < 2) return;
    openBook(detailSequence[(detailSequence.indexOf(selected) + step + length) % length]);
  }
  function showInStore(open) {
    const id = selected.id;
    dialog.close();
    open(id);
  }
  get('sample').addEventListener('click', () => showInStore(id => window.openSampleModal(id)));
  get('book-card').addEventListener('click', () => showInStore(id => window.scrollToBookCard(id)));
  get('close').addEventListener('click', () => dialog.close());
  get('turn-cover').addEventListener('click', () => {
    clearTimeout(turnTimer);
    turnCover(!readingBook.classList.contains('is-open'));
  });
  get('previous').addEventListener('click', () => stepBook(-1));
  get('next').addEventListener('click', () => stepBook(1));
  dialog.addEventListener('close', () => {
    clearTimeout(turnTimer);
    selected = null;
    if (document.activeElement && ![document.body, host].includes(document.activeElement)) return;
    const fallback = root.querySelector('.layout [aria-pressed="true"]');
    (previousFocus?.isConnected && !previousFocus.disabled ? previousFocus : fallback).focus({preventScroll: true});
  });
  root.addEventListener('keydown', event => {
    if (dialog.open) {
      if (event.key === 'ArrowLeft') stepBook(-1);
      if (event.key === 'ArrowRight') stepBook(1);
      return;
    }
  });
  get('layout-cta').addEventListener('click', () => setLayout(layout === 'orbit' ? 'grid' : 'orbit'));
  for (const button of root.querySelectorAll('.layout button')) {
    button.addEventListener('click', () => setLayout(button.dataset.layout));
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  for (const book of books) {
    book.position.x = width / 2;
    book.position.y = height / 2;
  }
  function localize(nextLocale) {
    locale = nextLocale;
    copy = currentCopy(locale);
    get('headline').innerHTML = copy.headline;
    get('headline').nextElementSibling.textContent = copy.intro;
    get('layout-cta').firstChild.textContent = (layout === 'orbit' ? copy.explore : copy.return) + ' ';
    get('empty').textContent = copy.empty;
    get('close').setAttribute('aria-label', copy.close);
    get('previous').setAttribute('aria-label', copy.previous);
    get('next').setAttribute('aria-label', copy.next);
    get('sample').textContent = copy.preview;
    get('book-card').firstChild.textContent = copy.view + ' ';
    for (const button of root.querySelectorAll('.layout button')) button.textContent = copy[button.dataset.layout];
    for (const button of filterButtons) button.textContent = categoryLabel(button.dataset.category);
    for (const book of books) book.volume.querySelector('.book-page span').textContent = categoryLabel(book.category);
    filterBooks();
  }
  localize(locale);
  window.CCCPreferences?.subscribe(({ uiLocale }) => {
    if (uiLocale === locale) return;
    queueMicrotask(() => {
      if (dialog.open) dialog.close();
      localize(uiLocale);
    });
  });
  document.addEventListener('ccc:catalog-edition', filterBooks);
  frame = requestAnimationFrame(animate);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !frame) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(animate);
    } else if (!entry.isIntersecting && frame) {
      cancelAnimationFrame(frame);
      frame = undefined;
    }
  }).observe(host);

})();
