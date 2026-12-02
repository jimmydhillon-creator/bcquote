(() => {
  const form = document.getElementById('roof-repair-budget-form');
  const result = document.getElementById('repair-budget-result');
  const submit = form.querySelector('button');
  const dollars = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const [visit, labour, materials, allowance] = Array.from(
      form.querySelectorAll('input'),
      (input) => Math.round(input.valueAsNumber * 100)
    );
    const subtotal = visit + labour + materials;
    result.textContent =
      `Pre-tax subtotal: ${dollars.format(subtotal / 100)}. ` +
      `With allowance: ${dollars.format((subtotal + allowance) / 100)}.`;
  });
  form.addEventListener('input', () => { result.textContent = ''; });
  submit.disabled = false;
})();
