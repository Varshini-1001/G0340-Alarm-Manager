// In-game HUD. Top left: logo, level, objective. Top centre: alarm meter. Top right: timer, pause, sound.
// Bottom: lives, access cards, objective progress, interaction hint.
import GameButton, { Icon } from './GameButton.jsx';
import AlarmMeter from './AlarmMeter.jsx';
import { fmtTime } from '../utils/constants.js';

export function HudTop({ hud, muted, onPause, onMute }) {
  const left = hud.timeLeft;
  const overtime = left !== null && left <= 0;
  return (
    <div className="hud-top">
      <div className="hud-id">
        <span className="hud-logo">ALARM MANAGER</span>
        <span className="hud-level"><b>Level 0{hud.levelId}</b> {hud.name}</span>
        <span className="hud-next">{hud.next}</span>
      </div>
      <AlarmMeter value={hud.alarm} stateKey={hud.alarmKey} label={hud.alarmLabel} sources={hud.sources} floor={hud.floor} />
      <div className="hud-actions">
        <div className={`hud-timer${left !== null && left < 20 ? ' is-low' : ''}`} title={left !== null ? 'Time until the alarm overloads' : 'Mission time'}>
          <span>{left !== null ? (overtime ? 'Overload' : 'Time left') : 'Time'}</span>
          <b>{left !== null ? (overtime ? `+${fmtTime(-left)}` : fmtTime(left)) : fmtTime(hud.time)}</b>
        </div>
        <GameButton variant="icon" icon="pause" label="Pause" onClick={onPause} />
        <GameButton variant="icon" icon={muted ? 'mute' : 'sound'} label={muted ? 'Turn sound on' : 'Mute sound'} onClick={onMute} />
      </div>
    </div>
  );
}

export function HudBottom({ hud, touch }) {
  const hint = hud.prompt ? hud.prompt.label : hud.hidden ? 'Hidden' : hud.safe ? 'Safe zone. The alarm is dropping' : null;
  return (
    <div className="hud-bottom">
      <div className="hud-stat hud-lives" title="Lives">
        {Array.from({ length: hud.maxLives }, (_, i) => <span key={i} className={i < hud.lives ? 'is-on' : ''}><Icon name="shield" /></span>)}
      </div>
      <div className="hud-stat hud-cards" title="Access cards"><Icon name="card" /><b>{hud.cards}</b></div>
      <ul className="hud-objs" aria-label={`Objectives ${hud.done} of ${hud.total}`}>
        {hud.objectives.map((o) => <li key={o.label} className={o.done ? 'is-done' : ''}>{o.done && <Icon name="check" />}{o.label}</li>)}
        <li className={`hud-objs__count${hud.done === hud.total ? ' is-done' : ''}`}>{hud.done} / {hud.total}</li>
      </ul>
      {hint && <div className={`hud-hint${hud.hidden || hud.safe ? ' is-safe' : ''}`}>{hud.prompt?.key && <kbd>{hud.prompt.key}</kbd>}{hint}</div>}
      {!touch && !hint && <div className="hud-keys"><kbd>A</kbd><kbd>D</kbd> move <kbd>S</kbd> crouch <kbd>Shift</kbd> run <kbd>Space</kbd> jump <kbd>E</kbd> interact</div>}
    </div>
  );
}
