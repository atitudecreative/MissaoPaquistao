{
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // números de exemplo: trocar pelos reais antes de divulgar
  const META = 300000, RAISED = 186000;
  const FAQ = [
    ['Por que as famílias estão escravizadas nas olarias?', 'Muitas famílias cristãs pobres pegam pequenos empréstimos com donos de olarias. Os juros abusivos e os descontos no salário fazem a dívida crescer sempre, e a família fica obrigada a trabalhar até quitá-la, o que quase nunca acontece.'],
    ['Para onde vai o valor que eu contribuir?', 'Todo o valor é destinado à campanha: quitação das dívidas, moradia e alimentação no recomeço, e apoio para trabalho, estudo e discipulado das famílias.'],
    ['Quanto custa libertar uma família?', 'O valor varia conforme o tamanho da dívida de cada família. Em breve publicaremos aqui o valor médio confirmado pela igreja no Paquistão.'],
    ['Como o recurso chega até as famílias?', 'A Missão Atitude Global envia os recursos à Igreja Batista Atitude no Paquistão, liderada pelos pastores Asad e Maha Asad, que acompanham pessoalmente cada família e prestam contas de cada libertação.'],
    ['Como posso acompanhar o resultado da campanha?', 'Os números do site são atualizados ao longo da campanha, e as novidades são publicadas no Instagram @missaoatitudeglobal.'],
    ['Posso contribuir de outra forma além do Pix?', 'Sim. Fale com a equipe da Missão Atitude para combinar transferência bancária ou outra forma de oferta.'],
    ['Como orar por essas famílias?', 'Ore pela libertação das famílias, pela proteção dos pastores e da igreja local, pelo coração dos donos das olarias e para que as crianças cresçam livres e conhecendo a Jesus.']
  ];
  if ($('faq')) $('faq').innerHTML = FAQ.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('');

  // contadores
  const nums = [...document.querySelectorAll('[data-count]')];
  const fmt = (n, el) => { const pre = (el.dataset.pre || '').trim(), suf = el.dataset.suf || ''; return (pre ? `<small class="pre">${pre}</small>` : '') + Math.round(n).toLocaleString('pt-BR') + (suf.startsWith(' ') ? `<small class="suf">${suf.trim()}</small>` : suf); };
  nums.forEach(el => { el.innerHTML = fmt(+el.dataset.count, el); });
  if (nums.length) {
    const countIO = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, v = +el.dataset.count, t0 = performance.now();
      countIO.unobserve(el);
      if (reduce) return;
      const step = t => { const p = Math.min(1, (t - t0) / 1600); el.innerHTML = fmt(v * (1 - (1 - p) ** 3), el); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), {threshold: .4});
    nums.forEach(el => countIO.observe(el));
  }
  if ($('fill')) {
    $('metaTx').textContent = `R$ ${RAISED.toLocaleString('pt-BR')} de R$ ${META.toLocaleString('pt-BR')}`;
    const fillIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { $('fill').style.width = Math.round(RAISED / META * 100) + '%'; fillIO.disconnect(); } }, {threshold: .4});
    fillIO.observe($('fill'));
  }

  // revelar ao rolar
  const sel = '.sh > *, .tm .tx > *, .pill > *, .fr, .flow li, .prof article, .msg > *, .prl li, .jump a, .stp li, .pixcard, .share, .days > div, .tm .media, .bento > *, .band .wrap > *, .st, .meta, .tq .media, .tq .side, .tc, .fq > *, .gl .top, .gl .hs, .g3 > *, .ct > *, .ft > *, .fc > *';
  const els = [...document.querySelectorAll(sel)];
  els.forEach(el => {
    const sib = [...el.parentElement.children].filter(c => els.includes(c));
    el.style.setProperty('--d', (Math.min(sib.indexOf(el), 6) * 0.09) + 's');
    el.classList.add('rv');
  });
  if (reduce || !('IntersectionObserver' in window)) els.forEach(el => el.classList.add('in'));
  else {
    const revealIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), {threshold: .1, rootMargin: '0px 0px -40px 0px'});
    els.forEach(el => revealIO.observe(el));
  }

  // menu que ganha fundo ao rolar e paralaxe das fotos de fundo
  const nav = document.querySelector('.nav'), par = [...document.querySelectorAll('.hero .bg, .ph .bg, .band .bgm')];
  let tick = false;
  const onScroll = () => {
    if (!reduce) par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const y = el.classList.contains('bgm')
        ? Math.max(-.15, Math.min(.15, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight * .25)) * r.height
        : Math.max(0, -r.top * .3);
      el.style.transform = `translateY(${y.toFixed(1)}px)`;
    });
    tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, {passive: true});
  onScroll();

  // carrosséis (rolagem nativa + setas + teclado)
  document.querySelectorAll('[data-hs]').forEach(box => {
    const t = box.querySelector('.hs');
    const by = d => t.scrollBy({left: d * (t.firstElementChild.getBoundingClientRect().width + 16), behavior: reduce ? 'auto' : 'smooth'});
    box.querySelector('.prev').addEventListener('click', () => by(-1));
    box.querySelector('.next').addEventListener('click', () => by(1));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); by(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); by(-1); } });
  });

  // poeira e brasas no topo
  document.querySelectorAll('canvas.dust').forEach(cv => {
    if (reduce) return;
    const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    let W = 0, H = 0, parts = [], run = false, raf = 0;
    const mk = init => ({x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: Math.random() * 1.8 + .4, vy: Math.random() * .5 + .15, vx: (Math.random() - .5) * .25, a: Math.random() * .6 + .2, ph: Math.random() * 6.28, ember: Math.random() < .35});
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); parts = Array.from({length: Math.round(Math.min(80, W / 16))}, () => mk(true)); };
    const draw = t => {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.y -= p.vy; p.x += p.vx + Math.sin(t / 1400 + p.ph) * .25;
        if (p.y < -10) Object.assign(p, mk(false));
        ctx.globalAlpha = p.a * (p.ember ? .55 + .45 * Math.sin(t / 220 + p.ph) : 1);
        ctx.fillStyle = p.ember ? '#f08a4b' : '#ebe8de'; ctx.shadowBlur = p.ember ? 8 : 0; ctx.shadowColor = '#ff7a2e';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      if (run) raf = requestAnimationFrame(draw);
    };
    const dustRO = new ResizeObserver(size); dustRO.observe(cv);
    const dustIO = new IntersectionObserver(([e]) => { run = e.isIntersecting; cancelAnimationFrame(raf); if (run) raf = requestAnimationFrame(draw); });
    dustIO.observe(cv);
  });

  // vídeos de fundo só tocam quando visíveis
  document.querySelectorAll('video.bgm').forEach(v => {
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); return; }
    const vidIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    vidIO.observe(v);
  });


  // guia de oração: destaca o dia de hoje
  const today = document.querySelector(`.days [data-day="${new Date().getDay()}"]`);
  if (today) today.classList.add('today');

  // copiar mensagem para compartilhar
  if ($('shareBtn')) $('shareBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('shareTx').textContent.trim()); $('shareOk').textContent = 'Mensagem copiada! Agora é só colar onde quiser.'; }
    catch { const r = document.createRange(); r.selectNodeContents($('shareTx')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('shareOk').textContent = 'Texto selecionado. Copie com Ctrl+C ou toque longo.'; }
  });

  // menu do celular
  const burger = $('burger'), menu = $('menu');
  burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });

  // copiar Pix
  document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', async () => {
    const key = b.parentElement.querySelector('b'), ok = b.closest('.glass').querySelector('.ok');
    try { await navigator.clipboard.writeText(key.textContent.trim()); ok.textContent = 'Chave copiada! Agora é só colar no app do seu banco.'; }
    catch { const r = document.createRange(); r.selectNodeContents(key); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok.textContent = 'Chave selecionada. Copie com Ctrl+C ou toque longo.'; }
  }));
}
