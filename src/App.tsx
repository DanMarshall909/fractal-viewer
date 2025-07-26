import { Canvas } from '@react-three/fiber';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
precision highp float;
uniform float time;
uniform vec2 resolution;
varying vec2 vUv;

// Simple mandelbulb distance estimator
float mandelbulb(vec3 pos) {
  vec3 z = pos;
  float dr = 1.0;
  float r = 0.0;
  float power = 8.0;
  
  for (int i = 0; i < 15; i++) {
    r = length(z);
    if (r > 2.0) break;
    
    float theta = acos(z.z / r);
    float phi = atan(z.y, z.x);
    dr = pow(r, power - 1.0) * power * dr + 1.0;
    
    float zr = pow(r, power);
    theta = theta * power;
    phi = phi * power;
    
    z = zr * vec3(sin(theta) * cos(phi), sin(phi) * sin(theta), cos(theta));
    z += pos;
  }
  
  return 0.5 * log(r) * r / dr;
}

void main() {
  vec2 uv = (vUv - 0.5) * 2.0;
  uv.x *= resolution.x / resolution.y;
  
  // Ray marching
  vec3 rayOrigin = vec3(0.0, 0.0, 3.0);
  vec3 rayDir = normalize(vec3(uv, -1.0));
  
  float t = 0.0;
  for (int i = 0; i < 100; i++) {
    vec3 pos = rayOrigin + rayDir * t;
    float d = mandelbulb(pos);
    if (d < 0.001) break;
    t += d * 0.5;
    if (t > 10.0) break;
  }
  
  vec3 color = vec3(0.0);
  if (t < 10.0) {
    // Hit the fractal
    float brightness = 1.0 - t / 10.0;
    color = vec3(brightness * 0.8, brightness * 0.4, brightness * 0.1);
  } else {
    // Background
    color = vec3(0.05, 0.05, 0.1);
  }
  
  gl_FragColor = vec4(color, 1.0);
}
`;

function FractalMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.time.value = clock.getElapsedTime();
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          time: { value: 0 },
          resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
        }}
      />
    </mesh>
  );
}

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'black' }}>
      <Canvas camera={{ position: [0, 0, 1] }}>
        <FractalMesh />
      </Canvas>
      <div style={{ position: 'absolute', top: 10, left: 10, color: 'white' }}>
        Mandelbulb Fractal - You should see an orange/brown fractal shape
      </div>
    </div>
  );
}

export default App;