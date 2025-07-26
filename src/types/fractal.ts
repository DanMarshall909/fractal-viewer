export type FractalType = 
  | 'quatjulia'
  | 'mandelbulb' 
  | 'menger'
  | 'mandelbox'
  | 'sierpinski'
  | 'burning3d'
  | 'tricorn3d'
  | 'nova3d';

export interface FractalParams {
  c: [number, number, number, number];
  maxIterations: number;
  power: number;
  escapeRadius: number;
  raySteps: number;
  detail: number;
  cameraDistance: number;
  ambient: number;
  diffuse: number;
}

export interface CameraState {
  rotationX: number;
  rotationY: number;
  distance: number;
}

export const FRACTAL_NAMES: Record<FractalType, string> = {
  quatjulia: "Quaternion Julia",
  mandelbulb: "Mandelbulb",
  menger: "Menger Sponge",
  mandelbox: "Mandelbox",
  sierpinski: "Sierpinski Tetrahedron",
  burning3d: "3D Burning Ship",
  tricorn3d: "3D Tricorn",
  nova3d: "3D Nova"
};

export const FRACTAL_IDS: Record<FractalType, number> = {
  quatjulia: 0,
  mandelbulb: 1,
  menger: 2,
  mandelbox: 3,
  sierpinski: 4,
  burning3d: 5,
  tricorn3d: 6,
  nova3d: 7
};