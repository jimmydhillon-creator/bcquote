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

    const projectFields = collectFields(form, ['Service category','Service need','Roofing need','City','Timeline','Project details']);
    const visibleProject = projectFields.filter(field => {
      const input = inputFor(field);
      return input && input.type !== 'hidden';
    });
    const contactFields = collectFields(form, ['Name','Phone','email','Postal code']);
    // Keep field names and Netlify routing unchanged; make optional inputs explicit.
    const email = form.elements.namedItem('email');
    if (email && !email.required) {
      const label = email.closest('.field')?.querySelector('label');
      if (label && !/optional/i.test(label.textContent)) label.textContent += ' (optional)';
    }
    const phone = form.elements.namedItem('Phone');
    if (phone && phone.type === 'tel') {
      // Escape literal punctuation for modern HTML pattern Unicode-sets syntax.
      phone.pattern = "(?:\\+?1[ .\\-]?)?(?:\\([2-9][0-9]{2}\\)|[2-9][0-9]{2})[ .\\-]?[2-9][0-9]{2}[ .\\-]?[0-9]{4}";
    }
    const postal = form.elements.namedItem('Postal code');
    if (postal && postal.hasAttribute('pattern')) {
      postal.pattern = "[A-Za-z][0-9][A-Za-z][ \\-]?[0-9][A-Za-z][0-9]";
    }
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
        <div class="wizard-actions"><button type="button" class="btn btn-primary wizard-next">Continue to contact details →</button></div>
        <p class="wizard-note">No contact details required on this step. Your project request is not submitted until the final step.</p>
      </section>
      <section class="wizard-stage" data-step="2">
        <div class="wizard-step-fields"></div>
        <div class="wizard-consent-slot"></div>
        <div class="wizard-actions"><button type="button" class="btn wizard-back">← Back</button><div class="wizard-submit-slot"></div></div>
        <p class="wizard-note wizard-note-final">If a suitable contractor is available, BC Quote may share your project and contact details with that one contractor. No match or response time is guaranteed.</p><div class="wizard-next-slot"></div>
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

      if (shouldScroll) {
        const active = q(wizard, `[data-step="${step}"]`);
        if (active) {
          active.scrollIntoView({block:'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
          const first = active.querySelector('.wizard-step-fields input:not([type="hidden"]), .wizard-step-fields select, .wizard-step-fields textarea');
          if (first) first.focus({preventScroll:true});
        }
      }
    }
    show(current, false);

    const serviceSelect = form.elements.namedItem('Service category');
    if (serviceSelect && serviceSelect.tagName === 'SELECT') serviceSelect.addEventListener('change', updateTitle);

    const next = q(wizard, '.wizard-next');
    if (next) next.addEventListener('click', () => {
      if (validateFields(visibleProject)) { if(window.bcqTrack) window.bcqTrack('bcq_quote_step_2',{service:serviceLabel(form),city:(form.elements.namedItem('City')||{}).value||'',timeline:(form.elements.namedItem('Timeline')||{}).value||''}); show(2); }
    });
    // Enter on the first step should advance rather than trigger native validation
    // of contact fields that are still hidden. Textareas retain normal Enter behavior.
    wizard.addEventListener('keydown', event => {
      if (current === 1 && event.key === 'Enter' && event.target.tagName === 'INPUT' && event.target.type !== 'button') {
        event.preventDefault();
        if (next) next.click();
      }
    });
    // Native form validation remains enabled. Reveal the first invalid stage
    // before the browser attempts to focus a control in that stage.
    let invalidStageRevealed = false;
    form.addEventListener('invalid', event => {
      if (invalidStageRevealed) return;
      const stage = event.target.closest('.wizard-stage');
      if (!stage) return;
      invalidStageRevealed = true;
      if (Number(stage.dataset.step) !== current) show(Number(stage.dataset.step), false);
      queueMicrotask(() => { invalidStageRevealed = false; });
    }, true);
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
      if (!visibleProject.every(field => qa(field, 'input,select,textarea').every(control => control.checkValidity()))) {
        event.preventDefault();
        show(1, false);
        validateFields(visibleProject);
        return;
      }
      if (!validateFields(finalFields)) event.preventDefault();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('form[data-quote-wizard="simple"]').forEach(init);
  });
})();
