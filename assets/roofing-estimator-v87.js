(() => {
  const form = document.getElementById('roofEstimatorForm');
  if (!form) return;

  const result = document.querySelector('[data-estimator-result]');
  const empty = document.querySelector('[data-estimator-empty]');
  const rangeEl = document.querySelector('[data-estimator-range]');
  const midEl = document.querySelector('[data-estimator-mid]');
  const summaryEl = document.querySelector('[data-estimator-summary]');
  const useButton = document.querySelector('[data-use-estimate]');
  const quoteForm = document.querySelector('form[name="home-service-quote"], form[name="roofing-quote"]');
  let latest = null;
  let started = false;

  const track = (eventName, params = {}) => {
    try {
      if (typeof window.bcqTrack === 'function') window.bcqTrack(eventName, Object.assign({service:'Roofing', page_path:location.pathname}, params));
    } catch (e) {}
  };

  const ids = ['estCity','estArea','estMaterial','estComplexity','estAccess','estTearoff'];
  const byId = id => document.getElementById(id);
  const money = n => new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(n);
  const optionLabel = el => el?.options?.[el.selectedIndex]?.dataset?.label || el?.options?.[el.selectedIndex]?.text || '';

  function calculate() {
    const city = byId('estCity');
    const area = byId('estArea');
    const material = byId('estMaterial');
    const complexity = byId('estComplexity');
    const access = byId('estAccess');
    const tearoff = byId('estTearoff');
    if (!ids.every(id => byId(id)?.value)) return null;

    const areaNum = Number(area.value);
    const regional = Number(city.value);
    const scope = Number(material.value) * Number(complexity.value) * Number(access.value) * Number(tearoff.value);

    // BCQuote intentionally uses a compact planning model rather than duplicating
    // HomeCostCanada's detailed national calculator. Asphalt replacement baseline
    // is modelled as a broad $5.60–$9.60/sq.ft. BC planning allowance, then adjusted
    // for selected material, roof/access complexity, tear-off and local market factor.
    let low = areaNum * 5.60 * scope * regional;
    let high = areaNum * 9.60 * scope * regional;

    // Keep the visible range broad and avoid false precision.
    low = Math.round(low / 250) * 250;
    high = Math.round(high / 250) * 250;
    const mid = Math.round(((low + high) / 2) / 250) * 250;

    return {
      city: optionLabel(city),
      citySubmission: city?.options?.[city.selectedIndex]?.dataset?.submission || optionLabel(city),
      area: optionLabel(area),
      areaValue: areaNum,
      material: optionLabel(material),
      complexity: optionLabel(complexity),
      access: optionLabel(access),
      tearoff: optionLabel(tearoff),
      low, high, mid
    };
  }

  function render(data) {
    latest = data;
    empty.hidden = true;
    result.hidden = false;
    rangeEl.textContent = `${money(data.low)} – ${money(data.high)}`;
    midEl.textContent = money(data.mid);
    summaryEl.textContent = `${data.city} · ${data.area} · ${data.material} · ${data.complexity} · ${data.access} · ${data.tearoff}`;
    track('bcq_roof_estimate_view', {city:data.city, material:data.material, area:data.areaValue, low:data.low, high:data.high});
    if (window.matchMedia('(max-width: 760px)').matches) {
      setTimeout(() => result.scrollIntoView({behavior:'smooth',block:'start'}), 40);
    }
  }

  form.addEventListener('change', () => {
    if (!started) { started = true; track('bcq_roof_estimator_start'); }
  }, {passive:true});

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = calculate();
    if (data) render(data);
  });

  useButton?.addEventListener('click', event => {
    if (!latest || !quoteForm) return;
    event.preventDefault();

    const setHidden = (name, value) => {
      const input = quoteForm.querySelector(`[name="${name}"]`);
      if (input) input.value = value;
    };
    setHidden('Estimator used','Yes — roofing replacement planning estimator');
    setHidden('Estimator city',latest.citySubmission || latest.city);
    setHidden('Estimator roof size',latest.area);
    setHidden('Estimator material',latest.material);
    setHidden('Estimator complexity',latest.complexity);
    setHidden('Estimator access',latest.access);
    setHidden('Estimator tear-off',latest.tearoff);
    setHidden('Estimator planning range',`${money(latest.low)} – ${money(latest.high)}`);

    const cityField = quoteForm.querySelector('[name="City"]');
    if (cityField) {
      const wanted = (latest.citySubmission || latest.city).trim();
      // City-specific forms use a hidden city; the main form uses a select.
      if (cityField.tagName === 'SELECT') {
        const match = [...cityField.options].find(o => (o.value || o.text).trim() === wanted || o.text.trim() === latest.city.trim());
        if (match) { cityField.value = match.value || match.text; cityField.dispatchEvent(new Event('change',{bubbles:true})); }
      }
      const searchField = cityField.closest('.field')?.querySelector('.bcq-area-input');
      if (searchField) { searchField.value = latest.city; searchField.setCustomValidity(''); }
    }
    const needField = quoteForm.querySelector('[name="Roofing need"], [name="Service need"]');
    if (needField && (!needField.value || needField.value === 'General / not specified')) {
      needField.value = 'Roof replacement / re-roofing';
      needField.dispatchEvent(new Event('change', {bubbles:true}));
    }

    let notice = quoteForm.querySelector('.v68-prefill-notice');
    if (!notice) {
      notice = document.createElement('div');
      notice.className = 'v68-prefill-notice';
      notice.setAttribute('role','status');
      quoteForm.prepend(notice);
    }
    notice.textContent = `Estimator details added. ${latest.city}, ${latest.area}, ${latest.material}. Your planning range was ${money(latest.low)}–${money(latest.high)}. Finish the request below for an actual contractor price.`;
    track('bcq_roof_estimator_to_quote', {city:latest.city, material:latest.material, area:latest.areaValue, low:latest.low, high:latest.high});

    const target = document.getElementById('quote');
    target?.scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(() => quoteForm.querySelector('.wizard-stage.is-active [name="Timeline"], .wizard-stage.is-active input:not([type="hidden"])')?.focus({preventScroll:true}), 500);
  });
})();
