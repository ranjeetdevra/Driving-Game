import "./App.css"
import { useHandSteering } from "./hooks/HandStreering"

function App() {
  const {videoRef, status, hands, angle} = useHandSteering()

  return(
    <div>
      <h1>Night Truck Simulator</h1>
      <video ref={videoRef} autoPlay playsInline width="320" height="240" />
      <p>{status}</p>
      <p>Hands: {hands} </p>
      <p>Angle: {angle}°</p>
      <div className="wheel" style={{transform: `rotate(${angle}deg)`}}>
        <div className="wheel-mark"></div>
      </div>
      
    </div>
  )
}
export default App