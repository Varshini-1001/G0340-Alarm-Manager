// The alarm meter: segmented 0-100 bar with the four thresholds, the live state, and what is feeding it.
import { ALARM_STATES } from '../game/AlarmManager.js';

const SEG = 20;
export default function AlarmMeter({ value, stateKey, label, sources = [], floor = 0 }) {
  const st = ALARM_STATES.find((s) => s.key === stateKey) || ALARM_STATES[0];
  const lit = Math.round((value / 100) * SEG);
  return (
    <div className={`alarm alarm--${stateKey}`} style={{ '--alarm': st.color }} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} aria-label={`Alarm ${Math.round(value)} percent, ${label}`}>
      <div className="alarm__head">
        <span className="alarm__title">Alarm</span>
        <strong className="alarm__state">{label}</strong>
        <span className="alarm__pct">{Math.round(value)}%</span>
      </div>
      <div className="alarm__bar">
        {Array.from({ length: SEG }, (_, i) => {
          const zone = ALARM_STATES[Math.min(3, Math.floor((i * 5) / 25))];
          return <i key={i} className={i < lit ? 'is-lit' : ''} style={{ '--seg': zone.color }} />;
        })}
        {floor > 0 && <b className="alarm__floor" style={{ left: `${floor}%` }} title="Generators hold the alarm at this level" />}
      </div>
      <div className="alarm__feed">{sources.length ? `Rising: ${sources.join(', ')}` : floor > 0 && value <= floor + 0.5 ? 'Held up by live generators' : ' '}</div>
    </div>
  );
}
