// SPDX-License-Identifier: AGPL-3.0-only
import {aiProviders} from './aiProviders.mjs';
import {apiRequest,translationRequest,aiSettings} from './aic.mjs';

// Only request is submitted to the provider. context and translationOf are
// local archive metadata used by the native bridge.
export function prepareTransmission({data,record,language,settings,translate=false}){
 if(!data||!language||translate&&!record)return null;
 const {provider}=aiSettings(settings);
 const request=translate?translationRequest(record,language,settings):apiRequest(data,settings);
 return {
  provider,recipient:aiProviders[provider].name,request,language,
  context:translate?{...record.input,language}:data,
  translationOf:translate?record.id:null,
  preview:JSON.stringify(JSON.parse(request.input),null,2)
 };
}

// Scope a checkmark to this exact preview, recipient and model configuration.
// Taking it is synchronous, including when the following bridge call rejects.
export function authorizeTransmission(transmission){
 let pending=transmission;
 return {
  matches(current){return !!current&&pending===current;},
  take(current){
   if(!current||current!==pending)return null;
   pending=null;
   return current;
  }
 };
}
