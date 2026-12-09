(function(){
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){dataLayer.push(arguments);};
  window.portfolioTrack = window.portfolioTrack || function(name, params){
    try { window.gtag('event', name, Object.assign({site: document.documentElement.dataset.analyticsSite || location.hostname}, params || {})); } catch(e) {}
  };
  function once(el,key,fn){ if(!el || el.dataset[key]) return; el.dataset[key]='1'; fn(); }
  document.addEventListener('focusin', function(e){
    var f=e.target.closest('form'); if(f) once(f,'analyticsStarted',function(){portfolioTrack('form_start',{form_name:f.getAttribute('name')||f.id||'form',page_path:location.pathname});});
  });
  document.addEventListener('click', function(e){
    var n=e.target.closest('[data-next]'); if(n){var f=n.closest('form'); portfolioTrack('form_step',{form_name:(f&&f.getAttribute('name'))||'form',page_path:location.pathname});}
    var a=e.target.closest('a[href]'); if(a){
      var href=a.getAttribute('href')||'';
      if(/^https?:\/\//i.test(href) && !href.includes(location.hostname)) portfolioTrack('outbound_click',{link_url:href,link_text:(a.textContent||'').trim().slice(0,100),page_path:location.pathname});
      if(a.dataset.portfolioHandoff) portfolioTrack('matching_handoff_click',{destination:a.dataset.portfolioHandoff,project:document.body.dataset.model||'',page_path:location.pathname});
    }
  });
  document.addEventListener('submit', function(e){
    var f=e.target.closest('form');
    if(!f || f.method.toLowerCase() !== 'post' || !(f.hasAttribute('data-netlify') || f.querySelector('input[name="form-name"]'))) return;
    var service=(f.querySelector('[name="Service"]')||f.querySelector('[name="service"]'));
    var city=(f.querySelector('[name="City"]')||f.querySelector('[name="city"]'));
    portfolioTrack('generate_lead',{form_name:f.getAttribute('name')||f.id||'form',service:service?service.value:'',city:city?city.value:'',page_path:location.pathname});
  }, true);
})();