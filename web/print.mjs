// SPDX-License-Identifier: AGPL-3.0-only
import reportStyles from 'report-styles';

const newElement=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
function cleanText(node) {
 const text=n=>n.nodeType===3?n.nodeValue:n.nodeName==='BR'?' · ':Array.from(n.childNodes,text).join(' ');
 return text(node).trim().replace(/\s+/gu,' ').replace(/ +([,.;)])/g,'$1');
}

// Snapshot the current screen values (including unsaved assumptions), without changing
// the view, opening its disclosures, or invoking any associated click or toggle handlers.
function printableClone(source){
 const clone=source.cloneNode(true);
 const live=[...source.querySelectorAll('input,select,textarea')];
 [...clone.querySelectorAll('input,select,textarea')].forEach((el,i)=>{
  const field=live[i];const value=field.tagName==='SELECT'?field.selectedOptions[0]?.textContent:field.type==='checkbox'?(field.checked?'✓':'—'):field.value||'—';
  el.replaceWith(document.createTextNode(' '+value+' '));
 });
 clone.querySelectorAll('[data-print-status]').forEach(n=>{n.textContent=n.dataset.printStatus;});
 clone.querySelectorAll('button').forEach(el=>{
  if(el.closest('td,th')||el.getAttribute('aria-pressed')==='true')el.replaceWith(document.createTextNode(' '+cleanText(el)+' '));else el.remove();
 });
 clone.querySelectorAll('script,style,iframe,img,textarea,.no-print,.sr-only,.analysis-notes-actions,.ticker-badge,.criterion-override,.weight-link,[aria-hidden="true"],#report-appendices,.native-note-icon').forEach(el=>el.remove());
 return clone;
}
function blocks(root){
 const output=[];
 const add=(tag,text,cls)=>{if(text?.trim()){const p=newElement(tag,text.trim());if(cls)p.className=cls;output.push(p);}};
 const walk=el=>{
  if(el.nodeType===3){add('p',el.nodeValue);return;}
  if(el.nodeType!==1||el.hidden||el.matches('button,script,style,option,footer'))return;
  if(el.matches('svg')){if(el.getAttribute('role')==='img'){const f=newElement('figure');f.append(el.cloneNode(true));output.push(f);}return;}
  if(el.matches('table')){const table=el.cloneNode(true);if(el.closest('.valuation-wacc'))table.classList.add('parameter-table');table.querySelectorAll('[style]').forEach(n=>n.removeAttribute('style'));output.push(table);return;}
  if(el.matches('.kpis')) {
   const group=newElement('div');group.className='report-kpis';
   for(const item of el.children){
    const card=newElement('div');card.append(newElement('strong',cleanText(item.querySelector('.eyebrow'))),newElement('b',cleanText(item.querySelector('strong'))));
    for(const note of item.querySelectorAll('p'))card.append(newElement('small',cleanText(note)));
    group.append(card);
   }
   output.push(group);return;
  }
  if(el.matches('.legend')) {
   const legend=newElement('p');legend.className='report-legend';
   for(const item of el.children){const key=newElement('span',cleanText(item));key.style.borderColor=item.querySelector('i')?.style.background||'#286959';legend.append(key);}
   output.push(legend);return;
  }
  if(el.matches('dl')){
   for(const dt of el.querySelectorAll('dt')){
    const pair=newElement('div');pair.className='report-pair';pair.append(newElement('span',cleanText(dt)),newElement('b',cleanText(dt.nextElementSibling||dt)));output.push(pair);
   }
   return;
  }
  if(el.matches('.big-value')){add('p',cleanText(el),'large-value');return;}
  if(el.matches('.eyebrow,.mac-kicker')){add('p',cleanText(el),'eyebrow');return;}
  if(el.matches('summary')){add(el.parentElement?.classList.contains('work-fold')?'h2':'h3',cleanText(el));return;}
  if(el.matches('h1,h2,h3,h4,p,pre,li,label,figcaption,small')){add(el.matches('h1,h2,h3,h4,pre')?el.localName:'p',el.matches('pre')?el.textContent:cleanText(el));return;}
  if(!el.querySelector('div,article,section,details,summary,h1,h2,h3,h4,table,svg,ul,dl,pre,p,label')){add('p',cleanText(el));return;}
  el.childNodes.forEach(walk);
 };
 root.childNodes.forEach(walk);
 return output;
}

// The native renderer exports one A4 frame per .print-page. Measure with the same
// WebKit, typefaces and width, repeating table headings across page boundaries.
function paginate(root,content,reportTitle,footerText){
 const pages=[];let body,footer;
 function page(){
  const p=newElement('section');p.className='print-page';
  const header=newElement('div');header.className='print-heading';header.append(newElement('strong','Tickertwister'),newElement('span',reportTitle));
  body=newElement('div');body.className='print-body';footer=newElement('div');footer.className='print-foot';footer.append(newElement('span',footerText),newElement('span'));
  p.append(header,body,footer);root.append(p);pages.push(p);
 }
 const fits=()=>body.getBoundingClientRect().bottom+9<=footer.getBoundingClientRect().top;
 function addText(block){
  let rest=block.textContent;
  while(rest){
   const frag=block.cloneNode(false);body.append(frag);frag.textContent=rest;
   if(fits())return;
   const chars=Array.from(rest);let lo=0,hi=chars.length;
   while(lo<hi){const mid=Math.ceil((lo+hi)/2);frag.textContent=chars.slice(0,mid).join('');if(fits())lo=mid;else hi=mid-1;}
   if(!lo){frag.remove();if(!body.children.length)throw Error('PRINT_LAYOUT');page();continue;}
   let first=chars.slice(0,lo).join('');const wordBreak=first.search(/\s+\S*$/u);if(wordBreak>first.length*.7)first=first.slice(0,wordBreak);
   frag.textContent=first;rest=rest.slice(first.length).trimStart();page();
  }
 }
 function addTable(block){
  const rows=[...block.tBodies].flatMap(b=>[...b.rows]).concat(block.tFoot?[...block.tFoot.rows]:[]);if(!rows.length){place(block);return;}
  let table,tbody;
  const frame=()=>{table=block.cloneNode(false);if(block.caption)table.append(block.caption.cloneNode(true));if(block.tHead)table.append(block.tHead.cloneNode(true));tbody=table.createTBody();body.append(table);};
  frame();
  for(const row of rows){const tr=row.cloneNode(true);tbody.append(tr);if(fits())continue;
   tr.remove();if(!tbody.rows.length)table.remove();page();frame();tbody.append(tr);
   if(!fits()){table.remove();addText(newElement('p',[...tr.cells].map(c=>c.textContent.trim()).join(' · ')));table=null;tbody=null;page();frame();}
  }
  if(tbody&&!tbody.rows.length)table.remove();
 }
 function place(block){
  body.append(block);
  const heading=block.matches('h1,h2,h3,h4');
  if(fits()&&(!heading||body.getBoundingClientRect().bottom+58<=footer.getBoundingClientRect().top||body.children.length===1))return;
  block.remove();if(body.children.length)page();body.append(block);
  if(fits())return;block.remove();addText(block);
 }
 page();for(const block of content)block.tagName==='TABLE'?addTable(block):place(block);
 if(pages.length>1&&!body.children.length)pages.pop().remove();
 pages.forEach((p,i)=>{p.querySelector('.print-foot span:last-child').textContent=`${i+1} / ${pages.length}`;});
 return pages.map(p=>p.outerHTML).join('');
}
export function printHTML(symbol,t){
 const source=document.querySelector('.analysis-view');
 if(!source||source.hidden||!source.querySelector('.report-head'))return null;
 const clone=printableClone(source);
 const content=blocks(clone);
 const appendices=source.querySelector('#report-appendices');if(appendices)content.push(...blocks(appendices));
 const host=newElement('div');host.style.cssText='position:fixed;left:-12000px;top:0;width:794px;pointer-events:none;visibility:hidden';host.setAttribute('aria-hidden','true');document.body.append(host);
 try{
  const shadow=host.attachShadow({mode:'closed'});shadow.append(newElement('style',reportStyles));
  const pages=paginate(shadow,content,`${symbol} · ${t('Company report')}`,t('Initial screening, not investment advice.'));
  const html=document.implementation.createHTMLDocument('Tickertwister');html.documentElement.lang=t.language;html.head.append(newElement('style',reportStyles));
  const main=html.createElement('main');main.innerHTML=pages;html.body.append(main);return '<!doctype html>'+html.documentElement.outerHTML;
 }finally{host.remove();}
}
