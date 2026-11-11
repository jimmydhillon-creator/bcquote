(() => {
  const q = (root, sel) => root.querySelector(sel);
  const qa = (root, sel) => Array.from(root.querySelectorAll(sel));

  function fieldByName(form, name) {
    const el = form.elements.namedItem(name);
    return el ? el.closest('.field') : null;
  }
  function collectFields(form, names) {
    const out = [];
    for (const name of names) {
      const field = fieldByName(form, name);
      if (field && !out.includes(field)) out.push(field);
    }
    return out;
  }
  function inputFor(field) {
    return field && field.querySelector('input,select,textarea');
  }
  function validateFields(fields) {
    for (const field of fields) {
      if (!field) continue;
      const controls = qa(field, 'input,select,textarea').filter(el => el.type !== 'hidden');
      for (const control of controls) {
        if (!control.checkValidity()) {
          control.reportValidity();
          return false;
        }
      }
    }
    return true;
  }
  function serviceLabel(form) {
    const service = form.elements.namedItem('Service category');
    if (service && service.value) return service.value;
    if (form.name === 'roofing-quote') return 'Roofing';
    return 'Project';
  }
  function requestTitle(form) {
    const label = serviceLabel(form);
    if (label === 'Project') return 'Your project';
    if (label === 'HVAC') return 'Your HVAC request';
    return `Your ${label.toLowerCase()} request`;
  }

  function init(form) {
    if (form.dataset.wizardInit === '1') return;
    form.dataset.wizardInit = '1';
    form.classList.add('wizard-enhanced');
    const host = form.closest('.quote-card,.compact-quote-card,.v48-form-card,.v49-form-card') || form.parentElement;
    if (host) host.classList.add('wizard-host');

    const projectFields = collectFields(form, ['Service category','Service need','Roofing need','City','Timeline']);
    const visibleProject = projectFields.filter(field => {
      const input = inputFor(field);
      return input && input.type !== 'hidden';
    });
    const contactFields = collectFields(form, ['Name','Phone','email','Postal code','Project details']);
    const consent = q(form, '.consent');
    const originalSubmit = q(form, 'button[type="submit"],input[type="submit"]');
    const formNext = q(form, '.form-next');
    if (originalSubmit) originalSubmit.classList.add('wizard-original-submit');

    const wizard = document.createElement('div');
    wizard.className = 'quote-wizard';
    wizard.innerHTML = `
      <div class="wizard-card-head"><div class="wizard-card-head-main"><strong>${requestTitle(form)}</strong><span>Step <b>1</b> of 2</span></div><div class="wizard-progress" aria-hidden="true"><i></i></div><div class="wizard-progress-labels" aria-hidden="true"><span>Project</span><span>Contact</span></div></div>
      <section class="wizard-stage" data-step="1">
        <div class="wizard-step-fields"></div>
        <div class="wizard-actions"><button type="button" class="btn btn-primary wizard-next">Continue →</button></div>
        <p class="wizard-note">Free · no obligation · your request stays focused on one match</p>
      </section>
      <section class="wizard-stage" data-step="2">
        <div class="wizard-step-fields"></div>
        <div class="wizard-consent-slot"></div>
        <div class="wizard-actions"><button type="button" class="btn wizard-back">← Back</button><div class="wizard-submit-slot"></div></div>
        <p class="wizard-note wizard-note-final">We share this request only with the contractor selected for the match.</p><div class="wizard-next-slot"></div>
      </section>`;
    form.appendChild(wizard);

    const stage1 = q(wizard, '[data-step="1"] .wizard-step-fields');
    const stage2 = q(wizard, '[data-step="2"] .wizard-step-fields');
    visibleProject.forEach(field => stage1.appendChild(field));
    contactFields.forEach(field => stage2.appendChild(field));
    if (consent) {
      consent.classList.add('wizard-consent');
      q(wizard, '.wizard-consent-slot').appendChild(consent);
    }
    if (originalSubmit) {
      originalSubmit.classList.remove('wizard-original-submit');
      q(wizard, '.wizard-submit-slot').appendChild(originalSubmit);
    }
    if (formNext) q(wizard, '.wizard-next-slot').appendChild(formNext);

    let current = visibleProject.length ? 1 : 2;
    const stepNum = q(wizard, '.wizard-card-head b');
    const stepText = q(wizard, '.wizard-card-head span');
    const title = q(wizard, '.wizard-card-head strong');

    function updateTitle() {
      if (title) title.textContent = requestTitle(form);
    }
    function show(step, shouldScroll = true) {
      current = step;
      wizard.dataset.currentStep = String(step);
      const progress = q(wizard, '.wizard-progress');
      if (progress) { progress.setAttribute('role','progressbar'); progress.setAttribute('aria-valuemin','1'); progress.setAttribute('aria-valuemax','2'); progress.setAttribute('aria-valuenow',String(step)); progress.setAttribute('aria-label',`Quote request step ${step} of 2`); }
      updateTitle();
      qa(wizard, '.wizard-stage').forEach(stage => stage.classList.toggle('is-active', Number(stage.dataset.step) === step));
      if (stepNum) stepNum.textContent = String(step);
      if (stepText) stepText.lastChild; // keeps text node intact
      if (shouldScroll) {
        const active = q(wizard, `[data-step="${step}"]`);
        if (active) active.scrollIntoView({block:'nearest', behavior:'smooth'});
      }
    }
    show(current, false);

    const serviceSelect = form.elements.namedItem('Service category');
    if (serviceSelect && serviceSelect.tagName === 'SELECT') serviceSelect.addEventListener('change', updateTitle);

    const next = q(wizard, '.wizard-next');
    if (next) next.addEventListener('click', () => {
      if (validateFields(visibleProject)) { if(window.bcqTrack) window.bcqTrack('bcq_quote_step_2',{service:serviceLabel(form),city:(form.elements.namedItem('City')||{}).value||'',timeline:(form.elements.namedItem('Timeline')||{}).value||''}); show(2); }
    });
    const back = q(wizard, '.wizard-back');
    if (back) back.addEventListener('click', () => show(1));

    // Keep the final submit as a normal HTML form POST so Netlify receives the lead directly.
    form.addEventListener('submit', event => {
      if (current === 1) {
        event.preventDefault();
        if (validateFields(visibleProject)) { if(window.bcqTrack) window.bcqTrack('bcq_quote_step_2',{service:serviceLabel(form),city:(form.elements.namedItem('City')||{}).value||'',timeline:(form.elements.namedItem('Timeline')||{}).value||''}); show(2); }
        return;
      }
      const finalFields = contactFields.concat(consent ? [consent] : []);
      if (!validateFields(finalFields)) event.preventDefault();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('form[data-quote-wizard="simple"]').forEach(init);
  });
})();
