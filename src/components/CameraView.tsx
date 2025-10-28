/**
 * CameraView Component with Real-time Pose Detection
 * 
 * Learning Design Principles:
 * #1 Low-friction learning: Automatic camera setup, no manual configuration
 * #6 Safety: Real-time skeleton overlay helps learner see their form and avoid injury
 * 
 * Technical: Uses TensorFlow.js MoveNet Lightning for fast, accurate pose detection
 * Target: ≥20 FPS on standard laptop hardware
 */

import { useEffect, useRef, useState } from 'react';
import * as poseDetection from '@tensorflow-models/pose-detection';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import type { PoseFrame, PoseKeypoint } from '../lib/types';

interface CameraViewProps {
  onPose?: (frame: PoseFrame) => void;
}

// MoveNet keypoint connections for drawing skeleton
const POSE_CONNECTIONS = [
  [0, 1], [0, 2], [1, 3], [2, 4],           // Head
  [5, 6], [5, 7], [7, 9], [6, 8], [8, 10], // Arms
  [5, 11], [6, 12], [11, 12],               // Torso
  [11, 13], [13, 15], [12, 14], [14, 16]    // Legs
];

export default function CameraView({ onPose }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<poseDetection.PoseDetector | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [fps, setFps] = useState<number>(0);
  
  const lastFrameTimeRef = useRef<number>(Date.now());
  const frameCountRef = useRef<number>(0);

  /**
   * Initialize camera and pose detector
   * Learning Design: Automatic setup reduces friction, lets learner focus on practice
   */
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      try {
        console.log('🎥 Initializing camera and pose detector...');
        
        // Step 0: Initialize TensorFlow.js backend
        console.log('⚙️ Setting up TensorFlow.js WebGL backend...');
        await tf.ready();
        await tf.setBackend('webgl');
        console.log('✅ TensorFlow.js backend ready:', tf.getBackend());
        
        // Step 1: Request camera permission (640×480 for optimal pose detection)
        console.log('📹 Requesting camera access...');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          },
          audio: false
        });

        if (!mounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;
        console.log('✅ Camera stream obtained');

        // Step 2: Attach stream to video element
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await new Promise<void>((resolve) => {
            if (videoRef.current) {
              videoRef.current.onloadedmetadata = () => {
                videoRef.current?.play();
                console.log('✅ Video element ready');
                resolve();
              };
            }
          });
        }

        // Step 3: Initialize MoveNet Lightning detector
        // Learning Design: Lightning model balances speed (20+ FPS) with accuracy
        console.log('🤖 Loading MoveNet Lightning model...');
        const model = poseDetection.SupportedModels.MoveNet;
        const detectorConfig: poseDetection.MoveNetModelConfig = {
          modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
          enableSmoothing: true,  // Reduces jitter for calmer visual feedback
          minPoseScore: 0.25
        };

        const detector = await poseDetection.createDetector(model, detectorConfig);
        
        if (!mounted) {
          detector.dispose();
          return;
        }

        detectorRef.current = detector;
        console.log('✅ Pose detector ready');
        setStatus('ready');

        // Step 4: Start detection loop
        console.log('🎬 Starting detection loop...');
        startDetectionLoop();

      } catch (error) {
        console.error('Camera/detector initialization failed:', error);
        if (mounted) {
          setStatus('error');
          if (error instanceof Error && error.name === 'NotAllowedError') {
            setErrorMessage('Camera permission denied. Please allow camera access to continue.');
          } else if (error instanceof Error && error.name === 'NotFoundError') {
            setErrorMessage('No camera found. Please connect a webcam.');
          } else {
            setErrorMessage('Failed to initialize camera or pose detector. Please refresh and try again.');
          }
        }
      }
    };

    initialize();

    // Cleanup on unmount
    return () => {
      mounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (detectorRef.current) {
        detectorRef.current.dispose();
      }
    };
  }, []);

  /**
   * Main detection loop using requestAnimationFrame
   * Learning Design: Real-time feedback loop is core to motor learning
   * Safety: Immediate visual feedback helps prevent incorrect form
   */
  const startDetectionLoop = () => {
    const detectFrame = async () => {
      if (!videoRef.current || !canvasRef.current || !detectorRef.current) {
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (!ctx || video.readyState < 2) {
        animationFrameRef.current = requestAnimationFrame(detectFrame);
        return;
      }

      try {
        // Detect pose
        const poses = await detectorRef.current.estimatePoses(video);
        
        if (poses.length > 0) {
          const pose = poses[0];
          
          // Convert to our PoseFrame format
          const poseFrame: PoseFrame = {
            keypoints: pose.keypoints.map((kp, idx) => ({
              name: kp.name || `keypoint_${idx}`,
              x: kp.x,
              y: kp.y,
              score: kp.score || 0
            })),
            timestamp: Date.now()
          };

          // Send to parent component
          if (onPose) {
            onPose(poseFrame);
          }

          // Draw skeleton overlay
          drawSkeleton(ctx, canvas, poseFrame.keypoints);
        } else {
          // Clear canvas if no pose detected
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }

        // Calculate FPS
        frameCountRef.current++;
        const now = Date.now();
        if (now - lastFrameTimeRef.current >= 1000) {
          setFps(frameCountRef.current);
          frameCountRef.current = 0;
          lastFrameTimeRef.current = now;
        }

      } catch (error) {
        console.error('Detection error:', error);
      }

      // Continue loop
      animationFrameRef.current = requestAnimationFrame(detectFrame);
    };

    detectFrame();
  };

  /**
   * Draw skeleton overlay on canvas
   * Learning Design: Visual feedback is calm and minimal (subtle colors, thin lines)
   * Avoids aggressive colors that could distract from embodied awareness
   */
  const drawSkeleton = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    keypoints: PoseKeypoint[]
  ) => {
    // Clear previous frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const minConfidence = 0.3;

    // Draw connections (skeleton lines)
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.7)'; // Calm blue, semi-transparent
    ctx.lineWidth = 2;

    POSE_CONNECTIONS.forEach(([startIdx, endIdx]) => {
      const start = keypoints[startIdx];
      const end = keypoints[endIdx];

      if (start && end && start.score > minConfidence && end.score > minConfidence) {
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }
    });

    // Draw keypoints (joints)
    keypoints.forEach((kp) => {
      if (kp.score > minConfidence) {
        // Outer circle (white border for visibility)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, 5, 0, 2 * Math.PI);
        ctx.fill();

        // Inner circle (color-coded by confidence)
        const hue = kp.score * 120; // 0 (red) to 120 (green)
        ctx.fillStyle = `hsla(${hue}, 80%, 60%, 0.9)`;
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, 3, 0, 2 * Math.PI);
        ctx.fill();
      }
    });
  };

  /**
   * Retry camera initialization
   */
  const handleRetry = () => {
    setStatus('loading');
    setErrorMessage('');
    window.location.reload();
  };

  return (
    <div className="w-full">
      <div className="bg-white rounded-2xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800">
            📹 Camera View
          </h2>
          {status === 'ready' && (
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                <span>Live</span>
              </div>
              <span>·</span>
              <span>{fps} FPS</span>
            </div>
          )}
        </div>

        {/* Video + Canvas Container */}
        <div 
          className="relative bg-gray-900 rounded-xl overflow-hidden"
          style={{ width: '640px', height: '480px', maxWidth: '100%' }}
        >
          {/* Video element */}
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
            playsInline
            muted
          />

          {/* Canvas overlay for skeleton */}
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className="absolute inset-0 w-full h-full transform scale-x-[-1]"
            style={{ pointerEvents: 'none' }}
          />

          {/* Loading overlay */}
          {status === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/90 backdrop-blur-sm">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
                <p className="text-sm font-medium">Initializing camera and AI model...</p>
                <p className="text-xs text-gray-400 mt-2">This may take a few seconds</p>
              </div>
            </div>
          )}

          {/* Error overlay */}
          {status === 'error' && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/90 backdrop-blur-sm">
              <div className="text-center px-6 max-w-md">
                <div className="text-red-400 text-4xl mb-4">⚠️</div>
                <p className="text-white text-sm mb-4">{errorMessage}</p>
                <button
                  onClick={handleRetry}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Helper text */}
        {status === 'ready' && (
          <p className="text-xs text-gray-500 mt-2">
            💡 Stand 1.5-2 meters from camera with full body visible for best results
          </p>
        )}
      </div>
    </div>
  );
}
