(() => {
  window.dataLayer = window.dataLayer || [];
  window.bcqTrack = function(eventName, params){
    try { window.dataLayer.push(Object.assign({event:eventName}, params || {})); } catch(e) {}
  };
  function formContext(form){
    const val = n => { const e=form.elements.namedItem(n); return e && e.value ? e.value : ''; };
    return {service:val('Service category')||val('Service need')||val('Roofing need')||'', city:val('City')||'', timeline:val('Timeline')||'', form_name:form.getAttribute('name')||''};
  }
  function init(){
    try {
      const p=new URLSearchParams(window.location.search);
      const keys=['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','gbraid','wbraid'];
      if(!sessionStorage.getItem('bcq_first_landing')) sessionStorage.setItem('bcq_first_landing', window.location.href);
      if(!sessionStorage.getItem('bcq_first_referrer')) sessionStorage.setItem('bcq_first_referrer', document.referrer || 'direct');
      keys.forEach(k=>{ const v=p.get(k); if(v) sessionStorage.setItem('bcq_'+k,v); });
      document.querySelectorAll('form[data-netlify="true"]').forEach(form=>{
        keys.forEach(k=>{ const el=form.querySelector('[name="'+k+'"]'); if(el) el.value=sessionStorage.getItem('bcq_'+k)||p.get(k)||''; });
        const lp=form.querySelector('[name="landing_page"]'); if(lp) lp.value=window.location.href;
        const fl=form.querySelector('[name="first_landing_page"]'); if(fl) fl.value=sessionStorage.getItem('bcq_first_landing')||window.location.href;
        const rf=form.querySelector('[name="referrer"]'); if(rf) rf.value=sessionStorage.getItem('bcq_first_referrer')||document.referrer||'direct';
        const ts=form.querySelector('[name="lead_timestamp"]'); if(ts) ts.value=new Date().toISOString();
        let started=false;
        form.addEventListener('focusin',()=>{ if(!started){ started=true; window.bcqTrack('bcq_form_start', formContext(form)); } });
        form.addEventListener('submit',event=>{
          if(event.defaultPrevented) return;
          const submitTs=form.querySelector('[name="lead_timestamp"]'); if(submitTs) submitTs.value=new Date().toISOString();
          window.bcqTrack('bcq_quote_submit', formContext(form));
        });
      });
      document.addEventListener('click', e=>{
        const a=e.target.closest('a[href*="#quote"]');
        if(a) window.bcqTrack('bcq_quote_cta_click',{link_text:(a.textContent||'').trim(), page_path:location.pathname});
      });
    } catch(e) {}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
