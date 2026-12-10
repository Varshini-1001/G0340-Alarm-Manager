import { Page, Icon } from '../components/GameButton.jsx';
import { ACHIEVEMENTS } from '../utils/storage.js';

export default function Achievements({ save, back }) {
  const won = ACHIEVEMENTS.filter((a) => save.achievements.includes(a.id)).length;
  return (
    <Page title="Achievements" onBack={back}>
      <p className="lead">{won} of {ACHIEVEMENTS.length} earned{won === 0 ? '. Finish a mission to earn your first.' : '.'}</p>
      <ul className="achievements">
        {ACHIEVEMENTS.map((a) => {
          const has = save.achievements.includes(a.id);
          return (
            <li key={a.id} className={has ? 'is-won' : ''}>
              <Icon name={has ? 'trophy' : 'lock'} />
              <div><strong>{a.name}</strong><span>{a.text}</span></div>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
