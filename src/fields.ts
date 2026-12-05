export const detailModifiers = { perception: 'Percepção', fortitude: 'Fortitude', reflexes: 'Reflexos (Ref)', will: 'Vontade' };

export const sections = [
  { title: 'Identificação', fields: { subtype: 'Subtipo', size: 'Tamanho', role: 'Papel de combate' } },
  { title: 'Defesa e sentidos', fields: { senses: 'Sentidos', reduction: 'Redução de dano', resistances: 'Resistências', immunities: 'Imunidades' } },
  { title: 'Movimento', fields: { land: 'Deslocamento terrestre (m)', movement: 'Outras formas de deslocamento e observações' } },
  { title: 'Equipamento e recompensas', fields: { equipment: 'Equipamentos', treasure: 'Categoria de tesouro', loot: 'Recursos extraíveis', reference: 'Livro e página' } },
];
export type Skill = { id: string; name: string; total?: number };

