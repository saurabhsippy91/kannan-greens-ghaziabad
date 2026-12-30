const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyaZiFSagdgQ-dN20YjFCdJ6XrFe4008NYY53rh-w_cN8tc8nq90HvrvC7t_9B6fyle/exec';
const $ = selector => document.querySelector(selector);
const homes = [[862,4741000],[900,4950000],[1080.70,5943000],[1100.67,6053000]];
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');

function calculate(){
  const [area,base] = homes[$('#unit').value];
  let extra = +$('#power').value * 15000;
  for(const box of document.querySelectorAll('#cost input:checked')){
    extra += box.value === 'parking' ? 300000 : area * Number(box.value);
  }
  $('#total').value = money(base * 1.05 + extra);
  $('#parts').textContent = 'Base ' + money(base) + ' + GST ' + money(base*.05) + ' + extras ' + money(extra);
}
$('#cost').onchange = calculate;
calculate();
const dialog = $('dialog'), form = $('form'), statusBox = $('#status');
const today = new Date(Date.now()+19800000).toISOString().slice(0,10);
if(today > '2027-01-17') $('#dates').textContent = 'January registration window closed · Check current availability';
form.elements.date.min = today;
$('#close').onclick = () => dialog.close();
let source;
for(const b of document.querySelectorAll('[data-action],.guide')){
  b.onclick = () => {
    if($('#send').disabled){dialog.showModal();return;}
    source = b.dataset.action || 'Brochure';
    $('#heading').textContent = source==='Brochure' ? 'Get the buyer brochure' : source;
    form.hidden = false;
    form.elements.flat.value = $('#unit').value;
    $('#visit').hidden = source !== 'Book site visit';
    form.elements.date.required = !$('#visit').hidden;
    if($('#visit').hidden) form.elements.date.value='';
    $('#pdf').hidden = $('#chat').hidden = true;
    statusBox.textContent = '';
    dialog.showModal();
  };
}
form.oninput = () => {$('#chat').hidden=true;statusBox.textContent='';};
form.onsubmit = async e => {
  e.preventDefault();
  if($('#send').disabled) return;
  const data = Object.fromEntries(new FormData(form));
  data.name = data.name.trim();
  data.flat = form.elements.flat.selectedOptions[0].textContent;
  data.source = source;
  data.timestamp = new Date().toISOString();
  const message = ['Sikka Kannan Greens',source,data.name,data.mobile,data.email,data.flat,data.date].filter(Boolean).join('\n');
  $('#chat').href = 'https://wa.me/919582141145?text='+encodeURIComponent(message);
  if(!GOOGLE_SCRIPT_URL.startsWith('https://')){
    statusBox.textContent = 'Online storage is pending setup. Send your request through WhatsApp below. No details have been saved.';
    $('#chat').hidden = false;
    return;
  }
  const controls = Array.from(form.elements);
  controls.forEach(el=>el.disabled=true);
  statusBox.textContent='Saving your request…';
  const controller = new AbortController();
  const timeout = setTimeout(()=>controller.abort(),30000);
  try {
    const res = await fetch(GOOGLE_SCRIPT_URL,{method:'POST',body:new URLSearchParams(data),credentials:'omit',signal:controller.signal});
    if(!res.ok || (await res.json()).ok!==true) throw Error('No confirmation');
    form.reset();
    form.hidden=true;
    statusBox.textContent='Thank you, '+data.name+'! Your enquiry has been received. Saurabh will be in touch.';
    if(source==='Brochure'){
      $('#pdf').click();
      $('#pdf').hidden=false;
    }
  } catch {
    statusBox.textContent='We could not confirm receipt. Please call +91 9582141145 or use WhatsApp.';
  } finally {
    clearTimeout(timeout);
    controls.forEach(el=>el.disabled=false);
    $('#chat').hidden=false;
    statusBox.scrollIntoView({block:'nearest'});
  }
};
