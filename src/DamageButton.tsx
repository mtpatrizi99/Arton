export function DamageButton({ name, damage, bonus }: { name: string; damage?: string; bonus?: number | string }) {
  return <button type="button" className="damage-button" aria-label={'Rolar ataque e dano de ' + name}
    onClick={event => {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent('arton:damage', { detail: { name, damage: damage?.trim() ?? '', bonus } }));
    }}>
    {name}
  </button>;
}

