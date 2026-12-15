(() => {
  const header = document.getElementById('siteHeader');
  let lastY = window.scrollY;
  let ticking = false;
  function updateHeader(){
    const y = window.scrollY;
    const down = y > lastY;
    if(header){
      header.classList.toggle('header-solid', y > 70);
      if(y > 180 && down) header.classList.add('header-hidden');
      if(!down || y < 80) header.classList.remove('header-hidden');
    }
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateHeader);ticking=true;}},{passive:true});
  const search = document.getElementById('searchPanel');
  document.querySelectorAll('.search-open').forEach(b=>b.addEventListener('click',()=>{search?.classList.add('open');search?.setAttribute('aria-hidden','false');setTimeout(()=>document.getElementById('siteSearch')?.focus(),200)}));
  document.querySelector('.search-close')?.addEventListener('click',()=>{search?.classList.remove('open');search?.setAttribute('aria-hidden','true')});
  const drawer=document.getElementById('mobileDrawer');
  document.querySelector('.mobile-menu')?.addEventListener('click',()=>drawer?.classList.add('open'));
  document.querySelector('.drawer-close')?.addEventListener('click',()=>drawer?.classList.remove('open'));
  document.querySelectorAll('.mobile-drawer a').forEach(a=>a.addEventListener('click',()=>drawer?.classList.remove('open')));
  const bag=JSON.parse(localStorage.getItem('btf-bag')||'[]');
  document.querySelectorAll('.bag-count').forEach(el=>el.textContent=bag.reduce((n,x)=>n+x.qty,0));
  document.querySelector('.newsletter-form')?.addEventListener('submit',e=>{e.preventDefault();alert('Thank you for joining BORNTOFLEX.');e.target.reset()});
})();
