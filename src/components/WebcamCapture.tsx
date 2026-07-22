import React, { useRef, useEffect, useState } from "react";
import { SmileMetrics, calculateSmile } from "../utils/smileCalculator";
import { Camera, RefreshCw, Trophy, Zap, AlertCircle } from "lucide-react";

interface WebcamCaptureProps {
  onCaptureSuccess: (data: {
    session: any;
    wallet: any;
    coinsEarned: number;
    remainingEarns: number;
  }) => void;
}

export default function WebcamCapture({ onCaptureSuccess }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);
  const landmarkerRef = useRef<any>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [currentMetrics, setCurrentMetrics] = useState<SmileMetrics | null>(null);
  const [isFaceVisible, setIsFaceVisible] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(true);

  // Load MediaPipe FaceLandmarker dynamically on mount (Client-side only)
  useEffect(() => {
    let active = true;

    async function initMediaPipe() {
      try {
        const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision");
        
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
        );

        if (!active) return;

        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          outputFaceBlendshapes: false,
          outputFacialTransformationMatrixes: false,
          numFaces: 1,
        });

        if (!active) return;
        landmarkerRef.current = landmarker;
        setIsLoading(false);
        startCamera();
      } catch (err: any) {
        console.error("Failed to load FaceLandmarker:", err);
        if (active) {
          setModelError("Failed to initialize Face Mesh engine. Please check your internet connection.");
          setIsLoading(false);
        }
      }
    }

    initMediaPipe();

    return () => {
      active = false;
      stopCamera();
    };
  }, []);

  // Stop camera and loops
  const stopCamera = () => {
    setIsCameraActive(false);
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  // Start webcam feed
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener("loadeddata", startDetectionLoop);
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error("Webcam access error:", err);
      setCameraError("Camera access denied or unavailable. Please enable permissions and try again.");
      setIsCameraActive(false);
    }
  };

  // Detection loop
  const startDetectionLoop = () => {
    if (!videoRef.current || !canvasRef.current || !landmarkerRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const landmarker = landmarkerRef.current;

    if (!ctx) return;

    // Set canvas dimensions to match video aspect ratio
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const render = () => {
      if (video.paused || video.ended) return;

      const now = performance.now();
      const results = landmarker.detectForVideo(video, now);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw mirrored video helper on canvas
      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);

      let faceDetected = false;

      if (results.faceLandmarks && results.faceLandmarks.length > 0) {
        faceDetected = true;
        const landmarks = results.faceLandmarks[0];

        // Draw connection points (mesh overlay) in standard high-tech teal/cyan
        ctx.fillStyle = "rgba(6, 182, 212, 0.4)";
        ctx.strokeStyle = "rgba(6, 182, 212, 0.15)";
        ctx.lineWidth = 1;

        // Draw the points
        landmarks.forEach((pt: any) => {
          ctx.beginPath();
          ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 1.2, 0, 2 * Math.PI);
          ctx.fill();
        });

        // Highlight mouth corners
        const leftM = landmarks[61];
        const rightM = landmarks[291];
        ctx.fillStyle = "#ec4899"; // pink for mouth corners
        ctx.beginPath();
        ctx.arc(leftM.x * canvas.width, leftM.y * canvas.height, 4, 0, 2 * Math.PI);
        ctx.arc(rightM.x * canvas.width, rightM.y * canvas.height, 4, 0, 2 * Math.PI);
        ctx.fill();

        // Calculate smile metrics
        const metrics = calculateSmile(landmarks);
        setCurrentMetrics(metrics);
      } else {
        setCurrentMetrics(null);
      }

      setIsFaceVisible(faceDetected);
      ctx.restore();

      // Draw face alignment guide overlay
      ctx.strokeStyle = faceDetected ? "rgba(34, 197, 94, 0.4)" : "rgba(239, 68, 68, 0.4)";
      ctx.lineWidth = 4;
      ctx.setLineDash([15, 10]);
      ctx.beginPath();
      // Draw an oval in the center
      ctx.ellipse(canvas.width / 2, canvas.height / 2, 130, 180, 0, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([]);

      requestRef.current = requestAnimationFrame(render);
    };

    render();
  };

  // Submit capture handler
  const handleCapture = async () => {
    if (!currentMetrics || isCapturing) return;
    setIsCapturing(true);

    // Countdown effect
    let count = 3;
    setCountdown(count);

    const interval = setInterval(async () => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else {
        clearInterval(interval);
        setCountdown(null);
        
        // Take Snapshot & Upload
        await submitSmileData();
      }
    }, 800);
  };

  const submitSmileData = async () => {
    if (!currentMetrics) {
      setIsCapturing(false);
      return;
    }

    try {
      const response = await fetch("/api/smile/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          smileScore: currentMetrics.smileScore,
          mouthCurvatureScore: currentMetrics.mouthCurvature,
          symmetryScore: currentMetrics.symmetry,
          cheekScore: currentMetrics.cheekMovement,
          eyeScore: currentMetrics.eyeExpression,
          confidenceScore: currentMetrics.confidence,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        onCaptureSuccess(data);
        stopCamera();
      } else {
        alert(data.error || "Failed to submit smile. Try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Webcam Preview Container */}
      <div className="relative w-full max-w-xl aspect-video rounded-3xl overflow-hidden bg-slate-900 border-2 border-slate-800 shadow-2xl">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md">
            <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin mb-4" />
            <p className="text-slate-300 text-sm font-medium animate-pulse">
              Initializing Smile Tracking Engine (WASM)...
            </p>
          </div>
        )}

        {/* Errors overlay */}
        {(modelError || cameraError) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center">
            <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
            <p className="text-slate-200 font-semibold mb-2">Setup Failed</p>
            <p className="text-slate-400 text-sm max-w-sm mb-6">
              {modelError || cameraError}
            </p>
            <button
              onClick={() => {
                setModelError(null);
                setCameraError(null);
                setIsLoading(true);
                startCamera();
              }}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition font-medium"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Countdown Flash */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
            <span className="text-8xl font-black text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)] animate-ping">
              {countdown}
            </span>
          </div>
        )}

        {/* Inactive camera overlay */}
        {!isLoading && !modelError && !cameraError && !isCameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center">
            <Camera className="w-12 h-12 text-slate-500 mb-4" />
            <p className="text-slate-200 font-semibold mb-2">Camera is Off</p>
            <p className="text-slate-400 text-sm max-w-sm mb-6">
              Webcam stream turned off after capture to save power and preserve privacy.
            </p>
            <button
              onClick={startCamera}
              className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl transition font-bold"
            >
              Turn Camera On
            </button>
          </div>
        )}

        {/* Warning: Face Not Detected */}
        {!isLoading && !modelError && !cameraError && isCameraActive && !isFaceVisible && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-rose-500/90 text-white font-medium text-xs rounded-full shadow-lg flex items-center gap-1.5 backdrop-blur-sm">
            <AlertCircle className="w-4 h-4" />
            Position your face inside the guide
          </div>
        )}

        {/* Ready: Smile Indicator */}
        {!isLoading && !modelError && !cameraError && isFaceVisible && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-emerald-500/90 text-white font-medium text-xs rounded-full shadow-lg flex items-center gap-1.5 backdrop-blur-sm">
            <Zap className="w-4 h-4 fill-current animate-pulse" />
            Face Lock Acquired
          </div>
        )}
      </div>

      {/* Control Buttons & Real-Time Stats */}
      <div className="w-full mt-4 flex flex-col gap-4">
        {/* Main Action Card */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between backdrop-blur-md">
          <div className="mb-4">
            <h3 className="text-white font-semibold text-lg flex items-center gap-2">
              <Camera className="w-5 h-5 text-cyan-400" />
              Smile Analysis
            </h3>
            <p className="text-slate-400 text-xs mt-1">
              Smile brightly in front of the lens. The scoring math measures lips curvature, width, symmetry, eyes expressions, and cheek lines.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleCapture}
              disabled={isLoading || !isFaceVisible || isCapturing || !isCameraActive}
              className={`flex-1 py-4 rounded-xl font-bold flex items-center justify-center gap-2.5 transition text-base ${
                isFaceVisible && !isCapturing && isCameraActive
                  ? "bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              {isCapturing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Hold Your Smile...
                </>
              ) : (
                <>
                  <Camera className="w-5 h-5" />
                  Capture Smile Score
                </>
              )}
            </button>

            <button
              onClick={isCameraActive ? stopCamera : startCamera}
              disabled={isLoading || isCapturing}
              className={`px-4 py-4 rounded-xl font-bold transition flex items-center justify-center gap-2 text-xs border uppercase tracking-wider ${
                isCameraActive
                  ? "border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400"
                  : "border-cyan-500/20 bg-cyan-500/5 hover:bg-cyan-500/10 text-cyan-400"
              }`}
              title={isCameraActive ? "Turn Webcam Stream Off" : "Turn Webcam Stream On"}
            >
              {isCameraActive ? "Turn Off" : "Turn On"}
            </button>
          </div>
        </div>

        {/* Live Gauges Card */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-center backdrop-blur-md">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block text-center mb-1">
            Current Smile Power
          </span>

          <div className="flex items-baseline justify-center mb-3">
            <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              {currentMetrics ? currentMetrics.smileScore.toFixed(1) : "0.0"}
            </span>
            <span className="text-slate-500 font-bold text-lg ml-1">/10</span>
          </div>

          {/* Micro score details progress bars */}
          <div className="space-y-2">
            {[
              { label: "Curvature", val: currentMetrics?.mouthCurvature || 0, color: "bg-cyan-500" },
              { label: "Width", val: currentMetrics?.mouthWidth || 0, color: "bg-indigo-500" },
              { label: "Symmetry", val: currentMetrics?.symmetry || 0, color: "bg-emerald-500" },
              { label: "Cheeks", val: currentMetrics?.cheekMovement || 0, color: "bg-yellow-500" },
              { label: "Eyes", val: currentMetrics?.eyeExpression || 0, color: "bg-pink-500" },
            ].map((metric, i) => (
              <div key={i} className="flex flex-col gap-0.5">
                <div className="flex justify-between text-[10px] font-semibold">
                  <span className="text-slate-400">{metric.label}</span>
                  <span className="text-slate-300">{(metric.val).toFixed(1)}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${metric.color} transition-all duration-150`}
                    style={{ width: `${metric.val * 10}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
