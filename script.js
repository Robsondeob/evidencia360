/**
 * ============================================================
 *  Evidência 360 — Script Principal
 *  Dashboard institucional interativo (tema escuro)
 * ============================================================
 *  Tecnologias: Vanilla ES6+, Chart.js (CDN)
 *  Autor: Evidência 360 Dev Team
 *  Última atualização: 2026-05-23
 * ============================================================
 */

/* -------------------------------------------------------
   1. NAVEGAÇÃO LATERAL (SIDEBAR)
   ------------------------------------------------------- */
function initSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const menuToggle = document.querySelector('.menu-toggle');
  const overlay = document.querySelector('.sidebar-overlay');
  const navLinks = document.querySelectorAll('.sidebar .nav-link');

  if (!sidebar || !menuToggle) return;

  // Alterna abertura/fechamento do menu mobile
  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('sidebar-open');
    if (overlay) overlay.classList.toggle('active');
    menuToggle.setAttribute(
      'aria-expanded',
      sidebar.classList.contains('sidebar-open')
    );
  });

  // Fecha ao clicar no overlay
  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('sidebar-open');
      overlay.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  }

  // Fecha ao clicar em qualquer link de navegação (mobile)
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 1024) {
        sidebar.classList.remove('sidebar-open');
        if (overlay) overlay.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // --- Rastreamento de seção ativa via IntersectionObserver ---
  const sections = document.querySelectorAll('section[id]');
  if (sections.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // ativa quando seção está no terço superior
    threshold: 0,
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === `#${id}`
          );
        });
      }
    });
  }, observerOptions);

  sections.forEach((section) => sectionObserver.observe(section));
}

/* -------------------------------------------------------
   2. ROLAGEM SUAVE (SMOOTH SCROLLING)
   ------------------------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* -------------------------------------------------------
   3. BARRA DE PROGRESSO DE ROLAGEM
   ------------------------------------------------------- */
function initScrollProgress() {
  const progressFill = document.querySelector('.scroll-progress-fill');
  if (!progressFill) return;

  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressFill.style.width = `${Math.min(scrollPercent, 100)}%`;
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress(); // estado inicial
}

/* -------------------------------------------------------
   4. ANIMAÇÕES DE ROLAGEM (SCROLL ANIMATIONS)
   ------------------------------------------------------- */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');
  if (elements.length === 0) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          // Atraso escalonado via atributo data-delay
          const delay = el.dataset.delay;
          if (delay) {
            el.style.transitionDelay = `${delay}ms`;
          }
          el.classList.add('visible');
          obs.unobserve(el); // anima apenas uma vez
        }
      });
    },
    { threshold: 0.1 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* -------------------------------------------------------
   5. ANIMAÇÃO DE CONTADORES
   ------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (counters.length === 0) return;

  /**
   * Anima um número de 0 até o valor alvo usando easeOutQuart.
   * @param {HTMLElement} el - Elemento do contador
   */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    if (isNaN(target)) return;

    const suffix = el.dataset.suffix || '';
    const duration = 2000; // milissegundos
    const startTime = performance.now();

    // Função de easing: easeOutQuart
    const easeOut = (t) => 1 - Math.pow(1 - t, 4);

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOut(progress);
      const current = Math.round(easedProgress * target);

      el.textContent = current.toLocaleString('pt-BR') + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  counters.forEach((c) => observer.observe(c));
}

/* -------------------------------------------------------
   6. ABAS DOS PILARES (PILLAR TABS)
   ------------------------------------------------------- */
function initPillarTabs() {
  const tabs = document.querySelectorAll('.pillar-tab');
  const panels = document.querySelectorAll('.pillar-panel');
  if (tabs.length === 0 || panels.length === 0) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const pillarId = tab.dataset.pillar;
      if (!pillarId) return;

      // Remove ativo de todas as abas e painéis
      tabs.forEach((t) => t.classList.remove('active'));
      panels.forEach((p) => {
        p.classList.remove('active');
        p.style.opacity = '0';
      });

      // Ativa a aba e o painel correspondente
      tab.classList.add('active');
      const targetPanel = document.querySelector(
        `.pillar-panel[data-pillar="${pillarId}"]`
      );

      if (targetPanel) {
        targetPanel.classList.add('active');
        // Transição suave de opacidade
        requestAnimationFrame(() => {
          targetPanel.style.opacity = '1';
        });
      }
    });
  });

  // Garante que o painel ativo inicial esteja visível
  const activePanel = document.querySelector('.pillar-panel.active');
  if (activePanel) activePanel.style.opacity = '1';
}

/* -------------------------------------------------------
   7. GRÁFICOS DO DASHBOARD (CHART.JS)
   ------------------------------------------------------- */
function initCharts() {
  // Verificar se Chart.js está disponível
  if (typeof Chart === 'undefined') {
    console.warn('Evidência 360: Chart.js não encontrado. Gráficos desabilitados.');
    return;
  }

  // --- Configurações globais do tema escuro ---
  Chart.defaults.color = '#e2e8f0';
  Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.06)';
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.padding = 16;
  Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(15, 23, 42, 0.95)';
  Chart.defaults.plugins.tooltip.titleColor = '#e2e8f0';
  Chart.defaults.plugins.tooltip.bodyColor = '#cbd5e1';
  Chart.defaults.plugins.tooltip.borderColor = 'rgba(94, 234, 212, 0.3)';
  Chart.defaults.plugins.tooltip.borderWidth = 1;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.responsive = true;
  Chart.defaults.maintainAspectRatio = false;

  initPerformanceChart();
  initProcessStatusChart();
  initNonConformitiesChart();
  initActionPlanChart();
}

/** Gráfico 1 — Indicadores de Desempenho (Barras) */
function initPerformanceChart() {
  const canvas = document.getElementById('performanceChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  // Gradiente de cor: teal → dourado
  const colors = [
    'rgba(94, 234, 212, 0.85)',  // teal
    'rgba(45, 212, 191, 0.85)',
    'rgba(234, 179, 8, 0.85)',   // transição
    'rgba(94, 234, 212, 0.85)',
    'rgba(250, 204, 21, 0.85)',  // dourado
  ];

  const borderColors = [
    'rgba(94, 234, 212, 1)',
    'rgba(45, 212, 191, 1)',
    'rgba(234, 179, 8, 1)',
    'rgba(94, 234, 212, 1)',
    'rgba(250, 204, 21, 1)',
  ];

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: [
        'Conformidade',
        'Execução no Prazo',
        'Retrabalho',
        'Satisfação do Cliente',
        'Rastreabilidade',
      ],
      datasets: [
        {
          label: 'Desempenho (%)',
          data: [87, 72, 65, 90, 78],
          backgroundColor: colors,
          borderColor: borderColors,
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: { color: 'rgba(255, 255, 255, 0.04)' },
          ticks: { callback: (v) => v + '%' },
        },
        x: {
          grid: { display: false },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%`,
          },
        },
      },
    },
  });
}

/** Gráfico 2 — Status dos Processos (Donut) */
function initProcessStatusChart() {
  const canvas = document.getElementById('processStatusChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const data = [10, 9, 3, 2];
  const total = data.reduce((a, b) => a + b, 0);

  // Plugin para texto central
  const centerTextPlugin = {
    id: 'processStatusCenterText',
    afterDraw(chart) {
      const { ctx: c, chartArea } = chart;
      const cx = (chartArea.left + chartArea.right) / 2;
      const cy = (chartArea.top + chartArea.bottom) / 2;

      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';

      c.font = 'bold 28px "Inter", sans-serif';
      c.fillStyle = '#e2e8f0';
      c.fillText(total, cx, cy - 10);

      c.font = '13px "Inter", sans-serif';
      c.fillStyle = '#94a3b8';
      c.fillText('Total', cx, cy + 14);

      c.restore();
    },
  };

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Concluídos', 'Em Andamento', 'Pendentes', 'Atrasados'],
      datasets: [
        {
          data,
          backgroundColor: [
            'rgba(34, 197, 94, 0.85)',   // verde
            'rgba(94, 234, 212, 0.85)',   // teal
            'rgba(250, 204, 21, 0.85)',   // dourado
            'rgba(239, 68, 68, 0.85)',    // vermelho
          ],
          borderColor: 'rgba(15, 23, 42, 1)',
          borderWidth: 3,
          hoverOffset: 6,
        },
      ],
    },
    options: {
      cutout: '70%',
      plugins: {
        legend: { position: 'bottom' },
      },
    },
    plugins: [centerTextPlugin],
  });
}

/** Gráfico 3 — Não Conformidades (Linha com preenchimento) */
function initNonConformitiesChart() {
  const canvas = document.getElementById('nonConformitiesChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  // Gradiente de preenchimento
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.parentElement?.offsetHeight || 300);
  gradient.addColorStop(0, 'rgba(94, 234, 212, 0.35)');
  gradient.addColorStop(1, 'rgba(94, 234, 212, 0.02)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai'],
      datasets: [
        {
          label: 'Não Conformidades',
          data: [13, 11, 9, 7, 7, 6],
          borderColor: 'rgba(94, 234, 212, 1)',
          backgroundColor: gradient,
          fill: true,
          tension: 0.35,
          pointBackgroundColor: 'rgba(94, 234, 212, 1)',
          pointBorderColor: '#0f172a',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
        },
      ],
    },
    options: {
      scales: {
        y: {
          beginAtZero: false,
          min: 0,
          grid: { color: 'rgba(255, 255, 255, 0.04)' },
        },
        x: {
          grid: { display: false },
        },
      },
      plugins: {
        legend: { display: false },
      },
    },
  });
}

/** Gráfico 4 — Plano de Ação (Donut) */
function initActionPlanChart() {
  const canvas = document.getElementById('actionPlanChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const data = [7, 5, 3];
  const total = data.reduce((a, b) => a + b, 0);

  const centerTextPlugin = {
    id: 'actionPlanCenterText',
    afterDraw(chart) {
      const { ctx: c, chartArea } = chart;
      const cx = (chartArea.left + chartArea.right) / 2;
      const cy = (chartArea.top + chartArea.bottom) / 2;

      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';

      c.font = 'bold 28px "Inter", sans-serif';
      c.fillStyle = '#e2e8f0';
      c.fillText(total, cx, cy - 10);

      c.font = '13px "Inter", sans-serif';
      c.fillStyle = '#94a3b8';
      c.fillText('Total', cx, cy + 14);

      c.restore();
    },
  };

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Em Andamento', 'Pendente', 'Concluída'],
      datasets: [
        {
          data,
          backgroundColor: [
            'rgba(94, 234, 212, 0.85)',   // teal
            'rgba(250, 204, 21, 0.85)',   // dourado
            'rgba(34, 197, 94, 0.85)',    // verde
          ],
          borderColor: 'rgba(15, 23, 42, 1)',
          borderWidth: 3,
          hoverOffset: 6,
        },
      ],
    },
    options: {
      cutout: '70%',
      plugins: {
        legend: { position: 'bottom' },
      },
    },
    plugins: [centerTextPlugin],
  });
}

/* -------------------------------------------------------
   8. BARRAS DE PROGRESSO ANIMADAS
   ------------------------------------------------------- */
function initProgressBars() {
  const bars = document.querySelectorAll('.progress-bar-fill');
  if (bars.length === 0) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const targetWidth = bar.dataset.width;
          if (targetWidth) {
            // Pequeno atraso para garantir que a transição CSS seja aplicada
            requestAnimationFrame(() => {
              bar.style.width = targetWidth;
            });

            // Atualiza texto de porcentagem, se existir
            const label = bar.querySelector('.progress-label');
            if (label) label.textContent = targetWidth;
          }
          obs.unobserve(bar);
        }
      });
    },
    { threshold: 0.2 }
  );

  bars.forEach((bar) => {
    bar.style.width = '0%'; // estado inicial
    observer.observe(bar);
  });
}

/* -------------------------------------------------------
   9. ANIMAÇÃO DA JORNADA DE SOLUÇÃO
   ------------------------------------------------------- */
function initJourneySteps() {
  const steps = document.querySelectorAll('.journey-step');
  if (steps.length === 0) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          // Calcula atraso com base no índice do passo
          const index = Array.from(steps).indexOf(el);
          el.style.transitionDelay = `${index * 150}ms`;
          el.classList.add('visible');
          obs.unobserve(el);
        }
      });
    },
    { threshold: 0.15 }
  );

  steps.forEach((step) => observer.observe(step));
}

/* -------------------------------------------------------
   10. ANTES / DEPOIS — ANIMAÇÃO LATERAL
   ------------------------------------------------------- */
function initBeforeAfter() {
  const beforeCol = document.querySelector('.before-column');
  const afterCol = document.querySelector('.after-column');

  if (!beforeCol && !afterCol) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  if (beforeCol) observer.observe(beforeCol);
  if (afterCol) observer.observe(afterCol);

  // --- Slider opcional de comparação ---
  const slider = document.querySelector('.before-after-slider');
  if (!slider) return;

  const container = slider.closest('.before-after-container');
  if (!container) return;

  let isDragging = false;

  const onMove = (clientX) => {
    const rect = container.getBoundingClientRect();
    let x = clientX - rect.left;
    x = Math.max(0, Math.min(x, rect.width));
    const percent = (x / rect.width) * 100;

    slider.style.left = `${percent}%`;
    const beforePane = container.querySelector('.before-pane');
    if (beforePane) beforePane.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
  };

  slider.addEventListener('mousedown', () => (isDragging = true));
  document.addEventListener('mouseup', () => (isDragging = false));
  document.addEventListener('mousemove', (e) => {
    if (isDragging) onMove(e.clientX);
  });

  // Suporte a toque
  slider.addEventListener('touchstart', () => (isDragging = true), { passive: true });
  document.addEventListener('touchend', () => (isDragging = false));
  document.addEventListener('touchmove', (e) => {
    if (isDragging && e.touches[0]) onMove(e.touches[0].clientX);
  }, { passive: true });
}

/* -------------------------------------------------------
   11. EFEITO TILT NOS CARDS DE ENTREGÁVEIS
   ------------------------------------------------------- */
function initDeliverableCards() {
  const cards = document.querySelectorAll('.deliverable-card');
  if (cards.length === 0) return;

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // posição X dentro do card
      const y = e.clientY - rect.top;  // posição Y dentro do card
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Rotação sutil (máx 4 graus)
      const rotateY = ((x - centerX) / centerX) * 4;
      const rotateX = ((centerY - y) / centerY) * 4;

      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    });
  });
}

/* -------------------------------------------------------
   12. BOTÃO VOLTAR AO TOPO
   ------------------------------------------------------- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  const THRESHOLD = 500; // pixels para mostrar o botão

  const toggleVisibility = () => {
    if (window.scrollY > THRESHOLD) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* -------------------------------------------------------
   13. EFEITO DE DIGITAÇÃO NO HERO
   ------------------------------------------------------- */
function initTypingEffect() {
  const el = document.querySelector('.typing-text');
  if (!el) return;

  const fullText = el.dataset.text || el.textContent.trim();
  el.textContent = '';
  el.classList.add('typing-cursor'); // cursor piscante via CSS

  let charIndex = 0;
  const speed = 45; // ms por caractere

  function typeChar() {
    if (charIndex < fullText.length) {
      el.textContent += fullText.charAt(charIndex);
      charIndex++;
      setTimeout(typeChar, speed);
    } else {
      // Mantém cursor piscando por 2s depois remove
      setTimeout(() => el.classList.remove('typing-cursor'), 2000);
    }
  }

  // Inicia com leve atraso para o carregamento ser percebido
  setTimeout(typeChar, 600);
}

/* -------------------------------------------------------
   14. EFEITO PARALLAX SUTIL NO HERO
   ------------------------------------------------------- */
function initParallax() {
  const heroDecorations = document.querySelectorAll('.hero-decoration');
  const heroSection = document.querySelector('#hero, .hero');

  if (heroDecorations.length === 0 && !heroSection) return;

  // Cada elemento decorativo se move a uma velocidade diferente
  const speeds = [0.3, -0.2, 0.15, -0.35, 0.25];

  const onScroll = () => {
    const scrollY = window.scrollY;

    heroDecorations.forEach((el, i) => {
      const speed = speeds[i % speeds.length];
      el.style.transform = `translateY(${scrollY * speed}px)`;
    });

    // Opacidade gradual no hero ao rolar para baixo
    if (heroSection) {
      const heroHeight = heroSection.offsetHeight;
      const opacity = 1 - Math.min(scrollY / heroHeight, 1);
      const heroContent = heroSection.querySelector('.hero-content');
      if (heroContent) {
        heroContent.style.opacity = Math.max(opacity, 0).toFixed(2);
      }
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

/* -------------------------------------------------------
   15. TIMELINE DA METODOLOGIA
   ------------------------------------------------------- */
function initMethodologyTimeline() {
  const steps = document.querySelectorAll('.timeline-step');
  const line = document.querySelector('.timeline-line-fill');

  if (steps.length === 0) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          obs.unobserve(entry.target);

          // Atualiza a linha de conexão da timeline
          updateTimelineLine(steps, line);
        }
      });
    },
    { threshold: 0.4 }
  );

  steps.forEach((step) => observer.observe(step));
}

/**
 * Calcula a altura preenchida da linha da timeline
 * com base nos passos já ativados.
 */
function updateTimelineLine(steps, line) {
  if (!line) return;

  const stepsArray = Array.from(steps);
  const activeSteps = stepsArray.filter((s) => s.classList.contains('active'));

  if (activeSteps.length === 0) {
    line.style.height = '0%';
    return;
  }

  const container = line.closest('.timeline-container, .methodology-timeline');
  if (!container) return;

  const containerRect = container.getBoundingClientRect();
  const lastActive = activeSteps[activeSteps.length - 1];
  const lastRect = lastActive.getBoundingClientRect();

  // Calcula proporção relativa ao container
  const filledHeight =
    ((lastRect.top + lastRect.height / 2 - containerRect.top) /
      containerRect.height) *
    100;

  line.style.height = `${Math.min(filledHeight, 100)}%`;
}

/* -------------------------------------------------------
   16. UTILITÁRIOS — DEBOUNCE & THROTTLE
   ------------------------------------------------------- */

/**
 * Debounce: atrasa a execução até que o evento pare.
 * @param {Function} fn  - Função a ser adiada
 * @param {number} wait  - Tempo de espera (ms)
 */
function debounce(fn, wait = 100) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

/**
 * Throttle: limita a execução a no máximo uma vez a cada intervalo.
 * @param {Function} fn     - Função a ser limitada
 * @param {number} limit    - Intervalo mínimo (ms)
 */
function throttle(fn, limit = 100) {
  let inThrottle = false;
  return (...args) => {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/* -------------------------------------------------------
   17. FORMULÁRIO DE CONTATO (CTA)
   ------------------------------------------------------- */
function initContactForm() {
  const form = document.querySelector('.cta-form, #contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn ? btn.textContent : '';

    // Feedback visual
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Enviando...';
    }

    // Simulação de envio (substituir pela integração real)
    setTimeout(() => {
      if (btn) {
        btn.textContent = '✓ Enviado com sucesso!';
        btn.classList.add('success');
      }

      // Reseta formulário após feedback
      setTimeout(() => {
        form.reset();
        if (btn) {
          btn.disabled = false;
          btn.textContent = originalText;
          btn.classList.remove('success');
        }
      }, 3000);
    }, 1500);
  });
}

/* -------------------------------------------------------
   18. ACESSIBILIDADE — DETECÇÃO DE PREFERÊNCIAS
   ------------------------------------------------------- */
function initAccessibility() {
  // Respeita preferência de movimento reduzido
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion) {
    document.documentElement.classList.add('reduced-motion');

    // Desabilita transições e animações complexas
    const style = document.createElement('style');
    style.textContent = `
      .reduced-motion *,
      .reduced-motion *::before,
      .reduced-motion *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Navegação por teclado — foco visível
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      document.body.classList.add('keyboard-nav');
    }
  });

  document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });
}

/* -------------------------------------------------------
   19. ANIMAÇÃO DE APLICAÇÕES (CARDS)
   ------------------------------------------------------- */
function initApplicationCards() {
  const cards = document.querySelectorAll('.application-card');
  if (cards.length === 0) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const index = Array.from(cards).indexOf(el);
          el.style.transitionDelay = `${index * 100}ms`;
          el.classList.add('visible');
          obs.unobserve(el);
        }
      });
    },
    { threshold: 0.1 }
  );

  cards.forEach((card) => observer.observe(card));
}

/* -------------------------------------------------------
   20. LAZY LOADING DE IMAGENS (FALLBACK NATIVO)
   ------------------------------------------------------- */
function initLazyImages() {
  // Navegadores modernos já suportam loading="lazy",
  // mas adicionamos um fallback com IntersectionObserver
  const images = document.querySelectorAll('img[data-src]');
  if (images.length === 0) return;

  if ('IntersectionObserver' in window) {
    const imgObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            if (img.dataset.srcset) img.srcset = img.dataset.srcset;
            img.removeAttribute('data-src');
            img.removeAttribute('data-srcset');
            obs.unobserve(img);
          }
        });
      },
      { rootMargin: '200px' }
    );

    images.forEach((img) => imgObserver.observe(img));
  } else {
    // Fallback: carrega todas imediatamente
    images.forEach((img) => {
      img.src = img.dataset.src;
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    });
  }
}

/* -------------------------------------------------------
   21. RESIZE HANDLER — RECALCULA LAYOUTS
   ------------------------------------------------------- */
function initResizeHandler() {
  const onResize = debounce(() => {
    // Atualiza a timeline caso exista
    const steps = document.querySelectorAll('.timeline-step');
    const line = document.querySelector('.timeline-line-fill');
    if (steps.length > 0) updateTimelineLine(steps, line);
  }, 250);

  window.addEventListener('resize', onResize, { passive: true });
}

/* -------------------------------------------------------
   INICIALIZAÇÃO PRINCIPAL
   ------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // Módulos essenciais
  initAccessibility();
  initSidebar();
  initSmoothScroll();
  initScrollProgress();
  initScrollAnimations();

  // Conteúdo interativo
  initCounters();
  initPillarTabs();
  initCharts();
  initProgressBars();

  // Efeitos visuais
  initJourneySteps();
  initBeforeAfter();
  initDeliverableCards();
  initApplicationCards();
  initMethodologyTimeline();
  initParallax();
  initTypingEffect();

  // Navegação e utilidades
  initBackToTop();
  initContactForm();
  initLazyImages();
  initResizeHandler();

  console.log('✅ Evidência 360 — Todos os módulos inicializados.');
});
