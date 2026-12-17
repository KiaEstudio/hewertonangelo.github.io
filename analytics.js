(() => {
  const $ = id => document.getElementById(id);
  const integer = new Intl.NumberFormat('pt-BR');
  const percentage = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const svgNS = 'http://www.w3.org/2000/svg';
  $('year').textContent = String(new Date().getFullYear());

  function svgElement(tag, attrs, text) {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, String(value));
    if (text !== undefined) element.textContent = text;
    return element;
  }

  fetch('../assets/data/loss-analytics.json')
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      const months = Object.keys(data.months).sort();
      $('month').addEventListener('change', render);
      $('cluster').addEventListener('change', render);
      render();

      function render() {
        const selected = $('month').value;
        const item = data.months[selected];
        const scope = $('cluster').value;
        if (!item) return;

        $('volume').textContent = integer.format(item.volume);
        $('losses').textContent = integer.format(item.losses);
        $('rate').textContent = `${percentage.format(item.rate)}%`;
        $('forecast').textContent = item.forecast_losses === undefined ? '—' : integer.format(item.forecast_losses);
        $('forecast-label').textContent = item.forecast_losses === undefined ? 'Mês encerrado · sem projeção' : `Estimativa de ${item.observed_days} para ${item.days_in_month} dias`;
        $('visual-rate').firstChild.textContent = percentage.format(item.rate);

        renderTrend(months, data.months, selected);
        renderStages(item);
        renderRanking(item, scope);
        renderValue(item);

        const valid = item.stages.reduce((sum, row) => sum + row.losses, 0) === item.losses
          && item.units.reduce((sum, row) => sum + row.volume, 0) === item.volume
          && item.units.reduce((sum, row) => sum + row.losses, 0) === item.losses;
        $('sample-check').textContent = valid
          ? `CHECK OK · ${integer.format(data.meta.raw_events)} eventos → ${integer.format(data.meta.distinct_shipments)} remessas únicas`
          : 'INCONSISTÊNCIA NA AMOSTRA · CONFIRA O CÓDIGO';
      }
    })
    .catch(() => { $('dashboard-error').hidden = false; $('sample-check').textContent = 'AMOSTRA INDISPONÍVEL'; });

  function renderTrend(months, items, selected) {
    const svg = $('trend-chart');
    svg.replaceChildren();
    const rates = months.map(month => items[month].rate);
    const low = Math.max(0, Math.floor((Math.min(...rates) - .45) * 10) / 10);
    const high = Math.ceil((Math.max(...rates) + .25) * 10) / 10;
    const points = rates.map((rate, index) => ({
      x: 54 + index * 151,
      y: 148 - (rate - low) / (high - low) * 111,
      rate,
      month: months[index]
    }));
    for (const y of [37, 93, 148]) {
      svg.append(svgElement('line', { x1: 30, y1: y, x2: 530, y2: y, stroke: '#3d5b6d', 'stroke-dasharray': '4 6' }));
    }
    const line = points.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ');
    svg.append(svgElement('path', { d: `${line} L ${points.at(-1).x} 149 L ${points[0].x} 149 Z`, fill: '#3ba69a', opacity: '.13' }));
    svg.append(svgElement('path', { d: line, fill: 'none', stroke: '#79e7d5', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    for (const p of points) {
      const active = p.month === selected;
      svg.append(svgElement('circle', { cx: p.x, cy: p.y, r: active ? 8 : 5, fill: active ? '#ff9a78' : '#79e7d5', stroke: '#132638', 'stroke-width': 3 }));
      svg.append(svgElement('text', { x: p.x, y: p.y - 17, fill: active ? '#ffb390' : '#b5d5d7', 'text-anchor': 'middle', 'font-size': 11, 'font-family': 'IBM Plex Mono, monospace' }, `${percentage.format(p.rate)}%`));
    }
    svg.setAttribute('aria-label', `Taxa sintética por mês: ${points.map(p => `${p.month} ${percentage.format(p.rate)}%`).join(', ')}`);
  }

  function renderStages(item) {
    const root = $('stage-list'); root.replaceChildren();
    for (const stage of item.stages) {
      const row = document.createElement('div'); row.className = 'stage-row';
      const label = document.createElement('div'); label.className = 'stage-label';
      const name = document.createElement('span'); name.textContent = stage.name;
      const amount = document.createElement('strong');
      const share = item.losses ? stage.losses / item.losses * 100 : 0;
      amount.textContent = `${integer.format(stage.losses)} · ${percentage.format(share)}%`;
      label.append(name, amount);
      const track = document.createElement('div'); track.className = 'stage-track';
      track.setAttribute('role', 'img'); track.setAttribute('aria-label', `${stage.name}: ${stage.losses} perdas, ${percentage.format(share)}% das perdas do mês`);
      const fill = document.createElement('i'); fill.style.setProperty('--bar-width', `${share}%`); track.append(fill);
      row.append(label, track); root.append(row);
    }
  }

  function renderRanking(item, scope) {
    const rows = $('unit-rows'); rows.replaceChildren();
    $('ranking-label').textContent = scope === 'all' ? 'AMBOS OS CLUSTERS' : `CLUSTER ${scope.toUpperCase()}`;
    for (const unit of item.units.filter(unit => scope === 'all' || unit.cluster === scope)) {
      const tr = document.createElement('tr');
      for (const content of [String(unit.rank).padStart(2, '0'), unit.name, unit.cluster, integer.format(unit.losses), `${percentage.format(unit.rate)}%`]) {
        const td = document.createElement('td'); td.textContent = content; tr.append(td);
      }
      rows.append(tr);
    }
  }

  function renderValue(item) {
    $('high-value').textContent = integer.format(item.high_value_items);
    $('high-value-aged').textContent = integer.format(item.high_value_aged);
    const share = item.high_value_items ? item.high_value_aged / item.high_value_items * 100 : 0;
    $('age-fill').style.setProperty('--bar-width', `${share}%`);
    $('age-explanation').textContent = `${percentage.format(share)}% dos itens deste recorte têm aging acima de 2 dias. Critério: percentil 90 do valor na amostra.`;
  }
})();
