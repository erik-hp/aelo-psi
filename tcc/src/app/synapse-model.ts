// Deterministic synapse network. Every motion uses whole cycles per loop, so the first and last frames match.

export const synapseLimits = {
  blur: { default: 14, max: 40, min: 0, step: 1 },
  count: { default: 90, max: 300, min: 20, step: 1 },
  density: { default: 0.35, max: 1, min: 0, step: 0.05 },
  intensity: { default: 0.8, max: 1, min: 0, step: 0.05 },
  linkDistance: { default: 170, max: 400, min: 60, step: 5 },
  nodeSize: { default: 4, max: 14, min: 1, step: 0.5 },
} as const;

export const synapseDefaults = {
  background: "#070B14",
  color: "#7FD6FF",
  pulseColor: "#FFD27F",
} as const;

export type SynapseParams = Readonly<{
  blur: number;
  color: string;
  count: number;
  intensity: number;
  linkDistance: number;
  nodeSize: number;
  pulseColor: string;
  pulseDensity: number;
}>;

type Neuron = Readonly<{
  cycles: number;
  phase: number;
  radius: number;
  x: number;
  y: number;
}>;

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

let memo: { count: number; neurons: readonly Neuron[] } | undefined;

export function getNeurons(count: number): readonly Neuron[] {
  if (memo?.count === count) return memo.neurons;
  const random = mulberry32(2024);
  const neurons = Array.from({ length: count }, (): Neuron => ({
    cycles: 1 + Math.floor(random() * 2),
    phase: random() * Math.PI * 2,
    radius: 0.015 + random() * 0.05,
    x: random(),
    y: random(),
  }));
  memo = { count, neurons };
  return neurons;
}

function pairHash(first: number, second: number): number {
  const value = Math.sin(first * 12.9898 + second * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

export function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

export function readSynapseParams(values: Readonly<Record<string, unknown>>): SynapseParams {
  const limits = synapseLimits;
  return {
    blur: clampNumber(values["glow.blur"], limits.blur.default, limits.blur.min, limits.blur.max),
    color: typeof values["network.color"] === "string" ? values["network.color"] : synapseDefaults.color,
    count: Math.round(clampNumber(values["network.count"], limits.count.default, limits.count.min, limits.count.max)),
    intensity: clampNumber(values["glow.intensity"], limits.intensity.default, limits.intensity.min, limits.intensity.max),
    linkDistance: clampNumber(values["network.linkDistance"], limits.linkDistance.default, limits.linkDistance.min, limits.linkDistance.max),
    nodeSize: clampNumber(values["network.nodeSize"], limits.nodeSize.default, limits.nodeSize.min, limits.nodeSize.max),
    pulseColor: typeof values["synapses.color"] === "string" ? values["synapses.color"] : synapseDefaults.pulseColor,
    pulseDensity: clampNumber(values["synapses.density"], limits.density.default, limits.density.min, limits.density.max),
  };
}

type Point = Readonly<{ x: number; y: number }>;

type Link = Readonly<{ alpha: number; from: Point; hash: number; ordinal: number; to: Point }>;

export function layoutSynapses(
  params: SynapseParams,
  width: number,
  height: number,
  progress: number,
): Readonly<{ links: readonly Link[]; points: readonly Point[] }> {
  const neurons = getNeurons(params.count);
  const reach = Math.min(width, height);
  const points = neurons.map((neuron): Point => {
    const angle = Math.PI * 2 * neuron.cycles * progress + neuron.phase;
    return {
      x: neuron.x * width + Math.cos(angle) * neuron.radius * reach,
      y: neuron.y * height + Math.sin(angle) * neuron.radius * reach,
    };
  });
  const links: Link[] = [];
  for (let first = 0; first < points.length; first += 1) {
    for (let second = first + 1; second < points.length; second += 1) {
      const from = points[first]!;
      const to = points[second]!;
      const distance = Math.hypot(from.x - to.x, from.y - to.y);
      if (distance < params.linkDistance) {
        links.push({
          alpha: 1 - distance / params.linkDistance,
          from,
          hash: pairHash(first, second),
          ordinal: first + second,
          to,
        });
      }
    }
  }
  return { links, points };
}

function paint(
  context: CanvasRenderingContext2D,
  params: SynapseParams,
  layout: ReturnType<typeof layoutSynapses>,
  progress: number,
  strength: number,
): void {
  context.lineWidth = Math.max(0.5, params.nodeSize / 5);
  context.strokeStyle = params.color;
  for (const link of layout.links) {
    context.globalAlpha = link.alpha * 0.7 * strength;
    context.beginPath();
    context.moveTo(link.from.x, link.from.y);
    context.lineTo(link.to.x, link.to.y);
    context.stroke();
  }
  context.globalAlpha = strength;
  context.fillStyle = params.color;
  for (const point of layout.points) {
    context.beginPath();
    context.arc(point.x, point.y, params.nodeSize, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = params.pulseColor;
  for (const link of layout.links) {
    if (link.hash >= params.pulseDensity) continue;
    const along = (progress * (1 + (link.ordinal % 3)) + link.hash * 7) % 1;
    context.globalAlpha = Math.min(1, link.alpha * 1.6) * strength;
    context.beginPath();
    context.arc(
      link.from.x + (link.to.x - link.from.x) * along,
      link.from.y + (link.to.y - link.from.y) * along,
      params.nodeSize * 0.7,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  context.globalAlpha = 1;
}

/** Draws one frame in CSS units; `pixelScale` converts blur radii to canvas pixels. */
export function drawSynapses(
  context: CanvasRenderingContext2D,
  params: SynapseParams,
  width: number,
  height: number,
  progress: number,
  pixelScale: number,
): void {
  const layout = layoutSynapses(params, width, height, progress);
  if (params.blur > 0 && params.intensity > 0) {
    context.save();
    context.shadowBlur = params.blur * pixelScale;
    context.shadowColor = params.color;
    paint(context, params, layout, progress, params.intensity);
    context.restore();
  }
  paint(context, params, layout, progress, 1);
}
