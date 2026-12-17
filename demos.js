/* Public demonstrations only. All records below are invented for this website. */
(() => {
  const mode = document.body.dataset.demo;
  const number = new Intl.NumberFormat('pt-BR');
  const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $ = (id) => document.getElementById(id);

  if (mode === 'perdas') {
    const data = {
      '2026-12': { days: 16, totalDays: 31, units: [
        { name: 'Unidade A', volume: 33000, loss: 153 }, { name: 'Unidade B', volume: 25000, loss: 180 },
        { name: 'Unidade C', volume: 21000, loss: 99 }, { name: 'Unidade D', volume: 17000, loss: 72 }
      ], stages: [ { name: 'Recebimento', loss: 140 }, { name: 'Triagem', loss: 210 }, { name: 'Expedição', loss: 154 } ] },
      '2026-11': { units: [
        { name: 'Unidade A', volume: 70000, loss: 328 }, { name: 'Unidade B', volume: 52000, loss: 297 },
        { name: 'Unidade C', volume: 45000, loss: 210 }, { name: 'Unidade D', volume: 35000, loss: 174 }
      ], stages: [ { name: 'Recebimento', loss: 290 }, { name: 'Triagem', loss: 419 }, { name: 'Expedição', loss: 300 } ] },
      '2026-10': { units: [
        { name: 'Unidade A', volume: 68000, loss: 303 }, { name: 'Unidade B', volume: 54000, loss: 261 },
        { name: 'Unidade C', volume: 47000, loss: 199 }, { name: 'Unidade D', volume: 38000, loss: 169 }
      ], stages: [ { name: 'Recebimento', loss: 275 }, { name: 'Triagem', loss: 386 }, { name: 'Expedição', loss: 271 } ] },
      '2026-09': { units: [
        { name: 'Unidade A', volume: 64000, loss: 314 }, { name: 'Unidade B', volume: 51000, loss: 249 },
        { name: 'Unidade C', volume: 43000, loss: 187 }, { name: 'Unidade D', volume: 36000, loss: 180 }
      ], stages: [ { name: 'Recebimento', loss: 270 }, { name: 'Triagem', loss: 367 }, { name: 'Expedição', loss: 293 } ] }
    };
    function renderLoss() {
      const item = data[$('month').value];
      const volume = item.units.reduce((sum, unit) => sum + unit.volume, 0);
      const loss = item.units.reduce((sum, unit) => sum + unit.loss, 0);
      $('volume').textContent = number.format(volume);
      $('loss-rate').textContent = `${decimal.format(loss / volume * 100)}%`;
      $('loss-count').textContent = `${number.format(loss)} itens no período`;
      $('forecast').textContent = item.days ? number.format(Math.round(loss / item.days * item.totalDays)) : '—';
      $('forecast-note').textContent = item.days ? `Estimativa para ${item.totalDays} dias · base de ${item.days} dias` : 'Mês encerrado · sem projeção';

      const stages = $('stage-chart'); stages.replaceChildren();
      for (const stage of item.stages) {
        const wrapper = document.createElement('div'); wrapper.className = 'bar-item';
        const title = document.createElement('div'); title.className = 'bar-item-head';
        const name = document.createElement('span'); name.textContent = stage.name;
        const value = document.createElement('strong'); value.textContent = `${number.format(stage.loss)} · ${decimal.format(stage.loss / loss * 100)}%`;
        title.append(name, value);
        const track = document.createElement('div'); track.className = 'bar-track';
        const fill = document.createElement('span'); fill.className = 'bar-fill';
        fill.style.width = `${stage.loss / loss * 100}%`;
        track.setAttribute('role', 'img'); track.setAttribute('aria-label', `${stage.name}: ${stage.loss} itens, ${decimal.format(stage.loss / loss * 100)}% do total`);
        track.append(fill); wrapper.append(title, track); stages.append(wrapper);
      }
      const ranking = $('unit-ranking'); ranking.replaceChildren();
      for (const unit of [...item.units].sort((a,b) => b.loss / b.volume - a.loss / a.volume)) {
        const tr = document.createElement('tr');
        for (const value of [unit.name, number.format(unit.loss), `${decimal.format(unit.loss / unit.volume * 100)}%`]) {
          const td = document.createElement('td'); td.textContent = value; tr.append(td);
        }
        ranking.append(tr);
      }
    }
    $('month').addEventListener('change', renderLoss); renderLoss();
  }

  if (mode === 'manutencao') {
    const plans = [
      { name: 'Linha de mistura 01', area: 'Produção', frequency: 'Mensal', month: 1, day: 12, color: '' },
      { name: 'Misturador 02', area: 'Produção', frequency: 'Trimestral', month: 2, day: 14, color: '' },
      { name: 'Linha de envase 01', area: 'Envase', frequency: 'Bimestral', month: 1, day: 20, color: '' },
      { name: 'Esteira 03', area: 'Envase', frequency: 'Semestral', month: 3, day: 10, color: 'alt' },
      { name: 'Compressor 01', area: 'Utilidades', frequency: 'Mensal', month: 1, day: 26, color: '' },
      { name: 'Bomba 02', area: 'Utilidades', frequency: 'Anual', month: 7, day: 16, color: 'annual' },
      { name: 'Forno 01', area: 'Produção', frequency: 'Semestral', month: 4, day: 12, color: 'alt' },
      { name: 'Sistema de ar 01', area: 'Utilidades', frequency: 'Trimestral', month: 3, day: 18, color: '' }
    ];
    const monthSteps = { Mensal: 1, Bimestral: 2, Trimestral: 3, Semestral: 6, Anual: 12 };
    const start = Date.UTC(2027, 0, 4); // Monday, first displayed week.
    function eventsFor(plan) {
      const events = new Map();
      for (let month = plan.month; month <= 12; month += monthSteps[plan.frequency]) {
        const date = new Date(Date.UTC(2027, month - 1, plan.day));
        const week = Math.floor((date.getTime() - start) / (7 * 86400000)) + 1;
        if (week >= 1 && week <= 52) events.set(week, date);
      }
      return events;
    }
    function cell(className, content) {
      const el = document.createElement('div'); el.className = `cell ${className}`; el.textContent = content; return el;
    }
    function renderPlanner() {
      const filtered = plans.filter(plan => ($('area').value === 'all' || plan.area === $('area').value) && ($('frequencia').value === 'all' || plan.frequency === $('frequencia').value));
      const grid = $('planner-grid'); grid.replaceChildren();
      grid.append(cell('head-cell row-label', 'EQUIPAMENTO / SEMANA'));
      for (let week = 1; week <= 52; week++) grid.append(cell('head-cell', String(week).padStart(2,'0')));
      let total = 0;
      for (const plan of filtered) {
        const label = document.createElement('div'); label.className = 'cell row-label';
        const group = document.createElement('div'); group.textContent = plan.name;
        const detail = document.createElement('small'); detail.textContent = `${plan.area} · ${plan.frequency}`;
        group.append(detail); label.append(group); grid.append(label);
        const events = eventsFor(plan); total += events.size;
        for (let week = 1; week <= 52; week++) {
          const button = document.createElement('button'); button.className = 'cell'; button.type = 'button';
          const date = events.get(week);
          if (date) {
            const dot = document.createElement('span'); dot.className = `event-dot ${plan.color}`; button.append(dot);
            const dateLabel = new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'UTC'}).format(date);
            button.setAttribute('aria-label', `${plan.name}, ${plan.frequency}, ${plan.area}, semana ${week}, ${dateLabel}`);
            button.addEventListener('click', () => { $('plan-detail').textContent = `${plan.name} · ${plan.area} · ${plan.frequency} · Semana ${week} · Previsão: ${dateLabel}.`; });
          } else { button.setAttribute('aria-label', `${plan.name}, semana ${week}, sem atividade prevista`); button.disabled = true; }
          grid.append(button);
        }
      }
      $('plans-count').textContent = filtered.length;
      $('events-count').textContent = number.format(total);
      $('plan-detail').textContent = filtered.length ? 'Selecione uma marcação para consultar o plano.' : 'Nenhum plano corresponde aos filtros selecionados.';
    }
    $('area').addEventListener('change', renderPlanner);
    $('frequencia').addEventListener('change', renderPlanner);
    renderPlanner();
  }

  if (mode === 'acoes') {
    const statuses = ['Backlog','Em andamento','Bloqueado','Concluído'];
    const key = 'hewerton-portfolio-demo-actions-v1';
    function dateOffset(days) { const date = new Date(); date.setHours(12,0,0,0); date.setDate(date.getDate() + days); return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-'); }
    const seed = [
      { id: 1, name: 'Revisar indicadores da semana', owner: 'Equipe A', priority: 'Alta', due: dateOffset(-2), status: 'Em andamento' },
      { id: 2, name: 'Mapear divergências de estoque', owner: 'Equipe B', priority: 'Média', due: dateOffset(4), status: 'Backlog' },
      { id: 3, name: 'Validar nova regra de cálculo', owner: 'Equipe C', priority: 'Alta', due: dateOffset(2), status: 'Bloqueado' },
      { id: 4, name: 'Atualizar painel gerencial', owner: 'Equipe A', priority: 'Média', due: dateOffset(7), status: 'Em andamento' },
      { id: 5, name: 'Conferir plano preventivo', owner: 'Equipe B', priority: 'Baixa', due: dateOffset(-4), status: 'Concluído' },
      { id: 6, name: 'Documentar rotina de análise', owner: 'Equipe C', priority: 'Baixa', due: dateOffset(10), status: 'Backlog' },
      { id: 7, name: 'Investigar causa recorrente', owner: 'Equipe B', priority: 'Alta', due: dateOffset(-1), status: 'Bloqueado' }
    ];
    let tasks;
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      tasks = Array.isArray(saved) && saved.length === seed.length && saved.every(task => seed.some(original => original.id === task.id) && statuses.includes(task.status)) ? saved : seed.map(task => ({...task}));
    } catch { tasks = seed.map(task => ({...task})); }
    function persist() { try { localStorage.setItem(key, JSON.stringify(tasks)); } catch { /* In-memory demo still works. */ } }
    function move(id, status) { const task = tasks.find(item => item.id === id); if (!task || !statuses.includes(status)) return; task.status = status; persist(); renderBoard(); }
    function renderBoard() {
      const visible = tasks.filter(task => ($('owner').value === 'all' || task.owner === $('owner').value) && ($('priority').value === 'all' || task.priority === $('priority').value));
      const now = new Date();
      const today = [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
      $('total-tasks').textContent = visible.length;
      $('active-tasks').textContent = visible.filter(task => task.status === 'Em andamento').length;
      $('blocked-tasks').textContent = visible.filter(task => task.status === 'Bloqueado').length;
      $('late-tasks').textContent = visible.filter(task => task.status !== 'Concluído' && task.due < today).length;
      for (const column of document.querySelectorAll('.board-column')) {
        const status = column.dataset.status;
        const list = visible.filter(task => task.status === status);
        const body = column.querySelector('.column-body'); body.replaceChildren();
        column.querySelector('.column-count').textContent = list.length;
        if (!list.length) { const empty = document.createElement('p'); empty.className = 'board-empty'; empty.textContent = 'Nenhuma ação'; body.append(empty); }
        for (const task of list) {
          const card = document.createElement('article'); card.className = `task-card ${task.priority === 'Alta' ? 'priority-high' : ''}`;
          card.draggable = true; card.addEventListener('dragstart', event => event.dataTransfer.setData('text/plain', String(task.id)));
          const title = document.createElement('h3'); title.textContent = task.name;
          const meta = document.createElement('div'); meta.className = 'task-meta';
          const owner = document.createElement('span'); owner.textContent = `${task.owner} · ${task.priority}`;
          const due = document.createElement('span');
          const overdue = status !== 'Concluído' && task.due < today;
          due.textContent = `${overdue ? 'Atrasada · ' : ''}${task.due.split('-').reverse().join('/')}`;
          if (overdue) due.className = 'task-overdue'; meta.append(owner, due);
          const actions = document.createElement('div'); actions.className = 'task-actions';
          const index = statuses.indexOf(status);
          for (const [label, next] of [['← Voltar',statuses[index-1]],['Avançar →',statuses[index+1]]]) {
            if (!next) continue;
            const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
            button.setAttribute('aria-label', `${label} ação ${task.name} para ${next}`);
            button.addEventListener('click', () => move(task.id,next)); actions.append(button);
          }
          card.append(title,meta,actions); body.append(card);
        }
      }
    }
    for (const column of document.querySelectorAll('.board-column')) {
      column.addEventListener('dragover', event => { event.preventDefault(); column.classList.add('drag-over'); });
      column.addEventListener('dragleave', event => { if (!column.contains(event.relatedTarget)) column.classList.remove('drag-over'); });
      column.addEventListener('drop', event => { event.preventDefault(); column.classList.remove('drag-over'); move(Number(event.dataTransfer.getData('text/plain')), column.dataset.status); });
    }
    $('owner').addEventListener('change', renderBoard);
    $('priority').addEventListener('change', renderBoard);
    $('reset-tasks').addEventListener('click', () => { tasks = seed.map(task => ({...task})); persist(); renderBoard(); });
    renderBoard();
  }
})();
