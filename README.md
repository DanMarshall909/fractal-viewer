# 3D Fractal Viewer

A real-time 3D fractal visualization tool built with React, TypeScript, and Three.js using raymarching techniques.

## Features

- Multiple 3D fractal types:
  - Quaternion Julia Set
  - Mandelbulb
  - Menger Sponge
  - Mandelbox
  - Sierpinski Tetrahedron
  - 3D Burning Ship
  - 3D Tricorn
  - 3D Nova

- Interactive controls for:
  - Fractal parameters
  - Camera movement (mouse drag + WASD)
  - Lighting settings
  - Animation modes

## Installation

```bash
cd fractal-viewer
npm install
```

## Development

```bash
npm run dev
```

The application will be available at http://localhost:3000

## Build

```bash
npm run build
```

## Controls

- **Mouse Drag**: Rotate camera
- **Mouse Wheel**: Zoom in/out
- **W/S**: Move forward/backward
- **A/D**: Rotate left/right

## Technologies

- React 18
- TypeScript
- Three.js with React Three Fiber
- Vite
- WebGL Shaders (GLSL)