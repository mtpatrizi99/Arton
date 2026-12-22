export function rollDice(expression: string, random = Math.random) {
  const match = expression.trim().match(/^(\d*)\s*d\s*(\d+)(?:\s*([+-])\s*(\d+))?$/i);
  if (!match) throw Error('Use uma expressão como 2d20 + 3 ou 1d8 - 2.');
  const count = Number(match[1] || 1);
  const sides = Number(match[2]);
  const modifier = Number(match[4] || 0) * (match[3] === '-' ? -1 : 1);
  if (count < 1 || count > 100 || sides < 2 || sides > 1000)
    throw Error('Escolha de 1 a 100 dados com 2 a 1.000 lados.');
  if (!Number.isSafeInteger(Math.abs(modifier) + count * sides))
    throw Error('Modificador muito grande.');
  const values = Array.from({length: count}, () => Math.floor(random() * sides) + 1);
  return { sides, values, modifier, total: values.reduce((sum, value) => sum + value, modifier) };
}
