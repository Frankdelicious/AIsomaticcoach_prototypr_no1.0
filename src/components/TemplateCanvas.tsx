/**
 * Template Canvas - Renders synthetic skeleton from template data
 * 
 * Learning Design:
 * - Visual comparison enables observational learning
 * - Side-by-side display supports mirror neuron activation
 * 
 * For PK Mode: Shows "perfect" template execution
 */

import { useRef, useEffect } from 'react';
import type { PoseKeypoint } from '../lib/types';

interface TemplateCanvasProps {
  keypoints: PoseKeypoint[];
  width?: number;
  height?: number;
}

// Skeleton connections (same as CameraView)
const SKELETON_CONNECTIONS = [
  ['nose', 'left_eye'], ['nose', 'right_eye'],
  ['left_eye', 'left_ear'], ['right_eye', 'right_ear'],
  ['nose', 'left_shoulder'], ['nose', 'right_shoulder'],
  ['left_shoulder', 'right_shoulder'],
  ['left_shoulder', 'left_elbow'], ['left_elbow', 'left_wrist'],
  ['right_shoulder', 'right_elbow'], ['right_elbow', 'right_wrist'],
  ['left_shoulder', 'left_hip'], ['right_shoulder', 'right_hip'],
  ['left_hip', 'right_hip'],
  ['left_hip', 'left_knee'], ['left_knee', 'left_ankle'],
  ['right_hip', 'right_knee'], ['right_knee', 'right_ankle']
];

export default function TemplateCanvas({ keypoints, width = 640, height = 480 }: TemplateCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw background gradient (different from live camera)
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#f0f9ff'); // Light blue
    gradient.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // Draw "TEMPLATE" label
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = 'rgba(59, 130, 246, 0.3)'; // Blue with transparency
    ctx.textAlign = 'center';
    ctx.fillText('TEMPLATE', width / 2, 40);
    
    // Convert normalized coordinates to canvas coordinates
    const scaledKeypoints = keypoints.map(kp => ({
      ...kp,
      x: kp.x * width,
      y: kp.y * height
    }));
    
    // Draw skeleton connections
    ctx.strokeStyle = '#3b82f6'; // Blue color for template
    ctx.lineWidth = 3;
    
    SKELETON_CONNECTIONS.forEach(([start, end]) => {
      const startKp = scaledKeypoints.find(kp => kp.name === start);
      const endKp = scaledKeypoints.find(kp => kp.name === end);
      
      if (startKp && endKp && startKp.score > 0.3 && endKp.score > 0.3) {
        ctx.beginPath();
        ctx.moveTo(startKp.x, startKp.y);
        ctx.lineTo(endKp.x, endKp.y);
        ctx.stroke();
      }
    });
    
    // Draw keypoints
    scaledKeypoints.forEach(kp => {
      if (kp.score > 0.3) {
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = '#3b82f6'; // Blue
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
    
  }, [keypoints, width, height]);
  
  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="rounded-lg shadow-lg"
    />
  );
}

