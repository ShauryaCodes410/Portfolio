/** Update the prompt position without rerendering React on every frame. */
class WorldEvents {
  private readonly anchors = new Set<(x: number, y: number) => void>();

  trackHero(listener: (x: number, y: number) => void): () => void {
    this.anchors.add(listener);
    return () => { this.anchors.delete(listener); };
  }

  positionHero(x: number, y: number): void {
    for (const listener of this.anchors) listener(x, y);
  }
}

export const worldEvents = new WorldEvents();
