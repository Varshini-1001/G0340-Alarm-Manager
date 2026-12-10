// Button system. Variants: red (Security Red), blue (Cyber Blue), purple (Ghost Purple), green (Safe Green),
// icon (Glass Icon) and ctl (on-screen game control).
import { createContext, useContext } from 'react';

export const SfxContext = createContext(() => {});

export default function GameButton({ variant = 'blue', size, icon, children, onClick, disabled, className = '', label, sub, ...rest }) {
  const sfx = useContext(SfxContext);
  return (
    <button type="button" className={`btn btn--${variant}${size ? ` btn--${size}` : ''} ${className}`} disabled={disabled} aria-label={label}
      onPointerEnter={() => !disabled && sfx('hover')}
      onClick={(e) => { if (disabled) return; sfx('click'); onClick && onClick(e); }} {...rest}>
      {icon && <Icon name={icon} />}
      {children != null && (<span className="btn__text"><span>{children}</span>{sub && <small>{sub}</small>}</span>)}
    </button>
  );
}

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const PATHS = {
  pause: <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></>,
  play: <path d="M8 5v14l11-7z" />,
  sound: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" {...S} /></>,
  mute: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.500 9.500l5 5m0-5l-5 5" {...S} /></>,
  gear: <path fillRule="evenodd" d="M10.300 2h3.400l.5 2.600 1.900.8 2.200-1.500 2.400 2.400-1.500 2.200.8 1.900 2.600.5v3.400l-2.600.5-.8 1.900 1.500 2.200-2.400 2.400-2.200-1.500-1.900.8-.5 2.600h-3.400l-.5-2.600-1.900-.8-2.200 1.500-2.400-2.400 1.500-2.200-.8-1.900L1.400 13.700v-3.400L4 9.800l.8-1.900-1.500-2.200 2.400-2.400 2.200 1.500 1.900-.8zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z" />,
  back: <path d="M14 5l-7 7 7 7" {...S} strokeWidth="2.600" />,
  left: <path d="M15 5l-8 7 8 7z" />,
  right: <path d="M9 5l8 7-8 7z" />,
  jump: <path d="M12 4l8 9h-5v7H9v-7H4z" />,
  crouch: <path d="M12 20l-8-9h5V4h6v7h5z" />,
  hand: <><circle cx="12" cy="12" r="3.200" /><circle cx="12" cy="12" r="8" {...S} strokeWidth="2" /></>,
  lock: <><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" {...S} strokeWidth="2" /></>,
  check: <path d="M5 12.500l4.500 4.500L19 7" {...S} strokeWidth="2.800" />,
  full: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" {...S} />,
  shield: <path d="M12 2l8 3v6c0 5-3.400 9.400-8 11-4.600-1.600-8-6-8-11V5z" />,
  card: <><rect x="3" y="6" width="18" height="12" rx="2" /><rect x="3" y="9" width="18" height="3" fill="#090D14" /></>,
  eyeoff: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" {...S} strokeWidth="2" /><path d="M4 4l16 16" {...S} /></>,
  trophy: <path d="M7 3h10v2h3v3a4 4 0 0 1-4 4 5 5 0 0 1-3 2.600V18h3v3H8v-3h3v-3.400A5 5 0 0 1 8 12a4 4 0 0 1-4-4V5h3zM6 7v1a2 2 0 0 0 1 1.700V7zm12 0h-1v2.700A2 2 0 0 0 18 8z" />,
  run: <path d="M13 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM6 21l3-6-2-3 2-4 4 1 3 3h3M11 13l3 2 1 6" {...S} />,
};
export function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{PATHS[name]}</svg>;
}

export function Page({ title, onBack, children, wide }) {
  return (
    <section className={`page${wide ? ' page--wide' : ''}`}>
      <header className="page__head">
        <GameButton variant="icon" icon="back" label="Back to the main menu" onClick={onBack} />
        <h1>{title}</h1>
      </header>
      <div className="page__body">{children}</div>
    </section>
  );
}
