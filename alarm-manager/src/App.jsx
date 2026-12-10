// App shell: owns saved progress, settings and the sound manager, and switches between pages.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SoundManager } from './game/SoundManager.js';
import { loadSave, persist, recordResult, resetProgress } from './utils/storage.js';
import { SfxContext } from './components/GameButton.jsx';
import HeroCanvas from './components/HeroCanvas.jsx';
import Home from './pages/Home.jsx';
import LevelSelection from './pages/LevelSelection.jsx';
import HowToPlay from './pages/HowToPlay.jsx';
import Settings from './pages/Settings.jsx';
import Achievements from './pages/Achievements.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import GamePage from './pages/GamePage.jsx';

export default function App() {
  const [save, setSave] = useState(loadSave);
  const [screen, setScreen] = useState('home');
  const [levelId, setLevelId] = useState(1);
  const saveRef = useRef(save); saveRef.current = save;
  const audio = useMemo(() => new SoundManager(loadSave().settings), []);
  const update = useCallback((next) => { saveRef.current = next; setSave(persist(next)); }, []);

  // Sound starts only after the first click, tap or key press.
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
    const vis = () => (document.hidden ? audio.suspend() : audio.resume());
    document.addEventListener('visibilitychange', vis);
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); document.removeEventListener('visibilitychange', vis); audio.destroy(); };
  }, [audio]);
  useEffect(() => { if (screen !== 'game') { audio.setScene('home'); audio.setIntensity(0); } }, [screen, audio]);

  const sfx = useCallback((n) => audio.sfx(n), [audio]);
  const changeSettings = useCallback((patch) => {
    const settings = { ...saveRef.current.settings, ...patch };
    audio.setVolumes(settings); update({ ...saveRef.current, settings });
  }, [audio, update]);
  const go = useCallback((s) => setScreen(s), []);
  const play = useCallback((id) => {
    const lvl = Math.min(id, saveRef.current.unlocked);
    update({ ...saveRef.current, started: true, lastLevel: lvl });
    setLevelId(lvl); setScreen('game');
  }, [update]);
  const onResult = useCallback((r) => { const out = recordResult(saveRef.current, r); update(out.save); return out; }, [update]);
  const onAchievement = useCallback((id) => {
    if (saveRef.current.achievements.includes(id)) return false;
    update({ ...saveRef.current, achievements: [...saveRef.current.achievements, id] }); return true;
  }, [update]);

  const s = save.settings, back = () => go('home');
  return (
    <SfxContext.Provider value={sfx}>
      {screen === 'game' ? (
        <GamePage levelId={levelId} save={save} settings={s} audio={audio} changeSettings={changeSettings} onResult={onResult} onAchievement={onAchievement} go={go} play={play} />
      ) : (
        <main className={`menu menu--${screen}`}>
          <HeroCanvas mode="home" />
          <div className="menu__shade" />
          <div className="menu__content" key={screen}>
            {screen === 'home' && <Home save={save} go={go} play={play} muted={s.muted} toggleMute={() => changeSettings({ muted: !s.muted })} />}
            {screen === 'levels' && <LevelSelection save={save} play={play} back={back} />}
            {screen === 'howto' && <HowToPlay back={back} />}
            {screen === 'settings' && <Settings settings={s} change={changeSettings} onReset={() => update(resetProgress(saveRef.current))} testSound={sfx} back={back} />}
            {screen === 'achievements' && <Achievements save={save} back={back} />}
            {screen === 'leaderboard' && <Leaderboard save={save} setAgent={(agent) => update({ ...saveRef.current, agent })} back={back} />}
          </div>
        </main>
      )}
    </SfxContext.Provider>
  );
}
