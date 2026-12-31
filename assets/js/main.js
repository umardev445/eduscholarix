
document.querySelectorAll('.burger').forEach(b=>{b.setAttribute('aria-expanded','false');b.addEventListener('click',()=>b.setAttribute('aria-expanded',document.querySelector('.pillnav').classList.toggle('open')))});
document.querySelectorAll('[data-tabs]').forEach(t=>{const btns=t.querySelectorAll('button');btns.forEach(btn=>btn.addEventListener('click',()=>{btns.forEach(x=>x.classList.remove('on'));btn.classList.add('on');const f=btn.dataset.filter;document.querySelectorAll('[data-cat]').forEach(c=>{c.style.display=(f==='all'||c.dataset.cat===f)?'':'none'})}))});
function num(v){if(v==null)return NaN;const x=String(v).trim().replace(',','.');return /^([0-9]+([.][0-9]*)?|[.][0-9]+)$/.test(x)&&Number(x)<=1e9?Number(x):NaN}
function fmt(n,d){return n.toLocaleString(document.documentElement.lang==='es'?'es':'en-US',{maximumFractionDigits:d==null?2:d,minimumFractionDigits:0})}
document.querySelectorAll('form.calc').forEach(form=>{
 const out=form.querySelector('.result'),es=document.documentElement.lang==='es';
 const T=es?{bad:'Revisa los valores: deben ser números válidos y el total mayor que cero.',reset:'Reiniciar'}:{bad:'Check the values: they must be valid numbers and the total must be above zero.',reset:'Reset'};
 function val(name){const el=form.querySelector('[name="'+name+'"]');return el?num(el.value):NaN}
 function rows(a,b){let s=0,w=0,ok=false;form.querySelectorAll('.pair').forEach(p=>{const x=num(p.querySelector('[data-a]').value),y=num(p.querySelector('[data-b]').value);if(p.hidden||(!p.querySelector('[data-b]').value.trim()&&!p.querySelector('[data-a]').value.trim()))return;
 if(!isFinite(x)||!isFinite(y)||y<=0||x>(form.dataset.calc==='gpa'?4:100)) throw Error(es?'Completa cada fila con una nota válida y un peso o crédito positivo.':'Complete each row with a valid score and positive weight or credits.');
 {s+=x*y;w+=y;ok=true}});return ok&&w>0?{s:s,w:w}:null}
 function calc(){
  const kind=form.dataset.calc;let html='';
  try{
   if(kind==='attendance'){const A=val('attended'),Tt=val('total'),r=val('target')/100;
    if(!Number.isInteger(A)||!Number.isInteger(Tt))throw Error(es?"Usa números enteros para las clases.":"Enter whole class counts.");if(!(Tt>0&&A>=0&&A<=Tt&&r>0&&r<=1))throw 0;
    const pct=A/Tt*100;let extra='';
    if(r===1&&A<Tt){extra=es?'No puedes recuperar el 100% después de una falta.':'After an absence you cannot reach exactly 100% by attending more classes.'}
    else if(r>=1){extra=es?'Con una meta del 100% no puedes faltar a ninguna clase más.':'With a 100% target you cannot miss any more classes.'}
    else if(pct+1e-10>=r*100){const miss=Math.max(0,Math.floor(A/r-Tt+1e-9));extra=es?`Puedes faltar a <b>${miss}</b> clase(s) más y seguir en o sobre tu meta.`:`You can miss <b>${miss}</b> more class(es) and stay at or above your target.`}
    else{const need=Math.max(0,Math.ceil((r*Tt-A)/(1-r)-1e-9));extra=es?`Necesitas asistir a las próximas <b>${need}</b> clase(s) seguidas para llegar a tu meta.`:`You need to attend the next <b>${need}</b> class(es) in a row to reach your target.`}
    const remEl=form.querySelector('[name="remaining"]');const rem=remEl&&remEl.value.trim()!==''?num(remEl.value):NaN;
    if(remEl?.value.trim()&&!isFinite(rem))throw Error(es?'Usa un número entero de clases restantes, de 0 en adelante.':'Enter zero or a positive whole number of remaining classes.');
    if(isFinite(rem)){if(!Number.isInteger(rem)||rem<0)throw Error(es?"Las clases restantes deben ser un número entero de 0 en adelante.":"Classes remaining must be a whole number, 0 or more.");
     const termTotal=Tt+rem;const must=Math.max(0,Math.ceil(r*termTotal-A-1e-9));
     if(must>rem)extra+='<br>'+(es?`Plan del periodo: quedan <b>${rem}</b> clase(s) y ni asistiendo a todas llegarías a tu meta (máximo posible: <b>${fmt((A+rem)/termTotal*100)}%</b>). Habla con tu institución sobre opciones.`:`Term plan: <b>${rem}</b> class(es) remain and even attending all of them would not reach your target (best possible: <b>${fmt((A+rem)/termTotal*100)}%</b>). Ask your institution about options.`);
     else extra+='<br>'+(es?`Plan del periodo: de las <b>${rem}</b> clase(s) que quedan, asiste al menos a <b>${must}</b>; puedes faltar a <b>${rem-must}</b> y terminar en o sobre tu meta.`:`Term plan: of the <b>${rem}</b> class(es) remaining, attend at least <b>${must}</b>; you can miss <b>${rem-must}</b> and still finish at or above your target.`);}
    html=(es?'Tu asistencia es ':'Your attendance is ')+`<b>${fmt(pct)}%</b><br>`+extra;}
   else if(kind==='grade'){const e=val('earned'),p=val('possible');if(!(p>0&&e>=0&&e<=p))throw 0;
    const pct=e/p*100;const scale=form.querySelector('[name="scale"]')?.value||"100";const letter=pct>=90?'A':pct>=80?'B':pct>=70?'C':pct>=60?'D':'F';html=(es?'Tu nota es ':'Your grade is ')+`<b>${fmt(pct)}%</b> ${scale==='letter'?'('+letter+')':scale==='100'?'':'('+fmt(pct*Number(scale)/100)+' / '+scale+')'}<br>`+(es?`Obtuviste ${fmt(e)} de ${fmt(p)} puntos; perdiste ${fmt(Math.max(0,p-e))} punto(s).`:`You earned ${fmt(e)} of ${fmt(p)} points; you lost ${fmt(Math.max(0,p-e))} point(s).`);}
   else if(kind==='final'){const c=val('current'),t=val('target'),w=val('weight')/100;if(!(c>=0&&c<=100&&t>=0&&t<=100&&w>0&&w<=1))throw 0;
    const need=(t-c*(1-w))/w;html=(es?'Necesitas en el examen final: ':'You need on the final: ')+`<b>${fmt(Math.max(0,need))}%</b><br>`+(need>100+1e-9?(es?'Eso supera el 100%, así que la meta ya no es alcanzable solo con este examen. Ajusta la meta o pregunta por crédito extra.':'That is above 100%, so the target is no longer reachable with this exam alone. Adjust the target or ask about extra credit.'):need<=0?(es?'Ya alcanzaste tu meta incluso con 0 en el final.':'You have already secured your target even with 0 on the final.'):(es?'Es alcanzable. Planifica tu estudio según el peso del examen.':'That is reachable. Plan your revision around the exam weight.'));}
   else if(kind==='weighted'){const r=rows();if(!r)throw 0;html=(es?'Tu promedio ponderado es ':'Your weighted average is ')+`<b>${fmt(r.s/r.w)}</b><br>`+(es?`Peso total usado: ${fmt(r.w)}.`:`Total weight used: ${fmt(r.w)}.`);}
   else if(kind==='gpa'){const r=rows();if(!r)throw 0;let extra='';const pg=val('prior_gpa'),pc=val('prior_credits');
    if(['prior_gpa','prior_credits'].some(k=>form.querySelector('[name="'+k+'"]').value.trim())&&!(pg>=0&&pg<=4&&pc>0)) throw Error(es?'Introduce un GPA de 0 a 4 y créditos positivos, o deja ambos en blanco.':'Enter a prior GPA from 0 to 4 and positive credits, or clear both fields.');
    if(isFinite(pg)&&isFinite(pc)&&pc>0){const cum=(r.s+pg*pc)/(r.w+pc);extra='<br>'+(es?'GPA acumulado con periodos anteriores: ':'Cumulative GPA including prior terms: ')+`<b>${fmt(cum)}</b>`}
    html=(es?'Tu GPA del periodo es ':'Your term GPA is ')+`<b>${fmt(r.s/r.w)}</b><br>`+(es?`Créditos totales: ${fmt(r.w)}.`:`Total credits: ${fmt(r.w)}.`)+extra;}
  }catch(e){html='<span class="err">'+(e.message||T.bad)+'</span>'}
  if(kind==='final'&&!html.includes('class="err"')){const w=val('weight')/100;html+='<br>'+(es?'Máximo con 100%: ':'Highest grade with 100% on the final: ')+fmt(val('current')*(1-w)+100*w)+'%'}
  if(kind!=='attendance'&&!html.includes('class="err"'))html=html.replace('<b>','<b class="big">');
  out.innerHTML='<div>'+html+'</div>';
  if(kind==='attendance'&&!out.querySelector('.err')){
    const pct=val('attended')/val('total')*100;
    out.firstChild.innerHTML=html.slice(html.indexOf('<br>')+4);
    out.insertAdjacentHTML('afterbegin','<h2>'+(es?'Tu asistencia':'Your attendance')+'</h2><div class="ring" style="background:conic-gradient(#346bea '+pct+'%,#d9e4fc 0)"><span class="'+(fmt(pct).length>4?'long':'')+'">'+fmt(pct)+'%</span></div>');
  }
 }
 const heading=document.createElement('h2');
 heading.textContent=form.dataset.calc==='attendance'?(es?'Tus clases':'Your classes'):(es?'Tus datos':'Your details');
 form.querySelector('.fields').prepend(heading);
 form.addEventListener('input',calc);form.addEventListener('submit',e=>e.preventDefault());
 form.querySelector('[data-reset]').addEventListener('click',()=>{form.querySelectorAll('.added').forEach(row=>row.remove());form.reset();calc()});
 const cp=form.querySelector('[data-copy]');if(cp)cp.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out.innerText);cp.textContent=es?'¡Copiado!':'Copied!'}catch{cp.textContent=es?'Copia manualmente':'Copy manually'};setTimeout(()=>cp.textContent=es?'Copiar resultado':'Copy result',1600)});
 const pr=form.querySelector('[data-print]');if(pr)pr.addEventListener('click',()=>window.print());
 const add=form.querySelector('[data-add]');
 if(add){const less=document.createElement('button');less.type='button';less.className='btn ghost';less.textContent=es?'Quitar última fila':'Remove last row';less.onclick=()=>{const rows=form.querySelectorAll('.pair:not([hidden])');if(rows.length>1){const row=rows[rows.length-1];if(row.classList.contains('added'))row.remove();else{row.querySelectorAll('input,select').forEach(i=>i.value='');row.hidden=true;row.style.display='none'}calc()}};add.after(less);form.addEventListener('reset',()=>form.querySelectorAll('.pair').forEach(r=>{r.hidden=false;r.style.display=''}))}
 if(add)add.addEventListener('click',()=>{const hidden=form.querySelector('.pair[hidden]');if(hidden){hidden.hidden=false;hidden.style.display='';hidden.querySelector('select,input').focus();return}const pairs=form.querySelectorAll('.pair');const clone=pairs[pairs.length-1].cloneNode(true);clone.querySelectorAll('input').forEach(i=>i.value='');clone.querySelectorAll('select').forEach(i=>i.value='');clone.classList.add('added');clone.querySelectorAll('label').forEach(label=>label.firstChild.textContent=label.firstChild.textContent.replace(/\d+$/,pairs.length+1));pairs[pairs.length-1].after(clone);clone.querySelector('input,select').focus();calc()});
 calc();
});
const sInput=document.querySelector('[data-search-input]');
if(sInput){const list=document.querySelector('[data-search-list]');const q=new URLSearchParams(location.search).get('q')||'';sInput.value=q;
 function render(){const clean=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const words=clean(sInput.value).split(' ').filter(w=>!['de','the','in','para','en','a'].includes(w));const spanish=document.documentElement.lang==='es';
 const hits=window.SEARCH_INDEX.filter(i=>(spanish?i.u.startsWith('es/'):!i.u.startsWith('es/'))&&words.every(w=>clean(i.t+' '+i.d+' '+i.u+' '+(i.kw||'')).split(' ').some(v=>v===w||(w.length>=4&&v.startsWith(w))))).sort((a,b)=>rank(b)-rank(a));
 function rank(i){return words.filter(w=>(i.kw||"").split(" ").includes(w)).length*5+ (spanish===i.u.startsWith('es/')?10:0)+words.filter(w=>clean(i.t).includes(w)).length*2+(i.u.split('/').length> (i.u.startsWith('es/')?3:2)?1:0)}
  list.innerHTML=hits.length?hits.map(i=>`<div class="card"><span class="tag">${i.c}</span><h3><a href="${document.documentElement.lang==='es'?'../../':'../'}${i.u}">${i.t}</a></h3><p>${i.d}</p></div>`).join(''):'<p>'+(document.documentElement.lang==='es'?'Sin resultados. Prueba con otra palabra.':'No results. Try another word.')+'</p>'}
 sInput.addEventListener('input',render);render();}

// Regional analytics preferences. Never enable advertising storage.
(()=>{
 const key='eduscholarix-consent',es=document.documentElement.lang==='es';
 document.querySelectorAll('[data-cookie-toggle]').forEach(el=>{
 const wrap=document.createElement('span'),label=document.createElement('span');
 wrap.className='privacyChoice';label.setAttribute('aria-live','polite');
 label.textContent=es?'Analítica':'Analytics';
 const buttons=['accepted','declined'].map((v,i)=>{
 const b=document.createElement('button');b.type='button';
 b.textContent=es?['Aceptar','Desactivar'][i]:['Allow','Off'][i];
 b.setAttribute('aria-pressed',String(window._c===v));
 b.onclick=()=>{
 try{localStorage.setItem(key,v)}catch(e){label.textContent=es?'No se pudo guardar':'Could not save';return}
 window._c=v;buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
 if(window.gtag)gtag('consent','update',{analytics_storage:i?'denied':'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 label.textContent=es?'Guardado':'Saved';
 if(!location.pathname.includes('essay-outline')&&!document.querySelector('.calc,.list'))location.reload();
 };return b
 });
 wrap.append(label,...buttons);el.replaceWith(wrap)
 })
})();
document.querySelectorAll('[data-filter-group]').forEach(bar=>{const btns=bar.querySelectorAll('button');btns.forEach(btn=>btn.addEventListener('click',()=>{btns.forEach(x=>x.classList.remove('on'));btn.classList.add('on');const f=btn.dataset.value;document.querySelectorAll('[data-country]').forEach(c=>{c.style.display=(f==='all'||c.dataset.country===f)?'':'none'})}))});

document.querySelectorAll('.list').forEach(box=>{
 const count=()=>box.querySelector('small').textContent=box.querySelectorAll(':checked').length+' / '+box.querySelectorAll('input').length+(document.documentElement.lang==='es'?' completadas':' complete');
 count();box.addEventListener('change',count);
});
const $=id=>document.getElementById(id);
if($('region')){
 const change=()=>{const e=$('region').selectedOptions[0];$('office').textContent=e.dataset.title;$('official').href=e.value};
 $('region').addEventListener('change',change);change();
}
if($('hecStatus')&&Date.now()>=Date.parse('2027-01-05T16:00:00+05:00')){
 $('hecStatus').prepend('The original submission deadline has passed. Check for an extension before applying. ');
 $('hecStatus').classList.add('warnbox');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('.pillnav.open')?.classList.remove('open');document.querySelector('.burger')?.setAttribute('aria-expanded','false')}});
if($('limit')){
 const plans=[
 [['Opening',[15]],['Your action',[35]],['Evidence',[25]],['Next step',[25]]],
 [['Your goal',[15]],['Costs and resources',[35]],['Funding gap',[30]],['Impact of the award',[20]]],
 [['Research question',[20]],['Preparation',[20]],['Methods and programme fit',[40]],['Future use',[20]]]
 ];
 const fields=plans[0].map((_,i)=>{
  const l=document.createElement('label');
  l.innerHTML='<span></span><textarea rows="3" placeholder="Write your notes here" autocomplete="off"></textarea><small></small><div class="printNote"></div>';
  $('notes').append(l);return l;
 });
 const refresh=()=>{
  const n=Number($('limit').value),valid=Number.isInteger(n)&&n>=4&&n<=20000;
  let sum=0,used=0,total=0;
  fields.forEach((l,i)=>{
   const [title,weight]=plans[$('mode').selectedIndex][i];
   sum+=Number(weight);const end=Math.round(sum*n/100),value=l.querySelector('textarea').value;
   const words=value.trim()?value.trim().split(/\s+/).length:0;
   l.querySelector('span').textContent=title+(valid?' · '+(end-used)+' words':'');
   l.querySelector('small').textContent=words+' written';
   l.querySelector('.printNote').textContent=value;used=end;total+=words;
  });
  $('budget').textContent=valid?total+' / '+n+' words · '+Math.abs(n-total)+(n<total?' over limit':' remaining'):'Enter a whole number between 4 and 20,000.';
 };
 document.querySelector('.planner').addEventListener('input',refresh);refresh();
 $('copyPlan').onclick=async()=>{try{await navigator.clipboard.writeText(fields.map(l=>l.querySelector('span').textContent+'\n'+l.querySelector('textarea').value).join('\n\n'));$('copyPlan').textContent='Copied!'}catch{$('copyPlan').textContent='Select and copy manually'}setTimeout(()=>$('copyPlan').textContent='Copy outline',2400)};
 $('printPlan').onclick=()=>window.print();
 $('clearPlan').onclick=()=>{if(confirm('Clear all outline notes?')){fields.forEach(l=>l.querySelector('textarea').value='');refresh()}};
}
for(const type of ['focusin','pointerdown'])document.addEventListener(type,e=>{
 if(!e.target.closest('.topbar')&&document.querySelector('.pillnav.open')){
 document.querySelector('.pillnav').classList.remove('open');
 document.querySelector('.burger').setAttribute('aria-expanded','false');
 }
});
