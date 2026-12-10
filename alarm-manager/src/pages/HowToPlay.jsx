import { Page } from '../components/GameButton.jsx';

const K = ({ children }) => <kbd>{children}</kbd>;
export default function HowToPlay({ back }) {
  return (
    <Page title="How to play" onBack={back} wide>
      <div className="howto">
        <article>
          <svg viewBox="0 0 200 110" aria-hidden="true">
            {Array.from({ length: 20 }, (_, i) => <rect key={i} x={12 + i * 9} y="44" width="6.500" height="22" fill={i < 5 ? '#42F5A5' : i < 10 ? '#FFB547' : i < 15 ? '#FF7B52' : '#FF3B5C'} opacity={i < 9 ? 1 : 0.25} />)}
            <text x="12" y="34" fontSize="11" fontWeight="700" fill="#FFB547">SUSPICIOUS 42%</text>
            <text x="12" y="86" fontSize="9" fill="#E8EDF5" opacity=".7">0   safe   25   suspicious   50   alert   75   critical   100</text>
          </svg>
          <h2>Manage the alarm</h2>
          <p>Everything that notices you pushes the alarm meter up: cameras, lasers, guards, motion sensors and noise. Stay unseen and it drains. Hiding or standing in a safe zone drains it faster. At 100% the facility locks down and the mission fails.</p>
        </article>
        <article>
          <svg viewBox="0 0 200 110" aria-hidden="true">
            <rect x="0" y="92" width="200" height="18" fill="#1b2332" /><rect x="0" y="92" width="200" height="2" fill="#38BDF8" />
            <path d="M100 18 L52 92 L112 92 Z" fill="#38BDF8" opacity=".3" /><rect x="88" y="10" width="26" height="13" rx="3" fill="#59667f" transform="rotate(118 100 16)" />
            <rect x="140" y="36" width="34" height="56" fill="#2a3650" /><rect x="145" y="42" width="24" height="50" fill="#05070b" /><rect x="140" y="36" width="34" height="3" fill="#42F5A5" />
            <rect x="96" y="56" width="50" height="6" fill="#263044" /><rect x="96" y="60" width="50" height="2" fill="#42F5A5" />
          </svg>
          <h2>Beat the cameras</h2>
          <p>A camera sweeps a cone of light. Standing in it raises the alarm, and the camera locks on and follows you. Move when the cone swings away, then wait in cover as it passes: crouch inside a locker, or stand under a gantry that blocks its view.</p>
        </article>
        <article>
          <svg viewBox="0 0 200 110" aria-hidden="true">
            <rect x="0" y="92" width="200" height="18" fill="#1b2332" />
            <rect x="38" y="14" width="3" height="78" fill="#FF3B5C" /><rect x="34" y="14" width="11" height="78" fill="#FF3B5C" opacity=".25" />
            <rect x="84" y="62" width="60" height="3" fill="#FF3B5C" /><rect x="84" y="58" width="60" height="11" fill="#FF3B5C" opacity=".25" />
            <rect x="166" y="82" width="20" height="3" fill="#FF3B5C" />
            <circle cx="112" cy="80" r="5" fill="#1d2638" /><rect x="105" y="84" width="16" height="8" rx="3" fill="#1d2638" /><rect x="112" y="78" width="6" height="3" rx="1" fill="#38BDF8" />
          </svg>
          <h2>Read the lasers</h2>
          <p>Tall beams switch on and off. They flicker amber just before firing, so cross while they are dark. Crouch under head-height beams with <K>S</K>. Jump the ankle beams, or wait for them. Purple floor strips are motion sensors: crouch-walk across them.</p>
        </article>
        <article>
          <svg viewBox="0 0 200 110" aria-hidden="true">
            <rect x="0" y="92" width="200" height="18" fill="#1b2332" />
            <path d="M60 56 L150 30 L150 86 Z" fill="#E8EDF5" opacity=".16" />
            <rect x="46" y="54" width="16" height="22" rx="4" fill="#3a4459" /><circle cx="54" cy="46" r="8" fill="#56627c" /><rect x="54" y="43" width="9" height="4" rx="2" fill="#FF3B5C" /><rect x="48" y="76" width="5" height="16" fill="#151a26" /><rect x="56" y="76" width="5" height="16" fill="#151a26" />
            <rect x="150" y="60" width="32" height="32" rx="3" fill="#2b3547" /><rect x="152" y="60" width="28" height="2.500" fill="#FFB547" />
            <text x="54" y="26" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFB547">?</text>
          </svg>
          <h2>Slip past the guards</h2>
          <p>Guards only see in front of them, and crates block their view. A “?” means a guard is suspicious; let it fill and he goes on alert and chases you. If he reaches you, you lose a life. Running with <K>Shift</K> is fast but loud: guards come to look.</p>
        </article>
        <article>
          <svg viewBox="0 0 200 110" aria-hidden="true">
            <rect x="0" y="92" width="200" height="18" fill="#1b2332" />
            <rect x="24" y="44" width="44" height="30" rx="4" fill="#05070b" stroke="#38BDF8" /><rect x="30" y="50" width="26" height="3" fill="#38BDF8" /><rect x="30" y="57" width="18" height="3" fill="#38BDF8" /><path d="M20 92 L28 74 H64 L72 92 Z" fill="#10151f" />
            <circle cx="46" cy="24" r="12" fill="none" stroke="#E8EDF5" strokeOpacity=".2" strokeWidth="4" /><path d="M46 12 A12 12 0 0 1 57 30" fill="none" stroke="#38BDF8" strokeWidth="4" />
            <rect x="96" y="40" width="22" height="16" rx="3" fill="#FFB547" /><rect x="96" y="45" width="22" height="4" fill="#090D14" />
            <rect x="150" y="20" width="22" height="72" fill="#3c485e" /><circle cx="161" cy="52" r="4" fill="#FF3B5C" /><rect x="146" y="12" width="30" height="8" fill="#0c1018" />
          </svg>
          <h2>Finish the objectives</h2>
          <p>Hold <K>E</K> at a terminal, panel or generator until the ring fills. Let go early and the system logs a failed attempt, which costs alarm. Access cards open the red-lit doors. The exit stays locked until every objective is done.</p>
        </article>
        <article>
          <svg viewBox="0 0 200 110" aria-hidden="true">
            <circle cx="34" cy="78" r="17" fill="none" stroke="#38BDF8" strokeWidth="2" /><path d="M40 69l-12 9 12 9z" fill="#38BDF8" />
            <circle cx="76" cy="78" r="17" fill="none" stroke="#38BDF8" strokeWidth="2" /><path d="M70 69l12 9-12 9z" fill="#38BDF8" />
            <circle cx="166" cy="72" r="21" fill="none" stroke="#38BDF8" strokeWidth="2" /><path d="M166 60l10 12h-6v10h-8V72h-6z" fill="#38BDF8" />
            <circle cx="124" cy="84" r="14" fill="none" stroke="#A78BFA" strokeWidth="2" /><path d="M124 94l-8-9h5v-7h6v7h5z" fill="#A78BFA" />
            <circle cx="134" cy="38" r="14" fill="none" stroke="#FFB547" strokeWidth="2" /><circle cx="134" cy="38" r="4" fill="#FFB547" />
          </svg>
          <h2>Controls</h2>
          <p><K>A</K> <K>D</K> move, <K>W</K> or <K>Space</K> jump, <K>S</K> crouch, <K>E</K> interact, <K>Shift</K> run, <K>Esc</K> pause. On a phone, buttons appear on screen: arrows to move, tap crouch to toggle it, hold the interact button to hack.</p>
        </article>
      </div>
    </Page>
  );
}
