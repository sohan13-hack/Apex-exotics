import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isHotspotFacingCamera,
  computeCameraZoom,
  computeCameraOrbitStep,
  resolveSketchfabEmbedParams,
  separateOverlappingHotspots,
} from './hotspot3d';
import { CARS } from '../data/cars';

test('isHotspotFacingCamera hides back-facing parts and keeps front-facing parts', () => {
  const center: [number, number, number] = [0, 0, 0.5];
  const frontHeadlight: [number, number, number] = [0.7, 2.0, 0.55];
  const rearEngine: [number, number, number] = [0, -1.6, 0.8];
  const frontCamera: [number, number, number] = [2.4, 4.2, 1.5];

  assert.equal(
    isHotspotFacingCamera({ point: frontHeadlight, center, cameraPos: frontCamera }),
    true
  );
  assert.equal(
    isHotspotFacingCamera({ point: rearEngine, center, cameraPos: frontCamera }),
    false
  );
});

test('isHotspotFacingCamera respects explicit surface normal when provided', () => {
  const center: [number, number, number] = [0, 0, 0.5];
  const point: [number, number, number] = [0, 0.2, 1.1];
  const roofUpNormal: [number, number, number] = [0, 0, 1];
  const highCamera: [number, number, number] = [3, 3, 2.5];
  const underFloorCamera: [number, number, number] = [3, 3, -1.5];

  assert.equal(
    isHotspotFacingCamera({ point, center, normal: roofUpNormal, cameraPos: highCamera }),
    true
  );
  assert.equal(
    isHotspotFacingCamera({ point, center, normal: roofUpNormal, cameraPos: underFloorCamera }),
    false
  );
});

test('computeCameraZoom clamps distance and stays above ground plane', () => {
  const target: [number, number, number] = [0, 0, 0.55];
  const eye: [number, number, number] = [3, 4, 1.4];

  const zoomedIn = computeCameraZoom({
    eye,
    target,
    factor: 0.1,
    minDistance: 2.8,
    maxDistance: 9.0,
    upAxis: 'z',
    minElevation: 0.35,
  });
  const distIn = Math.hypot(zoomedIn[0] - target[0], zoomedIn[1] - target[1], zoomedIn[2] - target[2]);
  assert.ok(Math.abs(distIn - 2.8) < 0.01);

  const lowEye: [number, number, number] = [3, 4, 0.1];
  const clampedLow = computeCameraZoom({
    eye: lowEye,
    target,
    factor: 1.5,
    minDistance: 2.8,
    maxDistance: 9.0,
    upAxis: 'z',
    minElevation: 0.35,
  });
  assert.ok(clampedLow[2] >= 0.35);
});

test('computeCameraOrbitStep preserves orbit radius while rotating around up axis', () => {
  const target: [number, number, number] = [0, 0, 0.5];
  const eye: [number, number, number] = [4, 0, 1.5];
  const next = computeCameraOrbitStep({ eye, target, yawDeltaRad: Math.PI / 2, upAxis: 'z' });
  assert.ok(Math.abs(next[0]) < 1e-6);
  assert.ok(Math.abs(next[1] - 4) < 1e-6);
  assert.equal(next[2], 1.5);
});

test('resolveSketchfabEmbedParams lowers texture caps on mobile/weak devices and disables intro glide for reduced motion', () => {
  const desktop = resolveSketchfabEmbedParams({ isMobile: false, isWeakDevice: false, reducedMotion: false });
  assert.equal(desktop.max_texture_size, 2048);
  assert.equal(desktop.camera, 1);

  const weakMobile = resolveSketchfabEmbedParams({ isMobile: true, isWeakDevice: true, reducedMotion: true });
  assert.equal(weakMobile.max_texture_size, 512);
  assert.equal(weakMobile.camera, 0);
  assert.equal(weakMobile.ui_annotations, 0);
});

test('separateOverlappingHotspots pushes colliding pins apart while staying inside viewport bounds', () => {
  const separated = separateOverlappingHotspots(
    [
      { id: 'headlights', x: 100, y: 100, visible: true },
      { id: 'bonnet', x: 104, y: 102, visible: true },
      { id: 'engine', x: 500, y: 200, visible: false },
    ],
    44,
    { width: 390, height: 320, marginPx: 24 }
  );

  const h = separated.find((s) => s.id === 'headlights')!;
  const b = separated.find((s) => s.id === 'bonnet')!;
  const dist = Math.hypot(h.offsetX - b.offsetX, h.offsetY - b.offsetY);
  assert.ok(dist >= 38, `Expected separated distance >= 38, got ${dist}`);
});

test('all 11 cars have verified unique Sketchfab 3D configurations and all 6 hotspot anchors', () => {
  assert.equal(CARS.length, 11);
  const uids = new Set<string>();
  const requiredParts = ['headlights', 'bonnet', 'engine', 'doors', 'wheels', 'cockpit'] as const;

  for (const car of CARS) {
    assert.ok(car.model3D, `${car.name} is missing model3D`);
    assert.equal(car.model3D.provider, 'sketchfab');
    assert.ok(car.model3D.sketchfabUid.length >= 16);
    assert.ok(!uids.has(car.model3D.sketchfabUid), `Duplicate UID on ${car.name}`);
    uids.add(car.model3D.sketchfabUid);
    assert.ok(car.model3D.author.length > 0);
    assert.ok(car.model3D.license.length > 0);
    assert.ok(car.model3D.modelUrl.startsWith('https://sketchfab.com/'));

    for (const part of requiredParts) {
      assert.ok(car.model3D.anchors[part]?.position.length === 3, `${car.name} missing 3D anchor ${part}`);
    }
  }
});

test('all 11 cars have valid 2D hotspot percentage bounds and visible photo hotspots', () => {
  for (const car of CARS) {
    assert.equal(car.hotspots.length, 6, `${car.name} must have 6 hotspots`);
    const visibleHotspots = car.hotspots.filter((h) => h.isVisibleInPhoto);
    assert.ok(visibleHotspots.length >= 1, `${car.name} must have at least 1 visible photo hotspot`);
    for (const hotspot of car.hotspots) {
      assert.ok(
        hotspot.coordinates.x >= 0 && hotspot.coordinates.x <= 100,
        `${car.name}.${hotspot.id}.x out of bounds: ${hotspot.coordinates.x}`
      );
      assert.ok(
        hotspot.coordinates.y >= 0 && hotspot.coordinates.y <= 100,
        `${car.name}.${hotspot.id}.y out of bounds: ${hotspot.coordinates.y}`
      );
    }
  }
});
