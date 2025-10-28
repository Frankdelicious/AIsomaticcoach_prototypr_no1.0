/**
 * Motion Templates for Movement Alignment
 * 
 * Learning Design:
 * - Templates provide reference sequences for complex movements
 * - Enable temporal alignment (not just static pose comparison)
 * - Support progressive skill development through structured practice
 * 
 * Design Principle #3 (Progressive Scaffolding):
 * Templates can increase in complexity as learner advances
 */

import type { PoseKeypoint } from './types';

/**
 * Represents a single keyframe in a motion template
 * 
 * @param t - Normalized time (0 = start, 1 = end of motion)
 * @param angles - Target joint angles in degrees at this time point
 */
export interface MotionTemplateFrame {
  t: number; // normalized time 0..1
  angles: Record<string, number>; // target joint angles in degrees
}

/**
 * Grasp Bird's Tail (揽雀尾) - Classic Tai Chi sequence
 * 
 * Learning Design:
 * - 6 keyframes over 30 seconds
 * - Smooth, continuous motion
 * - Emphasizes weight shifting and arm coordination
 * 
 * Note: These are placeholder values. In production, would use
 * motion-captured data from expert practitioners.
 * 
 * Design Principle #6 (Safety): All angles represent safe, 
 * biomechanically sound positions
 */
export const graspBirdsTailTemplate: MotionTemplateFrame[] = [
  {
    t: 0.0,
    angles: {
      left_elbow: 140,
      right_elbow: 150,
      left_knee: 165,
      right_knee: 170,
      left_hip: 175,
      right_hip: 175
    }
  },
  {
    t: 0.2,
    angles: {
      left_elbow: 130,
      right_elbow: 145,
      left_knee: 160,
      right_knee: 168,
      left_hip: 172,
      right_hip: 176
    }
  },
  {
    t: 0.4,
    angles: {
      left_elbow: 120,
      right_elbow: 140,
      left_knee: 158,
      right_knee: 166,
      left_hip: 170,
      right_hip: 177
    }
  },
  {
    t: 0.6,
    angles: {
      left_elbow: 125,
      right_elbow: 142,
      left_knee: 162,
      right_knee: 168,
      left_hip: 173,
      right_hip: 176
    }
  },
  {
    t: 0.8,
    angles: {
      left_elbow: 135,
      right_elbow: 148,
      left_knee: 164,
      right_knee: 169,
      left_hip: 174,
      right_hip: 175
    }
  },
  {
    t: 1.0,
    angles: {
      left_elbow: 145,
      right_elbow: 150,
      left_knee: 165,
      right_knee: 170,
      left_hip: 175,
      right_hip: 175
    }
  }
];

/**
 * Template metadata for UI display
 */
export interface MotionTemplate {
  id: string;
  name: string;
  description: string;
  duration: number; // seconds
  frames: MotionTemplateFrame[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

/**
 * Available motion templates
 * Design Principle #3 (Progressive Scaffolding): 
 * Can expand library with increasing difficulty
 */
export const motionTemplates: MotionTemplate[] = [
  {
    id: 'grasp-birds-tail',
    name: "Grasp Bird's Tail",
    description: 'Classic Tai Chi sequence emphasizing flow and balance',
    duration: 30, // seconds
    frames: graspBirdsTailTemplate,
    difficulty: 'beginner'
  }
];

/**
 * Get template by ID
 */
export function getTemplate(id: string): MotionTemplate | undefined {
  return motionTemplates.find(t => t.id === id);
}

/**
 * Generate synthetic keypoint coordinates from joint angles
 * 
 * This creates a simple kinematic chain for template playback visualization
 * Uses forward kinematics to position joints based on angles
 * 
 * For PK Mode: Allows rendering template as a skeleton for comparison
 * 
 * @param angles - Joint angles in degrees
 * @returns Array of keypoints with x, y coordinates (normalized 0-1)
 */
function generateKeypointsFromAngles(angles: Record<string, number>): PoseKeypoint[] {
  // Center of canvas (normalized coordinates)
  const centerX = 0.5;
  const centerY = 0.5;
  
  // Segment lengths (normalized, relative to canvas)
  const torsoLength = 0.15;
  const upperArmLength = 0.1;
  const forearmLength = 0.1;
  const thighLength = 0.12;
  const shinLength = 0.12;
  
  // Start from center (hips)
  const hipY = centerY;
  const leftHipX = centerX - 0.05;
  const rightHipX = centerX + 0.05;
  
  // Shoulders (above hips)
  const shoulderY = hipY - torsoLength;
  const leftShoulderX = centerX - 0.08;
  const rightShoulderX = centerX + 0.08;
  
  // Nose (head)
  const noseX = centerX;
  const noseY = shoulderY - 0.08;
  
  // Left arm (using left_elbow angle)
  const leftElbowAngleRad = ((angles.left_elbow || 140) - 90) * Math.PI / 180;
  const leftElbowX = leftShoulderX + upperArmLength * Math.cos(leftElbowAngleRad);
  const leftElbowY = shoulderY + upperArmLength * Math.sin(leftElbowAngleRad);
  
  const leftWristX = leftElbowX + forearmLength * Math.cos(leftElbowAngleRad + 0.3);
  const leftWristY = leftElbowY + forearmLength * Math.sin(leftElbowAngleRad + 0.3);
  
  // Right arm (using right_elbow angle)
  const rightElbowAngleRad = ((angles.right_elbow || 150) - 90) * Math.PI / 180;
  const rightElbowX = rightShoulderX + upperArmLength * Math.cos(Math.PI - rightElbowAngleRad);
  const rightElbowY = shoulderY + upperArmLength * Math.sin(Math.PI - rightElbowAngleRad);
  
  const rightWristX = rightElbowX + forearmLength * Math.cos(Math.PI - rightElbowAngleRad - 0.3);
  const rightWristY = rightElbowY + forearmLength * Math.sin(Math.PI - rightElbowAngleRad - 0.3);
  
  // Left leg (using left_knee angle)
  const leftKneeAngleRad = ((angles.left_knee || 165) - 90) * Math.PI / 180;
  const leftKneeX = leftHipX + thighLength * Math.cos(Math.PI / 2 + leftKneeAngleRad * 0.1);
  const leftKneeY = hipY + thighLength * Math.sin(Math.PI / 2 + leftKneeAngleRad * 0.1);
  
  const leftAnkleX = leftKneeX + shinLength * Math.cos(Math.PI / 2 + leftKneeAngleRad * 0.15);
  const leftAnkleY = leftKneeY + shinLength * Math.sin(Math.PI / 2 + leftKneeAngleRad * 0.15);
  
  // Right leg (using right_knee angle)
  const rightKneeAngleRad = ((angles.right_knee || 170) - 90) * Math.PI / 180;
  const rightKneeX = rightHipX + thighLength * Math.cos(Math.PI / 2 + rightKneeAngleRad * 0.1);
  const rightKneeY = hipY + thighLength * Math.sin(Math.PI / 2 + rightKneeAngleRad * 0.1);
  
  const rightAnkleX = rightKneeX + shinLength * Math.cos(Math.PI / 2 + rightKneeAngleRad * 0.15);
  const rightAnkleY = rightKneeY + shinLength * Math.sin(Math.PI / 2 + rightKneeAngleRad * 0.15);
  
  // Return keypoints in MoveNet order
  return [
    { name: 'nose', x: noseX, y: noseY, score: 1.0 },
    { name: 'left_eye', x: noseX - 0.02, y: noseY - 0.01, score: 1.0 },
    { name: 'right_eye', x: noseX + 0.02, y: noseY - 0.01, score: 1.0 },
    { name: 'left_ear', x: noseX - 0.03, y: noseY, score: 1.0 },
    { name: 'right_ear', x: noseX + 0.03, y: noseY, score: 1.0 },
    { name: 'left_shoulder', x: leftShoulderX, y: shoulderY, score: 1.0 },
    { name: 'right_shoulder', x: rightShoulderX, y: shoulderY, score: 1.0 },
    { name: 'left_elbow', x: leftElbowX, y: leftElbowY, score: 1.0 },
    { name: 'right_elbow', x: rightElbowX, y: rightElbowY, score: 1.0 },
    { name: 'left_wrist', x: leftWristX, y: leftWristY, score: 1.0 },
    { name: 'right_wrist', x: rightWristX, y: rightWristY, score: 1.0 },
    { name: 'left_hip', x: leftHipX, y: hipY, score: 1.0 },
    { name: 'right_hip', x: rightHipX, y: hipY, score: 1.0 },
    { name: 'left_knee', x: leftKneeX, y: leftKneeY, score: 1.0 },
    { name: 'right_knee', x: rightKneeX, y: rightKneeY, score: 1.0 },
    { name: 'left_ankle', x: leftAnkleX, y: leftAnkleY, score: 1.0 },
    { name: 'right_ankle', x: rightAnkleX, y: rightAnkleY, score: 1.0 }
  ];
}

/**
 * Get interpolated pose (keypoint coordinates) at time t
 * 
 * For PK mode template playback visualization
 * 
 * Learning Design: Visual comparison enables observational learning
 * 
 * @param t - Normalized time 0..1
 * @param template - Motion template
 * @returns PoseKeypoint array for drawing skeleton
 */
export function getInterpolatedPose(
  t: number,
  template: MotionTemplateFrame[] = graspBirdsTailTemplate
): PoseKeypoint[] {
  // Clamp t to valid range
  const clampedT = Math.max(0, Math.min(1, t));
  
  // Find surrounding keyframes
  let lowerFrame = template[0];
  let upperFrame = template[template.length - 1];
  
  for (let i = 0; i < template.length - 1; i++) {
    if (clampedT >= template[i].t && clampedT <= template[i + 1].t) {
      lowerFrame = template[i];
      upperFrame = template[i + 1];
      break;
    }
  }
  
  // Interpolate angles
  const interpolatedAngles: Record<string, number> = {};
  
  if (lowerFrame === upperFrame) {
    // Exactly on a keyframe
    Object.assign(interpolatedAngles, lowerFrame.angles);
  } else {
    // Linear interpolation
    const alpha = (clampedT - lowerFrame.t) / (upperFrame.t - lowerFrame.t);
    
    const jointNames = new Set([
      ...Object.keys(lowerFrame.angles),
      ...Object.keys(upperFrame.angles)
    ]);
    
    jointNames.forEach(joint => {
      const lower = lowerFrame.angles[joint] ?? 0;
      const upper = upperFrame.angles[joint] ?? 0;
      interpolatedAngles[joint] = lower + alpha * (upper - lower);
    });
  }
  
  // Generate keypoints from interpolated angles
  return generateKeypointsFromAngles(interpolatedAngles);
}
