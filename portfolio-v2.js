(() => {
  document.getElementById('year').textContent = String(new Date().getFullYear());
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const formatNumber = new Intl.NumberFormat('pt-BR');
  const formatRate = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // A real generated file, not an invented result pasted into the interface.
  fetch('assets/data/loss-analytics.json')
    .then(response => {
      if (!response.ok) throw new Error('Amostra indisponível');
      return response.json();
    })
    .then(data => {
      const current = data.months['2026-12'];
      const heroSample = document.getElementById('hero-sample');
      if (heroSample) heroSample.textContent = formatNumber.format(data.meta.distinct_shipments);
      document.getElementById('lab-raw').textContent = formatNumber.format(data.meta.raw_events);
      document.getElementById('lab-clean').textContent = formatNumber.format(data.meta.distinct_shipments);
      document.getElementById('feature-rate').firstChild.textContent = formatRate.format(current.rate);
    })
    .catch(() => { /* Static labels remain clearly marked as synthetic. */ });

  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.body.classList.add('enhanced');
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('visible');
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -35px 0px', threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(element => reveal.observe(element));
  }

  const progress = document.getElementById('read-progress');
  const scene = document.getElementById('hero-scene');
  let framePending = false;
  function updateScroll() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => {
      const available = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${available ? Math.min(1, window.scrollY / available) : 0})`;
      if (!reducedMotion) scene.style.setProperty('--scroll-y', `${Math.min(65, window.scrollY * .08).toFixed(1)}px`);
      framePending = false;
    });
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  if (!reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    scene.addEventListener('pointermove', event => {
      const rect = scene.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      for (const element of scene.querySelectorAll('[data-depth]')) {
        const depth = Number(element.dataset.depth);
        element.style.setProperty('--tx', `${(x * depth).toFixed(1)}px`);
        element.style.setProperty('--ty', `${(y * depth).toFixed(1)}px`);
      }
    });
    scene.addEventListener('pointerleave', () => {
      for (const element of scene.querySelectorAll('[data-depth]')) {
        element.style.setProperty('--tx', '0px');
        element.style.setProperty('--ty', '0px');
      }
    });
  }

  const filters = [...document.querySelectorAll('.filter')];
  const cards = [...document.querySelectorAll('.work-card')];
  if (!reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    cards.forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--pointer-x', `${((event.clientX - rect.left) / rect.width * 100).toFixed(1)}%`);
        card.style.setProperty('--pointer-y', `${((event.clientY - rect.top) / rect.height * 100).toFixed(1)}%`);
      });
    });
  }
  filters.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.filter;
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    cards.forEach(card => { card.hidden = category !== 'all' && !card.dataset.category.split(' ').includes(category); });
  }));

  const cases = {
    'high-value': {
      kicker: 'CASE 04 / INVENTÁRIO',
      title: 'Monitoramento de alto valor',
      intro: 'Uma visão para identificar itens que merecem atenção antes que o tempo em aberto aumente a exposição.',
      problem: 'Quando o volume é alto, uma lista única esconde os itens de maior impacto potencial e atrasa a priorização da equipe.',
      approach: 'Cruzar valor e aging, separar a visão gerencial do detalhe e dar caminhos claros para investigar os principais casos. Na demonstração pública, “alto valor” significa o percentil 90 de uma amostra fictícia.',
      footer: 'Exemplo público: percentil calculado pelo script Python. Nenhum limiar ou dado de empresa foi publicado.'
    },
    'maintenance-bi': {
      kicker: 'CASE 05 / MANUTENÇÃO',
      title: 'Indicadores de manutenção e WIP',
      intro: 'Uma estrutura de análise para transformar carteira de serviços e execução em uma visão de acompanhamento.',
      problem: 'Dados de ordens e planos dispersos tornam difícil enxergar volume pendente, andamento e ritmo de resolução.',
      approach: 'Organizar KPIs em camadas: resumo gerencial, comportamento do WIP, distribuição por área e detalhamento para investigar desvios. O exemplo de 52 semanas mostra a dimensão de planejamento deste trabalho.',
      footer: 'Estudo descritivo. Integrações, números de resultado e bases internas não fazem parte deste site.'
    },
    requests: {
      kicker: 'CASE 06 / AUTOMAÇÃO',
      title: 'Requisições digitais de materiais',
      intro: 'O projeto de requisição de EPIs também aparece no LinkedIn público de Hewerton.',
      problem: 'Pedidos manuais ou verbais dificultam o acompanhamento do status, o histórico e o planejamento do estoque.',
      approach: 'Desenhar um fluxo digital de pedido, aprovação, atendimento e consulta, com rastreabilidade para quem solicita e para quem gerencia. O LinkedIn descreve metas do projeto; este site não as apresenta como resultados atingidos.',
      footer: 'Descrição pública do objetivo do projeto. Sem números de desempenho ou dados de colaboradores.'
    },
    receiving: {
      kicker: 'CASE 07 / E-COMMERCE',
      title: 'Recebimento em camadas',
      intro: 'Uma forma de separar o panorama gerencial dos fluxos single e massivo sem perder a possibilidade de investigar exceções.',
      problem: 'Somar processos com ritmos diferentes em um único indicador esconde gargalos e dificulta encontrar filas com aging elevado.',
      approach: 'Começar pela visão gerencial, descer para cada fluxo e destacar itens de maior valor e tarefas antigas para priorizar a ação.',
      footer: 'Estudo descritivo. O portfólio não publica bases, fluxos internos ou números de desempenho.'
    },
    inventory: {
      kicker: 'CASE 08 / INVENTÁRIO',
      title: 'Acuracidade e divergências',
      intro: 'A leitura de inventário começa na qualidade das movimentações e termina numa decisão de correção verificável.',
      problem: 'Divergências sem contexto de endereço, movimento e etapa de processo consomem tempo e tornam a causa difícil de isolar.',
      approach: 'Organizar evidências de estoque, classificar desvios, priorizar investigações e transformar o acompanhamento em indicador de gestão.',
      footer: 'Estudo descritivo. Nenhum resultado ou dado de inventário de empresa foi replicado.'
    },
    'visual-stock': {
      kicker: 'CASE 09 / INTERFACE',
      title: 'Catálogo visual de peças',
      intro: 'Uma interface de estoque pensada para quem precisa reconhecer uma peça e agir rapidamente.',
      problem: 'Pesquisar apenas por código ou descrição dificulta identificar materiais, disponibilidade e o caminho para solicitar.',
      approach: 'Unir catálogo visual, representação espacial quando útil, consulta de disponibilidade e uma ação de requisição no mesmo fluxo.',
      footer: 'Conceito de produto apresentado sem imagens de peças, preços, códigos ou dados internos.'
    }
  };
  const caseDialog = document.getElementById('case-dialog');
  document.querySelectorAll('[data-case]').forEach(button => button.addEventListener('click', () => {
    const item = cases[button.dataset.case];
    if (!item) return;
    for (const [id, value] of Object.entries({
      'case-kicker': item.kicker, 'case-heading': item.title, 'case-intro': item.intro,
      'case-problem': item.problem, 'case-approach': item.approach, 'case-footer': item.footer
    })) document.getElementById(id).textContent = value;
    caseDialog.showModal();
  }));
  document.getElementById('close-case').addEventListener('click', () => caseDialog.close());
  caseDialog.addEventListener('click', event => { if (event.target === caseDialog) caseDialog.close(); });

  const items = [
    { label: 'Mapa Vivo de Perdas 3D', group: 'Projeto', href: 'projetos/mapa-vivo.html' },
    { label: 'Demonstração do mapa 3D', group: 'Demo', href: 'https://kiaestudio.github.io/mapa-vivo-de-perdas-3d/' },
    { label: 'Loss Intelligence', group: 'Projeto', href: 'projetos/perdas.html' },
    { label: 'Planejamento em 52 semanas', group: 'Projeto', href: 'projetos/manutencao.html' },
    { label: 'Action Planner', group: 'Projeto', href: 'projetos/acoes.html' },
    { label: 'Monitoramento de alto valor', group: 'Projeto', href: 'projetos/perdas.html#alto-valor' },
    { label: 'Código Python', group: 'Código', href: 'https://github.com/KiaEstudio/hewertonangelo.github.io/blob/master/analysis/build_demo.py' },
    { label: 'Recebimento single e massivo', group: 'Case', href: '#projetos' },
    { label: 'Acuracidade de inventário', group: 'Case', href: '#projetos' },
    { label: 'Catálogo visual de peças', group: 'Case', href: '#projetos' },
    { label: 'Todos os projetos', group: 'Seção', href: '#projetos' },
    { label: 'Laboratório de dados', group: 'Seção', href: '#laboratorio' },
    { label: 'Trajetória', group: 'Seção', href: '#trajetoria' },
    { label: 'Contato', group: 'Seção', href: '#contato' }
  ];
  const commandDialog = document.getElementById('command-dialog');
  const input = document.getElementById('command-input');
  const results = document.getElementById('command-results');
  let matches = [];
  let selected = 0;

  function renderCommands() {
    const query = input.value.trim().toLocaleLowerCase('pt-BR');
    matches = items.filter(item => `${item.label} ${item.group}`.toLocaleLowerCase('pt-BR').includes(query));
    if (selected >= matches.length) selected = 0;
    results.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement('div'); empty.className = 'command-empty';
      empty.textContent = 'Nenhum resultado encontrado.'; results.append(empty); return;
    }
    matches.forEach((item, index) => {
      const link = document.createElement('a'); link.href = item.href;
      link.setAttribute('aria-selected', String(index === selected));
      const label = document.createElement('span'); label.textContent = item.label;
      const group = document.createElement('small'); group.textContent = item.group;
      link.append(label, group);
      link.addEventListener('click', () => commandDialog.close());
      results.append(link);
    });
  }
  function openCommand() { input.value = ''; selected = 0; renderCommands(); commandDialog.showModal(); input.focus(); }
  document.getElementById('open-command').addEventListener('click', openCommand);
  input.addEventListener('input', () => { selected = 0; renderCommands(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!matches.length) return;
      selected = (selected + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
      renderCommands();
    }
    if (event.key === 'Enter' && matches.length) {
      event.preventDefault();
      results.querySelectorAll('a')[selected].click();
    }
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (commandDialog.open) commandDialog.close(); else openCommand();
    }
  });
})();
