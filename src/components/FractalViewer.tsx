import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FractalType, FractalParams, CameraState, FRACTAL_IDS } from '../types/fractal';

// Import shaders directly as strings
const vertexShader = `
varying vec2 vUv;

void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const fragmentShader = `
precision highp float;

uniform float time;
uniform vec2 resolution;
uniform vec4 c;
uniform float maxIter;
uniform float power;
uniform float escapeRadius;
uniform float rotX;
uniform float rotY;
uniform float camDistance;
uniform int formula;
uniform float raySteps;
uniform float detail;
uniform float ambient;
uniform float diffuse;

varying vec2 vUv;

// Rotation matrices
mat3 rotateX(float a) {
    float c = cos(a); float s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
}

mat3 rotateY(float a) {
    float c = cos(a); float s = sin(a);
    return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
}

// Quaternion operations
vec4 qmul(vec4 a, vec4 b) {
    return vec4(
        a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
        a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
        a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
        a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w
    );
}

vec4 qpower(vec4 q, float p) {
    float r = length(q);
    if (r < 0.001) return vec4(0.0);
    
    float theta = acos(clamp(q.w / r, -1.0, 1.0));
    float phi = p * theta;
    float rp = pow(r, p);
    
    vec3 n = normalize(q.xyz);
    if (length(q.xyz) < 0.001) n = vec3(1.0, 0.0, 0.0);
    
    return rp * vec4(cos(phi), sin(phi) * n);
}

// Distance estimators
float quatJuliaDE(vec3 pos) {
    vec4 z = vec4(pos, 0.0);
    vec4 dz = vec4(1.0, 0.0, 0.0, 0.0);
    
    for (int i = 0; i < 64; i++) {
        if (float(i) >= maxIter) break;
        
        float r = length(z);
        if (r > escapeRadius) break;
        
        dz = power * qmul(qpower(z, power - 1.0), dz);
        z = qpower(z, power) + c;
    }
    
    float r = length(z);
    return 0.5 * log(r) * r / length(dz);
}

float getDistance(vec3 pos) {
    return quatJuliaDE(pos);
}

vec3 getNormal(vec3 pos) {
    vec2 e = vec2(detail, 0.0);
    return normalize(vec3(
        getDistance(pos + e.xyy) - getDistance(pos - e.xyy),
        getDistance(pos + e.yxy) - getDistance(pos - e.yxy),
        getDistance(pos + e.yyx) - getDistance(pos - e.yyx)
    ));
}

float raymarch(vec3 ro, vec3 rd) {
    float t = 0.0;
    
    for (int i = 0; i < 256; i++) {
        if (float(i) >= raySteps) break;
        
        vec3 pos = ro + t * rd;
        float d = getDistance(pos);
        
        if (d < detail) return t;
        if (t > 20.0) break;
        
        t += d * 0.7;
    }
    
    return -1.0;
}

void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    float aspect = resolution.x / resolution.y;
    uv.x *= aspect;
    
    vec3 ro = vec3(0.0, 0.0, camDistance);
    vec3 rd = normalize(vec3(uv, -1.0));
    
    mat3 rot = rotateY(rotY) * rotateX(rotX);
    ro = rot * ro;
    rd = rot * rd;
    
    float t = raymarch(ro, rd);
    
    vec3 color = vec3(0.0);
    
    if (t > 0.0) {
        vec3 pos = ro + t * rd;
        vec3 normal = getNormal(pos);
        
        vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
        float diff = max(0.0, dot(normal, lightDir));
        
        color = vec3(0.8, 0.4, 0.1) * (ambient + diffuse * diff);
        color = mix(color, vec3(0.0), smoothstep(5.0, 15.0, t));
    } else {
        float bg = length(uv) * 0.5;
        color = mix(vec3(0.05, 0.05, 0.15), vec3(0.0), bg);
    }
    
    color = pow(color, vec3(0.4545));
    
    gl_FragColor = vec4(color, 1.0);
}`;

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
  
  const uniforms = useMemo(() => ({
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
  }), [fractalType, params, cameraState, size]);
  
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