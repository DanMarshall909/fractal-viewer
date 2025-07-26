import { Canvas } from '@react-three/fiber';
import { TestCube } from './components/TestCube';

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'black' }}>
      <Canvas>
        <ambientLight />
        <pointLight position={[10, 10, 10]} />
        <TestCube />
      </Canvas>
    </div>
  );
}

export default App;