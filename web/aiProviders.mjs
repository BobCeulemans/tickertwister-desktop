// SPDX-License-Identifier: AGPL-3.0-only
import {profileStorage} from './profileStorage.mjs';

export const aiProviders = {
 openai:{name:'OpenAI',models:['gpt-6-luna','gpt-6.1-sol','gpt-6-astra'],pricing:'https://developers.openai.com/api/docs/pricing'},
 gemini:{name:'Google Gemini',models:['gemini-3.5-flash-lite'],pricing:'https://ai.google.dev/gemini-api/docs/pricing'},
 claude:{name:'Anthropic Claude',models:['claude-sonnet-5-5'],pricing:'https://platform.claude.com/docs/en/about-claude/pricing'}
};

const changed='tt-ai-provider-change';
export function currentAIProvider(){
 const id=profileStorage.getItem('tt-ai-provider');
 return Object.hasOwn(aiProviders,id)?id:'openai';
}
export function chooseAIProvider(id){
 if(!Object.hasOwn(aiProviders,id))throw Error('INVALID_AI_PROVIDER');
 profileStorage.setItem('tt-ai-provider',id);
 window.dispatchEvent(new Event(changed));
}
export function subscribeAIProvider(notify){
 window.addEventListener(changed,notify);
 return ()=>window.removeEventListener(changed,notify);
}
