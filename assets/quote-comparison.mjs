const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });
const costFields = [
  ['labour', 'Labour'],
  ['materials', 'Materials'],
  ['permits', 'Permits'],
  ['disposal', 'Disposal'],
  ['other', 'Other priced work'],
  ['tax', 'Taxes']
];
const textFields = [
  ['warranty', 'Warranty'],
  ['payments', 'Payment schedule'],
  ['exclusions', 'Exclusions and open questions']
];
const format = (cents) => cents === null ? 'Unspecified' : currency.format(cents / 100);

export function summarizeQuote(values) {
  const known = costFields.map(([key]) => values[key]).filter((value) => value !== null);
  const lineTotal = known.length ? known.reduce((sum, value) => sum + value, 0) : null;
  const missing = costFields.filter(([key]) => values[key] === null).map(([, label]) => label);
  const followUp = textFields.slice(0, 2).filter(([key]) => !values[key]).map(([, label]) => label);
  const stated = values.total;
  const basis = stated ?? lineTotal;
  return {
    lineTotal,
    missing,
    followUp,
    difference: stated !== null && lineTotal !== null ? stated - lineTotal : null,
    planningTotal: basis === null ? null : basis + (values.allowance ?? 0)
  };
}

function append(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function renderQuote(destination, panel) {
  const article = document.createElement('article');
  article.className = 'planning-quote-card';
  destination.append(article);
  append(article, 'h4', panel.querySelector('legend').textContent);
  const values = Object.fromEntries(Array.from(panel.querySelectorAll('[data-quote-field]'), (field) => [
    field.dataset.quoteField,
    field.type === 'number' ? (field.value === '' ? null : Math.round(field.valueAsNumber * 100)) : field.value.trim()
  ]));
  if (Object.values(values).every((value) => value === null || value === '')) {
    append(article, 'p', 'No quote details entered.');
    return;
  }

  const quote = summarizeQuote(values);
  const list = append(article, 'dl', '');
  const row = (label, value) => {
    const pair = append(list, 'div', '');
    append(pair, 'dt', label);
    append(pair, 'dd', value);
  };
  costFields.forEach(([key, label]) => row(label, format(values[key])));
  row('Sum of entered lines', format(quote.lineTotal));
  row('Stated quote total', format(values.total));
  row('Possible extra costs (your allowance)', format(values.allowance));
  row(values.total === null ? 'Planning total based on entered lines' : 'Planning total based on stated quote',
    format(quote.planningTotal));
  textFields.forEach(([key, label]) => row(label, values[key] || 'Unspecified'));

  if (quote.missing.length) append(article, 'p', `Confirm omitted amounts: ${quote.missing.join(', ')}.`);
  if (quote.followUp.length) append(article, 'p', `Confirm terms: ${quote.followUp.join(', ')}.`);
  if (quote.difference !== null && quote.difference !== 0) {
    append(article, 'p', `The stated total differs from the entered lines by ${format(Math.abs(quote.difference))}. Check for bundled amounts, credits or missing lines before comparing totals.`);
  }
}

function init(form) {
  const count = document.querySelector('#quote-count');
  const destination = document.querySelector('#quote-comparison-results');
  const grid = destination.querySelector('[data-comparison-cards]');
  const status = form.querySelector('output');
  const panels = Array.from(form.querySelectorAll('[data-quote-panel]'));
  const updatePanels = () => {
    panels.forEach((panel, index) => {
      panel.disabled = index >= Number(count.value);
      panel.hidden = panel.disabled;
    });
  };
  const clearResults = () => {
    destination.hidden = true;
    status.textContent = '';
  };
  const printButton = destination.querySelector('button');
  printButton.addEventListener('click', () => {
    document.body.classList.add('print-quote-comparison');
    window.print();
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('print-quote-comparison'));
  form.addEventListener('input', clearResults);
  form.addEventListener('change', clearResults);
  count.addEventListener('change', updatePanels);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    grid.replaceChildren();
    panels.filter((panel) => !panel.disabled).forEach((panel) => renderQuote(grid, panel));
    destination.hidden = false;
    status.textContent = 'Comparison updated. Review the results below.';
  });
  updatePanels();
  form.querySelector('button').disabled = false;
}

const comparison = globalThis.document?.querySelector('[data-quote-comparison]');
if (comparison) init(comparison);
