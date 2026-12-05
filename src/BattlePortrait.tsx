import { Portrait } from './Portrait';
import type { Participant } from './store';

export function BattlePortrait({ participant, open }: {
  participant: Participant;
  open: (image: Blob) => void;
}) {
  const image = participant.image ?? participant.snapshot?.image;
  const hasPhoto = image instanceof Blob;
  const lowHp = participant.hp !== undefined && participant.hp <= 0;
  const marked = participant.defeated || lowHp;
  const status = participant.defeated ? 'Derrotada' : 'PV igual ou inferior a zero';
  const label = participant.name + (marked ? ', ' + status : '');
  const content = <>
    <Portrait image={image} />
    {marked && <span className="battle-cross" aria-hidden="true">×</span>}
  </>;
  return hasPhoto
    ? <button className="battle-portrait" aria-label={'Ampliar imagem de ' + label} onClick={() => open(image)}>{content}</button>
    : <span className="battle-portrait" role="img" aria-label={label + ', sem retrato'}>{content}</span>;
}
