(() => {
 const drawer=document.getElementById('filterDrawer'),back=document.getElementById('filterBackdrop');
 const open=()=>{drawer.classList.add('open');back.classList.add('open')},close=()=>{drawer.classList.remove('open');back.classList.remove('open')};
 document.getElementById('filterToggle')?.addEventListener('click',open);document.getElementById('filterClose')?.addEventListener('click',close);back?.addEventListener('click',close);
 const cards=[...document.querySelectorAll('.product-card')];
 function apply(){
   const selected=[...document.querySelectorAll('.colour-filter:checked')].map(x=>x.value);
   cards.forEach(c=>c.hidden=selected.length>0&&!selected.includes(c.dataset.color));
   const visible=cards.filter(c=>!c.hidden);
   document.getElementById('resultCount').textContent=`Showing ${visible.length} ${visible.length===1?'piece':'pieces'}`;
   if(document.querySelector('input[name="sort"]:checked')?.value==='price'){
     const grid=document.getElementById('productGrid');visible.sort((a,b)=>+a.dataset.price- +b.dataset.price).forEach(c=>grid.appendChild(c));
   }
   close();
 }
 document.getElementById('applyFilters')?.addEventListener('click',apply);
 document.getElementById('clearFilters')?.addEventListener('click',()=>{document.querySelectorAll('.colour-filter').forEach(x=>x.checked=false);document.querySelector('[name="sort"][value="recommended"]').checked=true;apply()});
 const params=new URLSearchParams(location.search),q=(params.get('q')||'').toLowerCase();
 if(q){cards.forEach(c=>c.hidden=!c.dataset.name.toLowerCase().includes(q));document.getElementById('resultCount').textContent=`Search results for “${q}”`;}
})();
