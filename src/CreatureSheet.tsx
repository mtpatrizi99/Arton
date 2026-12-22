import { detailModifiers, sections } from './fields';
import { CreatureAttributes } from './CreatureAttributes';
import { AttackList } from './CreatureAttacks';
import { Fragment, useEffect, useState } from 'react';
import type { Creature } from './store';

export type SheetData = Partial<Creature> & Pick<Creature, 'name'>;

export function CreatureSheet({ creature, onBack, battle = false }: { battle?: boolean; creature: SheetData; onBack: () => void }) {
  const [photo, setPhoto] = useState('');
  useEffect(() => {
    if (!(creature.image instanceof Blob)) return;
    const url = URL.createObjectURL(creature.image);
    setPhoto(url);
    return () => URL.revokeObjectURL(url);
  }, [creature.image]);

  const stats = [
    ['ND', creature.nd], ['Tipo', creature.type],
    ['PV', !battle ? creature.maxHp : creature.maxHp == null ? undefined : `${creature.hp ?? '—'} / ${creature.maxHp}`],
    ['PM', !battle ? creature.maxMp : creature.maxMp == null ? undefined : `${creature.mp ?? '—'} / ${creature.maxMp}`],
    ['Defesa', creature.defense], ['Iniciativa', creature.initiative],
    ...Object.entries(detailModifiers).map(([key, label]) => [label, creature.details?.[key]]),
  ];
  return <main className="page">
    <header><h1>{creature.name}</h1><button onClick={onBack}>Voltar</button></header>
    <article className="card">
      <CreatureAttributes values={creature.attributes} />
      {photo && <img className="sheet-photo" src={photo} alt={creature.name} />}
      <dl className="sheet-stats">{stats.map(([label, value]) => value != null && value !== '' &&
        <Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>)}</dl>
      {creature.details?.modifierNotes && <section><h2>Observações sobre os modificadores</h2><p className="sheet-notes">{creature.details.modifierNotes}</p></section>}
      {sections.map(section => {
        const fields = Object.entries(section.fields).filter(([key]) => creature.details?.[key]);
        return fields.length > 0 && <section key={section.title}><h2>{section.title}</h2>
          <dl className="sheet-stats">{fields.map(([key,label]) => <Fragment key={key}><dt>{label}</dt><dd>{creature.details?.[key]}</dd></Fragment>)}</dl>
        </section>;
      })}
      {!!creature.skills?.length && <section><h2>Perícias</h2><ul>{creature.skills.map(s => <li key={s.id}>{s.name} {s.total ?? '—'}</li>)}</ul></section>}
      {!!creature.abilities?.length && <section><h2>Habilidades</h2><AttackList values={creature.abilities}/></section>}
      {!!creature.attacks?.length && <section><h2>Ataques</h2>
        <AttackList values={creature.attacks} rollDamage={battle} /></section>}
      {creature.notes && <section><h2>Anotações</h2><p className="sheet-notes">{creature.notes}</p></section>}
    </article>
  </main>;
}




