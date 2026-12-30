export interface SketchfabEnvironment {
  enable?: boolean;
  uid?: string;
  rotation?: number;
  exposure?: number;
  lightIntensity?: number;
  shadowEnable?: boolean;
  shadowBias?: number;
  [key: string]: unknown;
}

export interface SketchfabScreenCoords {
  canvasCoord: [number, number];
  glCoord: [number, number];
}

export interface SketchfabClickEvent {
  position3D?: [number, number, number];
  normal?: [number, number, number];
  position2D?: [number, number];
  instanceID?: number;
}

export interface SketchfabApi {
  start: (cb?: () => void) => void;
  stop?: () => void;
  addEventListener: (event: string, cb: (...args: unknown[]) => void) => void;
  removeEventListener?: (event: string, cb: (...args: unknown[]) => void) => void;
  getCameraLookAt: (cb: (err: unknown, cam: { position: [number, number, number]; target: [number, number, number] }) => void) => void;
  setCameraLookAt: (
    eye: [number, number, number],
    target: [number, number, number],
    duration?: number,
    cb?: (err: unknown) => void
  ) => void;
  setCameraEasing?: (easing: string) => void;
  getWorldToScreenCoordinates?: (
    pos: [number, number, number],
    cb: (coords: SketchfabScreenCoords, maybeCoords?: SketchfabScreenCoords) => void
  ) => void;
  worldToScreen?: (
    pos: [number, number, number],
    cb: (err: unknown, coords: SketchfabScreenCoords) => void
  ) => void;
  getSceneGraph?: (cb: (err: unknown, graph: unknown) => void) => void;
  getEnvironment?: (cb: (err: unknown, env: SketchfabEnvironment) => void) => void;
  setEnvironment?: (env: SketchfabEnvironment, cb?: (err: unknown) => void) => void;
  setPostProcessing?: (opts: Record<string, unknown>, cb?: (err: unknown) => void) => void;
  getFov?: (cb: (err: unknown, fov: number) => void) => void;
}

interface SketchfabConstructor {
  new (version: string, iframe: HTMLIFrameElement): {
    init: (
      uid: string,
      options: Record<string, unknown> & {
        success: (api: SketchfabApi) => void;
        error: () => void;
      }
    ) => void;
  };
}

declare global {
  interface Window {
    Sketchfab?: SketchfabConstructor;
  }
}

const SKETCHFAB_SDK_URL = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';
let sdkPromise: Promise<SketchfabConstructor> | null = null;

export function loadSketchfabViewerSdk(timeoutMs = 15000): Promise<SketchfabConstructor> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Sketchfab viewer requires a browser environment.'));
  }

  if (window.Sketchfab) {
    return Promise.resolve(window.Sketchfab);
  }

  if (sdkPromise) {
    return sdkPromise;
  }

  sdkPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SKETCHFAB_SDK_URL}"]`);
    const timer = window.setTimeout(() => {
      sdkPromise = null;
      reject(new Error('Timed out loading Sketchfab 3D viewer SDK.'));
    }, timeoutMs);

    const handleReady = () => {
      window.clearTimeout(timer);
      if (window.Sketchfab) {
        resolve(window.Sketchfab);
      } else {
        sdkPromise = null;
        reject(new Error('Sketchfab SDK loaded without exposing global constructor.'));
      }
    };

    const handleError = () => {
      window.clearTimeout(timer);
      sdkPromise = null;
      reject(new Error('Failed to load Sketchfab 3D viewer SDK.'));
    };

    if (existing) {
      existing.addEventListener('load', handleReady, { once: true });
      existing.addEventListener('error', handleError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = SKETCHFAB_SDK_URL;
    script.async = true;
    script.onload = handleReady;
    script.onerror = handleError;
    document.head.appendChild(script);
  });

  return sdkPromise;
}
