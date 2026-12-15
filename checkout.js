(() => {
 const bag=JSON.parse(localStorage.getItem('btf-bag')||'[]');
 const money=n=>'GH₵'+Number(n).toFixed(2);
 const items=document.getElementById('summaryItems');
 if(!bag.length){items.innerHTML='<p style="font-size:12px;color:#777;line-height:1.7">Your bag is empty. <a href="shop.html" style="text-decoration:underline">Return to the collection</a>.</p>';}
 else items.innerHTML=bag.map(item=>`<div class="summary-item"><img src="images/shirt-${item.colour}-front.jpeg" alt=""><div><h3>${item.name}</h3><p>${item.colour} · Size ${item.size}</p><p>Qty: ${item.qty}</p></div><strong>${money(item.price*item.qty)}</strong></div>`).join('');
 const subtotal=bag.reduce((n,x)=>n+x.price*x.qty,0);
 const delivery=()=>Number(document.querySelector('input[name="delivery"]:checked')?.value||0);
 const processing=()=>Math.round((subtotal+delivery())*0.0295*100)/100;
 function totals(){document.getElementById('subtotal').textContent=money(subtotal);document.getElementById('delivery').textContent=money(delivery());document.getElementById('processing').textContent=money(processing());document.getElementById('total').textContent=money(subtotal+delivery()+processing())}
 document.querySelectorAll('input[name="delivery"]').forEach(x=>x.addEventListener('change',totals));totals();
 const modal=document.getElementById('checkoutModal');
 document.getElementById('payButton').addEventListener('click',()=>{
   const required=['email','phone','firstName','lastName','address','city'];
   let valid=true;required.forEach(id=>{const el=document.getElementById(id);if(!el.value.trim()||((id==='email')&&!el.value.includes('@'))){el.style.borderColor='#a33';valid=false}else el.style.borderColor='#dcdcdc'});
   if(!bag.length){alert('Your bag is empty.');return}
   if(!valid){document.querySelector('.checkout-main').scrollIntoView({behavior:'smooth'});return}
   const order={customer:Object.fromEntries(required.map(id=>[id,document.getElementById(id).value])),region:document.getElementById('region').value,note:document.getElementById('note').value,items:bag,subtotal,delivery:delivery(),processing:processing(),total:subtotal+delivery()+processing()};
   localStorage.setItem('btf-pending-order',JSON.stringify(order));
   modal.classList.add('open');
 });
 const close=()=>{modal.classList.remove('open');location.href='shop.html'};
 document.getElementById('modalClose').addEventListener('click',close);document.getElementById('modalOkay').addEventListener('click',close);
})();
