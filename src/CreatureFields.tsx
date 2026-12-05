import type { Creature } from './store';
import { CreatureAttributes } from './CreatureAttributes';
import { detailModifiers, sections } from './fields';

export function CreatureFields({ creature, change }: { creature: Creature; change: (c: Creature) => void }) {
  const skills = creature.skills ?? [];
  return <>
    <CreatureAttributes values={creature.attributes} onChange={attributes => change({ ...creature, attributes })} />
    <fieldset className="attribute-panel"><legend>Modificadores da criatura</legend>
      <div className="attribute-grid">
        {(['initiative', 'defense'] as const).map(key => <label key={key}>
          {key === 'initiative' ? 'Iniciativa' : 'Defesa'}
          <input type="number" step="1" placeholder="—" value={creature[key] ?? ''}
            onChange={e => change({ ...creature, [key]: e.target.value === '' ? undefined : e.target.valueAsNumber })} />
        </label>)}
        {Object.entries(detailModifiers).map(([key, label]) => <label key={key}>{label}
          <input placeholder="—" value={creature.details?.[key] ?? ''}
            onChange={e => change({ ...creature, details: { ...creature.details, [key]: e.target.value } })} />
        </label>)}
      </div>
      <label>Observações sobre os modificadores
        <textarea value={creature.details?.modifierNotes ?? ''} onChange={e => change({
          ...creature, details: { ...creature.details, modifierNotes: e.target.value }
        })} />
      </label>
    </fieldset>
    <label>PM máximo<input type="number" min="0" value={creature.maxMp ?? ''} onChange={e => {
      const maxMp = e.target.value === '' ? undefined : e.target.valueAsNumber;
      change({ ...creature, maxMp, mp: maxMp === undefined ? undefined : Math.min(creature.mp ?? maxMp, maxMp) });
    }} /></label>
    {sections.map(section => <details className="sheet-section" key={section.title}>
      <summary>{section.title}</summary>
      {Object.entries(section.fields).map(([key, label]) => <label key={key}>{label}
        <input value={creature.details?.[key] ?? ''} onChange={e => change({ ...creature, details: { ...creature.details, [key]: e.target.value } })} />
      </label>)}
    </details>)}
    <details className="sheet-section"><summary>Perícias</summary>
      {skills.map(skill => <fieldset key={skill.id}>
        <label>Nome da perícia<input required value={skill.name} onChange={e => change({ ...creature, skills: skills.map(s => s.id === skill.id ? { ...s, name: e.target.value } : s) })} /></label>
        <label>Modificador<input type="number" value={skill.total ?? ''} onChange={e => change({ ...creature, skills: skills.map(s => s.id === skill.id ? { ...s, total: e.target.value === '' ? undefined : e.target.valueAsNumber } : s) })} /></label>
        <button type="button" onClick={() => change({ ...creature, skills: skills.filter(s => s.id !== skill.id) })}>Remover perícia</button>
      </fieldset>)}
      <button type="button" onClick={() => change({ ...creature, skills: [...skills, { id: crypto.randomUUID(), name: '' }] })}>Adicionar perícia</button>
    </details>
  </>;
}

