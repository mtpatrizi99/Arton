export const actionFields = {
  bonus: 'Bônus de ataque', critical: 'Crítico (margem e multiplicador)', damageType: 'Tipo de dano',
  range: 'Alcance', action: 'Ação', cost: 'Custo em PM', dc: 'CD', recharge: 'Recarga ou condição de reutilização',
};
export type Attack = { name: string; damage: string; description: string; extra?: Partial<Record<keyof typeof actionFields, string>> };
export type StoredAttack = Attack | string;

export function readAttack(value: StoredAttack): Attack {
  if (typeof value !== 'string') return value;
  const separator = value.indexOf('—');
  if (separator < 0) return { name: value, damage: '', description: '' };
  return {
    name: value.slice(0, separator).trim(),
    damage: '',
    description: value.slice(separator + 1).trim(),
  };
}

export function savedAttacks(values: StoredAttack[]): Attack[] {
  return values.map(readAttack).filter(a => a.name.trim() || a.damage.trim() || a.description.trim() || Object.values(a.extra ?? {}).some(v => v?.trim()));
}


export function battleAttacks(snapshot: StoredAttack[] | undefined, current: StoredAttack[] = []) {
  if (!snapshot) return current;
  const templates = current.map(readAttack);
  return snapshot.map(readAttack).map(attack => {
    if (attack.extra?.bonus?.trim()) return attack;
    const matches = templates.filter(t => t.name.trim().toLowerCase() === attack.name.trim().toLowerCase());
    const candidates = matches.length > 1 ? matches.filter(t => t.damage === attack.damage) : matches;
    const bonus = candidates.length === 1 ? candidates[0].extra?.bonus : undefined;
    return bonus?.trim() ? { ...attack, extra: { ...attack.extra, bonus } } : attack;
  });
}
