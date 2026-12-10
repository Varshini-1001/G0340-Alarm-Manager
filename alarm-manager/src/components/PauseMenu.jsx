// Overlays shown on top of the game: pause, in-game settings, game over, mission complete, final victory.
import GameButton, { Icon } from './GameButton.jsx';
import SettingsPanel from './SettingsPanel.jsx';
import HeroCanvas from './HeroCanvas.jsx';
import { LEVEL_META } from '../game/levels/index.js';
import { ACHIEVEMENTS, totals } from '../utils/storage.js';
import { fmtTime } from '../utils/constants.js';

const achName = (id) => ACHIEVEMENTS.find((a) => a.id === id)?.name || id;

export default function PauseMenu({ levelName, levelId, onResume, onRestart, onSettings, go }) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Paused">
      <div className="glass">
        <h2>Paused</h2>
        <p className="glass__sub">Level 0{levelId}, {levelName}</p>
        <div className="stack">
          <GameButton variant="blue" icon="play" onClick={onResume} autoFocus>Resume</GameButton>
          <GameButton variant="red" onClick={onRestart}>Restart Level</GameButton>
          <GameButton variant="purple" onClick={onSettings}>Settings</GameButton>
          <GameButton variant="purple" onClick={() => go('levels')}>Level Select</GameButton>
          <GameButton variant="purple" onClick={() => go('home')}>Main Menu</GameButton>
        </div>
      </div>
    </div>
  );
}

export function SettingsOverlay({ settings, change, testSound, onBack }) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="glass glass--wide">
        <h2>Settings</h2>
        <SettingsPanel settings={settings} change={change} testSound={testSound} />
        <div className="row"><GameButton variant="blue" onClick={onBack}>Back to pause menu</GameButton></div>
      </div>
    </div>
  );
}

export function GameOver({ info, onCheckpoint, onRetry, go }) {
  return (
    <div className="overlay overlay--danger" role="dialog" aria-modal="true" aria-label="Mission failed">
      <div className="glass">
        <h2 className="is-red">{info.reason === 'lockdown' ? 'Full lockdown' : 'Captured'}</h2>
        <p className="glass__sub">{info.text}</p>
        <div className="stack">
          <GameButton variant="blue" onClick={onCheckpoint} autoFocus>Restart Checkpoint</GameButton>
          <GameButton variant="red" onClick={onRetry}>Retry</GameButton>
          <GameButton variant="purple" onClick={() => go('home')}>Main Menu</GameButton>
        </div>
      </div>
    </div>
  );
}

function Stats({ r }) {
  return (
    <dl className="stats">
      <div><dt>Completion time</dt><dd>{fmtTime(r.time)}</dd></div>
      <div><dt>Final alarm</dt><dd>{r.alarm}%</dd></div>
      <div><dt>Objectives</dt><dd>{r.objectives} / {r.objectiveTotal}</dd></div>
      <div><dt>Detections</dt><dd>{r.detections}</dd></div>
      <div><dt>Score</dt><dd>{r.score.toLocaleString()}{r.isBest && <em>New best</em>}</dd></div>
      <div className="stats__rank"><dt>Rank</dt><dd>{r.rank}</dd></div>
    </dl>
  );
}

export function MissionComplete({ r, onNext, onReplay, go }) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Mission complete">
      <div className="glass glass--wide">
        <h2 className="is-green">Mission complete</h2>
        <p className="glass__sub">Level 0{r.levelId}: {r.name}</p>
        <Stats r={r} />
        {r.newAchievements?.length > 0 && <p className="unlocks">Achievement unlocked: {r.newAchievements.map(achName).join(', ')}</p>}
        <div className="row">
          <GameButton variant="green" onClick={onNext} autoFocus>Next Level</GameButton>
          <GameButton variant="blue" onClick={onReplay}>Replay</GameButton>
          <GameButton variant="purple" onClick={() => go('levels')}>Level Select</GameButton>
          <GameButton variant="purple" onClick={() => go('home')}>Main Menu</GameButton>
        </div>
      </div>
    </div>
  );
}

export function FinalVictory({ r, save, onReplay, go }) {
  const t = totals(save);
  return (
    <div className="overlay overlay--finale" role="dialog" aria-modal="true" aria-label="Security system neutralized">
      <HeroCanvas mode="shutdown" />
      <div className="glass glass--wide glass--finale">
        <h2 className="is-green finale__title">Security system neutralized</h2>
        <p className="glass__sub">The central alarm is offline. All {LEVEL_META.length} missions complete.</p>
        <Stats r={r} />
        <dl className="stats stats--totals">
          <div><dt>Total score</dt><dd>{t.score.toLocaleString()}</dd></div>
          <div><dt>Total time</dt><dd>{fmtTime(t.time)}</dd></div>
          <div><dt>Fewest detections</dt><dd>{t.detections}</dd></div>
          <div className="stats__rank"><dt>Overall rank</dt><dd>{t.rank}</dd></div>
        </dl>
        <ul className="chips">{ACHIEVEMENTS.filter((a) => save.achievements.includes(a.id)).map((a) => <li key={a.id}><Icon name="trophy" />{a.name}</li>)}</ul>
        <div className="row">
          <GameButton variant="green" onClick={onReplay} autoFocus>Play Again</GameButton>
          <GameButton variant="purple" onClick={() => go('levels')}>Level Select</GameButton>
          <GameButton variant="purple" onClick={() => go('leaderboard')}>Leaderboard</GameButton>
          <GameButton variant="purple" onClick={() => go('home')}>Main Menu</GameButton>
        </div>
      </div>
    </div>
  );
}
