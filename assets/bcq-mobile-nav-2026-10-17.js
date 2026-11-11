/* Accessible mobile menu; leaves contact forms, services and quote functionality unchanged. */
(function(){
 function init(){
  var header=document.querySelector('header.v48-header,header.v49-header,header.site-header');
  if(!header) return;
  var nav=header.querySelector('nav.v48-navlinks,nav.v49-navlinks,nav.navlinks');
  if(!nav||header.querySelector('.bcq-menu-toggle')) return;
  nav.classList.add('bcq-main-nav');
  if(!nav.id)nav.id='bcq-primary-navigation';
  var button=document.createElement('button');button.type='button';button.className='bcq-menu-toggle';
  button.setAttribute('aria-controls',nav.id);button.setAttribute('aria-expanded','false');
  button.setAttribute('aria-label','Open main navigation');button.textContent='☰ Menu';
  var anchor=header.querySelector('.v49-nav-cta,.v48-nav-cta');
  if(anchor && anchor.parentNode===nav.parentNode) anchor.parentNode.insertBefore(button,anchor);
  else nav.parentNode.insertBefore(button,nav.nextSibling);
  function close(){nav.classList.remove('bcq-nav-open');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Open main navigation')}
  button.addEventListener('click',function(){var active=!nav.classList.contains('bcq-nav-open');if(active){nav.classList.add('bcq-nav-open');button.setAttribute('aria-expanded','true');button.setAttribute('aria-label','Close main navigation')}else close()});
  nav.addEventListener('click',function(e){if(e.target.closest('a'))close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  document.addEventListener('click',function(e){if(!header.contains(e.target))close()});
  window.addEventListener('resize',function(){if(window.innerWidth>900)close()});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
