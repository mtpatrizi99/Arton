import type { PlayerExtras } from './playerFields';
import type { Skill } from './fields';
import type { StoredAttack } from './attacks';
import Dexie, { type EntityTable } from 'dexie';
export type Creature = {id:string;name:string;nd:string;type:string;maxHp:number;maxMp?:number;hp:number;mp?:number;defense?:number;initiative?:number;attributes:Record<string,number|null>;attacks:StoredAttack[];abilities?:StoredAttack[];details?:Record<string,string>;skills?:Skill[];notes:string;image?:Blob;updatedAt:number};
export type Character = PlayerExtras & {id:string;name:string;ancestry:string;className:string;level:number;tibares?:number;maxHp:number;hp:number;maxMp:number;mp:number;defense:number;attributes:Record<string,number|null>;notes:string;image?:Blob};
export type Participant = {id:string;kind:'creature'|'player';name:string;initiative:number;creatureId?:string;snapshot?:Creature;maxHp?:number;hp?:number;maxMp?:number;mp?:number;defeated:boolean;surprised:boolean;eligibleFrom:number;image?:Blob};
export type Encounter = {id:string;name:string;status:'prepared'|'active'|'finished';round:number;activeId:string|null;participants:Participant[];mode:'collective'|'individual';notes:string;history:{id:string;hp?:number;mp?:number}[]};
class ArtonDB extends Dexie { creatures!:EntityTable<Creature,'id'>;characters!:EntityTable<Character,'id'>;encounters!:EntityTable<Encounter,'id'>; constructor(){super('companheiro-arton');this.version(1).stores({creatures:'id,name,type,nd',characters:'id,name',encounters:'id,status'});} }
export const db=new ArtonDB();
export const uid=()=>crypto.randomUUID();
export function nextParticipant(e:Encounter,direction:1|-1):Encounter {const eligible=e.participants.filter(p=>!p.defeated&&p.eligibleFrom<=e.round);if(!eligible.length)return {...e,activeId:null};let i=eligible.findIndex(p=>p.id===e.activeId);if(i<0)i=direction===1?-1:0;let idx=i+direction,round=e.round;if(idx>=eligible.length){idx=0;round++;}if(idx<0){idx=eligible.length-1;round=Math.max(1,round-1);}return {...e,round,activeId:eligible[idx]?.id??null};}
export function adjust(e:Encounter,id:string,key:'hp'|'mp',delta:number):Encounter {if(!Number.isInteger(delta)||delta===0)return e;return {...e,history:[...e.history,{id,...Object.fromEntries(e.participants.filter(p=>p.id===id).map(p=>[key,p[key]]))}],participants:e.participants.map(p=>p.id!==id?p:{...p,[key]:key==='hp'?Math.max(-9999,Number(p.hp??0)+delta):Math.max(0,Math.min(Number(p.maxMp??0),Number(p.mp??0)+delta))})};}





