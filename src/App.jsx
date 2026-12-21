import { useEffect,useRef,useState } from "react"
import { HandLandmarker,FilesetResolver } from "@mediapipe/tasks-vision"
import "./App.css"
function App() {
  const videoRef= useRef(null)
  const [status, setStatus]= useState(0)
  const [hands, setHands]=useState("Loding")
  const [angle,setAngle]= useState(0)
  
  useEffect(() => {
    let running=true
    async function start() {
      const stream =await navigator.mediaDevices.getUserMedia({
        video: {width: 320 , height: 240},
      })
      videoRef.current.srcObject=stream

      const vision= await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm"
      )
      const handLandmarker= await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task", 
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands:2,
      })
      setStatus("hand model ready")
      let lastTime= -1
      let smooth=0
      function detect() {
        if(!running) return
        const video= videoRef.current
        if(video.readyState >= 2 && video.currentTime !== lastTime) {
          lastTime=video.currentTime
          const result = handLandmarker.detectForVideo(video, performance.now())
          setHands(result.landmarks.length)
          const lm=result.landmarks
          if(lm.length===2){
            const w1= lm[0][0]
            const w2= lm[1][0]
            const left=w1.x < w2.x ? w1:w2
            const right=w1.x < w2.x ? w2:w1
            const dx= (right.x - left.x) * 320
            const dy= (right.y-left.y)* 240
            const raw= (Math.atan2(dy,dx) * 180) / Math.PI
            const steer = Math.max(-45, Math.min(45,-raw))
            smooth= smooth+ (steer-smooth) * 0.30
            setAngle(Math.round(smooth))        
          }
        }
        requestAnimationFrame(detect)
      }
      detect()
    }
    start()      
    return () => {
      running= false
    }
  },[])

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