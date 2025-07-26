import { Canvas } from '@react-three/fiber';
import { FractalViewer } from './components/FractalViewer';
import { Controls } from './components/Controls';
import { Info } from './components/Info';
import { useFractalControls } from './hooks/useFractalControls';
import './App.css';

console.log('App.tsx loaded - starting fractal viewer');

function App() {
  const {
    fractalType,
    setFractalType,
    params,
    setParams,
    cameraState,
    setCameraState,
    animating,
    autoRotating,
    handleRandom,
    handleReset,
    handleToggleAnimation,
    handleToggleRotation,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel
  } = useFractalControls();

  console.log('App render - fractalType:', fractalType, 'params:', params);

  return (
    <div className="app">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        style={{ background: 'linear-gradient(to bottom, #000428, #004e92)' }}
      >
        <FractalViewer
          fractalType={fractalType}
          params={params}
          cameraState={cameraState}
          onCameraChange={setCameraState}
          animating={animating}
          autoRotating={autoRotating}
        />
      </Canvas>
      
      <Controls
        fractalType={fractalType}
        params={params}
        onFractalTypeChange={setFractalType}
        onParamsChange={setParams}
        animating={animating}
        autoRotating={autoRotating}
        onToggleAnimation={handleToggleAnimation}
        onToggleRotation={handleToggleRotation}
        onRandom={handleRandom}
        onReset={handleReset}
      />
      
      <Info fractalType={fractalType} status="Running" />
    </div>
  );
}

export default App;