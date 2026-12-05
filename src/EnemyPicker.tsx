import { Portrait } from './Portrait';
import { useEffect, useRef, useState } from 'react';
import type { Creature } from './store';

export function EnemyPicker({ creatures, add, close }: {
  creatures: Creature[];
  add: (creature: Creature, quantity: number) => Promise<void>;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, select] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} className="enemy-picker" aria-labelledby="enemy-title"
    onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
    <h2 id="enemy-title">Adicionar inimigo</h2>
    <form onSubmit={async event => {
      event.preventDefault();
      const enemy = creatures.find(c => c.id === selected);
      if (!enemy || busy) return;
      setBusy(true);
      try { await add(enemy, Number(quantity)); close(); }
      catch { setError('Falha ao adicionar o inimigo. Confira a batalha e tente novamente.'); setBusy(false); }
    }}>
      <div className="enemy-options">
        {creatures.map(c => <label key={c.id}>
          <input type="radio" name="enemy" required value={c.id} checked={c.id === selected}
            onChange={() => select(c.id)} />
          <Portrait image={c.image} /><span><b>{c.name}</b><small>ND {c.nd}</small></span>
        </label>)}
        {!creatures.length && <p>Cadastre uma criatura no bestiário para adicioná-la à batalha.</p>}
      </div>
      {!!creatures.length && <label>Quantidade<input required type="number" min="1" step="1"
        value={quantity} onChange={e => setQuantity(e.target.value)}/></label>}
      {error && <p role="alert">{error}</p>}
      <div className="actions"><button type="button" disabled={busy} onClick={close}>Cancelar</button>
        <button className="primary" disabled={!selected || busy}>Adicionar inimigo</button></div>
    </form>
  </dialog>;
}

