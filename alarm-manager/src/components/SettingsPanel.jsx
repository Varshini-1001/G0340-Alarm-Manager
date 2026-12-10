// Settings: audio, graphics, controls reference and reset. Every control changes real game state.
import { useContext, useState } from 'react';
import GameButton, { SfxContext } from './GameButton.jsx';

function Slider({ label, value, onChange }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <input type="range" min="0" max="100" value={Math.round(value * 100)} style={{ '--v': `${Math.round(value * 100)}%` }} onChange={(e) => onChange(Number(e.target.value) / 100)} />
      <output>{Math.round(value * 100)}</output>
    </label>
  );
}
function Toggle({ label, checked, onChange }) {
  const sfx = useContext(SfxContext);
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <button type="button" role="switch" aria-checked={checked} className={`switch${checked ? ' is-on' : ''}`} onClick={() => { sfx('click'); onChange(!checked); }}><span /></button>
    </label>
  );
}

export default function SettingsPanel({ settings, change, onReset, testSound }) {
  const [confirm, setConfirm] = useState(false);
  const fullscreen = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch { /* not allowed here */ } };
  return (
    <div className="settings">
      <fieldset>
        <legend>Audio</legend>
        <Slider label="Master volume" value={settings.master} onChange={(v) => change({ master: v })} />
        <Slider label="Music volume" value={settings.music} onChange={(v) => change({ music: v })} />
        <Slider label="Effects volume" value={settings.sfx} onChange={(v) => { change({ sfx: v }); testSound && testSound('card'); }} />
        <Toggle label="Mute all sound" checked={settings.muted} onChange={(v) => change({ muted: v })} />
      </fieldset>
      <fieldset>
        <legend>Graphics</legend>
        <div className="field">
          <span className="field__label">Graphics quality</span>
          <div className="segmented" role="radiogroup" aria-label="Graphics quality">
            {['low', 'medium', 'high'].map((q) => <button key={q} type="button" role="radio" aria-checked={settings.quality === q} className={settings.quality === q ? 'is-on' : ''} onClick={() => change({ quality: q })}>{q}</button>)}
          </div>
        </div>
        <Toggle label="Particle effects" checked={settings.particles} onChange={(v) => change({ particles: v })} />
        <Toggle label="Screen shake" checked={settings.shake} onChange={(v) => change({ shake: v })} />
        <div className="field"><span className="field__label">Fullscreen</span><GameButton variant="purple" icon="full" onClick={fullscreen}>Toggle fullscreen</GameButton></div>
      </fieldset>
      <fieldset>
        <legend>Controls</legend>
        <table className="keys"><tbody>
          <tr><th>Move</th><td><kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd></td><td>Left and right buttons</td></tr>
          <tr><th>Jump</th><td><kbd>W</kbd> <kbd>↑</kbd> or <kbd>Space</kbd></td><td>Jump button</td></tr>
          <tr><th>Crouch and hide</th><td><kbd>S</kbd> or <kbd>↓</kbd></td><td>Crouch button (tap to toggle)</td></tr>
          <tr><th>Interact and hack</th><td>Hold <kbd>E</kbd></td><td>Hold the interact button</td></tr>
          <tr><th>Run (loud)</th><td>Hold <kbd>Shift</kbd></td><td>Not on touch</td></tr>
          <tr><th>Pause</th><td><kbd>Esc</kbd></td><td>Pause button</td></tr>
        </tbody></table>
      </fieldset>
      {onReset && (
        <fieldset>
          <legend>Progress</legend>
          {confirm ? (
            <div className="field field--confirm">
              <span className="field__label">Erase all unlocked levels, scores, leaderboard runs and achievements?</span>
              <GameButton variant="red" onClick={() => { onReset(); setConfirm(false); }}>Erase progress</GameButton>
              <GameButton variant="purple" onClick={() => setConfirm(false)}>Keep progress</GameButton>
            </div>
          ) : (
            <div className="field"><span className="field__label">Start over from level 01</span><GameButton variant="red" onClick={() => setConfirm(true)}>Reset progress</GameButton></div>
          )}
        </fieldset>
      )}
    </div>
  );
}
