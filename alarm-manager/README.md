# ALARM MANAGER (G0340)

A five-level 2D stealth game. Frontend only: React + Vite, HTML5 Canvas, Web Audio, LocalStorage.
There is no backend, no API and no database. All graphics are drawn in code and all sound is synthesised at
runtime, so there are no image or audio files to license (`public/assets` is not needed).

## Run it

```bash
npm install
npm run dev               # http://localhost:5173
npm run build             # production build in dist/ (any static host)
npm run build:standalone  # one self-contained file: dist-standalone/index.html
npm run test:sim          # engine tests + a bot that finishes every level undetected
```

Node 18 or newer. No environment variables.

## Project structure

```
src/
  App.jsx, main.jsx
  components/   GameButton, GameHUD, AlarmMeter, LevelCard, PauseMenu (pause, game over, mission complete,
                final victory), SettingsPanel, HeroCanvas
  pages/        Home, LevelSelection, HowToPlay, Settings, Achievements, Leaderboard, GamePage
  game/
    GameEngine.js         loop (requestAnimationFrame, fixed 120 Hz step), game state, rendering order
    Player.js             movement, jump, crouch, animation states
    Physics.js            movement constants
    Collision.js          rectangle overlap, ray casts, line of sight, vision cones
    InputManager.js       keyboard and touch actions
    AlarmManager.js       the 0-100 alarm meter, states, decay, generator floor
    SurveillanceCamera.js sweep, rails, detection, lock-on
    LaserSystem.js        laser cycles and motion sensors
    SecurityGuard.js      patrol, vision, suspicion, chase, noise
    ObjectiveManager.js   terminals, panels, generators, jammers, central core
    SoundManager.js       music scenes and sound effects
    Particles.js
    levels/               level1.js ... level5.js (data only), helpers.js, index.js
    render/               Backgrounds.js, World.js, Characters.js
  utils/        constants.js, storage.js
  styles/       global.css, home.css, menus.css, game.css, animations.css
scripts/sim-test.mjs
```

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | A / D or Left / Right | arrow buttons |
| Jump | W, Up or Space | jump button |
| Crouch and hide | S or Down | crouch button (tap to toggle) |
| Interact and hack | hold E | hold the interact button |
| Run (loud) | hold Shift | not on touch |
| Pause | Esc | pause button |

## The alarm

One meter, 0 to 100: Safe (0-24), Suspicious (25-49), Alert (50-74), Critical (75-99), Full lockdown (100).

Goes up: standing in a camera cone, touching an active laser, tripping a motion sensor, a guard seeing you,
running, an interrupted hack, live alarm generators (each holds the meter 15% higher), and an expired mission clock.

Goes down: staying undetected, hiding in a locker, standing in a safe zone, disabling a camera, signal jammers,
and shutting down the central alarm.

As the alarm climbs, cameras sweep faster and guards move faster. At 100 the mission fails.

## The five levels

1. **The Silent Entry (Easy)**: tutorial. Crouch under a duct, hide in lockers, pass two cameras, hack one terminal.
2. **Security Breach (Normal)**: laser grids, head-height and ankle beams, cameras on rails, two panels and a mainframe.
3. **The Shadow Network (Medium-Hard)**: server hall. Motion sensors, two access cards and card doors, three nodes, a mission clock.
4. **Lockdown Protocol (Hard)**: four guard patrols, two alarm generators, a reinforced door, lockers and crate cover, a mission clock.
5. **Zero Detection (Very Hard)**: everything combined. Two generators and the surveillance hub must go down before the central core will answer.

## Sound

Music: a scene for the home screen and each level, built from pad chords, filtered-noise room tone, echoing
notes and (levels 2, 4, 5) a rhythm. The music opens up and tightens as the alarm rises.

Effects: button hover, button click, footsteps, crouch, hide, camera movement, camera detection, laser activation,
laser warning, guard footsteps, terminal interaction, hacking, access card, door unlock, alarm warning, alarm
escalation, lockdown siren, objective complete, mission victory, game over. Extras: laser zap, guard alert,
jammer, checkpoint, core shutdown, final victory.

Master, music and effects volumes and mute are saved. Nothing plays before the first click, tap or key press.

## Saved data

LocalStorage key `alarm-manager:save:v1`: unlocked and completed levels, best scores, times, ranks,
achievements, top 20 runs, agent name, latest level, settings. Reset from Settings.
