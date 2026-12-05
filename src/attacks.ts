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

