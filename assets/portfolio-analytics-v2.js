(function(){
'use strict';
var GA_ID='G-XCNTWY0YDV',KEY='portfolio_analytics_consent_v1';
var granted=false,loaded=false;
function read(){try{return localStorage.getItem(KEY)||'';}catch(_){return '';}}
function write(v){try{localStorage.setItem(KEY,v);}catch(_){}}
function canonicalHost(){try{var c=document.querySelector('link[rel="canonical"]');return c?new URL(c.href,location.href).hostname:location.hostname;}catch(_){return location.hostname||'';}}
function privacyHref(){var h=canonicalHost();return /(^|\.)bcquote\.ca$|(^|\.)homeselect\.ca$/i.test(h)?'/privacy':'/privacy/';}
function siteId(){var h=canonicalHost();return (document.documentElement.getAttribute('data-analytics-site')||h||'site').replace(/^www\./,'');}
function loadExtraConsentServices(){
  var h=canonicalHost();
  if(/(^|\.)homecostcanada\.ca$/i.test(h)&&!document.querySelector('script[data-consent-adsense]')){
    var a=document.createElement('script');a.async=true;a.crossOrigin='anonymous';a.dataset.consentAdsense='1';a.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8337641147114438';document.head.appendChild(a);
  }
}
function load(){if(loaded||!granted)return;loaded=true;window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());window.gtag('config',GA_ID,{send_page_view:true,anonymize_ip:true});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA_ID);s.dataset.consentAnalytics='1';document.head.appendChild(s);loadExtraConsentServices();}
window.portfolioTrack=function(name,params){if(!granted)return;try{window.gtag&&window.gtag('event',name,Object.assign({site:siteId()},params||{}));}catch(_){}};
function close(){var b=document.getElementById('portfolio-consent');if(b)b.remove();}
function decide(v){write(v);granted=v==='granted';close();if(granted)load();window.dispatchEvent(new CustomEvent('portfolio:analytics-consent',{detail:{value:v}}));}
function banner(){if(document.getElementById('portfolio-consent'))return;var b=document.createElement('div');b.id='portfolio-consent';b.setAttribute('role','dialog');b.setAttribute('aria-label','Analytics preferences');b.innerHTML='<div class="pc-copy"><strong>Optional analytics</strong><span>Off unless you allow. <a href="'+privacyHref()+'">Privacy</a></span></div><div class="pc-actions"><button type="button" data-pc="deny">No thanks</button><button type="button" class="pc-allow" data-pc="allow">Allow</button></div>';
var st=document.createElement('style');st.id='portfolio-consent-style';st.textContent='#portfolio-consent{position:fixed;z-index:2147483000;left:50%;bottom:12px;transform:translateX(-50%);width:min(760px,calc(100% - 24px));display:flex;gap:14px;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid rgba(22,38,30,.18);border-radius:12px;background:#fff;box-shadow:0 8px 28px rgba(0,0,0,.13);font:14px/1.35 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#17211b}.pc-copy{display:flex;gap:8px;align-items:baseline;min-width:0}.pc-copy strong{white-space:nowrap}.pc-copy span{color:#46534b}.pc-copy a{color:inherit;text-decoration:underline}.pc-actions{display:flex;gap:8px;flex:0 0 auto}.pc-actions button{min-height:36px;padding:7px 11px;border-radius:8px;border:1px solid #b8c1bb;background:#fff;color:#17211b;font:inherit;cursor:pointer}.pc-actions .pc-allow{background:#173d2b;color:#fff;border-color:#173d2b}@media(max-width:600px){#portfolio-consent{left:12px;right:12px;bottom:8px;transform:none;width:auto;align-items:flex-start;padding:9px 10px}.pc-copy{display:block}.pc-copy strong{display:block;margin-bottom:2px}.pc-actions{gap:6px}.pc-actions button{min-height:34px;padding:6px 9px}}';document.head.appendChild(st);document.body.appendChild(b);b.addEventListener('click',function(e){var v=e.target&&e.target.getAttribute('data-pc');if(v==='allow')decide('granted');if(v==='deny')decide('denied');});}
function init(){var v=read();if(v==='granted'){granted=true;load();}else if(v!=='denied')banner();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.PortfolioAnalyticsConsent=Object.freeze({status:function(){return granted?'granted':(read()==='denied'?'denied':'unset');},allow:function(){decide('granted');},deny:function(){decide('denied');}});
})();
