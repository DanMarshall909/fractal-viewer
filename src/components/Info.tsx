import React, { useState, useEffect } from 'react';
import { FRACTAL_NAMES, FractalType } from '../types/fractal';
import './Info.css';

interface InfoProps {
  fractalType: FractalType;
  status: string;
}

export const Info: React.FC<InfoProps> = ({ fractalType, status }) => {
  const [fps, setFps] = useState(0);
  const [frameCount, setFrameCount] = useState(0);
  const [lastTime, setLastTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTime;
      if (delta >= 1000) {
        setFps(Math.round(frameCount * 1000 / delta));
        setFrameCount(0);
        setLastTime(now);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [frameCount, lastTime]);

  useEffect(() => {
    const animate = () => {
      setFrameCount(prev => prev + 1);
      requestAnimationFrame(animate);
    };
    const id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="info">
      <div>Status: <span>{status}</span></div>
      <div>FPS: <span>{fps}</span></div>
      <div>Formula: <span>{FRACTAL_NAMES[fractalType]}</span></div>
      <div>Drag: Rotate | Scroll: Zoom | WASD: Move</div>
    </div>
  );
};