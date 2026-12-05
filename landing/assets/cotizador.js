(() => {
  const data = window.IK_CATALOG;
  const course = document.querySelector('#course');
  const month = document.querySelector('#month');
  const country = document.querySelector('#country');
  const results = document.querySelector('#results');
  const count = document.querySelector('#result-count');
  if (!data || !course || !month || !country || !results) return;

  const countries = [
    ['Argentina', 'America/Argentina/Buenos_Aires', 'ARS', 'Buenos Aires'],
    ['México', 'America/Mexico_City', 'MXN', 'Ciudad de México'],
    ['Perú', 'America/Lima', 'USD', 'Lima'],
    ['Ecuador', 'America/Guayaquil', 'USD', 'Guayaquil'],
    ['Chile', 'America/Santiago', 'USD', 'Santiago'],
    ['Paraguay', 'America/Asuncion', 'USD', 'Asunción'],
    ['Colombia', 'America/Bogota', 'USD', 'Bogotá'],
    ['Honduras', 'America/Tegucigalpa', 'USD', 'Tegucigalpa'],
    ['Bolivia', 'America/La_Paz', 'USD', 'La Paz'],
    ['España', 'Europe/Madrid', 'USD', 'Madrid'],
    ['Cuba', 'America/Havana', 'USD', 'La Habana'],
    ['Estados Unidos', 'America/New_York', 'USD', 'Nueva York'],
    ['El Salvador', 'America/El_Salvador', 'USD', 'San Salvador'],
    ['Uruguay', 'America/Montevideo', 'USD', 'Montevideo'],
    ['República Dominicana', 'America/Santo_Domingo', 'USD', 'Santo Domingo']
  ];
  const months = ['Noviembre 2026', 'Diciembre 2026', 'Enero 2027', 'Marzo 2027'];
  const escape = x => String(x).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const money = (x, cur) => new Intl.NumberFormat('es-AR', {maximumFractionDigits:cur==='USD'?2:0, minimumFractionDigits:cur==='USD' && x%1?2:0}).format(x)+' '+cur;
  const key = e => /^(Inglés|Portugués)/.test(e.course) ? 'english4' : /^Italiano/.test(e.course) ? 'italian4' : e.modules===5 ? 'standard5' : 'standard4';
  const max = e => e.monthNum===11 ? 2 : e.monthNum===12 ? 3 : e.monthNum===1 ? 4 : /^(Inglés|Italiano)/.test(e.course) ? 4 : 5;
  const date = (s, e) => {
    const m=String(s).match(/^(\d{1,2})[-.](\d{1,2})/);
    if(!m) return escape(s);
    const mm=Number(m[2]);
    return String(m[1]).padStart(2,'0')+'/'+String(mm).padStart(2,'0')+'/'+(mm<e.monthNum?e.year+1:e.year);
  };
  const local = (e, tz) => {
    const d=e.start.match(/^(\d{1,2})[-.](\d{1,2})/), a=e.from.match(/^(\d{1,2}):(\d{2})$/), b=e.to.match(/^(\d{1,2}):(\d{2})$/);
    if(!d||!a||!b)return 'consultar';
    const start=Date.UTC(e.year,Number(d[2])-1,Number(d[1]),Number(a[1])+3,Number(a[2]));
    const next=Number(b[1])*60+Number(b[2])<=Number(a[1])*60+Number(a[2]);
    const end=Date.UTC(e.year,Number(d[2])-1,Number(d[1])+(next?1:0),Number(b[1])+3,Number(b[2]));
    const f=new Intl.DateTimeFormat('es-AR',{timeZone:tz,weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    return f.format(new Date(start))+' a '+f.format(new Date(end));
  };
  [...new Set(data.entries.map(e=>e.course))].sort((a,b)=>a.localeCompare(b,'es',{numeric:true})).forEach(c=>course.add(new Option(c,c)));
  months.forEach(m=>month.add(new Option(m,m)));
  countries.forEach(c=>country.add(new Option(c[0]+(['México','Estados Unidos'].includes(c[0])?' · '+c[3]:''),c[0])));
  function render(){
    const selected=course.value, selectedMonth=month.value, c=countries.find(x=>x[0]===country.value)||countries[0], cur=c[2];
    if(!selected){results.innerHTML='<div class="strip">Elegí un curso para ver comisiones, horarios y valores.</div>';count.textContent='';return}
    const found=data.entries.filter(e=>e.course===selected&&(!selectedMonth||e.month===selectedMonth));
    count.textContent=found.length?found.length+' '+(found.length===1?'comisión':'comisiones')+' con cupo según la planilla del 5/12/2026':'Sin comisiones con cupo para ese filtro';
    if(!found.length){results.innerHTML='<div class="strip">Podés <a href="consulta.html?motivo=horarios-y-precios">consultar otra opción</a>.</div>';return}
    const grouped=found.reduce((o,e)=>((o[e.month]??=[]).push(e),o),{});
    results.innerHTML=Object.entries(grouped).map(([label,rows])=>{
      const e=rows[0], price=data.prices[key(e)][cur], limit=max(e);
      const times=rows.map(x=>'<li><strong>Comisión '+escape(x.commission)+'</strong> · '+escape(x.day)+'<br><span>'+date(x.start,x)+' al '+date(x.end,x)+' · '+escape(x.from)+' a '+escape(x.to)+' (Argentina)</span><br><span>'+escape(c[3])+': '+escape(local(x,c[1]))+' en la primera clase</span></li>').join('');
      const opts=Array.from({length:limit},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===limit?'selected':'')+'>'+(i+1)+' '+(i?'cuotas':'pago')+'</option>').join('');
      return '<article class="quote-card"><div><span class="kicker">'+escape(label)+' · '+e.modules+' módulos</span><h3>'+escape(e.course)+'</h3><ul class="schedule-list">'+times+'</ul></div><div class="quote-price"><small>Valor regular del curso</small><strong>'+money(price,cur)+'</strong><label>Forma de pago<select class="quota-select" data-price="'+price+'" data-currency="'+cur+'">'+opts+'</select></label><p class="quota-result" aria-live="polite"></p><small>Confirmá el valor y las condiciones finales antes de inscribirte.</small><a class="button dark" href="consulta.html?idioma='+encodeURIComponent(e.course.split(' ')[0])+'&motivo=horarios-y-precios">Consultar esta opción ↗</a></div></article>'
    }).join('');
    results.querySelectorAll('.quota-select').forEach(el=>{
      const update=()=>{
        const n=Number(el.value),cur=el.dataset.currency,units=cur==='USD'?100:1,total=Math.round(Number(el.dataset.price)*units),first=Math.floor(total/n),last=total-first*(n-1),out=el.parentElement.nextElementSibling;
        out.textContent=n===1?'Pago total: '+money(total/units,cur):first===last?n+' cuotas de '+money(first/units,cur):(n-1)+' '+(n-1===1?'cuota':'cuotas')+' de '+money(first/units,cur)+' y última de '+money(last/units,cur);
      };
      el.addEventListener('change',update);update();
    });
  }
  [course,month,country].forEach(el=>el.addEventListener('change',render));
  const q=new URLSearchParams(location.search).get('idioma');
  if(q){const found=[...course.options].find(o=>o.value.toLowerCase().startsWith(q.toLowerCase()));if(found)course.value=found.value}
  render();
})();
