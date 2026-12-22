'use strict';

const DAY = 86400000;
const LIMIT = 12;

// UTC is only a calendar counter. Dates never pass through the browser's time zone.
function allocate(arrival, stays) {
  const first = Date.parse(arrival + 'T00:00:00Z');
  if (
    !Number.isFinite(first) ||
    arrival < '1900-01-01' ||
    arrival > '9998-12-31' ||
    new Date(first).toISOString().slice(0, 10) !== arrival
  ) {
    throw new RangeError('Choose a valid first check-in date between 1900 and 9998.');
  }
  if (!Array.isArray(stays) || stays.length < 1 || stays.length > LIMIT) {
    throw new RangeError('Plan between 1 and 12 overnight stops.');
  }
  let cursor = first;
  let nights = 0;
  const schedule = stays.map(({ place, count }, i) => {
    if (typeof place !== 'string' || !place.trim())
      throw new RangeError('Name stop ' + (i + 1) + ' to complete the plan.');
    if (!Number.isInteger(count) || count < 1 || count > 60) {
      throw new RangeError('Enter 1 to 60 whole nights for stop ' + (i + 1) + '.');
    }
    const start = cursor;
    cursor += count * DAY;
    if (new Date(cursor).getUTCFullYear() > 9999)
      throw new RangeError('Choose an earlier start date.');
    nights += count;
    return { place: place.trim(), count, start, end: cursor };
  });
  return {
    schedule,
    nights,
    days: nights + 1,
    transfers: schedule.length - 1,
    fullDays: nights - schedule.length,
    departure: cursor,
  };
}

if (typeof module !== 'undefined') module.exports = { allocate };

if (typeof document !== 'undefined') {
  const el = (id) => document.getElementById(id);
  const stops = el('stops');
  const add = el('add-stop');
  const fmt = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const date = (ms) => fmt.format(ms);
  const qty = (n, unit) => n + ' ' + unit + (n === 1 ? '' : 's');
  function element(tag, text, css) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (css) node.className = css;
    return node;
  }
  function render() {
    const timeline = el('timeline');
    timeline.replaceChildren();
    const stays = [...stops.children].map((row) => ({
      place: row.querySelector('.base-place').value,
      count: row.querySelector('.base-count').valueAsNumber,
    }));
    let plan;
    try {
      plan = allocate(el('arrival').value, stays);
    } catch (error) {
      el('night-total').textContent = '';
      el('night-details').textContent = error.message;
      return;
    }
    el('night-total').textContent = qty(plan.nights, 'night') + ' · ' + qty(plan.days, 'day');
    el('night-details').textContent =
      qty(plan.fullDays, 'full day') +
      ' at your bases · ' +
      qty(plan.transfers, 'transfer day') +
      '. Depart ' +
      date(plan.departure) +
      '.';
    plan.schedule.forEach((s, i) => {
      const li = element('li', '');
      const label = i ? 'Transfer from ' + plan.schedule[i - 1].place : 'Arrival';
      li.append(
        element('span', label + ' · ' + date(s.start), 'change-base'),
        element('strong', s.place + ' · ' + qty(s.count, 'night')),
        element('span', 'Check out ' + date(s.end), 'muted'),
        element(
          'span',
          s.count === 1
            ? 'No full day between check-in and check-out.'
            : qty(s.count - 1, 'full day') + ' here.',
        ),
      );
      timeline.append(li);
    });
  }
  function numberRows() {
    const rows = [...stops.children];
    rows.forEach((row, i) => {
      row.querySelector('.eyebrow').textContent = 'Stop ' + (i + 1);
      const remove = row.querySelector('button');
      remove.disabled = rows.length === 1;
      remove.setAttribute('aria-label', 'Remove stop ' + (i + 1));
      row.querySelector('.base-place').setAttribute('aria-label', 'Base for stop ' + (i + 1));
      row.querySelector('.base-count').setAttribute('aria-label', 'Nights at stop ' + (i + 1));
    });
    add.disabled = rows.length >= LIMIT;
  }
  function insert(place, count) {
    const row = element('div', '', 'stay-line');
    row.innerHTML =
      '<div class="stay-head"><span class="eyebrow"></span><button type="button" class="secondary">Remove</button></div>' +
      '<label>Base<input class="base-place" type="text" list="bases" maxlength="60" required placeholder="Town or city"></label>' +
      '<label>Nights<input class="base-count" type="number" min="1" max="60" step="1" required></label>';
    row.querySelector('.base-place').value = place;
    row.querySelector('.base-count').value = count;
    row.querySelector('button').addEventListener('click', () => {
      const neighbor = row.nextElementSibling || row.previousElementSibling;
      if (!neighbor) return;
      row.remove();
      numberRows();
      render();
      neighbor.querySelector('.base-place').focus();
    });
    stops.append(row);
    return row;
  }
  function restore() {
    const now = new Date();
    const two = (n) => String(n).padStart(2, '0');
    el('arrival').value = [now.getFullYear(), two(now.getMonth() + 1), two(now.getDate())].join(
      '-',
    );
    stops.replaceChildren();
    insert('İstanbul', 3);
    insert('Göreme', 2);
    insert('Selçuk', 2);
    numberRows();
    render();
  }
  add.addEventListener('click', () => {
    if (stops.children.length >= LIMIT) return;
    const row = insert('', 1);
    numberRows();
    render();
    row.querySelector('.base-place').focus();
  });
  el('restore').addEventListener('click', restore);
  stops.addEventListener('input', render);
  el('arrival').addEventListener('input', render);
  restore();
}

if (typeof document !== 'undefined') {
  document.getElementById('print-plan').addEventListener('click', () => window.print());
}
