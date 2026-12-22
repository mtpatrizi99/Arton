import { DiceRoller } from './DiceRoller';
import { PortraitEditor } from './PlayerPortrait';
import { PlayerSections } from './PlayerSections';
import { BattlePortrait } from './BattlePortrait';
import { Portrait } from './Portrait';
import { PlayerGame } from './PlayerGame';
import { EnemyPicker } from './EnemyPicker';
import { CreatureFields } from './CreatureFields';
import { AttackEditor } from './CreatureAttacks';
import { battleAttacks, savedAttacks } from './attacks';
import { CreatureSheet, type SheetData } from './CreatureSheet';
import { useEffect,useMemo,useState } from 'react';
import { ArrowLeft, BookOpen, CirclePlus, Download, ImagePlus, Minus, Pencil, Plus, Shield, Users } from 'lucide-react';
import { db,uid,nextParticipant,adjust,type Creature,type Character,type Encounter,type Participant } from './store';
type Mode='home'|'master'|'player';
const blankCreature=():Creature=>({id:uid(),name:'',nd:'',type:'',maxHp:1,hp:1,attributes:{for:null,des:null,con:null,int:null,sab:null,car:null},attacks:[],notes:'',updatedAt:Date.now()});
const blankCharacter=():Character=>({id:uid(),name:'',ancestry:'',className:'',level:1,maxHp:1,hp:1,maxMp:0,mp:0,defense:10,attributes:{for:null,des:null,con:null,int:null,sab:null,car:null},notes:''});
export default function App() {
  const [mode,setMode] = useState<Mode>('home');
  return <>
    <Screens mode={mode} setMode={setMode} />
    {mode !== 'home' && <DiceRoller />}
  </>;
}

function Screens({mode,setMode}: {mode: Mode; setMode: (mode: Mode) => void}) {
const [tab,setTab]=useState(''),[creatures,setCreatures]=useState<Creature[]>([]),[characters,setCharacters]=useState<Character[]>([]),[encounters,setEncounters]=useState<Encounter[]>([]),[query,setQuery]=useState(''),[editing,setEditing]=useState<Creature|Character|null>(null),[active,setActive]=useState<Encounter|null>(null),[viewer,setViewer]=useState<Blob|null>(null),[message,setMessage]=useState('');
const [sheet,setSheet]=useState<SheetData|null>(null);
const [pickingEnemy,setPickingEnemy]=useState(false);
const [playing,setPlaying]=useState<Character|null>(null);
const refresh=async()=>{const [c,p,e]=await Promise.all([db.creatures.toArray(),db.characters.toArray(),db.encounters.toArray()]);setCreatures(c);setCharacters(p);setEncounters(e);if(active){const fresh=e.find(x=>x.id===active.id);if(fresh)setActive(fresh);}};
useEffect(()=>{void refresh();const handler=()=>void refresh();window.addEventListener('focus',handler);return()=>window.removeEventListener('focus',handler);},[]);
const save=async()=>{try{if(editing&&'nd'in editing){const x={...editing,hp:editing.maxHp,mp:editing.maxMp,attacks:savedAttacks(editing.attacks),abilities:savedAttacks(editing.abilities??[]),updatedAt:Date.now()};await db.creatures.put(x);}else if(editing){await db.transaction('rw',db.characters,async()=>{
  const existing=await db.characters.get(editing.id);
  await db.characters.put({...editing,hp:Math.min(existing?.hp??editing.maxHp,editing.maxHp),
    mp:Math.max(0,Math.min(existing?.mp??editing.maxMp,editing.maxMp)),tibares:editing.tibares??0});
});}setEditing(null);await refresh();}catch{setMessage('Não foi possível salvar. Verifique o espaço disponível no aparelho.');}};
const imagePick=(f:File|undefined,cb:(blob:Blob)=>void)=>{if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8_000_000){setMessage('Escolha JPEG, PNG ou WebP com até 8 MB.');return;}const im=new Image(),url=URL.createObjectURL(f);im.onload=()=>{URL.revokeObjectURL(url);if(!im.naturalWidth||im.naturalWidth>10000||im.naturalHeight>10000){setMessage('A imagem não é válida ou excede 10.000 px.');return;}cb(f.slice(0,f.size,f.type));};im.onerror=()=>{URL.revokeObjectURL(url);setMessage('Não foi possível decodificar a imagem.');};im.src=url;};
const filtered=useMemo(()=>creatures.filter(c=>(c.name+' '+c.nd+' '+c.type).toLowerCase().includes(query.toLowerCase())),[creatures,query]);
const newEncounter=async()=>{const e:Encounter={id:uid(),name:'Nova batalha',status:'prepared',round:1,activeId:null,participants:[],mode:'collective',notes:'',history:[]};await db.encounters.put(e);await refresh();setActive(e);};
async function renameBattle(battle: Encounter) {
  const name = window.prompt('Nome da batalha', battle.name)?.trim();
  if (!name || name === battle.name) return;
  try {
    const updated = await db.encounters.update(battle.id, { name });
    if (!updated) throw new Error();
    setActive(current => current?.id === battle.id ? { ...current, name } : current);
    setEncounters(list => list.map(item => item.id === battle.id ? { ...item, name } : item));
  } catch {
    setMessage('Não foi possível salvar o nome da batalha.');
  }
}
const persistEncounter=async(e:Encounter)=>{await db.encounters.put(e);setActive(e);await refresh();};
const addCreature=async(c:Creature,n:number)=>{if(!active)return;const parts:Participant[]=Array.from({length:n},(_,i)=>({id:uid(),kind:'creature',name:n>1?`${c.name} ${i+1}`:c.name,initiative:Number(c.initiative??0),creatureId:c.id,snapshot:c,maxHp:c.maxHp,hp:c.maxHp,maxMp:c.maxMp,mp:c.maxMp,defeated:false,surprised:false,eligibleFrom:1,image:c.image}));await persistEncounter({...active,participants:[...active.participants,...parts]});};
if(viewer)return <div className="viewer"><button aria-label="Fechar imagem" onClick={()=>setViewer(null)}>×</button><Portrait image={viewer} alt="Imagem ampliada"/></div>;
if(playing)return <PlayerGame initial={playing} back={()=>{setPlaying(null);void refresh();}} />;
if(sheet)return <CreatureSheet battle={!!active} creature={sheet} onBack={()=>setSheet(null)} />;
if(editing)return <main className="page"><header><button className="icon" onClick={()=>setEditing(null)} aria-label="Voltar"><ArrowLeft/></button><h1>{'nd'in editing?'Ficha de criatura':'Personagem'}</h1></header><form onSubmit={e=>{e.preventDefault();void save();}}><label>Nome *<input required value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})}/></label>{'nd'in editing?<><label>ND *<input required value={editing.nd} onChange={e=>setEditing({...editing,nd:e.target.value})}/></label><label>Tipo<input value={editing.type} onChange={e=>setEditing({...editing,type:e.target.value})}/></label></>:<><label>Raça<input value={editing.ancestry} onChange={e=>setEditing({...editing,ancestry:e.target.value})}/></label><label>Classe<input value={editing.className} onChange={e=>setEditing({...editing,className:e.target.value})}/></label><label>Nível<input type="number" min="1" value={editing.level} onChange={e=>setEditing({...editing,level:Number(e.target.value)})}/></label></>}
<div className="grid2">{[['PV máximo','maxHp'],...('nd'in editing?[]:[['PM máximo','maxMp'],['Tibares','tibares']]),...('nd'in editing?[]:[['Defesa','defense']])].map(([label,key])=><label key={key}>{label}<input type="number" min={key==="maxHp"?1:key==="maxMp"||key==="tibares"?0:undefined} value={Number(editing[key as keyof typeof editing]??0)} onChange={e=>setEditing({...editing,[key]:Number(e.target.value)})}/></label>)}</div>{'nd'in editing&&<><CreatureFields creature={editing} change={setEditing}/><AttackEditor values={editing.attacks} onChange={attacks=>setEditing({...editing,attacks})}/><AttackEditor ability values={editing.abilities??[]} onChange={abilities=>setEditing({...editing,abilities})}/></>}{!('nd' in editing)&&<PlayerSections player={editing} change={setEditing}/>}<label>Anotações<textarea value={editing.notes} onChange={e=>setEditing({...editing,notes:e.target.value})}/></label><label className="file"> <ImagePlus size={18}/> Imagem JPEG, PNG ou WebP<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => {
  const input = e.currentTarget;
  const file = input.files?.[0];
  input.value = '';
  imagePick(file, image => setEditing(current => {
    if (!current || current.id !== editing.id || !input.isConnected) return current;
    return 'nd' in current ? {...current, image} : {...current, image, portraitFrame: undefined};
  }));
}}/></label>
{!('nd' in editing) && editing.image instanceof Blob &&
  <PortraitEditor image={editing.image} frame={editing.portraitFrame}
    change={portraitFrame => setEditing({...editing, portraitFrame})} />}
<button className="primary">Salvar ficha</button></form></main>;
return <main className="page"><header><div><div className="eyebrow">Arton20</div><div className="battle-title"><h1>{active?.name??(mode==='home'?'Sua mesa':mode==='master'?'Modo Mestre':'Modo Jogador')}</h1>{active && <button className="rename-battle" aria-label="Editar nome da batalha" title="Editar nome da batalha" onClick={()=>void renameBattle(active)}><Pencil size={16}/></button>}</div></div>{active&&<button className="icon" onClick={()=>setActive(null)} aria-label="Voltar"><ArrowLeft/></button>}</header>
{message&&<button className="notice" onClick={()=>setMessage('')}>{message} ×</button>}
{mode==='home'&&<section className="welcome"><img className="welcome-logo" src="./tormenta20.webp" alt="Tormenta20" width="1200" height="432" /><p>Seu bestiário e sua mesa, sempre à mão.</p><button className="primary" onClick={()=>{setMode('master');setTab('Bestiário')}}><BookOpen/> Mestre</button><button className="secondary" onClick={()=>{setMode('player');setTab('Personagens')}}><Users/> Jogador</button><small>Seus dados ficam neste aparelho.</small></section>}
{!active&&mode!=='home'&&<><nav>{(mode==='master'?['Bestiário','Batalhas','Backup']:['Personagens','Backup']).map(t=><button className={tab===t?'selected':''} key={t} onClick={()=>setTab(t)}>{t}</button>)}</nav>{tab==='Bestiário'&&<><input className="search" placeholder="Buscar nome, ND ou tipo" value={query} onChange={e=>setQuery(e.target.value)}/><div className="list">{filtered.map(c=><article className="card" key={c.id}><button type="button" className="creature sheet-link" onClick={()=>setSheet(c)}>{c.image&&<img src={URL.createObjectURL(c.image)} alt=""/>}<span><b>{c.name}</b><small>ND {c.nd} · {c.type||'Criatura'} · {c.maxHp} PV</small></span></button><div className="actions"><button onClick={()=>setEditing(c)}>Editar</button><button onClick={()=>setEditing({...c,id:uid(),name:c.name+' (cópia)'})}>Duplicar</button><button onClick={async()=>{if(confirm(`Excluir ${c.name}?`)){await db.creatures.delete(c.id);await refresh();}}}>Excluir</button></div></article>)}</div><button className="fab" onClick={()=>setEditing(blankCreature())}><CirclePlus/> Nova criatura</button></>}
{tab==='Personagens'&&<><div className="list">{characters.map(c=><article className="card" key={c.id}><b>{c.name}</b><small>{c.ancestry} · {c.className} · nível {c.level}</small><div className="actions"><button onClick={()=>setEditing(c)}>Editar</button><button onClick={async()=>{if(confirm(`Excluir ${c.name}?`)){await db.characters.delete(c.id);await refresh();}}}>Excluir</button></div><button className="primary play-button" onClick={()=>setPlaying(c)}>Jogar</button></article>)}</div><button className="fab" onClick={()=>setEditing(blankCharacter())}><CirclePlus/> Novo personagem</button></>}
{tab==='Batalhas'&&<><div className="list">{encounters.map(e=><article className="card" key={e.id}><button className="encounter" onClick={()=>setActive(e)}><b>{e.name}</b><small>{e.status==='active'?'Em andamento':e.status==='finished'?'Encerrada':'Preparada'} · {e.participants.length} participantes</small></button><div className="actions"><button onClick={async()=>{if(!confirm(`Excluir a batalha “${e.name}” e seus participantes?`))return;try{await db.encounters.delete(e.id);setEncounters(list=>list.filter(battle=>battle.id!==e.id));}catch{setMessage("Falha ao excluir a batalha.");}}}>Excluir batalha</button></div></article>)}</div><button className="fab" onClick={()=>void newEncounter()}><CirclePlus/> Nova batalha</button></>}
{tab==='Backup'&&<Backup creatures={creatures} characters={characters} encounters={encounters} refresh={refresh} notify={setMessage}/>}</>}
{active&&<><section className="battlehead"><b>Rodada {active.round}</b><span>{active.participants.find(p=>p.id===active.activeId)?.name??'Sem turno ativo'}</span><button className="primary" onClick={()=>void persistEncounter(nextParticipant(active,1))}>Próximo turno →</button><button className="previous-turn" onClick={()=>void persistEncounter(nextParticipant(active,-1))}>← Turno anterior</button></section><div className="toolbar"><button onClick={async()=>{const name=prompt('Nome do jogador');if(name===null||!name.trim())return;const raw=prompt('Resultado de iniciativa');if(raw===null||!Number.isFinite(Number(raw)))return;const p:Participant={id:uid(),kind:'player',name:name.trim(),initiative:Number(raw),defeated:false,surprised:false,eligibleFrom:1};await persistEncounter({...active,participants:[...active.participants,p].sort((a,b)=>b.initiative-a.initiative)});}}>+ Jogador</button><button onClick={()=>setPickingEnemy(true)}>Adicionar inimigo</button>{pickingEnemy&&<EnemyPicker creatures={creatures} add={addCreature} close={()=>setPickingEnemy(false)}/>}<button onClick={async()=>{const p=active.participants.filter(p=>p.kind==='creature');if(!p.length)return;const mod=Math.min(...p.map(p=>creatures.find(c=>c.id===p.creatureId)?.initiative).filter((v):v is number=>typeof v==='number'));if(!Number.isFinite(mod)){setMessage('Informe iniciativa na ficha ou lance o resultado coletivo manualmente.');const v=prompt('Resultado de iniciativa dos inimigos');if(v!==null&&Number.isFinite(Number(v)))await persistEncounter({...active,participants:active.participants.map(p=>p.kind==='creature'?{...p,initiative:Number(v)}:p).sort((a,b)=>b.initiative-a.initiative)});return;}const die=Math.floor(Math.random()*20)+1,total=die+mod;await persistEncounter({...active,participants:active.participants.map(p=>p.kind==='creature'?{...p,initiative:total}:p).sort((a,b)=>b.initiative-a.initiative)});}}>Rolar iniciativa inimiga (1d20 + menor)</button></div><div className="list">{[...active.participants].sort((a,b)=>b.initiative-a.initiative).map(p=><article data-kind={p.kind} className={'card participant '+(p.id===active.activeId?'current':'')} key={p.id}><div className="participant-head"><span><b>{p.name}</b><small>{p.kind==='creature'?'Criatura':'Jogador'} · iniciativa {p.initiative}{p.surprised?' · Surpreendido':''}</small></span>{p.kind==='creature' && <BattlePortrait participant={p} open={setViewer}/>}</div>{p.kind==='creature'&&<><Resource label="PV" value={p.hp??0} max={p.maxHp??0} color="hp" onChange={v=>void persistEncounter(adjust(active,p.id,'hp',v-(p.hp??0)))}/>{p.maxMp!==undefined&&<Resource label="PM" value={p.mp??0} max={p.maxMp} color="mp" onChange={v=>void persistEncounter(adjust(active,p.id,'mp',v-(p.mp??0)))}/>}</>}<div className="actions"><button onClick={()=>void persistEncounter({...active,activeId:p.id})}>Ativar turno</button><button onClick={async()=>{const n=Number(prompt('Nova iniciativa',String(p.initiative)));if(Number.isFinite(n))await persistEncounter({...active,participants:active.participants.map(x=>x.id===p.id?{...x,initiative:n}:x).sort((a,b)=>b.initiative-a.initiative)});}}>Iniciativa</button><button onClick={()=>void persistEncounter({...active,participants:active.participants.map(x=>x.id===p.id?{...x,defeated:!x.defeated}:x)})}>{p.defeated?'Reabilitar':'Derrotado'}</button><button onClick={()=>void persistEncounter({...active,participants:active.participants.filter(x=>x.id!==p.id),activeId:p.id===active.activeId?null:active.activeId})}>Remover</button>{p.kind==='creature'&&<button onClick={()=>{  const template = creatures.find(c => c.id === p.creatureId);
  const model = p.snapshot ?? template;
  setSheet({
    ...model, ...p, initiative: model?.initiative,
    attacks: battleAttacks(p.snapshot?.attacks, template?.attacks),
  });}}>Ficha</button>}</div></article>)}</div><button className="danger" onClick={async()=>{if(confirm('Encerrar e guardar esta batalha?'))await persistEncounter({...active,status:'finished',activeId:null});setActive(null);}}>Encerrar batalha</button></>}
<footer>{mode!=='home'&&!active&&<button onClick={()=>{setMode('home');setTab('');}}>← Modos</button>}<span><Shield size={14}/> Dados locais · offline</span></footer></main>;
}
function Resource({label,value,max,color,onChange}:{label:string;value:number;max:number;color:string;onChange:(v:number)=>void}){const [amount,setAmount]=useState(1);return <div className="resource"><div className="resource-top"><b>{label}</b><strong>{value} / {max}</strong></div><div className="meter"><i className={color} style={{width:`${max>0?Math.min(100,Math.max(0,value)/max*100):0}%`}}/></div><div className="resource-actions"><button aria-label={`${label} menos um`} onClick={()=>onChange(value-1)}><Minus size={16}/></button><button aria-label={`${label} mais um`} onClick={()=>onChange(value+1)}><Plus size={16}/></button><input aria-label={`Quantidade de ${label}`} type="number" min="1" value={amount} onChange={e=>setAmount(Math.max(1,Number(e.target.value)||1))}/><button onClick={()=>onChange(value-amount)}>−</button><button onClick={()=>onChange(value+amount)}>+</button></div></div>}
function Backup({creatures,characters,encounters,refresh,notify}:{creatures:Creature[];characters:Character[];encounters:Encounter[];refresh:()=>Promise<void>;notify:(s:string)=>void}){const exportData=async()=>{const files:{'data.json':Uint8Array}={'data.json':new TextEncoder().encode(JSON.stringify({formatVersion:1,exportedAt:new Date().toISOString(),creatures,characters,encounters}))};const {zipSync}=await import('fflate');const blob=new Blob([zipSync(files)],{type:'application/zip'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='arton-backup.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};const importData=async(f:File|undefined)=>{if(!f)return;try{if(f.size>30_000_000)throw Error();const {unzipSync}=await import('fflate');const files=unzipSync(new Uint8Array(await f.arrayBuffer()));const raw=files['data.json'];if(!raw||raw.length>30_000_000)throw Error();const d=JSON.parse(new TextDecoder().decode(raw)) as {formatVersion:number;creatures:Creature[];characters:Character[];encounters:Encounter[]};if(d.formatVersion!==1||!Array.isArray(d.creatures)||!Array.isArray(d.characters)||!Array.isArray(d.encounters))throw Error();if(!confirm('A restauração substituirá os dados locais. Continuar?'))return;await db.transaction('rw',db.creatures,db.characters,db.encounters,async()=>{await db.creatures.clear();await db.characters.clear();await db.encounters.clear();await db.creatures.bulkAdd(d.creatures);await db.characters.bulkAdd(d.characters);await db.encounters.bulkAdd(d.encounters);});await refresh();notify('Backup restaurado.');}catch{notify('Backup inválido ou incompatível. Os dados locais foram mantidos.');}};return <section className="card backup"><p><b>Backup periódico</b><br/>Exporta fichas, imagens e batalhas para um ZIP local.</p><button className="primary" onClick={()=>void exportData()}><Download/> Exportar backup</button><label className="file">Restaurar backup ZIP<input type="file" accept=".zip,application/zip" onChange={e=>void importData(e.target.files?.[0])}/></label></section>}















