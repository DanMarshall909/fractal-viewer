import React from 'react';
import { FractalType, FractalParams, FRACTAL_NAMES } from '../types/fractal';
import './Controls.css';

interface ControlsProps {
  fractalType: FractalType;
  params: FractalParams;
  onFractalTypeChange: (type: FractalType) => void;
  onParamsChange: (params: FractalParams) => void;
  onRandom: () => void;
  onReset: () => void;
  onToggleAnimation: () => void;
  onToggleRotation: () => void;
  animating: boolean;
  autoRotating: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  fractalType,
  params,
  onFractalTypeChange,
  onParamsChange,
  onRandom,
  onReset,
  onToggleAnimation,
  onToggleRotation,
  animating,
  autoRotating
}) => {
  const handleParamChange = (key: keyof FractalParams, value: number | number[]) => {
    onParamsChange({ ...params, [key]: value });
  };

  const handleCChange = (index: number, value: number) => {
    const newC = [...params.c] as [number, number, number, number];
    newC[index] = value;
    handleParamChange('c', newC);
  };

  return (
    <div className="controls">
      <div className="control-group">
        <label>3D Fractal Type:</label>
        <select 
          value={fractalType} 
          onChange={(e) => onFractalTypeChange(e.target.value as FractalType)}
        >
          {Object.entries(FRACTAL_NAMES).map(([key, name]) => (
            <option key={key} value={key}>{name}</option>
          ))}
        </select>
      </div>
      
      <div className="control-group">
        <label>Quaternion C:</label>
        <div className="quaternion-inputs">
          <input 
            type="number" 
            value={params.c[0]} 
            onChange={(e) => handleCChange(0, parseFloat(e.target.value))}
            step="0.01" 
            min="-2" 
            max="2"
          />
          <input 
            type="number" 
            value={params.c[1]} 
            onChange={(e) => handleCChange(1, parseFloat(e.target.value))}
            step="0.01" 
            min="-2" 
            max="2"
          />
          <input 
            type="number" 
            value={params.c[2]} 
            onChange={(e) => handleCChange(2, parseFloat(e.target.value))}
            step="0.01" 
            min="-2" 
            max="2"
          />
          <input 
            type="number" 
            value={params.c[3]} 
            onChange={(e) => handleCChange(3, parseFloat(e.target.value))}
            step="0.01" 
            min="-2" 
            max="2"
          />
        </div>
        <div className="help-text">w + xi + yj + zk</div>
      </div>
      
      <div className="control-group">
        <label>Max Iterations:</label>
        <input 
          type="range" 
          min="8" 
          max="128" 
          value={params.maxIterations}
          onChange={(e) => handleParamChange('maxIterations', parseInt(e.target.value))}
        />
        <span className="value-display">{params.maxIterations}</span>
      </div>
      
      <div className="control-group">
        <label>Power:</label>
        <input 
          type="range" 
          min="1" 
          max="12" 
          step="0.1"
          value={params.power}
          onChange={(e) => handleParamChange('power', parseFloat(e.target.value))}
        />
        <span className="value-display">{params.power.toFixed(1)}</span>
      </div>
      
      <div className="control-group">
        <label>Escape Radius:</label>
        <input 
          type="range" 
          min="1" 
          max="20" 
          step="0.1"
          value={params.escapeRadius}
          onChange={(e) => handleParamChange('escapeRadius', parseFloat(e.target.value))}
        />
        <span className="value-display">{params.escapeRadius.toFixed(1)}</span>
      </div>
      
      <div className="control-group">
        <label>Ray Steps:</label>
        <input 
          type="range" 
          min="32" 
          max="256" 
          value={params.raySteps}
          onChange={(e) => handleParamChange('raySteps', parseInt(e.target.value))}
        />
        <span className="value-display">{params.raySteps}</span>
      </div>
      
      <div className="control-group">
        <label>Detail Level:</label>
        <input 
          type="range" 
          min="0.0001" 
          max="0.01" 
          step="0.0001"
          value={params.detail}
          onChange={(e) => handleParamChange('detail', parseFloat(e.target.value))}
        />
        <span className="value-display">{params.detail.toFixed(4)}</span>
      </div>
      
      <div className="control-group">
        <label>Camera Distance:</label>
        <input 
          type="range" 
          min="1" 
          max="8" 
          step="0.1"
          value={params.cameraDistance}
          onChange={(e) => handleParamChange('cameraDistance', parseFloat(e.target.value))}
        />
        <span className="value-display">{params.cameraDistance.toFixed(1)}</span>
      </div>
      
      <div className="control-group">
        <button onClick={onRandom}>Random</button>
        <button onClick={onReset}>Reset</button>
        <button onClick={onToggleAnimation} className={animating ? 'active' : ''}>
          Animate
        </button>
        <button onClick={onToggleRotation} className={autoRotating ? 'active' : ''}>
          Auto Rotate
        </button>
      </div>
      
      <div className="control-group">
        <label>Lighting:</label>
        <div>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.1"
            value={params.ambient}
            onChange={(e) => handleParamChange('ambient', parseFloat(e.target.value))}
          />
          <span className="value-display">Ambient</span>
        </div>
        <div>
          <input 
            type="range" 
            min="0" 
            max="2" 
            step="0.1"
            value={params.diffuse}
            onChange={(e) => handleParamChange('diffuse', parseFloat(e.target.value))}
          />
          <span className="value-display">Diffuse</span>
        </div>
      </div>
    </div>
  );
};