import { useState, useEffect, useCallback } from 'react';
import { FractalType, FractalParams, CameraState } from '../types/fractal';

const DEFAULT_PARAMS: FractalParams = {
  c: [-0.2, 0.8, 0.0, 0.0],
  maxIterations: 32,
  power: 2.0,
  escapeRadius: 4.0,
  raySteps: 128,
  detail: 0.001,
  cameraDistance: 3.0,
  ambient: 0.3,
  diffuse: 0.7
};

const DEFAULT_CAMERA: CameraState = {
  rotationX: 0.3,
  rotationY: 0.0,
  distance: 3.0
};

export const useFractalControls = () => {
  const [fractalType, setFractalType] = useState<FractalType>('quatjulia');
  const [params, setParams] = useState<FractalParams>(DEFAULT_PARAMS);
  const [cameraState, setCameraState] = useState<CameraState>(DEFAULT_CAMERA);
  const [animating, setAnimating] = useState(false);
  const [autoRotating, setAutoRotating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [mouseStart, setMouseStart] = useState({ x: 0, y: 0 });
  const [keys, setKeys] = useState<Record<string, boolean>>({});

  const handleRandom = useCallback(() => {
    setParams({
      ...params,
      c: [
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 1,
        (Math.random() - 0.5) * 1
      ],
      power: 2 + Math.random() * 6,
      escapeRadius: 2 + Math.random() * 10
    });
  }, [params]);

  const handleReset = useCallback(() => {
    setFractalType('quatjulia');
    setParams(DEFAULT_PARAMS);
    setCameraState(DEFAULT_CAMERA);
    setAnimating(false);
    setAutoRotating(false);
  }, []);

  const handleToggleAnimation = useCallback(() => {
    setAnimating(prev => !prev);
  }, []);

  const handleToggleRotation = useCallback(() => {
    setAutoRotating(prev => !prev);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setMouseStart({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const dx = e.clientX - mouseStart.x;
    const dy = e.clientY - mouseStart.y;
    
    setCameraState(prev => ({
      ...prev,
      rotationY: prev.rotationY + dx * 0.01,
      rotationX: Math.max(-Math.PI/2, Math.min(Math.PI/2, prev.rotationX + dy * 0.01))
    }));
    
    setMouseStart({ x: e.clientX, y: e.clientY });
  }, [isDragging, mouseStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setCameraState(prev => ({
      ...prev,
      distance: Math.max(0.5, Math.min(20, prev.distance * (1 + e.deltaY * 0.001)))
    }));
    setParams(prev => ({
      ...prev,
      cameraDistance: Math.max(0.5, Math.min(20, prev.cameraDistance * (1 + e.deltaY * 0.001)))
    }));
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeys(prev => ({ ...prev, [e.key.toLowerCase()]: true }));
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      setKeys(prev => ({ ...prev, [e.key.toLowerCase()]: false }));
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Update camera based on keyboard input
  useEffect(() => {
    const interval = setInterval(() => {
      if (keys['w']) {
        setCameraState(prev => ({ ...prev, distance: Math.max(0.5, prev.distance - 0.1) }));
      }
      if (keys['s']) {
        setCameraState(prev => ({ ...prev, distance: Math.min(20, prev.distance + 0.1) }));
      }
      if (keys['a']) {
        setCameraState(prev => ({ ...prev, rotationY: prev.rotationY - 0.02 }));
      }
      if (keys['d']) {
        setCameraState(prev => ({ ...prev, rotationY: prev.rotationY + 0.02 }));
      }
    }, 16);
    
    return () => clearInterval(interval);
  }, [keys]);

  return {
    fractalType,
    setFractalType,
    params,
    setParams,
    cameraState,
    setCameraState,
    animating,
    setAnimating,
    autoRotating,
    setAutoRotating,
    handleRandom,
    handleReset,
    handleToggleAnimation,
    handleToggleRotation,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel
  };
};