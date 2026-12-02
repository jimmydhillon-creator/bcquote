(() => {
  const dollars = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0, minimumFractionDigits: 0 });
  const exact = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });
  // Planning envelopes based on published contractor examples, not BC Quote transaction data.
  const ranges = { shingles: [250, 700], vent: [300, 500], flashing: [400, 800], chimney: [800, 2500], unknown: [400, 1500], larger: [2000, 8000] };
  const estimate = document.getElementById('roof-repair-estimate-form');
  const estimateResult = document.getElementById('roof-repair-estimate-result');
  if (estimate && estimateResult) {
    const field = id => document.getElementById(id);
    estimate.addEventListener('submit', event => {
      event.preventDefault();
      const range = ranges[field('repair-type').value];
      const allowance = Number(field('repair-access').value);
      if (!range || ![0, 15, 30].includes(allowance)) return;
      if (field('repair-covering').value !== 'asphalt') {
        estimateResult.textContent = 'These ranges are for residential asphalt-shingle roofs. For other or unknown materials, request a material-specific inspection and use the written-quote calculator below.';
        return;
      }
      const low = dollars.format(range[0] * (1 + allowance / 100));
      const high = dollars.format(range[1] * (1 + allowance / 100));
      estimateResult.textContent = 'Illustrative pre-tax planning range: ' + low + '–' + high + (field('repair-type').value === 'larger' ? '+' : '') + '. ' + (allowance ? 'Includes your selected ' + allowance + '% contingency, not a measured access surcharge. ' : '') + 'Hidden damage, emergency work, taxes and inspection charges may add to the cost. This is not a quote.';
    });
    estimate.addEventListener('change', () => { estimateResult.textContent = ''; });
    estimate.querySelector('button').disabled = false;
  }
  const form = document.getElementById('roof-repair-budget-form');
  const result = document.getElementById('repair-budget-result');
  if (!form || !result) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const [visit, labour, materials, allowance] = Array.from(
      form.querySelectorAll('input'),
      input => Math.round(input.valueAsNumber * 100)
    );
    if (![visit, labour, materials, allowance].every(n => Number.isFinite(n) && n >= 0)) return;
    const subtotal = visit + labour + materials;
    result.textContent = 'Pre-tax subtotal: ' + exact.format(subtotal / 100) + '. With allowance: ' + exact.format((subtotal + allowance) / 100) + '.';
  });
  form.addEventListener('input', () => { result.textContent = ''; });
  form.querySelector('button').disabled = false;
})();
