import type { Creature } from './store';

import { attributeNames as names } from './playerFields';

export function CreatureAttributes({ values, onChange }: {
  values?: Creature['attributes'];
  onChange?: (values: Creature['attributes']) => void;
}) {
  return <fieldset className="creature-attributes">
    <legend>Atributos</legend>
    <div className="attribute-strip">{Object.entries(names).map(([key, name]) =>
      <div className="attribute-tile" key={key}>
        <abbr title={name}>{key.toUpperCase()}</abbr>
        {onChange ? <input type="number" step="1" aria-label={name} placeholder="—"
          value={values?.[key] ?? ''}
          onChange={e => onChange({ ...values, [key]: e.target.value === '' ? null : e.target.valueAsNumber })} />
          : <strong aria-label={name}>{values?.[key] ?? '—'}</strong>}
      </div>)}</div>
  </fieldset>;
}

