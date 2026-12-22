export const attributeNames = {
  for: 'Força', des: 'Destreza', con: 'Constituição',
  int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma',
};
export type Attribute = keyof typeof attributeNames;
export const skillList: [string, Attribute][] = [
  ['Acrobacia','des'], ['Adestramento','car'], ['Atletismo','for'], ['Atuação','car'],
  ['Cavalgar','des'], ['Conhecimento','int'], ['Cura','sab'], ['Diplomacia','car'],
  ['Enganação','car'], ['Fortitude','con'], ['Furtividade','des'], ['Guerra','int'],
  ['Iniciativa','des'], ['Intimidação','car'], ['Intuição','sab'], ['Investigação','int'],
  ['Jogatina','car'], ['Ladinagem','des'], ['Luta','for'], ['Misticismo','int'],
  ['Nobreza','int'], ['Ofício 1','int'], ['Ofício 2','int'], ['Percepção','sab'],
  ['Pilotagem','des'], ['Pontaria','des'], ['Reflexos','des'], ['Religião','sab'],
  ['Sobrevivência','sab'], ['Vontade','sab'],
];
export type SkillScore = { total?: number; attribute?: Attribute; training?: number; other?: number; specialty?: string };
export type Entry = {
  id: string; name: string; quantity?: number; slots?: number; school?: string; description?: string;
  attackBonus?: number; damage?: string; critical?: string; attackType?: string; range?: string;
};
export type PortraitFrame = { x: number; y: number; zoom: number };
export type PlayerExtras = {
  history?: string;
  portraitFrame?: PortraitFrame;
  skillScores?: Record<string, SkillScore>;
  attacks?: Entry[];
  items?: Entry[];
  spells?: Entry[];
  powers?: Entry[];
};

