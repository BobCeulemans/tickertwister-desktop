// SPDX-License-Identifier: AGPL-3.0-only
// Display-only localisation. Never convert stored values, currencies or identifiers.
import financialKeys from './locales/financial-keys.json' with {type:'json'};
import en from './locales/en.json' with {type:'json'};
import nl from './locales/nl.json' with {type:'json'};
import fr from './locales/fr.json' with {type:'json'};
import de from './locales/de.json' with {type:'json'};
import es from './locales/es.json' with {type:'json'};
import it from './locales/it.json' with {type:'json'};
import pt from './locales/pt.json' with {type:'json'};
export const LANGUAGES=[{code:'nl',name:'Nederlands',locale:'nl-BE',english:'Dutch'},{code:'en',name:'English',locale:'en-US',english:'English'},{code:'fr',name:'Français',locale:'fr-FR',english:'French'},{code:'de',name:'Deutsch',locale:'de-DE',english:'German'},{code:'es',name:'Español',locale:'es-ES',english:'Spanish'},{code:'it',name:'Italiano',locale:'it-IT',english:'Italian'},{code:'pt',name:'Português',locale:'pt-PT',english:'European Portuguese'}];
export const languageCodes=LANGUAGES.map(l=>l.code);
export const languageInfo=code=>LANGUAGES.find(l=>l.code===code)||LANGUAGES[1];
export const catalogs={en,nl,fr,de,es,it,pt};
const financialSet=new Set(financialKeys);
const financialLookup=new Map(financialKeys.map(k=>[k.toLowerCase(),k]));
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const financialPattern=new RegExp('(?<![\\p{L}\\p{N}_])(?:'+[...financialKeys].filter(k=>k.length>3).sort((a,b)=>b.length-a.length).map(escapeRegex).join('|')+')(?![\\p{L}\\p{N}_])','giu');
export function translator(code='en',englishTerms=false){
 const language=languageInfo(code).code,dict=catalogs[language];
 const t=(key,legacyEnglish)=>{const id=legacyEnglish??key;if(englishTerms&&financialSet.has(id))return en[id]||id;return dict[id]||en[id]||(language==='nl'&&legacyEnglish?key:id)||'';};
 t.language=language;
 t.prose=value=>{const text=String(value||'');if(financialSet.has(text))return t(text);if(dict[text])return dict[text];return text.replace(financialPattern,m=>englishTerms?m:t(financialLookup.get(m.toLowerCase())||m));};
 t.term=(key,legacyDutch)=>englishTerms?(en[key]||key):t(legacyDutch||key,key);
 return t;
}
const numberFormats=new Map();
const dateFormats=new Map();

export function formatNumber(value,code,digits=2){
 if(!Number.isFinite(value))return '—';
 const {locale}=languageInfo(code);
 const key=locale+'/'+digits;
 if(!numberFormats.has(key)){
  numberFormats.set(key,new Intl.NumberFormat(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits}));
 }
 return numberFormats.get(key).format(value);
}

export function formatDate(value,code){
 const match=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})/);
 if(!match)return '—';
 const date=new Date(Date.UTC(+match[1],+match[2]-1,+match[3]));
 if(!Number.isFinite(date.getTime()))return '—';
 const {locale}=languageInfo(code);
 if(!dateFormats.has(locale)){
  dateFormats.set(locale,new Intl.DateTimeFormat(locale,{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}));
 }
 return dateFormats.get(locale).format(date);
}
export const outputLanguage=(choice,appLanguage)=>languageCodes.includes(choice)?choice:languageInfo(appLanguage).code;
