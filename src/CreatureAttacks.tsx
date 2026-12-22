import { actionFields, readAttack, type Attack, type StoredAttack } from './attacks';

const emptyAttack: Attack = { name: '', damage: '', description: '' };

export function AttackEditor({ values, onChange, ability = false }: {
  values: StoredAttack[];
  ability?: boolean;
  onChange: (attacks: Attack[]) => void;
}) {
  const attacks = values.length ? values.map(readAttack) : [emptyAttack];
  function update(index: number, field: keyof Attack, value: string) {
    onChange(attacks.map((attack, i) => i === index ? { ...attack, [field]: value } : attack));
  }
  return <section className="attack-editor">
    <h2>{ability ? 'Habilidades' : 'Ataques'}</h2>
    {attacks.map((attack, i) => <fieldset key={i}>
      <legend>{ability ? 'Habilidade' : 'Ataque'} {i + 1}</legend>
      <label>{ability ? 'Nome da habilidade' : 'Nome do ataque'}<input value={attack.name} onChange={e => update(i, 'name', e.target.value)} /></label>
      {!ability && <label>Teste de ataque
        <input type="text" pattern="[+−\-]?[0-9]+" title="Use um número inteiro, como +5, 0 ou -2"
          placeholder="Ex.: +5 ou -2" value={attack.extra?.bonus ?? ''}
          onChange={e => onChange(attacks.map((a, index) => index === i
            ? { ...a, extra: { ...a.extra, bonus: e.target.value } } : a))} />
      </label>}
      <label>Dano<input value={attack.damage} placeholder="Ex.: 1d6 + 2" onChange={e => update(i, 'damage', e.target.value)} /></label>
      <label>Descrição<textarea value={attack.description} onChange={e => update(i, 'description', e.target.value)} /></label>
      <details className="sheet-section"><summary>Detalhes opcionais</summary>
        {(Object.keys(actionFields) as (keyof typeof actionFields)[]).filter(key => ability || key !== 'bonus').map(key =>
          <label key={key}>{actionFields[key]}<input value={attack.extra?.[key] ?? ''} onChange={e => onChange(attacks.map((a,n) =>
            n === i ? { ...a, extra: { ...a.extra, [key]: e.target.value } } : a))} /></label>)}
      </details>
      <div className="actions">
        {i > 0 && <button type="button" onClick={() => {
          const ordered = [...attacks];
          [ordered[i-1], ordered[i]] = [ordered[i], ordered[i-1]];
          onChange(ordered);
        }}>Mover para cima</button>}
        {i === attacks.length - 1 && <button type="button" onClick={() => onChange([...attacks, emptyAttack])}>{ability ? '+ Adicionar habilidade' : '+ Adicionar ataque'}</button>}
        {values.length > 0 && <button type="button" aria-label={`Remover ${ability ? 'habilidade' : 'ataque'} ${i + 1}`} onClick={() => onChange(attacks.filter((_, n) => n !== i))}>Remover</button>}
      </div>
    </fieldset>)}
  </section>;
}

import { DamageButton } from './DamageButton';

export function AttackList({ values, rollDamage = false }: { values: StoredAttack[]; rollDamage?: boolean }) {
  return <>{values.map(readAttack).map((attack, i) => <details key={i}>
    <summary>{rollDamage
      ? <DamageButton name={attack.name || `Ataque ${i + 1}`} damage={attack.damage} bonus={attack.extra?.bonus} />
      : attack.name || `Ataque ${i + 1}`}{attack.extra?.bonus?.trim() && <span> · Teste de ataque: {/^[0-9]/.test(attack.extra.bonus.trim()) ? '+' : ''}{attack.extra.bonus}</span>}{attack.damage && ` · Dano: ${attack.damage}`}</summary>
    {Object.entries(actionFields).map(([key, label]) => {
      if (key === 'bonus') return null;
      const value = attack.extra?.[key as keyof typeof actionFields];
      return value && <p key={key}><strong>{label}</strong> {value}</p>;
    })}
    {attack.description && <p className="sheet-notes">{attack.description}</p>}
  </details>)}</>;
}




