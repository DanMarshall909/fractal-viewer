# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Essential Commands
- `npm run dev` - Start development server on http://localhost:3000
- `npm run build` - Build for production (runs TypeScript compiler + Vite build)
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint with TypeScript support

### Testing
- No automated test framework is currently configured
- Manual testing via the development server is the primary testing method

## Architecture Overview

This is a real-time 3D fractal visualization application built with React, TypeScript, and Three.js using raymarching techniques in WebGL shaders.

### Core Architecture
- **React Three Fiber**: Main 3D rendering framework wrapping Three.js
- **WebGL Shaders**: GLSL fragment shaders perform raymarching for fractal rendering
- **State Management**: React hooks with centralized fractal controls
- **Raymarching**: All fractals are rendered using distance field raymarching in GPU shaders

### Key Components Structure
- `App.tsx` - Main application with Canvas setup and event handling
- `FractalViewer.tsx` - Core 3D component that manages shader uniforms and rendering
- `Controls.tsx` - UI controls for fractal parameters and camera settings
- `useFractalControls.ts` - Custom hook managing all fractal state and user interactions

### Fractal System
- **Fractal Types**: 8 different 3D fractals (Quaternion Julia, Mandelbulb, Menger Sponge, etc.)
- **Parameter System**: Each fractal has configurable parameters (c values, iterations, power, etc.)
- **Camera System**: 3D camera with rotation (X/Y) and distance controls
- **Animation**: Real-time parameter animation and auto-rotation modes

### Shader Architecture
- `fragment.glsl` - Main raymarching fragment shader with all fractal formulas
- `vertex.glsl` - Simple vertex shader for fullscreen quad
- **Uniforms**: Shader parameters passed from React components (time, resolution, fractal params, camera state)
- **Distance Fields**: Each fractal implements a distance estimation function for raymarching

### File Organization
```
src/
├── components/     # React components (FractalViewer, Controls, Info)
├── hooks/         # Custom React hooks (useFractalControls)
├── shaders/       # GLSL shader files
├── types/         # TypeScript type definitions
└── utils/         # Utility functions (currently empty)
```

## Development Notes

### Shader Development
- Shaders are imported as raw text using Vite's `?raw` suffix
- All fractal mathematics are implemented in GLSL fragment shader
- Debugging shaders: Use browser DevTools and check console for shader compilation errors

### Camera Controls
- Mouse drag rotates camera (rotationX/rotationY)
- Mouse wheel controls zoom (distance)
- WASD keys for additional movement controls
- Auto-rotation mode available for demonstrations

### Performance Considerations
- Raymarching performance depends on `raySteps` and `detail` parameters
- Higher values provide better quality but reduce framerate
- Fragment shader runs for every pixel, so resolution directly affects performance

### Adding New Fractals
1. Add new fractal type to `FractalType` union in `types/fractal.ts`
2. Add entry to `FRACTAL_NAMES` and `FRACTAL_IDS` mappings
3. Implement distance estimation function in `fragment.glsl`
4. Update shader formula selection logic

## Configuration Files
- `vite.config.ts` - Vite configuration with React plugin and dev server on port 3000
- `tsconfig.json` - TypeScript configuration with strict mode enabled
- `.eslintrc.cjs` - ESLint configuration with TypeScript and React hooks rules