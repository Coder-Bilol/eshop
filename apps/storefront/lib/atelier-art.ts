const drawings: Readonly<Record<string, string>> = {
  "steel-telescopic-curtain-rod": "/atelier/steel.svg",
  "wooden-classic-curtain-rod": "/atelier/wood.svg",
  "ceiling-aluminum-curtain-track": "/atelier/track.svg",
  "shower-curtain-rail": "/atelier/rail.svg",
  "basic-home-hook-set": "/atelier/hooks.svg",
};
export function productDrawing(handle: string): string | null { return Object.prototype.hasOwnProperty.call(drawings,handle) ? drawings[handle] : null; }
