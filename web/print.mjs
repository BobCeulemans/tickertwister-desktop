// SPDX-License-Identifier: AGPL-3.0-only
import reportStyles from 'report-styles';

const newElement=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
// Copy only the report sections chosen for paper. Labels and values are already localised by React.
function reportBlocks(section) {
 return [...section.querySelectorAll('h1,h2,h3,p,pre,table')].filter(el=>!el.closest('table')||el.tagName==='TABLE').map(el=>el.cloneNode(true));
}

function chartPairs(source){
 const pairs=[];
 for(const chart of source.querySelectorAll('#charts .chart')){
  const figure=newElement('figure');
  const title=chart.querySelector('h3')?.textContent;
  figure.append(newElement('figcaption',title),newElement('small',chart.querySelector('.eyebrow')?.textContent));
  const svg=chart.querySelector('svg');
  if(svg)figure.append(svg.cloneNode(true));
  else figure.append(newElement('p',chart.querySelector('.empty')?.textContent));
  const legend=newElement('div'); legend.className='report-legend';
  for(const entry of chart.querySelectorAll('.legend span')){
   const key=newElement('span',entry.textContent);key.style.borderColor=entry.querySelector('i')?.style.background||'#286959';legend.append(key);
  }
  figure.append(legend);
  if(!pairs.length||pairs.at(-1).children.length===2){const pair=newElement('div');pair.className='report-charts';pairs.push(pair);}
  pairs.at(-1).append(figure);
 }
 return pairs;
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
 const prepared=source.querySelector('#report-appendices');
 if(!prepared)return null;
 const section=name=>reportBlocks(prepared.querySelector(`[data-paper="${name}"]`));
 const kpis=newElement('div');kpis.className='report-kpis';
 for(const item of source.querySelectorAll('.kpis > article')){
  const card=newElement('div');card.append(newElement('strong',item.querySelector('.eyebrow')?.textContent),newElement('b',item.querySelector('strong')?.textContent));kpis.append(card);
 }
 const content=[...section('heading'),kpis,...section('financials'),...chartPairs(source),...section('thesis'),...section('ai')];
 const host=newElement('div');host.style.cssText='position:fixed;left:-12000px;top:0;width:794px;pointer-events:none;visibility:hidden';host.setAttribute('aria-hidden','true');document.body.append(host);
 try{
  const shadow=host.attachShadow({mode:'closed'});shadow.append(newElement('style',reportStyles));
  const pages=paginate(shadow,content,`${symbol} · ${t('Company report')}`,t('Initial screening, not investment advice.'));
  const html=document.implementation.createHTMLDocument('Tickertwister');html.documentElement.lang=t.language;html.head.append(newElement('style',reportStyles));
  const main=html.createElement('main');main.innerHTML=pages;html.body.append(main);return '<!doctype html>'+html.documentElement.outerHTML;
 }finally{host.remove();}
}
