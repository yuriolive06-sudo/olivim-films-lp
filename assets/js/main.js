/* =========================================================
   OLIVIM FILMS — comportamento da landing page
   Sem dependências. Tudo degrada com elegância se o JS falhar.
   ========================================================= */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     CONFIGURAÇÃO — o que a cliente precisa ajustar
     --------------------------------------------------------- */

  // Número no formato internacional, só dígitos: 55 (país) + 66 (DDD) + 9 dígitos.
  // ⚠ CONFERIR: o número informado veio como (66) 9617-5440, com 8 dígitos.
  // Celular brasileiro tem 9 e começa com 9, então foi lido como (66) 9 9617-5440.
  // Se o número correto for outro, é só trocar a linha abaixo.
  const WA_PHONE = '5566996175440';

  // Link curto publicado na bio do Instagram. Usado como destino padrão.
  const WA_SHORTLINK = 'https://wa.me/message/X73TZXJN2HMBF1';

  document.documentElement.classList.add('js');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------------------------------------------------------
     Header: fundo sólido depois que a rolagem sai do hero
     --------------------------------------------------------- */
  const hdr = $('#hdr');
  const wa = $('.wa');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    hdr.classList.toggle('is-stuck', y > 40);
    // O botão flutuante só aparece depois do hero, onde o CTA principal já saiu da tela
    wa.classList.toggle('is-on', y > innerHeight * 0.72);
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     Menu mobile
     --------------------------------------------------------- */
  const burger = $('#burger');
  const menu = $('#menu');

  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('is-locked', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
    } else {
      menu.classList.remove('is-open');
      setTimeout(() => { menu.hidden = true; }, reduced ? 0 : 300);
    }
  };

  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
      setMenu(false); burger.focus();
    }
  });

  /* ---------------------------------------------------------
     Reveal on scroll — entrada escalonada por grupo
     --------------------------------------------------------- */
  const revealables = $$('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    revealables.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const sibs = [...el.parentElement.children].filter((n) => n.hasAttribute('data-reveal'));
        el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
        el.classList.add('is-in');
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    revealables.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------
     Mídia preguiçosa — só baixa o que entra na tela
     --------------------------------------------------------- */
  const lazies = $$('[data-src]');
  const load = (el) => {
    if (el.dataset.loaded) return;
    el.src = el.dataset.src;
    el.dataset.loaded = '1';
    if (el.tagName === 'VIDEO') el.load();
  };
  if ('IntersectionObserver' in window) {
    const mio = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        load(e.target);
        obs.unobserve(e.target);
      });
    }, { rootMargin: '300px' });
    lazies.forEach((el) => mio.observe(el));
  } else {
    lazies.forEach(load);
  }

  /* ---------------------------------------------------------
     Hero: fundo cinematográfico contínuo
     O clipe (reflexo de luz numa lente) toca em loop, decorrelacionado da
     rolagem — não há mais scroll-scrub nem seção presa (ver style.css: .hero
     já é só uma tela, sem .hero__track/.hero__pin).
     --------------------------------------------------------- */
  const heroClip = $('#heroClip');

  if (heroClip) {
    // Se o clipe falhar (404, codec não suportado), some com o palco vazio em vez
    // de deixar a máscara e o grain flutuando sobre um vídeo que nunca vai pintar.
    // Headline, CTAs e a assinatura de marca seguem intactos — só o clipe some.
    heroClip.addEventListener('error', () => {
      const art = heroClip.closest('.hero__art');
      if (art) art.style.display = 'none';
    }, { once: true });

    if (reduced) {
      // Sem movimento automático: o clipe fica parado, sem loop
      heroClip.pause();
    } else {
      heroClip.loop = true;
      // Redundante com o atributo HTML, mas alguns WebViews (Instagram/Facebook
      // in-app, principal origem de tráfego esperada) só liberam autoplay se a
      // propriedade — não só o atributo — estiver setada antes do play().
      heroClip.muted = true;

      // navigator.connection só existe em Chromium (não em Safari/iOS) — quando
      // disponível, respeita o modo "economizar dados" do usuário em vez de forçar
      // um vídeo de 6MB numa conexão que ele mesmo marcou como limitada.
      const conn = navigator.connection || navigator.webkitConnection;
      const dadosLimitados = !!(conn && (conn.saveData || /2g/.test(conn.effectiveType || '')));

      if (!dadosLimitados) {
        heroClip.play().catch(() => {
          // Autoplay bloqueado pela política do navegador/WebView: tenta de novo
          // no primeiro gesto do usuário, que quase sempre libera a reprodução.
          const retry = () => { heroClip.play().catch(() => {}); cleanup(); };
          const eventos = ['touchstart', 'pointerdown', 'scroll'];
          const cleanup = () => eventos.forEach((ev) => removeEventListener(ev, retry));
          eventos.forEach((ev) => addEventListener(ev, retry, { once: true, passive: true }));
        });
      }
      // Em dados limitados, o clipe não toca — fica só o fundo escuro (.hero__plate),
      // que já é um visual atmosférico deliberado, não uma tela quebrada.
    }
  }

  /* ---------------------------------------------------------
     Reels: play / pause, um de cada vez
     --------------------------------------------------------- */
  $$('.plate__play').forEach((btn) => {
    const video = btn.closest('.plate').querySelector('video');
    if (!video) return;

    btn.addEventListener('click', () => {
      if (video.paused) {
        $$('.plate video').forEach((v) => {
          if (v === video || v.paused) return;
          v.pause();
          v.closest('.plate').querySelector('.plate__play')?.classList.remove('is-playing');
        });
        load(video);
        video.play().then(() => {
          btn.classList.add('is-playing');
          btn.setAttribute('aria-label', 'Pausar vídeo');
        }).catch(() => {});
      } else {
        video.pause();
        btn.classList.remove('is-playing');
        btn.setAttribute('aria-label', 'Reproduzir vídeo');
      }
    });

    video.addEventListener('ended', () => btn.classList.remove('is-playing'));
  });

  /* ---------------------------------------------------------
     Filtro de portfólio por segmento
     --------------------------------------------------------- */
  const reels = $$('#reels .reel');
  const empty = $('#reelsEmpty');
  $$('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const f = chip.dataset.filter;
      $$('.chip').forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
      });
      let shown = 0;
      reels.forEach((r) => {
        const show = f === 'all' || r.dataset.niche === f;
        r.hidden = !show;
        if (show) shown++;
        if (!show) {
          const v = r.querySelector('video');
          if (v && !v.paused) { v.pause(); r.querySelector('.plate__play')?.classList.remove('is-playing'); }
        }
      });
      empty.hidden = shown > 0;
    });
  });

  /* ---------------------------------------------------------
     Formulário de qualificação → WhatsApp
     --------------------------------------------------------- */
  const form = $('#form');
  const okBox = $('#formOk');
  const fallback = $('#formFallback');

  const labelOf = (name) => ({
    nome: 'Nome', empresa: 'Empresa', nicho: 'Segmento',
    objetivo: 'Objetivo', investimento: 'Investimento'
  }[name]);

  const showError = (field, message) => {
    const wrap = field.closest('.f');
    wrap.classList.add('has-err');
    field.setAttribute('aria-invalid', 'true');
    const slot = wrap.querySelector(`[data-err="${field.name}"]`);
    if (slot) {
      slot.textContent = message;
      slot.id = slot.id || `err-${field.name}`;
      field.setAttribute('aria-describedby', slot.id);
    }
  };

  const clearError = (field) => {
    const wrap = field.closest('.f');
    wrap.classList.remove('has-err');
    field.removeAttribute('aria-invalid');
    const slot = wrap.querySelector(`[data-err="${field.name}"]`);
    if (slot) slot.textContent = '';
  };

  form.addEventListener('input', (e) => {
    if (e.target.name && e.target.value.trim()) clearError(e.target);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const required = ['nome', 'empresa', 'nicho', 'objetivo', 'investimento'];
    let firstBad = null;

    required.forEach((name) => {
      const field = form.elements[name];
      const value = field.value.trim();
      if (!value) {
        showError(field, field.tagName === 'SELECT' ? 'Escolha uma opção.' : 'Preencha este campo.');
        firstBad = firstBad || field;
      } else if (name === 'nome' && value.length < 2) {
        showError(field, 'Nome muito curto.');
        firstBad = firstBad || field;
      } else {
        clearError(field);
      }
    });

    if (firstBad) { firstBad.focus(); return; }

    const data = new FormData(form);
    const lines = [
      'Olá, Olivim! Vim pela landing page.',
      '',
      ...required.map((n) => `${labelOf(n)}: ${data.get(n)}`)
    ];
    const extra = (data.get('msg') || '').trim();
    if (extra) lines.push('', `Contexto: ${extra}`);
    const text = lines.join('\n');

    const url = WA_PHONE
      ? `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(text)}`
      : WA_SHORTLINK;

    // Em mouse/trackpad (não touch), wa.me abre o WhatsApp Web, que exige sessão
    // pareada — sem isso a aba abre numa tela de login, não na conversa. O fallback
    // (link + resumo copiado) some por padrão só em toque fino, então também aparece
    // aqui, e não só quando falta WA_PHONE.
    const semSessaoProvavel = !WA_PHONE || matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (semSessaoProvavel) {
      navigator.clipboard?.writeText(text).catch(() => {});
      const fallbackLink = fallback.querySelector('a');
      if (fallbackLink) fallbackLink.href = url;
      fallback.hidden = false;
    }

    window.open(url, '_blank', 'noopener');
    okBox.hidden = false;
    okBox.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    form.reset();
  });

  /* ---------------------------------------------------------
     Ano no rodapé
     --------------------------------------------------------- */
  $('#ano').textContent = new Date().getFullYear();
})();
