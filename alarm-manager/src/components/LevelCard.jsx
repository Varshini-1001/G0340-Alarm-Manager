// One card on the level-select screen, with a live-rendered thumbnail of the level.
import { useEffect, useRef } from 'react';
import GameButton, { Icon } from './GameButton.jsx';
import { renderPreview } from '../game/GameEngine.js';
import { fmtTime } from '../utils/constants.js';

const FOCUS = [1000, 1820, 2160, 1720, 3900];
export default function LevelCard({ level, record, locked, onPlay }) {
  const ref = useRef(null);
  useEffect(() => {
    let dead = false;
    const paint = () => { if (!dead && ref.current) try { renderPreview(ref.current, level.id, FOCUS[level.id - 1]); } catch { /* thumbnail is decorative */ } };
    paint();
    if (document.fonts?.ready) document.fonts.ready.then(paint);
    return () => { dead = true; };
  }, [level.id]);
  return (
    <li className={`card card--l${level.id}${locked ? ' is-locked' : ''}${record?.completed ? ' is-done' : ''}`}>
      <div className="card__art">
        <canvas ref={ref} width="480" height="270" className="card__thumb" aria-hidden="true" />
        <span className="card__num">0{level.id}</span>
        {locked && <span className="card__tag"><Icon name="lock" />Locked</span>}
        {record?.completed && <span className="card__tag card__tag--done"><Icon name="check" />Complete</span>}
      </div>
      <div className="card__body">
        <p className="card__diff">{level.difficulty}</p>
        <h2>{level.name}</h2>
        <p className="card__blurb">{locked ? `Complete level 0${level.id - 1} to unlock.` : level.blurb}</p>
        <dl className="card__stats">
          <div><dt>Objectives</dt><dd>{level.objectives}</dd></div>
          <div><dt>Best score</dt><dd>{record ? record.bestScore.toLocaleString() : 'None yet'}</dd></div>
          <div><dt>Best time</dt><dd>{record ? fmtTime(record.bestTime) : '-'}</dd></div>
          <div><dt>Rank</dt><dd>{record ? record.rank : '-'}</dd></div>
        </dl>
        <GameButton variant={locked ? 'purple' : record?.completed ? 'green' : 'blue'} disabled={locked} icon={locked ? 'lock' : 'play'}
          label={locked ? `Level ${level.id} is locked` : `Play level ${level.id}, ${level.name}`} onClick={onPlay}>
          {locked ? 'Locked' : record?.completed ? 'Replay' : 'Play'}
        </GameButton>
      </div>
    </li>
  );
}
