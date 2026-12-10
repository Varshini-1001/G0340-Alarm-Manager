import GameButton from '../components/GameButton.jsx';
import { LEVEL_META, LEVEL_COUNT } from '../game/levels/index.js';
import { totals } from '../utils/storage.js';

export default function Home({ save, go, play, muted, toggleMute }) {
  const t = totals(save), next = LEVEL_META[save.unlocked - 1], canContinue = save.started || t.cleared > 0;
  return (
    <section className="home">
      <div className="home__top"><GameButton variant="icon" icon={muted ? 'mute' : 'sound'} label={muted ? 'Turn sound on' : 'Mute sound'} onClick={toggleMute} /></div>
      <div className="home__main">
        <h1 className="title" aria-label="Alarm Manager"><span>ALARM</span><span>MANAGER</span></h1>
        <p className="tagline">Stay Silent. Stay Hidden. Stay in Control.</p>
        <nav className="home__menu" aria-label="Main menu">
          <GameButton variant="red" size="lg" onClick={() => play(1)}>Start Mission</GameButton>
          <GameButton variant="blue" size="lg" disabled={!canContinue} onClick={() => play(save.unlocked)}
            sub={canContinue ? `Level 0${next.id}, ${next.name}. ${t.cleared} of ${LEVEL_COUNT} missions complete` : 'No saved mission yet'}>Continue Mission</GameButton>
          <div className="home__grid">
            <GameButton variant="blue" onClick={() => go('levels')}>Select Level</GameButton>
            <GameButton variant="purple" onClick={() => go('howto')}>How to Play</GameButton>
            <GameButton variant="purple" onClick={() => go('settings')}>Settings</GameButton>
            <GameButton variant="purple" onClick={() => go('achievements')}>Achievements</GameButton>
            <GameButton variant="purple" className="home__wide" onClick={() => go('leaderboard')}>Leaderboard</GameButton>
          </div>
        </nav>
      </div>
    </section>
  );
}
