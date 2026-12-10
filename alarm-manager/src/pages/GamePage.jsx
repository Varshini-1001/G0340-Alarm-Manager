// The play screen: canvas, HUD, touch controls and the overlays.
import { useCallback, useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/GameEngine.js';
import { LEVEL_COUNT, LEVEL_META } from '../game/levels/index.js';
import { ACHIEVEMENTS } from '../utils/storage.js';
import { Icon } from '../components/GameButton.jsx';
import { HudTop, HudBottom } from '../components/GameHUD.jsx';
import PauseMenu, { SettingsOverlay, GameOver, MissionComplete, FinalVictory } from '../components/PauseMenu.jsx';

const isTouchDevice = () => typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);
const achName = (id) => ACHIEVEMENTS.find((a) => a.id === id)?.name || id;

export default function GamePage({ levelId, save, settings, audio, changeSettings, onResult, onAchievement, go, play }) {
  const canvasRef = useRef(null), gameRef = useRef(null), overlayRef = useRef(null);
  const [hud, setHud] = useState(null);
  const [overlay, setOverlayState] = useState(null); // null | pause | settings | complete | finale | gameover
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [touch] = useState(isTouchDevice);
  const [crouchOn, setCrouchOn] = useState(false);
  const [run, setRun] = useState(0);
  const setOverlay = (o) => { overlayRef.current = o; setOverlayState(o); };
  const toast = useCallback((text) => {
    const id = Math.random();
    setToasts((l) => [...l.slice(-2), { id, text }]);
    setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), 2800);
  }, []);
  const cb = useRef({}); cb.current = { onResult, onAchievement, toast };

  useEffect(() => {
    const game = new GameEngine(canvasRef.current, {
      levelId, settings, audio, touch,
      onEvent: (type, data) => {
        if (type === 'hud') setHud(data);
        else if (type === 'toast') cb.current.toast(data);
        else if (type === 'achievement') { if (cb.current.onAchievement(data)) cb.current.toast(`Achievement unlocked: ${achName(data)}`); }
        else if (type === 'complete') { setResult({ ...data, ...cb.current.onResult(data) }); setOverlay(data.levelId === LEVEL_COUNT ? 'finale' : 'complete'); }
        else if (type === 'gameover') { setFailure(data); setOverlay('gameover'); }
      },
    });
    gameRef.current = game;
    try { if (localStorage.getItem('alarm-manager:debug')) window.__alarm = game; } catch { /* storage blocked */ }
    game.input.onPause = () => {
      const o = overlayRef.current;
      if (o === null) { game.setPaused(true); setOverlay('pause'); }
      else if (o === 'pause') { game.setPaused(false); setOverlay(null); }
      else if (o === 'settings') setOverlay('pause');
    };
    const ro = new ResizeObserver(() => game.resize()); ro.observe(canvasRef.current.parentElement);
    const hide = () => { if (document.hidden && overlayRef.current === null) game.input.onPause(); };
    document.addEventListener('visibilitychange', hide);
    setOverlay(null); setResult(null); setFailure(null); setCrouchOn(false);
    audio.setScene(`l${levelId}`);
    game.resize(); game.start();
    return () => { document.removeEventListener('visibilitychange', hide); ro.disconnect(); game.destroy(); audio.setPaused(false); audio.setIntensity(0); gameRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId, run]);
  useEffect(() => { gameRef.current?.applySettings(settings); }, [settings]);

  const g = () => gameRef.current;
  const resume = () => { g().setPaused(false); setOverlay(null); };
  const restart = () => { setOverlay(null); setResult(null); setFailure(null); setCrouchOn(false); g().restart(); };
  const checkpoint = () => { setOverlay(null); setFailure(null); setCrouchOn(false); g().restartCheckpoint(); };
  const hold = (action) => ({
    onPointerDown: (e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); audio.unlock(); g()?.input.setVirtual(action, true); e.currentTarget.classList.add('is-down'); },
    onPointerUp: (e) => { g()?.input.setVirtual(action, false); e.currentTarget.classList.remove('is-down'); },
    onPointerCancel: (e) => { g()?.input.setVirtual(action, false); e.currentTarget.classList.remove('is-down'); },
    onContextMenu: (e) => e.preventDefault(),
  });
  const toggleCrouch = (e) => { e.preventDefault(); audio.unlock(); const on = !crouchOn; setCrouchOn(on); g()?.input.setVirtual('crouch', on); };

  const meta = LEVEL_META[levelId - 1];
  return (
    <div className={`stage${touch ? ' stage--touch' : ''}`}>
      <div className="stage__view">
        <canvas ref={canvasRef} className="stage__canvas" aria-label={`Level ${levelId}, ${meta.name}. Game canvas`} />
        {hud && <HudTop hud={hud} muted={settings.muted} onPause={() => g()?.input.onPause()} onMute={() => changeSettings({ muted: !settings.muted })} />}
        <div className="toasts" aria-live="polite">{toasts.map((x) => <div key={x.id} className="toast">{x.text}</div>)}</div>
      </div>
      {hud && <HudBottom hud={hud} touch={touch} />}

      {touch && !overlay && (
        <div className="touch" onContextMenu={(e) => e.preventDefault()}>
          <div className="touch__pad">
            <button type="button" className="btn btn--ctl" aria-label="Move left" {...hold('left')}><Icon name="left" /></button>
            <button type="button" className="btn btn--ctl" aria-label="Move right" {...hold('right')}><Icon name="right" /></button>
          </div>
          <div className="touch__pad touch__pad--right">
            <button type="button" className={`btn btn--ctl btn--ctl-sm${crouchOn ? ' is-down' : ''}`} aria-label="Crouch" aria-pressed={crouchOn} onPointerDown={toggleCrouch} onContextMenu={(e) => e.preventDefault()}><Icon name="crouch" /></button>
            <button type="button" className="btn btn--ctl btn--ctl-sm" aria-label="Interact" {...hold('interact')}><Icon name="hand" /></button>
            <button type="button" className="btn btn--ctl btn--ctl-lg" aria-label="Jump" {...hold('jump')}><Icon name="jump" /></button>
          </div>
        </div>
      )}

      {overlay === 'pause' && <PauseMenu levelId={levelId} levelName={meta.name} onResume={resume} onRestart={restart} onSettings={() => setOverlay('settings')} go={go} />}
      {overlay === 'settings' && <SettingsOverlay settings={settings} change={changeSettings} testSound={(n) => audio.sfx(n)} onBack={() => setOverlay('pause')} />}
      {overlay === 'gameover' && failure && <GameOver info={failure} onCheckpoint={checkpoint} onRetry={restart} go={go} />}
      {overlay === 'complete' && result && <MissionComplete r={result} onNext={() => play(levelId + 1)} onReplay={() => setRun((n) => n + 1)} go={go} />}
      {overlay === 'finale' && result && <FinalVictory r={result} save={save} onReplay={() => play(1)} go={go} />}
    </div>
  );
}
