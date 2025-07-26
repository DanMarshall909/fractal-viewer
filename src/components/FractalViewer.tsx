import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FractalType, FractalParams, CameraState, FRACTAL_IDS } from '../types/fractal';

// Import shaders from files
import vertexShader from '../shaders/vertex.glsl?raw';
import fragmentShader from '../shaders/fragment.glsl?raw';

// Debug logging
console.log('Vertex shader loaded:', vertexShader ? 'YES' : 'NO');
console.log('Fragment shader loaded:', fragmentShader ? 'YES' : 'NO');
if (fragmentShader) {
  console.log('Fragment shader length:', fragmentShader.length);
}

interface FractalViewerProps {
  fractalType: FractalType;
  params: FractalParams;
  cameraState: CameraState;
  onCameraChange: (state: CameraState) => void;
  animating: boolean;
  autoRotating: boolean;
}

export const FractalViewer: React.FC<FractalViewerProps> = ({
  fractalType,
  params,
  cameraState,
  onCameraChange,
  animating,
  autoRotating
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  
  const uniforms = useMemo(() => {
    const uniformsObj = {
      time: { value: 0.0 },
      resolution: { value: new THREE.Vector2(size.width, size.height) },
      c: { value: new THREE.Vector4(...params.c) },
      maxIter: { value: params.maxIterations },
      power: { value: params.power },
      escapeRadius: { value: params.escapeRadius },
      rotX: { value: cameraState.rotationX },
      rotY: { value: cameraState.rotationY },
      camDistance: { value: cameraState.distance },
      formula: { value: FRACTAL_IDS[fractalType] },
      raySteps: { value: params.raySteps },
      detail: { value: params.detail },
      ambient: { value: params.ambient },
      diffuse: { value: params.diffuse }
    };
    
    console.log('Fractal uniforms:', {
      fractalType,
      formula: FRACTAL_IDS[fractalType],
      c: params.c,
      power: params.power,
      maxIter: params.maxIterations,
      detail: params.detail,
      raySteps: params.raySteps,
      resolution: [size.width, size.height],
      camera: cameraState
    });
    
    // Breakpoint location for debugging
    // debugger; // This will pause execution when debugger is attached
    
    return uniformsObj;
  }, [fractalType, params, cameraState, size]);
  
  // Update uniforms when props change
  useEffect(() => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.resolution.value.set(size.width, size.height);
      material.uniforms.c.value.set(...params.c);
      material.uniforms.maxIter.value = params.maxIterations;
      material.uniforms.power.value = params.power;
      material.uniforms.escapeRadius.value = params.escapeRadius;
      material.uniforms.rotX.value = cameraState.rotationX;
      material.uniforms.rotY.value = cameraState.rotationY;
      material.uniforms.camDistance.value = cameraState.distance;
      material.uniforms.formula.value = FRACTAL_IDS[fractalType];
      material.uniforms.raySteps.value = params.raySteps;
      material.uniforms.detail.value = params.detail;
      material.uniforms.ambient.value = params.ambient;
      material.uniforms.diffuse.value = params.diffuse;
    }
  }, [fractalType, params, cameraState, size]);
  
  useFrame((_state, delta) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.time.value += delta;
      
      if (autoRotating) {
        const newRotY = cameraState.rotationY + delta * 0.5;
        onCameraChange({ ...cameraState, rotationY: newRotY });
      }
      
      if (animating) {
        const t = Date.now() * 0.0005;
        const newC: [number, number, number, number] = [
          Math.sin(t * 0.7) * 0.8,
          Math.cos(t) * 0.8,
          params.c[2],
          params.c[3]
        ];
        material.uniforms.c.value.set(...newC);
      }
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
};