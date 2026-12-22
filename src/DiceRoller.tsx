import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { rollDice } from './dice';
import './dice.css';

type Point = { x: number; y: number };
function fit({x,y}: Point) {
  return { x: Math.max(6, Math.min(innerWidth - 60, x)), y: Math.max(6, Math.min(innerHeight - 60, y)) };
}

function Die({ sides, value }: { sides: number; value: number }) {
  const shape = sides === 4 ? '50,3 98,91 2,91' : sides === 6 ? '9,9 91,9 91,91 9,91'
    : sides === 8 || sides === 10 ? '50,3 96,50 50,97 4,50' : '50,3 93,26 93,74 50,97 7,74 7,26';
  return <svg viewBox="0 0 100 100" aria-hidden="true">
    <polygon points={shape} strokeWidth="4" strokeLinejoin="round" />
    {sides === 20 && <path d="M7 26 L50 20 93 26 77 69 50 97 23 69 Z M23 69 50 20 77 69 Z M7 74 23 69 M77 69 93 74 M50 3V20" fill="none" />}
    <text x="50" y={sides===4 ? 68 : 55} textAnchor="middle" fontSize={value>99 ? 22 : 33}>{value}</text>
  </svg>;
}

export function DiceRoller() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [host, setHost] = useState<HTMLElement>(document.body);
  const [position, setPosition] = useState<Point>();
  const [dragging, setDragging] = useState(false);
  const press = useRef<{timer: number; offset: Point; held: boolean}>();
  const [expression, setExpression] = useState('1d20');
  const [attack, setAttack] = useState<{name: string; formula: string}>();
  const [test, setTest] = useState<ReturnType<typeof rollDice>>();
  const [result, setResult] = useState<ReturnType<typeof rollDice>>();
  const [rolling, setRolling] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef<number>();

  useEffect(() => {
    // Native modal dialogs make buttons outside them inert.
    function syncHost() {
      const dialogs = document.querySelectorAll<HTMLDialogElement>('dialog[open]:not(.dice-dialog)');
      setHost(dialogs[dialogs.length-1] ?? document.body);
    }
    function resize() { setPosition(p => p && fit(p)); }
    const observer = new MutationObserver(syncHost);
    observer.observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['open']});
    syncHost();
    window.addEventListener('resize',resize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize',resize);
      clearTimeout(press.current?.timer);
      clearTimeout(timer.current);
    };
  }, []);

  const roll = useCallback((formula: string, attackFormula?: string) => {
    window.clearTimeout(timer.current);
    setRolling(false);
    try {
      setTest(attackFormula ? rollDice(attackFormula) : undefined);
      setResult(rollDice(formula.replaceAll('−', '-')));
      setError('');
      setRolling(true);
      timer.current = window.setTimeout(() => setRolling(false),
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 850);
    } catch (cause) {
      setResult(undefined);
      setError(cause instanceof Error ? cause.message : 'Rolagem inválida.');
    }
  }, []);

  useEffect(() => {
    function rollAttack(event: Event) {
      const { name, damage, bonus } = (event as CustomEvent<{name:string; damage:string; bonus?:number|string}>).detail;
      const modifier = String(bonus ?? 0).replaceAll('−','-').replaceAll(' ','') || '0';
      const formula = '1d20' + (/^[+-]/.test(modifier) ? '' : '+') + modifier;
      setAttack({name, formula});
      setTest(undefined);
      setExpression(damage);
      dialog.current?.showModal();
      roll(damage, formula);
    }
    window.addEventListener('arton:damage', rollAttack);
    return () => window.removeEventListener('arton:damage', rollAttack);
  }, [roll]);

  const check = attack ? test : result;
  const natural = !rolling && check?.sides === 20 && check.values.length === 1
    ? check.values[0] : undefined;
  const critical = natural === 1 ? 'Falha crítica' : natural === 20 ? 'Sucesso crítico' : undefined;

  return <>
    {createPortal(<button type="button" className="dice-trigger" aria-label="Rolar dados"
      title="Rolar dados · Segure para mover" data-moving={dragging}
      style={position && {left:position.x,top:position.y,right:'auto',bottom:'auto'}}
      onContextMenu={e=>e.preventDefault()}
      onPointerDown={e=>{
        if (!e.isPrimary || e.button !== 0) return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.setPointerCapture(e.pointerId);
        press.current = { offset:{x:e.clientX-box.left,y:e.clientY-box.top}, held:false,
          timer:window.setTimeout(()=>{
            if (press.current) { press.current.held=true; setDragging(true); }
          },400) };
      }}
      onPointerMove={e=>{
        const p=press.current;
        if (p?.held && e.isPrimary) setPosition(fit({x:e.clientX-p.offset.x,y:e.clientY-p.offset.y}));
      }}
      onLostPointerCapture={()=>{
        clearTimeout(press.current?.timer);
        setDragging(false);
      }}
      onClick={e=>{
        if (!press.current?.held || e.detail===0) {
          if (attack) {
            setTest(undefined);
            setResult(undefined);
            setError('');
            setAttack(undefined);
          }
          dialog.current?.showModal();
        }
      }}>
      <Die sides={20} value={20}/>
    </button>,host)}
    <dialog ref={dialog} className="dice-dialog" aria-labelledby="dice-heading">
      <header><h2 id="dice-heading">{attack?.name ?? 'Rolar dados'}</h2>
        <button type="button" onClick={()=>dialog.current?.close()} aria-label="Fechar rolagem">×</button>
      </header>
      <form onSubmit={e=>{e.preventDefault();roll(expression, attack?.formula);}}>
        <label>{attack ? 'Dano' : 'Rolagem'}<input value={expression} onChange={e=>{setExpression(e.target.value);setError('');setResult(undefined);}}
          placeholder="2d20 + 3" disabled={rolling}/></label>
        <button className="primary" disabled={rolling}>Rolar</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div aria-live="polite">
        {attack && test && <div className="dice-result" data-critical={critical}>
          <b>Teste de ataque · {attack.formula}</b>
          <div className="dice-tray" data-rolling={rolling}><Die sides={20} value={test.values[0]}/></div>
          {rolling ? 'Rolando…' : <strong>Total: {test.total}</strong>}
          {critical && <b className="critical-label">{critical}</b>}
        </div>}
        {result && <div className="dice-result" data-critical={attack ? undefined : critical}>
          {attack && <b>Dano · {expression}</b>}
          <div className="dice-tray" data-rolling={rolling}>
            {result.values.map((value,i)=><Die key={i} sides={result.sides} value={value}/>)}
          </div>
          {rolling ? 'Rolando…' : <>
            <p>{result.values.join(' + ')}{result.modifier !== 0 && (result.modifier > 0 ? ' + ' : ' − ') + Math.abs(result.modifier)}</p>
            <strong>Total: {result.total}</strong>
            {!attack && critical && <b className="critical-label">{critical}</b>}
          </>}
        </div>}
      </div>
    </dialog>
  </>;
}

