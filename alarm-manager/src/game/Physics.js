// Movement tuning. Speeds are logical pixels per second; the engine runs a fixed 120 Hz step.
export const PHYS = {
  step: 1 / 120, gravity: 1900, maxFall: 900, jump: 560, jumpCut: 0.5,
  walk: 150, run: 250, crouch: 80, accel: 1500, airAccel: 900, friction: 2200, coyote: 0.08, buffer: 0.1,
};
export const PLAYER = { w: 20, h: 40, crouchH: 24, lives: 3 };
