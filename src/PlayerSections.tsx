import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CreatureAttributes } from './CreatureAttributes';
import { attributeNames, skillList, type Attribute, type SkillScore, type Entry } from './playerFields';
import { uid, type Character } from './store';
import { DamageButton } from './DamageButton';

const sections = { attributes: 'Atributos', skills: 'Perícias', attacks: 'Ataques', items: 'Itens', spells: 'Magias', powers: 'Habilidades de classe e poderes', history: 'História' };
type Section = keyof typeof sections;
type Props = { player: Character; change?: (player: Character) => void };
const entryLabels = { attacks: 'ataque', items: 'item', spells: 'magia', powers: 'habilidade ou poder' };
const attackFields = [
  ['damage', 'Dano'], ['critical', 'Crítico'], ['attackType', 'Tipo'], ['range', 'Alcance'],
] as const;

function Skills({player, change}: Props) {
  const half = Math.floor(player.level / 2);
  return <div className="skills-scroll">
    <table className="skills-table"><thead><tr>
      {['Perícia','Total','½ nível','Atributo','Treino','Outros'].map(label=><th scope="col" key={label}>{label}</th>)}
    </tr></thead><tbody>{skillList.map(([name, defaultAttr]) => {
      const score = player.skillScores?.[name] ?? {};
      const attr = score.attribute ?? defaultAttr;
      const calculated = half + (player.attributes?.[attr] ?? 0) + (score.training ?? 0) + (score.other ?? 0);
      const update = (fields: Partial<SkillScore>) => change?.({...player, skillScores: {
        ...player.skillScores, [name]: {...score, ...fields}
      }});
      function numericCell(key: 'total'|'training'|'other', label: string, fallback: number) {
        return <td>{change ? <input type="number" step="1" aria-label={label + ' de ' + name}
          value={score[key] ?? ''} placeholder={String(fallback)}
          onChange={e=>update({[key]: e.target.value === '' ? undefined : e.target.valueAsNumber})}/>
          : <span>{score[key] ?? fallback}</span>}</td>;
      }
      return <tr key={name}><th scope="row">{name}
        {name.startsWith('Ofício') && (change ? <input aria-label={'Especialidade de ' + name} placeholder="Especialidade"
          value={score.specialty ?? ''} onChange={e=>update({specialty:e.target.value})}/> : <small>{score.specialty}</small>)}
      </th>
        {numericCell('total','Total',calculated)}
        <td><span>{half}</span></td>
        <td>{change ? <select aria-label={'Atributo de ' + name} value={attr} onChange={e=>update({attribute:e.target.value as Attribute})}>
          {Object.entries(attributeNames).map(([k,label])=><option key={k} value={k} title={label}>{k.toUpperCase()}</option>)}
        </select> : <abbr title={attributeNames[attr]}>{attr.toUpperCase()}</abbr>}</td>
        {numericCell('training','Treino',0)}{numericCell('other','Outros',0)}
      </tr>;
    })}</tbody></table>
    {change && <small>Deixe o total em branco para usar a soma dos modificadores.</small>}
  </div>;
}

function Entries({player, change, section}: Props & {section: keyof typeof entryLabels}) {
  const entries = player[section] ?? [];
  function update(id:string, fields: Partial<Entry>) {
    change?.({...player, [section]:entries.map(row=>row.id===id?{...row,...fields}:row)});
  }
  return <div className="player-entries">
    {!entries.length && !change && <p>Nenhum registro cadastrado.</p>}
    {entries.map((row,i)=>change ? <fieldset key={row.id}>
      <legend>{entryLabels[section]} {i+1}</legend>
      <label>{section === 'attacks' ? 'Nome do ataque' : 'Nome'}<input required value={row.name} onChange={e=>update(row.id,{name:e.target.value})}/></label>
      {section === 'attacks' && <>
        <label>Teste de ataque
          <input type="number" step="1" value={row.attackBonus ?? ''}
            onChange={e => update(row.id, { attackBonus: e.target.value === '' ? undefined : e.target.valueAsNumber })} />
        </label>
        <div className="grid2">{attackFields.map(([key, label]) =>
          <label key={key}>{label}<input value={row[key] ?? ''} onChange={e => update(row.id, { [key]: e.target.value })} /></label>
        )}</div>
      </>}
      {section==='items' ? <div className="grid2">{(['quantity','slots'] as const).map(k=><label key={k}>{k==='quantity'?'Quantidade':'Slots por unidade'}<input type="number" min={k==='quantity'?1:0} step={k==='quantity'?1:'any'} value={row[k]??''} onChange={e=>update(row.id,{[k]:e.target.value===''?undefined:e.target.valueAsNumber})}/></label>)}</div> : <>
        {section==='spells' && <label>Escola<input value={row.school??''} onChange={e=>update(row.id,{school:e.target.value})}/></label>}
        {section !== 'attacks' && <label>Descrição<textarea value={row.description??''} onChange={e=>update(row.id,{description:e.target.value})}/></label>}
      </>}
      <button type="button" onClick={()=>change({...player,[section]:entries.filter(r=>r.id!==row.id)})}>Remover</button>
    </fieldset> : <article className="card" key={row.id}>
      {section === 'attacks' ? <DamageButton name={row.name} damage={row.damage} bonus={row.attackBonus} /> : <b>{row.name}</b>}
      {section === 'attacks' && <>
        <p>Teste de ataque: {row.attackBonus != null && row.attackBonus > 0 ? '+' : ''}{row.attackBonus ?? '—'}</p>
        {attackFields.map(([key, label]) => row[key] && <p key={key}>{label}: {row[key]}</p>)}
      </>}
      {section==='items' ? <p>Quantidade: {row.quantity??'—'} · Slots por unidade: {row.slots??'—'}</p> : <>
        {row.school && <p>Escola: {row.school}</p>}{row.description && <p className="sheet-notes">{row.description}</p>}</>}
    </article>)}
    {change && <button type="button" onClick={()=>change({...player,[section]:[...entries,{id:uid(),name:'',...(section==='items'?{quantity:1}: {})}]})}>+ Adicionar {entryLabels[section]}</button>}
  </div>;
}

function SheetDialog({player,change,section,close}:Props & {section:Section;close:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [draft,setDraft]=useState(player);
  const current=change?draft:player;
  useEffect(()=>{const el=dialog.current!;el.showModal();return ()=>el.close();},[]);
  return createPortal(<dialog className="player-sheet-dialog" ref={dialog} aria-labelledby="player-section-heading" onCancel={close}>
    <h2 id="player-section-heading">{sections[section]}</h2>
    <form onSubmit={e=>{e.preventDefault();e.stopPropagation();change?.(draft);close();}}>
      {section === 'history' ? (change
        ? <textarea aria-label="História do personagem" rows={14} value={draft.history ?? ''}
            onChange={e => setDraft({ ...draft, history: e.target.value })} />
        : <p className="sheet-notes" style={{overflowWrap:'anywhere'}}>{player.history || 'Nenhuma história cadastrada.'}</p>
      ) : section==='attributes'?<CreatureAttributes values={current.attributes} onChange={change?attributes=>setDraft({...draft,attributes}):undefined}/>:
        section==='skills'?<Skills player={current} change={change?setDraft:undefined}/>:
        <Entries player={current} section={section} change={change?setDraft:undefined}/>}
      <div className="actions"><button type="button" onClick={close}>{change?'Cancelar':'Fechar'}</button>
        {change && <button className="primary">Concluir</button>}</div>
    </form>
  </dialog>,document.body);
}

export function PlayerSections({player,change}:Props) {
  const [section,select]=useState<Section|null>(null);
  const keys = Object.keys(sections) as Section[];
  const buttons = change ? keys : ['attacks' as const, ...keys.filter(key => key !== 'attacks')];
  return <><div className="player-section-buttons">
    {buttons.map(key => <button key={key} type="button"
      className={!change && key === 'attacks' ? 'play-attacks' : undefined}
      onClick={() => select(key)}>{sections[key]}</button>)}
  </div>
    {section && <SheetDialog player={player} change={change} section={section} close={()=>select(null)}/>}</>;
}




