import { Page } from '../components/GameButton.jsx';
import { LEVEL_META, LEVEL_COUNT } from '../game/levels/index.js';
import { totals } from '../utils/storage.js';
import { fmtTime } from '../utils/constants.js';

export default function Leaderboard({ save, setAgent, back }) {
  const t = totals(save);
  return (
    <Page title="Leaderboard" onBack={back}>
      <div className="summary">
        <label className="summary__agent"><span>Agent name</span>
          <input type="text" maxLength={16} value={save.agent} onChange={(e) => setAgent(e.target.value)} aria-label="Agent name shown on the leaderboard" />
        </label>
        <div><span>Total score</span><strong>{t.score.toLocaleString()}</strong></div>
        <div><span>Missions complete</span><strong>{t.cleared} / {LEVEL_COUNT}</strong></div>
        <div><span>Overall rank</span><strong>{t.rank}</strong></div>
      </div>
      <h2 className="page__h">Top runs</h2>
      {save.runs.length === 0 ? <p className="lead">No runs yet. Complete a mission and it will be ranked here.</p> : (
        <table className="board">
          <thead><tr><th>#</th><th>Agent</th><th>Mission</th><th>Score</th><th>Rank</th><th>Time</th><th>Detections</th></tr></thead>
          <tbody>
            {save.runs.map((r, i) => (
              <tr key={`${r.at}-${i}`} className={i === 0 ? 'is-top' : ''}>
                <td>{i + 1}</td><th>{r.agent}</th><td>0{r.levelId} {LEVEL_META[r.levelId - 1].name}</td>
                <td>{r.score.toLocaleString()}</td><td>{r.rank}</td><td>{fmtTime(r.time)}</td><td>{r.detections}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2 className="page__h">Best by mission</h2>
      <table className="board">
        <thead><tr><th>Mission</th><th>Best score</th><th>Best time</th><th>Fewest detections</th><th>Rank</th></tr></thead>
        <tbody>
          {LEVEL_META.map((l) => { const r = save.levels[l.id]; return (
            <tr key={l.id} className={r ? '' : 'is-empty'}>
              <th>0{l.id} {l.name}</th><td>{r ? r.bestScore.toLocaleString() : 'Not played'}</td><td>{r ? fmtTime(r.bestTime) : '-'}</td><td>{r ? r.fewestDetections : '-'}</td><td>{r ? r.rank : '-'}</td>
            </tr>); })}
        </tbody>
      </table>
      <p className="note">Scores are saved in this browser on this device.</p>
    </Page>
  );
}
