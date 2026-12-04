import test from 'node:test';
import assert from 'node:assert/strict';
import {dueReviews,swotFields} from '../web/reviewReminders.mjs';
import {companyAppendices,findArchive,readRecord,validAppendices} from '../web/aiArchiveData.mjs';
import {outputSchema} from '../web/aic.mjs';
import {makeSaved,parseSaved} from '../web/saved.mjs';
import {normalizeFacts} from '../web/finance.mjs';
import {emptyDesk,emptyNotes,parseDesk} from '../web/research.mjs';

const sections=Object.fromEntries(outputSchema.required.map(k=>[k,'Test only · '+k]));
const response={status:'completed',model:'test-only',output:[{content:[{type:'output_text',text:JSON.stringify(sections)}]}]};
function record(id,date){
 return readRecord({id,createdAt:date,language:'en',input:{period:'FY:2025-12-31',companies:[{symbol:'BANK',name:'Crédit Europe'}]},
  settings:{provider:'Google Gemini'},response});
}
const report={...normalizeFacts({entityName:'Test',cik:1,facts:{'us-gaap':{Revenues:{units:{USD:[{val:120,end:'2025-12-31',start:'2025-01-01',filed:'2026-03-01',form:'10-K',accn:'0000000000-26-000001'}]}}}}},'BANK'),quote:null};
const options={method:'dcf',rate:'10',growth:'5',terminal:'2',price:'',cashFlow:''};
test('SWOT preserves every existing author note in S-W-O-T order through a dossier roundtrip',()=>{
 const notes={...emptyNotes(),thesis:'S',disconfirm:'W',nextStep:'O',risks:'T'};
 const desk=parseDesk({...emptyDesk(),entries:[{notes,saved:makeSaved(report,options)}]});
 assert.deepEqual(swotFields.map(([key,label])=>[desk.entries[0].notes[key],label]),[['S','Strengths'],['W','Weaknesses'],['O','Opportunities'],['T','Threats']]);
});
test('reminders honour local date, time, dismissal and rescheduling in an older editor',()=>{
 const entries=['2026-12-04','2026-12-04T08:30','2026-12-04T09:05'].map(reviewDate=>({notes:{...emptyNotes(),reviewDate},saved:makeSaved(report,options)}));
 const check=(at,items)=>dueReviews(items,new Date(at),'Europe/Brussels');
 assert.equal(check('2026-12-04T07:59:59Z',entries).length,1);
 assert.equal(check('2026-12-04T08:00:00Z',entries).length,2);
 entries[0].notes.reviewAcknowledged=entries[0].notes.reviewDate;
 assert.equal(check('2026-12-05T00:00:00Z',entries).length,2);
 entries[0].notes.reviewDate='2026-12-06';
 const restored=parseDesk({...emptyDesk(),entries:entries.slice(0,1)});
 assert.equal(check('2026-12-07T08:00:00Z',restored.entries).length,1);
});
test('archive search and portable appendices retain provenance, newest order and all seven paid sections',()=>{
 const early=record('old','2026-01-01T10:00:00Z'),late=record('new','2026-02-01T10:00:00Z');
 assert.deepEqual(findArchive([early,late],'credit bank Gemini').map(a=>a.id),['new','old']);
 assert.deepEqual(findArchive([early,late],'unknown'),[]);
 const items=companyAppendices('BANK',[],[early,late]);assert.ok(validAppendices(items,'BANK'));
 const restored=parseSaved(JSON.stringify(makeSaved(report,{...options,aiAppendices:items}))).options.aiAppendices;
 assert.deepEqual(companyAppendices('BANK',restored,[early]),items);
 assert.deepEqual(restored[0].sections,sections);assert.equal(restored[0].provider,'gemini');
 assert.equal(restored[0].input,undefined);assert.equal(validAppendices(restored,'OTHER'),false);
 assert.equal(validAppendices([items[0],items[0]],'BANK'),false);
 assert.throws(()=>parseSaved(makeSaved(report,{...options,aiAppendices:[{...items[0],sections:{}}]})),/INVALID_SAVED/);
});
