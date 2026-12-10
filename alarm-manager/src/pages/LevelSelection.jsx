import { Page } from '../components/GameButton.jsx';
import LevelCard from '../components/LevelCard.jsx';
import { LEVEL_META } from '../game/levels/index.js';

export default function LevelSelection({ save, play, back }) {
  return (
    <Page title="Select level" onBack={back} wide>
      <ul className="levels">
        {LEVEL_META.map((l) => <LevelCard key={l.id} level={l} record={save.levels[l.id]} locked={l.id > save.unlocked} onPlay={() => play(l.id)} />)}
      </ul>
    </Page>
  );
}
