(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  if (!$('plan-explorer')) return;

  const defs = [
    ['w', 'Plus weekly credit equivalent', 600, 1175, 2000],
    ['r', 'Five-hour / weekly allowance (%)', 5, 15, 35],
    ['e', 'Hours until throttled', 1.5, 2, 2.5],
    ['p', 'Purchased credit price ($)', .01, .04, .08],
    ['z', 'Paid reset price ($)', .5, 5, 15],
    ['a', 'Pro 100 / Plus capacity', 5, 12, 16],
    ['b', 'Pro 200 / Pro 100 capacity', 1.1, 1.3, 2],
    ['c', 'Pro 500 / Pro 200 capacity', 1.3, 2, 3]
  ];
  const names = ['Plus + credits', 'Plus + resets', 'Plus + hybrid', 'Pro 100', 'Pro 200', 'Pro 500'];
  const priceNames = ['Plus', 'Pro 100', 'Pro 200', 'Pro 500'];
  const prices = [20, 100, 200, 500];
  const rangeLabels = ['Minimum', 'Most likely', 'Maximum'];
  const money = x => Number.isFinite(x) ? (Math.round(x) < 0 ? '−$' : '$') + Math.abs(Math.round(x)).toLocaleString('en-US') : '—';
  const percent = x => (Math.round(x * 100) / 100).toFixed(2) + '%';
  let rows = [];
  let completedConfig;

  function strategyNames(config) {
    return config.credits || config.resets ? names : ['Plus (included)', ...names.slice(1)];
  }

  $('ranges').innerHTML = defs.map(([key, label, ...values]) =>
    `<fieldset><legend>${label}</legend><div class="plan-range-values">${values.map((value, i) =>
      `<label>${rangeLabels[i]}<input aria-label="${label} ${rangeLabels[i]}" id="${key}${i}" type="number" step="any" value="${value}"></label>`
    ).join('')}</div></fieldset>`
  ).join('');
  $('prices').innerHTML = priceNames.map((name, i) =>
    `<label>${name} ($)<input id="s${i}" type="number" min="0" step="any" value="${prices[i]}"></label>`
  ).join('');

  function rng(seed) {
    return () => {
      seed |= 0;
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function triangular([min, mode, max], u) {
    if (min === max) return min;
    return u < (mode - min) / (max - min)
      ? min + Math.sqrt(u * (max - min) * (mode - min))
      : max - Math.sqrt((1 - u) * (max - min) * (max - mode));
  }

  // Advance to the next allowance or work boundary using the supplied model.
  function simulate(x, mode, multiplier, config, shortCap = mode !== 'pro') {
    const weekly = x.w * multiplier;
    const burst = x.w * x.r / 100;
    const rate = burst / x.e;
    const epsilon = 1e-7;
    let w = 0, h = 0, weeklyReset = -1, burstReset = -1, credits = 0, resets = 0;
    for (let day = 0; day < 28; day++) {
      if (day % 7 >= config.days) continue;
      let t = day * 24;
      const end = t + config.hours;
      let guard = 0;
      while (t < end - epsilon) {
        if (++guard > 10000) return Infinity;
        if (t >= weeklyReset - epsilon) {
          w = weekly;
          weeklyReset = t + 168;
        }
        if (t >= burstReset - epsilon) {
          h = burst;
          burstReset = t + 5;
        }
        const capacity = Math.min(w, shortCap ? h : Infinity);
        const boundary = Math.min(end, weeklyReset, shortCap ? burstReset : Infinity);
        if (capacity > epsilon) {
          const dt = Math.min(boundary - t, capacity / rate);
          w -= dt * rate;
          if (shortCap) h -= dt * rate;
          t += dt;
          continue;
        }
        const gap = Math.max(0, boundary - t);
        const usable = Math.min(burst, rate * Math.min(5, end - t, gap));
        if (mode === 'reset' || (mode === 'hybrid' && x.z < x.p * usable)) {
          resets++;
          w = weekly;
          h = burst;
          weeklyReset = t + 168;
          burstReset = t + 5;
          continue;
        }
        if (!config.credits) return Infinity;
        credits += gap * rate;
        t = boundary;
      }
    }
    return (credits * x.p + resets * x.z) * 52 / 48;
  }

  function configuration() {
    const errors = [];
    document.querySelectorAll('.plan-explorer input[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    function fail(ids, message) {
      errors.push(message);
      ids.forEach(id => $(id).setAttribute('aria-invalid', 'true'));
    }
    function number(id, label, min, max = Infinity, integer = false) {
      const raw = $(id).value.trim();
      const value = Number(raw);
      if (!raw || !Number.isFinite(value) || (integer && !Number.isInteger(value))) {
        fail([id], `${label}: enter a valid ${integer ? 'whole number' : 'number'}.`);
        return NaN;
      }
      if (value < min || value > max) {
        const lower = min === Number.MIN_VALUE ? 'greater than zero' : 'at least ' + min;
        fail([id], `${label}: must be ${lower}${Number.isFinite(max) ? ' and no more than ' + max : ''}.`);
        return NaN;
      }
      return value;
    }
    const days = number('days', 'Days per week', 1, 7, true);
    const hours = number('hours', 'Hours per day', Number.MIN_VALUE, 24);
    const n = number('n', 'Simulations', 100, 1000000, true);
    const seed = number('seed', 'Random seed', -2147483648, 4294967295, true);
    const ranges = defs.map(([key, label], i) => {
      const ids = [key + '0', key + '1', key + '2'];
      const min = i >= 5 ? 1 : i < 3 ? Number.MIN_VALUE : 0;
      const values = ids.map((id, j) => number(id, label + ' (' + rangeLabels[j] + ')', min, i === 1 ? 100 : Infinity));
      if (values.every(Number.isFinite) && (values[0] > values[1] || values[1] > values[2])) {
        fail(ids, label + ': minimum must be ≤ most likely ≤ maximum.');
      }
      return values;
    });
    const subscriptions = priceNames.map((name, i) => number('s' + i, name + ' monthly price', 0));
    if (errors.length) {
      const first = document.querySelector('.plan-explorer input[aria-invalid]');
      const details = first.closest('details');
      if (details) details.open = true;
      first.focus();
      throw new Error(errors.join('\n'));
    }
    return {days, hours, n, seed, ranges, prices: subscriptions, credits: $('credits').checked, resets: $('resets').checked};
  }

  function status(message, error = false) {
    $('status').textContent = message;
    $('status').classList.toggle('error', error);
  }

  function sampleCosts(x, config) {
    const includedOnly = !config.credits && !config.resets;
    const plus = config.prices[0];
    return [
      config.credits || includedOnly ? plus + simulate(x, 'credit', 1, config) : Infinity,
      config.resets ? plus + simulate(x, 'reset', 1, config) : Infinity,
      config.credits && config.resets ? plus + simulate(x, 'hybrid', 1, config) : Infinity,
      ...[x.a, x.a * x.b, x.a * x.b * x.c].map((m, j) => config.prices[j + 1] + simulate(x, 'pro', m, config))
    ];
  }

  function configurationSummary(config) {
    return [
      `${config.days} days/week · ${config.hours} active hours/day · ${config.n.toLocaleString()} draws · seed ${config.seed}`,
      `Purchased credits: ${config.credits ? 'enabled' : 'disabled'} · Paid resets: ${config.resets ? 'enabled' : 'disabled'}`,
      'Monthly subscriptions ($): ' + priceNames.map((name, i) => `${name} ${config.prices[i]}`).join(' · '),
      'Triangular ranges (minimum / most likely / maximum):',
      ...defs.map(([, label], i) => `${label}: ${config.ranges[i].join(' / ')}`)
    ].join('\n');
  }

  let completedInputs;
  function inputSnapshot() {
    return JSON.stringify(Array.from($('plan-explorer').querySelectorAll('input'),
      input => input.type === 'checkbox' ? input.checked : input.value));
  }
  function flagEdits() {
    $('stale').hidden = !completedInputs || inputSnapshot() === completedInputs;
  }
  $('plan-explorer').addEventListener('input', flagEdits);

  async function run() {
    if ($('run').disabled) return;
    let config;
    try {
      config = configuration();
    } catch (error) {
      status(error.message, true);
      return;
    }

    $('run').disabled = $('restore').disabled = $('csv').disabled = $('print').disabled = true;
    $('progress').hidden = false;
    $('progress').value = 0;
    const runInputs = inputSnapshot();
    flagEdits();
    const nextRows = [];
    const random = rng(config.seed);
    const started = performance.now();
    let lastYield = started;
    try {
      status('Starting ' + config.n.toLocaleString() + ' draws…');
      await new Promise(resolve => setTimeout(resolve, 0));
      for (let i = 0; i < config.n; i++) {
        const x = Object.fromEntries(defs.map(([key], j) => [key, triangular(config.ranges[j], random())]));
        const costs = sampleCosts(x, config);
        const resetWithoutCap = config.resets
          ? config.prices[0] + simulate(x, 'reset', 1, config, false)
          : Infinity;
        const creditWithoutCap = config.credits
          ? config.prices[0] + simulate(x, 'credit', 1, config, false)
          : Infinity;
        const proUtilization = config.days * config.hours * x.r / 100 / x.e / x.a;
        nextRows.push({...x, costs, resetWithoutCap, creditWithoutCap, proUtilization});
        if (i % 250 === 0 && performance.now() - lastYield > 60) {
          $('progress').value = 100 * (i + 1) / config.n;
          status(`Running ${(i + 1).toLocaleString()} / ${config.n.toLocaleString()} draws…`);
          await new Promise(resolve => setTimeout(resolve, 0));
          lastYield = performance.now();
        }
      }
      $('progress').value = 100;
      status('Drawing charts and calculating percentiles…');
      await new Promise(resolve => setTimeout(resolve, 0));
      render(config, nextRows);
      rows = nextRows;
      completedConfig = config;
      completedInputs = runInputs;
      flagEdits();
      $('completed-config').textContent = configurationSummary(config);
      status(`Completed ${config.n.toLocaleString()} draws · seed ${config.seed} · ${((performance.now() - started) / 1000).toFixed(1)} s`);
    } catch (error) {
      console.error(error);
      status('Simulation failed: ' + error.message + '. Try fewer draws or adjust the inputs.', true);
    } finally {
      $('run').disabled = $('restore').disabled = false;
      $('csv').disabled = $('print').disabled = !completedConfig;
      $('progress').hidden = true;
    }
  }

  function quantile(sorted, p) {
    if (!sorted.length) return undefined;
    const index = (sorted.length - 1) * p;
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
  }

  function sortedFinite(values) {
    return values.filter(Number.isFinite).sort((a, b) => a - b);
  }

  // Native SVG uses the site's theme variables and needs no remote dependency.
  function svgElement(parent, tag, attrs, text) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
    if (text !== undefined) element.textContent = text;
    parent.append(element);
    return element;
  }

  function chart(id, height, label) {
    $(id).replaceChildren();
    return svgElement($(id), 'svg', {viewBox: `0 0 600 ${height}`, role: 'img', 'aria-label': label});
  }

  function mark(parent, tag, attrs, label) {
    const element = svgElement(parent, tag, {...attrs, tabindex: 0, 'aria-label': label});
    svgElement(element, 'title', {}, label);
    return element;
  }

  function ticks(min, max, count = 4) {
    const raw = (max - min) / count;
    if (raw <= 0 || !Number.isFinite(raw)) return [min];
    const power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].find(value => value * power >= raw) * power;
    const values = [];
    for (let i = Math.ceil(min / step); i <= Math.floor(max / step) && values.length < 20; i++) {
      values.push(i * step);
    }
    return values;
  }

  function axis(svg, min, max, start, end, y, format, top = 0, values = ticks(min, max)) {
    const group = svgElement(svg, 'g', {class: 'axis'});
    svgElement(group, 'line', {x1: start, x2: end, y1: y, y2: y, class: 'axis-baseline'});
    values.forEach(value => {
      const x = start + (end - start) * (value - min) / (max - min);
      svgElement(group, 'line', {x1: x, x2: x, y1: top, y2: y, class: 'axis-grid'});
      svgElement(group, 'text', {x, y: y + 20, 'text-anchor': 'middle', 'font-size': 12}, format(value));
    });
  }

  function tally(rows) {
    const wins = names.map(() => 0);
    const planWins = priceNames.map(() => 0);
    let valid = 0;
    for (const row of rows) {
      const min = Math.min(...row.costs);
      if (!Number.isFinite(min)) continue;
      valid++;
      const tied = row.costs.map((cost, i) => Math.abs(cost - min) < 1e-8 ? i : -1).filter(i => i >= 0);
      tied.forEach(i => wins[i] += 1 / tied.length);
      // All three Plus strategies represent a single subscription.
      const plans = new Set(tied.map(i => Math.max(0, i - 2)));
      plans.forEach(i => planWins[i] += 1 / plans.size);
    }
    return {wins, planWins, valid};
  }

  function render(config, rows) {
    const names = strategyNames(config);
    const {wins, planWins, valid} = tally(rows);
    const stats = names.map((name, i) => {
      const costs = sortedFinite(rows.map(row => row.costs[i]));
      return {name, i, win: 100 * wins[i] / rows.length, lo: quantile(costs, .05),
        med: quantile(costs, .5), hi: quantile(costs, .95), feasible: costs.length / rows.length};
    });
    const plans = priceNames.map((name, i) => ({name, win: 100 * planWins[i] / rows.length}));
    const topShare = Math.max(...plans.map(plan => plan.win));
    const leaders = plans.filter(plan => Math.abs(plan.win - topShare) < 1e-8);
    const winner = leaders.map(plan => plan.name).join(' / ');
    const diff = sortedFinite(rows.map(row => Math.min(...row.costs.slice(0, 3)) - Math.min(...row.costs.slice(3))));
    $('winner').textContent = valid ? winner : 'None';
    $('share').textContent = percent(topShare);
    const saving = quantile(diff, .5);
    $('saving').textContent = money(saving);
    $('paired-count').textContent = diff.length
      ? `Median savings across ${diff.length.toLocaleString()} comparable draws. ${saving < 0 ? 'A negative amount means Plus costs less.' : ''}`
      : 'No draws where both Plus and Pro could finish the work.';
    const utilization = sortedFinite(rows.map(row => row.proUtilization));
    $('pro-utilization').textContent = (100 * quantile(utilization, .5)).toFixed(1) + '%';
    renderCounterfactual(stats, config, rows);
    const cssClass = d => 'mark' + (valid && leaders.some(plan => plan.name === d.name) ? ' winner' : '');
    const start = 142, end = 515;
    let svg = chart('wins', 192, 'Percentage of simulations won by each plan');
    axis(svg, 0, 100, start, end, 160, value => value + '%', 6, [0, 25, 50, 75, 100]);
    plans.forEach((d, i) => {
      const y = 12 + i * 36;
      svgElement(svg, 'text', {x: start - 10, y: y + 17, 'text-anchor': 'end', 'font-size': 13}, d.name);
      mark(svg, 'rect', {x: start, y, width: (end - start) * d.win / 100, height: 21, class: cssClass(d)}, `${d.name}: ${percent(d.win)}`);
      svgElement(svg, 'text', {x: 590, y: y + 17, 'text-anchor': 'end', class: cssClass(d) + ' value-label', 'font-size': 13}, percent(d.win));
    });

    svg = chart('interval', 272, 'Median and central 90 percent range of monthly bills');
    const max = Math.max(1, ...stats.map(d => d.hi || 0)) * 1.05;
    const x = value => start + (end - start) * value / max;
    axis(svg, 0, max, start, end, 238, money, 7);
    stats.forEach((d, i) => {
      const y = 26 + i * 36;
      svgElement(svg, 'text', {x: start - 10, y: y + 4, 'text-anchor': 'end', 'font-size': 13}, d.name);
      svgElement(svg, 'text', {x: 590, y: y + 4, 'text-anchor': 'end', 'font-size': 13, class: 'value-label'}, money(d.med));
      if (!Number.isFinite(d.med)) return;
      svgElement(svg, 'line', {x1: x(d.lo), x2: x(d.hi), y1: y, y2: y, 'stroke-width': 3, class: cssClass(d)});
      [d.lo, d.hi].forEach(value => svgElement(svg, 'line', {x1: x(value), x2: x(value), y1: y - 5, y2: y + 5, class: cssClass(d)}));
      mark(svg, 'circle', {cx: x(d.med), cy: y, r: 5, class: cssClass(d) + ' median'},
        `${d.name}: 5th percentile ${money(d.lo)}, median ${money(d.med)}, 95th percentile ${money(d.hi)}`);
    });

    svg = chart('hist', 282, 'Distribution of monthly savings from choosing Pro over Plus');
    if (diff.length) {
      let min = Math.min(0, diff[0]), maxDiff = Math.max(0, diff[diff.length - 1]);
      if (min === maxDiff) { min--; maxDiff++; }
      // Align equal-width bins to zero, so every bin represents one side of break-even.
      const step = (maxDiff - min) / 30;
      min = Math.floor(min / step) * step;
      const bins = Array(Math.max(1, Math.ceil((maxDiff - min) / step))).fill(0);
      maxDiff = min + bins.length * step;
      diff.forEach(value => bins[Math.min(bins.length - 1, Math.max(0, Math.floor((value - min) / step)))]++);
      const maxPercent = Math.max(...bins) * 100 / diff.length;
      const yTicks = ticks(0, maxPercent, 4);
      const scale = value => 48 + (574 - 48) * (value - min) / (maxDiff - min);
      const y = value => 220 - 180 * value / maxPercent;
      const yAxis = svgElement(svg, 'g', {class: 'axis'});
      svgElement(yAxis, 'text', {x: 48, y: 16, 'font-size': 12}, 'Share of draws');
      yTicks.forEach(value => {
        svgElement(yAxis, 'line', {x1: 48, x2: 574, y1: y(value), y2: y(value), class: 'axis-grid'});
        svgElement(yAxis, 'text', {x: 40, y: y(value) + 4, 'text-anchor': 'end', 'font-size': 12}, value + '%');
      });
      bins.forEach((count, i) => {
        const lo = min + step * i, hi = lo + step;
        const height = 220 - y(count * 100 / diff.length);
        mark(svg, 'rect', {x: scale(lo) + 0.5, y: 220 - height, height, width: Math.max(0, scale(hi) - scale(lo) - 1),
          class: lo < -step * 1e-8 ? 'negative' : 'positive'}, `${money(lo)} to ${money(hi)}: ${count} draws (${percent(100 * count / diff.length)})`);
      });
      axis(svg, min, maxDiff, 48, 574, 220, money, 220);
      svgElement(svg, 'line', {x1: scale(0), x2: scale(0), y1: 25, y2: 220, class: 'break-even-line'});
      if (min < 0) svgElement(svg, 'text', {x: 48, y: 268, class: 'negative value-label', 'font-size': 12}, 'Plus cheaper');
      if (maxDiff > 0) svgElement(svg, 'text', {x: 574, y: 268, 'text-anchor': 'end', class: 'positive value-label', 'font-size': 12}, 'Pro cheaper');
    } else {
      svgElement(svg, 'text', {x: 20, y: 40, 'font-size': 15}, 'No comparable feasible Plus and Pro draws.');
    }

    $('table').innerHTML = '<thead><tr><th scope="col">Strategy</th><th scope="col">Wins</th><th scope="col">5th pct.</th><th scope="col">Median</th><th scope="col">95th pct.</th><th scope="col">Feasible</th></tr></thead><tbody>' +
      stats.map(d => `<tr><th scope="row">${d.name}</th><td>${percent(d.win)}</td><td>${money(d.lo)}</td><td>${money(d.med)}</td><td>${money(d.hi)}</td><td>${(100 * d.feasible).toFixed(1)}%</td></tr>`).join('') + '</tbody>';
    $('interpret').textContent = `At ${config.days * config.hours} active AI hours per week, ${valid ? winner + (leaders.length > 1 ? ' tie at ' : ' wins ') + percent(topShare) + ' of all draws' : 'no strategy is feasible'}. The five-hour bottleneck can force purchases before the weekly budget is exhausted. ${((rows.length - valid) / rows.length * 100).toFixed(2)}% of draws have no feasible strategy. Cost percentiles are conditional on feasibility.`;
  }

  function renderCounterfactual(stats, config, rows) {
    const noCap = sortedFinite(rows.map(row => row.resetWithoutCap));
    const medians = [stats[1].med, quantile(noCap, .5), stats[3].med];
    const max = Math.max(1, ...medians.filter(Number.isFinite));
    ['counter-with-cap', 'counter-without-cap', 'counter-pro'].forEach((id, i) => {
      const value = medians[i];
      const row = $(id);
      row.querySelector('.plan-bar').style.setProperty('--bar-width', (Number.isFinite(value) ? 100 * value / max : 0) + '%');
      row.querySelector('strong').textContent = money(value);
    });
    if (config.resets && noCap.length) {
      const wins = noCap.filter(cost => cost < config.prices[1]).length;
      $('counterfactual-status').textContent = `Without the five-hour cap, Plus with resets costs less than the Pro 100 subscription price in ${percent(100 * wins / rows.length)} of all sampled scenarios.`;
    } else {
      $('counterfactual-status').textContent = 'Enable paid resets in the scenario to compare reset costs.';
    }
    const dollars = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
    const uncappedCreditMedian = quantile(sortedFinite(rows.map(row => row.creditWithoutCap)), .5);
    $('counter-credit-with-cap').textContent = config.credits && Number.isFinite(stats[0].med) ? dollars.format(stats[0].med) : '—';
    $('counter-credit-without-cap').textContent = Number.isFinite(uncappedCreditMedian) ? dollars.format(uncappedCreditMedian) : '—';
  }

  function updateBreakEven() {
    const value = Number($('hour-value').value);
    const days = Number($('time-days').value);
    const valid = Number.isFinite(value) && value >= 1 && Number.isInteger(days) && days >= 1 && days <= 7;
    const hours = 80 / value;
    $('break-even-hours').textContent = valid ? hours.toFixed(2) + 'h' : '—';
    $('break-even-minutes').textContent = valid ? (hours * 60 / (days * 52 / 12)).toFixed(1) : '—';
  }

  $('hour-value').addEventListener('input', updateBreakEven);
  $('time-days').addEventListener('input', updateBreakEven);
  updateBreakEven();

  $('run').onclick = run;
  $('restore').onclick = () => {
    defs.forEach(([key, label, ...values]) => values.forEach((value, i) => $(key + i).value = value));
    prices.forEach((value, i) => $('s' + i).value = value);
    Object.entries({days: 4, hours: 12, n: 20000, seed: 42}).forEach(([id, value]) => $(id).value = value);
    $('credits').checked = $('resets').checked = true;
    run();
  };
  $('csv').onclick = () => {
    if (!rows.length || $('run').disabled) return;
    const header = [...defs.map(d => d[0]), ...strategyNames(completedConfig), 'Plus + resets without five-hour cap', 'Plus + credits without five-hour cap', 'Pro 100 weekly utilization', 'Completed run configuration (JSON, first draw only)'];
    const metadata = {
      ...completedConfig,
      rangeOrder: defs.map(([key, label]) => ({key, label})),
      rangeValueOrder: rangeLabels,
      priceOrder: priceNames
    };
    const csvMetadata = '"' + JSON.stringify(metadata).replace(/"/g, '""') + '"';
    const data = [header.join(','), ...rows.map((row, i) =>
      [...defs.map(d => row[d[0]]), ...[...row.costs, row.resetWithoutCap, row.creditWithoutCap, row.proUtilization].map(v => Number.isFinite(v) ? v : ''), i === 0 ? csvMetadata : ''].join(',')
    )].join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([data], {type: 'text/csv'}));
    link.download = 'chatgpt-simulation-draws.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  window.addEventListener('beforeprint', () => {
    const settings = document.querySelector('.plan-run-settings');
    settings.dataset.wasOpen = String(settings.open);
    settings.open = true;
  });
  window.addEventListener('afterprint', () => {
    const settings = document.querySelector('.plan-run-settings');
    settings.open = settings.dataset.wasOpen === 'true';
  });
  $('print').onclick = () => window.print();
  $('run').disabled = $('restore').disabled = false;
  $('print').disabled = $('csv').disabled = true;
  run();
})();
