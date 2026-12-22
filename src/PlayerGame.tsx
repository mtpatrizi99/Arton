import { PlayerSections } from './PlayerSections';
import { PlayerThumbnail } from './PlayerPortrait';
import { useEffect, useRef, useState } from 'react';
import { liveQuery } from 'dexie';
import { db, type Character } from './store';

const resources = { hp: 'PV', mp: 'PM', tibares: 'Tibares' };

export function PlayerGame({ initial, back }: { initial: Character; back: () => void }) {
  const [player, setPlayer] = useState(initial);
  const portraitDialog = useRef<HTMLDialogElement>(null);
  const [photo, setPhoto] = useState('');
  const [amounts, setAmounts] = useState({ hp: '1', mp: '1' });
  const [money, setMoney] = useState('');
  const [savingMoney, setSavingMoney] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const subscription = liveQuery(() => db.characters.get(initial.id)).subscribe({
      next: record => record ? setPlayer(record) : setError('Personagem excluído.'),
      error: () => setError('Não foi possível carregar o personagem.'),
    });
    return () => subscription.unsubscribe();
  }, [initial.id]);
  useEffect(() => {
    if (!(player.image instanceof Blob)) { setPhoto(''); return; }
    const url = URL.createObjectURL(player.image);
    setPhoto(url);
    return () => URL.revokeObjectURL(url);
  }, [player.image]);

  const transaction = Number(money);
  const validMoney = /^[+-]?\d+$/.test(money.trim()) && Number.isSafeInteger(transaction) && transaction !== 0;
  async function adjust(key: keyof typeof resources, delta: number) {
    if (!Number.isSafeInteger(delta) || delta === 0) return false;
    try {
      const count = await db.characters.where('id').equals(initial.id).modify(c => {
        const next = (c[key] ?? 0) + delta;
        if (!Number.isSafeInteger(next)) throw Error();
        if (key === 'hp') c.hp = Math.min(c.maxHp, next);
        else if (key === 'mp') c.mp = Math.max(0, Math.min(c.maxMp, next));
        else {
          if (next < 0) throw new RangeError();
          c.tibares = next;
        }
      });
      if (!count) throw Error();
      setError('');
      return true;
    } catch (cause) {
      setError(cause instanceof RangeError ? 'Saldo de tibares insuficiente.' : 'Não foi possível registrar a alteração.');
      return false;
    }
  }
  return <main className="page player-game">
    <header><h1>{player.name}</h1><button onClick={back}>Voltar</button></header>
    {photo && <>
      <button className="game-thumbnail" aria-label={'Ampliar retrato de ' + player.name}
        onClick={() => portraitDialog.current?.showModal()}>
        <PlayerThumbnail src={photo} frame={player.portraitFrame} />
      </button>
      <dialog ref={portraitDialog} className="game-photo-viewer" aria-label="Retrato ampliado">
        <img src={photo} alt={player.name} />
        <button type="button" aria-label="Fechar imagem" onClick={() => portraitDialog.current?.close()}>×</button>
      </dialog>
    </>}
    {(['hp', 'mp'] as const).map(key => {
      const max = key === 'hp' ? player.maxHp : player.maxMp;
      const quantity = Number(amounts[key]);
      const valid = Number.isSafeInteger(quantity) && quantity > 0;
      const value = player[key] ?? 0;
      return <section className="card" key={key}>
        <div className="resource-top"><b>{resources[key]}</b><strong>{value}{max !== undefined && ' / ' + max}</strong></div>
        {max !== undefined && <div className="meter"><i className={key} style={{width: Math.max(0, Math.min(100, value / (max || 1) * 100)) + '%'}} /></div>}
        <label>Quantidade de {resources[key]} por ajuste<input type="number" min="1" step="1" value={amounts[key]}
          onChange={e => setAmounts({ ...amounts, [key]: e.target.value })} /></label>
        <div className="actions">{[-1, 1].map(direction => <button key={direction} disabled={!valid}
          aria-label={(direction < 0 ? 'Diminuir ' : 'Aumentar ') + resources[key]} onClick={() => void adjust(key,quantity * direction)}>
          {direction < 0 ? '−' : '+'}{valid ? quantity : ''}
        </button>)}</div>
      </section>;
    })}
    <section className="card">
      <div className="resource-top"><b>Tibares</b><strong>{player.tibares ?? 0}</strong></div>
      <form className="money-transaction" onSubmit={async e => {
        e.preventDefault();
        if (!validMoney || savingMoney) return;
        setSavingMoney(true);
        if (await adjust('tibares', transaction)) setMoney('');
        setSavingMoney(false);
      }}>
        <label>Valor a somar ou subtrair<input type="text" placeholder="Ex.: 20 ou -5" disabled={savingMoney}
          value={money} onChange={e => setMoney(e.target.value)} /></label>
        <button className="primary" disabled={!validMoney || savingMoney}>Confirmar</button>
      </form>
    </section>
    <PlayerSections player={player}/>
    {error && <p role="alert">{error}</p>}
  </main>;
}


