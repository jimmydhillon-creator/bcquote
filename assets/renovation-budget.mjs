const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

export function estimateBudget({ size, rates, fixed, scope, permit, disposal, reserve, tax }) {
  const scale = Math.round(scope * 100);
  const scaled = (rate, base) => Math.round((size * Math.round(rate * 100) + Math.round(base * 100)) * scale / 100);

  return [0, 1].map((bound) => {
    const labour = scaled(rates[bound], fixed[0]);
    const materials = scaled(rates[bound + 2], fixed[1]);
    const subtotal = labour + materials + permit + disposal;
    const gst = tax === 'none' ? 0 : Math.round((labour + materials + disposal) * 5 / 100);
    const pst = tax === 'retail' ? Math.round(materials * 7 / 100) : 0;
    const contingency = Math.round(subtotal * reserve / 100);
    return { labour, materials, permit, disposal, subtotal, gst, pst, contingency,
      total: subtotal + gst + pst + contingency };
  });
}

function init(form) {
  const result = document.querySelector('#budget-result');
  const material = form.querySelector('#budget-material');
  const scope = form.querySelector('#budget-scope');
  const price = (cents) => currency.format(cents / 100);
  const number = (id) => form.querySelector(id).valueAsNumber;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const [low, high] = estimateBudget({
      size: number('#budget-size'),
      rates: material.selectedOptions[0].dataset.rates.split(',').map(Number),
      fixed: form.dataset.fixed.split(',').map(Number),
      scope: Number(scope.value),
      permit: Math.round(number('#budget-permit') * 100),
      disposal: Math.round(number('#budget-disposal') * 100),
      reserve: number('#budget-reserve'),
      tax: form.querySelector('#budget-tax').value
    });

    result.querySelectorAll('[data-cost-line]').forEach((row) => {
      const key = row.dataset.costLine;
      row.querySelector('[data-low]').textContent = price(low[key]);
      row.querySelector('[data-high]').textContent = price(high[key]);
    });
    result.hidden = false;
    form.querySelector('output').textContent =
      `Estimated total for ${material.selectedOptions[0].textContent}, ${scope.selectedOptions[0].textContent.toLowerCase()}: ${price(low.total)} to ${price(high.total)}.`;
  });

  const clearResult = () => {
    result.hidden = true;
    form.querySelector('output').textContent = '';
  };
  form.addEventListener('input', clearResult);
  form.addEventListener('change', clearResult);
  form.querySelector('button').disabled = false;
}

const budgetForm = globalThis.document?.querySelector('[data-renovation-budget]');
if (budgetForm) init(budgetForm);
