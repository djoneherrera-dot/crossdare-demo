// Cross Daré: abertura, arranco quadro a quadro, app conceito e efeitos.
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toque = matchMedia('(hover: none)').matches;
  const body = document.body;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- ABERTURA: rolagem travada até clicar na logo ---------- */
  const travar = e => { if (!body.classList.contains('entrou')) e.preventDefault(); };
  addEventListener('wheel', travar, { passive: false });
  addEventListener('touchmove', travar, { passive: false });
  addEventListener('keydown', e => {
    if (!body.classList.contains('entrou') && [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'End', 'Home'].includes(e.key) && e.target.id !== 'logo-entrar') e.preventDefault();
  });
  scrollTo(0, 0);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  let lenis = null;
  const entrar = () => {
    if (body.classList.contains('entrou')) return;
    body.classList.add('entrou');
    if (lenis) lenis.start();   // libera a rolagem suave (rodinha do mouse)
    $('#abertura').setAttribute('aria-hidden', 'true');
    setTimeout(() => { const v = $('.abertura-video'); v && v.pause(); }, 1300);
    const vi = $('.inicio-foto'); if (vi) { vi.preload = 'auto'; if (!calmo) vi.play().catch(() => {}); }
    carregarArranco();
    embaralhar($('.embaralha'));
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };
  $('#logo-entrar').addEventListener('click', entrar);
  // abertura: quando o kettlebell encosta no chão, zoom na logo, tela preta e o site entra sozinho
  const ve = $('.abertura-video'), ab = $('#abertura');
  // ponto da logo no vídeo (50% x 69,5%) convertido para a tela, para o zoom mirar nela
  function mirarLogo() {
    const W = innerWidth, H = innerHeight, vw = 960, vh = 540, esc = Math.max(W / vw, H / vh);
    ve.style.setProperty('--ox', `${W / 2 + (.503 - .5) * vw * esc}px`);
    ve.style.setProperty('--oy', `${H / 2 + (.73 - .5) * vh * esc}px`);
  }
  mirarLogo(); addEventListener('resize', mirarLogo);
  let pousou = false;
  const pousar = () => {
    if (pousou || body.classList.contains('entrou')) return;
    pousou = true;
    if (calmo) return entrar();
    ab.classList.add('zoom');
    setTimeout(entrar, 1450);
  };
  if (calmo) { ve.removeAttribute('autoplay'); ve.pause(); ve.poster = 'assets/entrada-fim.webp'; setTimeout(pousar, 1500); }
  else {
    ve.addEventListener('timeupdate', () => { if (ve.currentTime >= 1.15) pousar(); });   // instante em que o kettlebell toca o chão
    ve.addEventListener('ended', pousar);
    setTimeout(pousar, 4200);   // se o vídeo não tocar, entra mesmo assim
  }
  setTimeout(() => $('#logo-entrar').focus({ preventScroll: true }), 100);

  /* ---------- LETRAS: separa cada letra para os efeitos ---------- */
  function separar(el) {
    const andar = no => {
      if (no.nodeType === 3) {
        const frag = document.createDocumentFragment();
        no.textContent.split(/(\s+)/).forEach(pedaco => {
          if (!pedaco) return;
          if (/^\s+$/.test(pedaco)) return frag.append(' ');
          const palavra = document.createElement('span'); palavra.className = 'palavra';
          [...pedaco].forEach(c => { const l = document.createElement('span'); l.className = 'letra'; l.textContent = c; l.dataset.c = c; palavra.append(l); });
          frag.append(palavra);
        });
        no.replaceWith(frag);
      } else [...no.childNodes].forEach(andar);
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    [...el.childNodes].forEach(andar);
    $$('.palavra', el).forEach(p => p.setAttribute('aria-hidden', 'true'));
    el.classList.add('letras');
  }
  if (toque) separar($('.inicio h1')); else $$('.inicio h1, .inicio-sub, .vidro strong, .vidro span, .faixa-linha span, .titulo-secao, .fase, .app-texto h2, .app-texto p, .selo, .card h3, .card p, .consulte, .contato-titulo, .contato-sub, .contato-bloco h3, .contato-bloco p, .topo-nav a, .rodape p').forEach(separar);

  /* ---------- TÍTULO QUE EMBARALHA (efeito "Decrypted Text") ---------- */
  function embaralhar(h) {
    if (!h || calmo) return;
    const sorteio = 'ABCDEFGHIJKLMNOPRSTUVWXZ#%&';
    const ls = $$('.letra', h).filter(l => /[A-Za-zÀ-ú]/.test(l.dataset.c));
    let quadro = 0; const total = 30;
    const t = setInterval(() => {
      quadro++;
      ls.forEach((l, i) => { l.textContent = i < (quadro / total) * ls.length ? l.dataset.c : sorteio[Math.random() * sorteio.length | 0]; });
      if (quadro >= total) { ls.forEach(l => l.textContent = l.dataset.c); clearInterval(t); }
    }, 34);
  }

  /* ---------- LETRAS VERMELHAS PERTO DO MOUSE (efeito "Variable Proximity") ---------- */
  if (!toque) {
    const RAIO = 140;
    let alvo = null, letrasAlvo = [], mx = 0, my = 0, pedido = 0;
    const pintar = () => {
      pedido = 0;
      letrasAlvo.forEach(l => {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        l.style.setProperty('--t', Math.max(0, 1 - d / RAIO).toFixed(3));
      });
    };
    document.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      const el = e.target.closest && e.target.closest('.letras');
      if (el !== alvo) {
        letrasAlvo.forEach(l => l.style.setProperty('--t', 0));
        alvo = el; letrasAlvo = el ? $$('.letra', el) : [];
      }
      if (alvo && !pedido) pedido = requestAnimationFrame(pintar);
    }, { passive: true });
  }

  /* ---------- BOTÃO ÍMÃ (efeito "Magnet") ---------- */
  if (!toque && !calmo) $$('.ima').forEach(b => {
    const sp = $('span', b);
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${x * .25}px, ${y * .35}px)`;
      sp.style.transform = `translate(${x * .12}px, ${y * .15}px)`;
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; sp.style.transform = ''; b.style.transition = sp.style.transition = 'transform .5s cubic-bezier(.3,1.6,.5,1)'; });
    b.addEventListener('mouseenter', () => { b.style.transition = sp.style.transition = 'transform .1s'; });
  });

  /* ---------- LUZ QUE SEGUE O MOUSE NOS CARDS (efeito "Spotlight Card") ---------- */
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- ARRANCO QUADRO A QUADRO ---------- */
  const TOTAL = 96;
  const canvas = $('#arranco canvas'), ctx = canvas.getContext('2d');
  const quadros = new Array(TOTAL);
  const carregado = new Array(TOTAL).fill(false);
  let atual = 0;
  const carregar = i => new Promise(res => {
    const img = new Image();
    img.onload = () => { carregado[i] = true; quadros[i] = img; res(); };
    img.onerror = res;
    img.src = `assets/arranco/f${String(i + 1).padStart(3, '0')}.webp`;
  });
  let larguraCanvas = 0;
  function ajustarCanvas() {
    if (toque && larguraCanvas === innerWidth) return;
    larguraCanvas = innerWidth;
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, toque ? 1.5 : 2);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    desenhar(atual);
  }
  function desenhar(i) {
    let k = i;
    while (k > 0 && !carregado[k]) k--;                 // o mais próximo já carregado
    if (!carregado[k]) { k = carregado.findIndex(Boolean); if (k < 0) return; }
    const img = quadros[k], cw = canvas.width, ch = canvas.height;
    let s = Math.max(cw / img.width, ch / img.height);
    if (ch > cw) s = Math.min(s, (cw / img.width) * 2.1);  // celular: não corta o atleta
    const w = img.width * s, h = img.height * s;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - w) / 2 + (ch > cw ? w * .03 : 0), (ch - h) / 2, w, h);
  }
  // primeiro, último e um a cada 8; depois o resto
  const ordem = [...Array(TOTAL).keys()];
  const prioridade = ordem.filter(i => i % 8 === 0 || i === TOTAL - 1);
  const carregarArranco = () => Promise.all(prioridade.map(carregar)).then(() => {
    desenhar(atual);
    ordem.filter(i => !prioridade.includes(i)).reduce((p, i) => p.then(() => carregar(i)), Promise.resolve()).then(() => desenhar(atual));
  });
  addEventListener('resize', ajustarCanvas);
  ajustarCanvas();

  const fases = $$('.fase');
  const barraProg = $('.arranco-progresso span');
  let ultimoDesenho = -1;
  function progressoArranco(p) {
    atual = Math.min(TOTAL - 1, Math.max(0, Math.round(p * (TOTAL - 1))));
    if (atual !== ultimoDesenho || !carregado[atual]) { desenhar(atual); if (carregado[atual]) ultimoDesenho = atual; }
    fases.forEach(f => f.classList.toggle('ativa', p >= +f.dataset.de && p < +f.dataset.ate));
    if (barraProg) barraProg.style.transform = `scaleY(${p})`;
  }

  /* ---------- APP CONCEITO ---------- */
  const telas = $$('#app .tela'), textos = $$('#app .app-texto'), pontos = $$('.celular-pontos button'), chips = $$('.chip'), celular = $('.celular');
  if (chips[0]) chips[0].classList.add('ativo');
  let telaAtual = 0;
  function mostrarTela(i) {
    if (i === telaAtual) return;
    telaAtual = i;
    telas.forEach((t, n) => t.classList.toggle('ativa', n === i));
    textos.forEach((t, n) => t.classList.toggle('ativo', n === i));
    pontos.forEach((b, n) => { b.classList.toggle('ativo', n === i); b.setAttribute('aria-selected', n === i); });
    chips.forEach((c, n) => c.classList.toggle('ativo', n === i));
    if (!calmo) { celular.classList.remove('trocando'); void celular.offsetWidth; celular.classList.add('trocando'); }
  }
  // celular inclina seguindo o mouse
  if (!toque && !calmo) {
    const palco = $('.app-palco');
    palco.addEventListener('pointermove', e => {
      const r = palco.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      celular.style.transform = `perspective(900px) rotateY(${x * 18}deg) rotateX(${-y * 12}deg)`;
    });
    palco.addEventListener('pointerleave', () => { celular.style.transform = ''; });
  }
  const app = $('#app');
  pontos.forEach((b, n) => b.addEventListener('click', () => {
    if (calmo) return mostrarTela(n);
    const topo = app.offsetTop, faixa = app.offsetHeight - innerHeight;
    const y = topo + faixa * ((n + .5) / telas.length);
    lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' });
  }));

  // cronômetro de exemplo (AMRAP 12 min)
  let seg = 0, rodando = true;
  const num = $('.crono-num'), anel = $('.cronometro'), btn = $('.crono-btn');
  setInterval(() => {
    if (!rodando) return;
    seg = (seg + 1) % 720;
    num.textContent = `${String(seg / 60 | 0).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;
    anel.style.setProperty('--p', seg / 720);
  }, 1000);
  btn.addEventListener('click', () => { rodando = !rodando; btn.textContent = rodando ? 'Pausar' : 'Continuar'; });

  /* ---------- ROLAGEM ---------- */
  function progressoDe(el) {
    const r = el.getBoundingClientRect(), faixa = el.offsetHeight - innerHeight;
    return faixa > 0 ? Math.min(1, Math.max(0, -r.top / faixa)) : 0;
  }
  const arranco = $('#arranco');
  const perto = el => { const r = el.getBoundingClientRect(); return r.bottom > -innerHeight && r.top < innerHeight * 2; };
  let rolando = 0;
  function aoRolarAgora() {
    rolando = 0;
    if (calmo) return;
    if (perto(arranco)) progressoArranco(progressoDe(arranco));
    if (perto(app)) mostrarTela(Math.min(telas.length - 1, Math.floor(progressoDe(app) * telas.length)));
  }
  function aoRolar() { if (!rolando) rolando = requestAnimationFrame(aoRolarAgora); }
  if (calmo) { progressoArranco(1); fases.forEach(f => f.classList.add('ativa')); }

  // letreiro que corre com a velocidade da rolagem (efeito "Scroll Velocity")
  const linhas = $$('.faixa-linha').map(el => ({ el, dir: +el.dataset.vel, x: 0, meio: el.scrollWidth / 2 }));
  const medirFaixa = () => linhas.forEach(l => { l.meio = l.el.scrollWidth / 2; });
  addEventListener('load', medirFaixa);
  if (document.fonts) document.fonts.ready.then(medirFaixa);
  let ultimoY = scrollY, vel = 0, faixaVisivel = true;
  const faixa = $('.faixa');
  if (faixa && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { faixaVisivel = e.isIntersecting; }).observe(faixa);
  function laco() {
    requestAnimationFrame(laco);
    const y = scrollY; vel += ((y - ultimoY) - vel) * .1; ultimoY = y;
    if (!faixaVisivel) return;
    linhas.forEach(l => {
      const meio = l.meio;
      l.x -= l.dir * (0.6 + Math.abs(vel) * .35);
      if (l.x <= -meio) l.x += meio;
      if (l.x > 0) l.x -= meio;
      l.el.style.transform = `translate3d(${l.x}px,0,0)`;
    });
  }
  if (!calmo) requestAnimationFrame(laco);

  if (window.gsap && window.ScrollTrigger && !calmo) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis && !toque) {
      lenis = new Lenis({ lerp: .09 });
      lenis.on('scroll', () => { ScrollTrigger.update(); aoRolar(); });
      gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
      lenis.stop();
    }
    if (!toque) gsap.to('.inicio-foto', { scale: 1, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.inicio', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.from('.card', { y: 60, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.cards', start: 'top 80%' } });
  }
  addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();
})();
