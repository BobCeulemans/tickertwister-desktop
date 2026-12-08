// SPDX-License-Identifier: AGPL-3.0-only
export const analysisSections = [
 {id:'price-history',icon:'chart',label:'Price history'},
 {id:'company-profile',icon:'library',label:'About the company'},
 {id:'valuation',number:'01',icon:'value',label:'Value and price'},
 {id:'lab',number:'02',icon:'chart',label:'Valuation lab'},
 {id:'statements',number:'03',icon:'table',label:'Financial statements'},
 {id:'ratios',number:'04',icon:'table',label:'Financial ratios'},
 {id:'criteria',number:'05',icon:'quality',label:'Score criteria'},
 {id:'charts',number:'06',icon:'chart',label:'Charts'},
 {id:'quality-review',number:'07',icon:'quality',label:'Quality review'}
];

export function sectionTitle(id,t) {
 const section=analysisSections.find(item=>item.id===id);
 return (section.number?section.number+' · ':'')+t(section.label);
}
