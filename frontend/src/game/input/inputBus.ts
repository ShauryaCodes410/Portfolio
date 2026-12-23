/**
 * Shared walk input for the Phaser scene and the on-screen joystick.
 * Kept free of Phaser so React can use it during render setup.
 *
 * The joystick publishes an analog vector in the -1..1 range (already
 * dead-zone filtered and magnitude-clamped by the joystick component), so
 * the player can walk in any direction, not just the four cardinals.
 */
class InputBus {
  private analog = { x: 0, y: 0 };
  private active = false;

  /** Called by the joystick while the thumb is down and sliding. */
  setAnalog(x: number, y: number): void {
    this.analog.x = Math.max(-1, Math.min(1, x));
    this.analog.y = Math.max(-1, Math.min(1, y));
    this.active = this.analog.x !== 0 || this.analog.y !== 0;
  }

  clear(): void {
    this.analog = { x: 0, y: 0 };
    this.active = false;
  }

  vector(): { x: number; y: number } {
    return this.active ? { ...this.analog } : { x: 0, y: 0 };
  }
}

export const inputBus = new InputBus();
