export type Vec3 = [number, number, number];

export type UpAxis = 'y' | 'z';

export interface ProjectedHotspotInput {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface ProjectedHotspotResult extends ProjectedHotspotInput {
  offsetX: number;
  offsetY: number;
}

export function subVec3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function addVec3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function scaleVec3(v: Vec3, s: number): Vec3 {
  return [v[0] * s, v[1] * s, v[2] * s];
}

export function dotVec3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function lengthVec3(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}

export function normalizeVec3(v: Vec3): Vec3 {
  const len = lengthVec3(v);
  if (len <= 1e-8) return [0, 0, 0];
  return [v[0] / len, v[1] / len, v[2] / len];
}

/**
 * Determines whether a 3D hotspot faces the camera rather than being occluded on the far side.
 */
export function isHotspotFacingCamera(params: {
  point: Vec3;
  center: Vec3;
  cameraPos: Vec3;
  normal?: Vec3;
  threshold?: number;
}): boolean {
  const { point, center, cameraPos, normal, threshold = -0.12 } = params;
  const outward = normal
    ? normalizeVec3(normal)
    : normalizeVec3(subVec3(point, center));

  if (lengthVec3(outward) <= 1e-6) return true;

  const toCamera = normalizeVec3(subVec3(cameraPos, point));
  if (lengthVec3(toCamera) <= 1e-6) return true;

  return dotVec3(outward, toCamera) > threshold;
}

/**
 * Clamps camera zoom factor between minDistance and maxDistance while keeping camera above ground.
 */
export function computeCameraZoom(params: {
  eye: Vec3;
  target: Vec3;
  factor: number;
  minDistance: number;
  maxDistance: number;
  upAxis?: UpAxis;
  minElevation?: number;
}): Vec3 {
  const {
    eye,
    target,
    factor,
    minDistance,
    maxDistance,
    upAxis = 'z',
    minElevation = 0.2,
  } = params;

  const offset = subVec3(eye, target);
  const currentDist = lengthVec3(offset);
  if (currentDist <= 1e-6) return eye;

  const clampedDist = Math.max(minDistance, Math.min(maxDistance, currentDist * factor));
  const scaled = scaleVec3(normalizeVec3(offset), clampedDist);
  const nextEye = addVec3(target, scaled);

  const upIdx = upAxis === 'z' ? 2 : 1;
  if (nextEye[upIdx] < minElevation) {
    nextEye[upIdx] = minElevation;
  }
  return nextEye;
}

/**
 * Orbits camera horizontally around target along the vertical axis (Z-up for Sketchfab Blender scenes, Y-up for glTF/Three).
 */
export function computeCameraOrbitStep(params: {
  eye: Vec3;
  target: Vec3;
  yawDeltaRad: number;
  upAxis?: UpAxis;
}): Vec3 {
  const { eye, target, yawDeltaRad, upAxis = 'z' } = params;
  const rel = subVec3(eye, target);
  const cosA = Math.cos(yawDeltaRad);
  const sinA = Math.sin(yawDeltaRad);

  if (upAxis === 'z') {
    const rx = rel[0] * cosA - rel[1] * sinA;
    const ry = rel[0] * sinA + rel[1] * cosA;
    return [target[0] + rx, target[1] + ry, eye[2]];
  }

  const rx = rel[0] * cosA + rel[2] * sinA;
  const rz = -rel[0] * sinA + rel[2] * cosA;
  return [target[0] + rx, eye[1], target[2] + rz];
}

/**
 * Returns Sketchfab Viewer SDK initialization options calibrated to viewport and device capability.
 */
export function resolveSketchfabEmbedParams(opts: {
  isMobile: boolean;
  isWeakDevice: boolean;
  reducedMotion: boolean;
}): Record<string, number | string> {
  const { isMobile, isWeakDevice, reducedMotion } = opts;
  return {
    autostart: 1,
    preload: 1,
    camera: reducedMotion ? 0 : 1,
    dnt: 1,
    transparent: 0,
    ui_theme: 'dark',
    ui_infos: 0,
    ui_controls: 0,
    ui_stop: 0,
    ui_watermark: 1,
    ui_annotations: 0,
    ui_help: 0,
    ui_hint: 0,
    ui_inspector: 0,
    ui_settings: 0,
    ui_ar: 0,
    ui_vr: 0,
    ui_fullscreen: 0,
    max_texture_size: isWeakDevice ? 512 : isMobile ? 1024 : 2048,
  };
}

/**
 * Nudges overlapping visible screen pins apart cleanly without moving true car anchors off-canvas.
 */
export function separateOverlappingHotspots(
  items: ProjectedHotspotInput[],
  minDistancePx = 42,
  bounds?: { width: number; height: number; marginPx?: number }
): ProjectedHotspotResult[] {
  const margin = bounds?.marginPx ?? 24;
  const result: ProjectedHotspotResult[] = items.map((item) => ({
    ...item,
    offsetX: item.x,
    offsetY: item.y,
  }));

  const visibleIndices = result
    .map((item, idx) => (item.visible ? idx : -1))
    .filter((idx) => idx >= 0);

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < visibleIndices.length; i++) {
      for (let j = i + 1; j < visibleIndices.length; j++) {
        const a = result[visibleIndices[i]];
        const b = result[visibleIndices[j]];
        const dx = b.offsetX - a.offsetX;
        const dy = b.offsetY - a.offsetY;
        const dist = Math.hypot(dx, dy);

        if (dist < minDistancePx) {
          const push = (minDistancePx - dist) * 0.55;
          const nx = dist > 0.01 ? dx / dist : (i % 2 === 0 ? 1 : -1);
          const ny = dist > 0.01 ? dy / dist : -0.6;
          a.offsetX -= nx * push;
          a.offsetY -= ny * push;
          b.offsetX += nx * push;
          b.offsetY += ny * push;
        }
      }
    }
  }

  if (bounds) {
    for (const item of result) {
      item.offsetX = Math.max(margin, Math.min(bounds.width - margin, item.offsetX));
      item.offsetY = Math.max(margin, Math.min(bounds.height - margin, item.offsetY));
    }
  }

  return result;
}
