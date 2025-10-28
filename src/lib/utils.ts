/**
 * Utility functions for the app
 * 
 * Learning Design Connections:
 * - Accuracy metrics → Procedural knowledge formation
 * - Fluency metrics → Cognitive load & automaticity
 * - Stability metrics → Safety and mindful control
 */

import type { PoseFrame, PoseKeypoint } from './types';
import type { MotionTemplateFrame } from './templates';

/**
 * Temporary template pose for comparison
 * Learning Design: Static baseline enables immediate feedback before full pose library
 * 
 * Design Principle #6 (Safety): These angles represent safe, neutral positions
 */
export const basePose = {
  left_elbow: 145,
  right_elbow: 150,
  left_knee: 165,
  right_knee: 170,
  left_hip: 175,
  right_hip: 175,
};

/**
 * MoveNet keypoint name mapping (for reference)
 * Currently using name-based lookup instead of index-based
 */
// const KEYPOINT_NAMES = {
//   nose: 0,
//   left_eye: 1,
//   right_eye: 2,
//   left_ear: 3,
//   right_ear: 4,
//   left_shoulder: 5,
//   right_shoulder: 6,
//   left_elbow: 7,
//   right_elbow: 8,
//   left_wrist: 9,
//   right_wrist: 10,
//   left_hip: 11,
//   right_hip: 12,
//   left_knee: 13,
//   right_knee: 14,
//   left_ankle: 15,
//   right_ankle: 16,
// };

/**
 * Get keypoint by name from frame
 * Design Principle #6 (Safety): Only returns keypoints with sufficient confidence
 */
function getKeypoint(frame: PoseFrame, name: string): PoseKeypoint | null {
  const kp = frame.keypoints.find(k => k.name === name);
  if (!kp || kp.score < 0.5) return null; // Safety: skip low-confidence keypoints
  return kp;
}

/**
 * Calculate angle between three points (in degrees)
 * Returns angle at point B formed by points A-B-C
 * 
 * Learning Design: Precise angle measurement enables accurate feedback
 * Range: 0-180 degrees (consistent, interpretable)
 */
function calculateAngle(a: PoseKeypoint, b: PoseKeypoint, c: PoseKeypoint): number {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs(radians * 180.0 / Math.PI);
  
  // Normalize to 0-180 range
  if (angle > 180) {
    angle = 360 - angle;
  }
  
  return angle;
}

/**
 * Compute joint angles for a pose frame
 * 
 * Learning Design: Structured angle data enables:
 * - Accuracy scoring (compare to template)
 * - One-point feedback (identify worst joint)
 * - Safety checks (detect dangerous angles)
 * 
 * Design Principle #2 (One-point feedback): Returns all angles so we can identify
 * the single most important correction needed
 */
export function computeJointAngles(frame: PoseFrame): Record<string, number> {
  const angles: Record<string, number> = {};
  
  // Left elbow: shoulder → elbow → wrist
  const leftShoulder = getKeypoint(frame, 'left_shoulder');
  const leftElbow = getKeypoint(frame, 'left_elbow');
  const leftWrist = getKeypoint(frame, 'left_wrist');
  
  if (leftShoulder && leftElbow && leftWrist) {
    angles.left_elbow = calculateAngle(leftShoulder, leftElbow, leftWrist);
  }
  
  // Right elbow: shoulder → elbow → wrist
  const rightShoulder = getKeypoint(frame, 'right_shoulder');
  const rightElbow = getKeypoint(frame, 'right_elbow');
  const rightWrist = getKeypoint(frame, 'right_wrist');
  
  if (rightShoulder && rightElbow && rightWrist) {
    angles.right_elbow = calculateAngle(rightShoulder, rightElbow, rightWrist);
  }
  
  // Left knee: hip → knee → ankle
  const leftHip = getKeypoint(frame, 'left_hip');
  const leftKnee = getKeypoint(frame, 'left_knee');
  const leftAnkle = getKeypoint(frame, 'left_ankle');
  
  if (leftHip && leftKnee && leftAnkle) {
    angles.left_knee = calculateAngle(leftHip, leftKnee, leftAnkle);
  }
  
  // Right knee: hip → knee → ankle
  const rightHip = getKeypoint(frame, 'right_hip');
  const rightKnee = getKeypoint(frame, 'right_knee');
  const rightAnkle = getKeypoint(frame, 'right_ankle');
  
  if (rightHip && rightKnee && rightAnkle) {
    angles.right_knee = calculateAngle(rightHip, rightKnee, rightAnkle);
  }
  
  // Left hip: shoulder → hip → knee
  if (leftShoulder && leftHip && leftKnee) {
    angles.left_hip = calculateAngle(leftShoulder, leftHip, leftKnee);
  }
  
  // Right hip: shoulder → hip → knee
  if (rightShoulder && rightHip && rightKnee) {
    angles.right_hip = calculateAngle(rightShoulder, rightHip, rightKnee);
  }
  
  return angles;
}

/**
 * Calculate moving average for smoothing noisy data
 * 
 * Learning Design (Fluency): Smoothing reveals true movement patterns,
 * filtering out sensor noise that would confuse learners
 */
export function movingAverage(arr: number[], k: number): number[] {
  if (arr.length === 0 || k <= 0) return arr;
  
  const result: number[] = [];
  const windowSize = Math.min(k, arr.length);
  
  for (let i = 0; i < arr.length; i++) {
    const start = Math.max(0, i - Math.floor(windowSize / 2));
    const end = Math.min(arr.length, start + windowSize);
    const window = arr.slice(start, end);
    const avg = window.reduce((sum, val) => sum + val, 0) / window.length;
    result.push(avg);
  }
  
  return result;
}

/**
 * Calculate jerk score (change in acceleration)
 * Lower jerk = smoother movement = higher fluency
 * 
 * Learning Design (Fluency → Automaticity):
 * - Smooth movements indicate skill acquisition
 * - Jerky movements suggest cognitive overload
 * - Tracks progression from conscious to automatic control
 * 
 * Returns: 0-100 score (higher = smoother)
 */
export function jerkScore(velocitySeries: number[]): number {
  if (velocitySeries.length < 3) return 100; // Not enough data, assume smooth
  
  // Calculate acceleration (change in velocity)
  const accelerations: number[] = [];
  for (let i = 1; i < velocitySeries.length; i++) {
    accelerations.push(velocitySeries[i] - velocitySeries[i - 1]);
  }
  
  // Calculate jerk (change in acceleration)
  let totalJerk = 0;
  for (let i = 1; i < accelerations.length; i++) {
    const jerk = Math.abs(accelerations[i] - accelerations[i - 1]);
    totalJerk += jerk;
  }
  
  const avgJerk = totalJerk / (accelerations.length - 1);
  
  // Convert to 0-100 score (lower jerk = higher score)
  // Typical jerk values range from 0-50, so we normalize
  const normalizedJerk = Math.min(avgJerk / 50, 1);
  const score = (1 - normalizedJerk) * 100;
  
  return clamp(score, 0, 100);
}

/**
 * Calculate stability score based on hip position variance
 * 
 * Learning Design (Stability → Safety & Mindful Control):
 * - Stable posture indicates proper muscle engagement
 * - Excessive sway may indicate fatigue or incorrect form
 * - Promotes body awareness and injury prevention
 * 
 * Design Principle #6 (Safety): Stability is a key injury prevention metric
 * 
 * @param hipXSeries - Series of horizontal hip positions
 * @param baseWidth - Typical shoulder width for normalization
 * @returns 0-100 score (higher = more stable)
 */
export function stabilityScore(hipXSeries: number[], baseWidth: number): number {
  if (hipXSeries.length < 2) return 100; // Not enough data, assume stable
  
  // Calculate standard deviation of hip positions
  const mean = hipXSeries.reduce((sum, val) => sum + val, 0) / hipXSeries.length;
  const variance = hipXSeries.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / hipXSeries.length;
  const stdDev = Math.sqrt(variance);
  
  // Normalize by base width (sway relative to body size)
  const normalizedSway = stdDev / baseWidth;
  
  // Convert to 0-100 score (less sway = higher score)
  // Typical normalized sway: 0-0.2 (0 = perfectly stable, 0.2 = very unstable)
  const score = (1 - Math.min(normalizedSway / 0.2, 1)) * 100;
  
  return clamp(score, 0, 100);
}

/**
 * Calculate accuracy score by comparing current angles to template
 * 
 * Learning Design (Accuracy → Procedural Knowledge Formation):
 * - Immediate comparison to correct form
 * - Quantifies "how close am I to the target?"
 * - Enables progressive improvement tracking
 * 
 * Design Principle #2 (One-point feedback): This score helps identify
 * which joint needs the most correction
 * 
 * @param currentAngles - Current joint angles
 * @param templateAngles - Target joint angles
 * @returns 0-100 score (higher = more accurate)
 */
export function accuracyScore(
  currentAngles: Record<string, number>,
  templateAngles: Record<string, number> = basePose
): number {
  const jointNames = Object.keys(templateAngles);
  const errors: number[] = [];
  
  for (const joint of jointNames) {
    if (currentAngles[joint] !== undefined) {
      const error = Math.abs(currentAngles[joint] - templateAngles[joint]);
      errors.push(error);
    }
  }
  
  if (errors.length === 0) return 0; // No valid joints detected
  
  // Calculate Mean Absolute Error (MAE)
  const mae = errors.reduce((sum, err) => sum + err, 0) / errors.length;
  
  // Convert to 0-100 score (smaller error = higher score)
  // Typical MAE: 0-30 degrees (0 = perfect, 30 = very different)
  const score = (1 - Math.min(mae / 30, 1)) * 100;
  
  return clamp(score, 0, 100);
}

/**
 * Clamp value between min and max
 * Design Principle #6 (Safety): Prevents NaN and out-of-range values in UI
 */
function clamp(value: number, min: number, max: number): number {
  if (isNaN(value)) return min; // Safety: handle NaN
  return Math.max(min, Math.min(max, value));
}

/**
 * Get color class based on score value
 * Learning Design: Visual feedback through color coding (green = good, amber = ok, red = needs work)
 */
export function getScoreColor(score: number): string {
  if (score >= 85) return 'text-green-600 bg-green-50 border-green-200';
  if (score >= 70) return 'text-blue-600 bg-blue-50 border-blue-200';
  if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
  return 'text-red-600 bg-red-50 border-red-200';
}

/**
 * Format score for display
 */
export function formatScore(score: number): string {
  return Math.round(score).toString();
}

/**
 * Score current angles against a motion template at time t
 * 
 * Learning Design:
 * - Temporal alignment enables learning of dynamic movements (not just static poses)
 * - Identifies single worst deviation for one-point feedback
 * 
 * Design Principle #2 (One-point Feedback):
 * Returns only the joint with maximum error, enabling focused correction
 * 
 * Design Principle #3 (Progressive Scaffolding):
 * As learner improves, can increase template complexity or reduce tolerance
 * 
 * @param currentAngles - Current joint angles from pose detection
 * @param t - Normalized time in motion (0 = start, 1 = end)
 * @param template - Motion template to compare against
 * @returns Object with worst joint, error magnitude, and direction
 */
export function scoreAgainstTemplate(
  currentAngles: Record<string, number>,
  t: number,
  template: MotionTemplateFrame[]
): {
  joint: string;
  errorDeg: number;
  targetAngle: number;
  currentAngle: number;
} | null {
  // Handle edge cases
  if (template.length === 0) return null;
  if (Object.keys(currentAngles).length === 0) return null;
  
  // Clamp t to valid range [0, 1]
  const clampedT = Math.max(0, Math.min(1, t));
  
  // Find the two template frames that bracket the current time
  let lowerFrame: MotionTemplateFrame | null = null;
  let upperFrame: MotionTemplateFrame | null = null;
  
  for (let i = 0; i < template.length; i++) {
    if (template[i].t <= clampedT) {
      lowerFrame = template[i];
    }
    if (template[i].t >= clampedT && !upperFrame) {
      upperFrame = template[i];
      break;
    }
  }
  
  // Handle boundary cases
  if (!lowerFrame) lowerFrame = template[0];
  if (!upperFrame) upperFrame = template[template.length - 1];
  
  // Interpolate target angles between frames
  let targetAngles: Record<string, number> = {};
  
  if (lowerFrame === upperFrame) {
    // Exactly on a keyframe
    targetAngles = { ...lowerFrame.angles };
  } else {
    // Interpolate between frames
    const alpha = (clampedT - lowerFrame.t) / (upperFrame.t - lowerFrame.t);
    
    // Get all joint names from both frames
    const jointNames = new Set([
      ...Object.keys(lowerFrame.angles),
      ...Object.keys(upperFrame.angles)
    ]);
    
    for (const joint of jointNames) {
      const lower = lowerFrame.angles[joint] ?? 0;
      const upper = upperFrame.angles[joint] ?? 0;
      targetAngles[joint] = lower + alpha * (upper - lower);
    }
  }
  
  // Calculate error for each joint
  const errors: Array<{
    joint: string;
    errorDeg: number;
    targetAngle: number;
    currentAngle: number;
  }> = [];
  
  for (const joint of Object.keys(targetAngles)) {
    if (currentAngles[joint] !== undefined) {
      const target = targetAngles[joint];
      const current = currentAngles[joint];
      const error = current - target; // Signed error (+ means too large, - means too small)
      
      errors.push({
        joint,
        errorDeg: error,
        targetAngle: target,
        currentAngle: current
      });
    }
  }
  
  if (errors.length === 0) return null;
  
  // Find joint with maximum absolute error
  // Design Principle #2: Focus on the single worst deviation
  const worstJoint = errors.reduce((worst, current) => 
    Math.abs(current.errorDeg) > Math.abs(worst.errorDeg) ? current : worst
  );
  
  return worstJoint;
}

/**
 * Generate human-readable feedback cue from template scoring
 * 
 * Learning Design:
 * - Concise language reduces cognitive load
 * - Directional cues are actionable ("raise" vs "your angle is wrong")
 * - Magnitude provides calibration ("a little" vs "significantly")
 * 
 * Design Principle #2 (One-point Feedback):
 * Single, clear instruction that learner can immediately act on
 * 
 * @param result - Result from scoreAgainstTemplate
 * @returns Human-readable feedback string
 */
export function generateFeedbackCue(result: {
  joint: string;
  errorDeg: number;
  targetAngle: number;
  currentAngle: number;
} | null): {
  message: string;
  severity: 'low' | 'medium' | 'high';
} | null {
  if (!result) return null;
  
  const { joint, errorDeg } = result;
  const absError = Math.abs(errorDeg);
  
  // Determine severity for color coding
  // Design Principle #6 (Safety): Large deviations may indicate injury risk
  let severity: 'low' | 'medium' | 'high';
  if (absError <= 5) severity = 'low';
  else if (absError <= 10) severity = 'medium';
  else severity = 'high';
  
  // Skip very small errors (< 3 degrees) to avoid over-correction
  if (absError < 3) return null;
  
  // Map joint names to human-readable terms
  const jointLabels: Record<string, string> = {
    left_elbow: 'left elbow',
    right_elbow: 'right elbow',
    left_knee: 'left knee',
    right_knee: 'right knee',
    left_hip: 'left hip',
    right_hip: 'right hip'
  };
  
  const jointLabel = jointLabels[joint] || joint;
  
  // Generate directional instruction
  // Positive error = angle too large = need to bend more
  // Negative error = angle too small = need to straighten more
  let action: string;
  if (joint.includes('elbow') || joint.includes('knee')) {
    if (errorDeg > 0) {
      action = 'Bend your';
    } else {
      action = 'Straighten your';
    }
  } else if (joint.includes('hip')) {
    if (errorDeg > 0) {
      action = 'Tilt your';
    } else {
      action = 'Align your';
    }
  } else {
    action = 'Adjust your';
  }
  
  // Add magnitude qualifier
  let magnitude: string;
  if (absError < 5) {
    magnitude = 'slightly';
  } else if (absError < 10) {
    magnitude = 'a bit more';
  } else {
    magnitude = 'more';
  }
  
  // Construct concise message (< 10 words)
  const message = `${action} ${jointLabel} ${magnitude}`;
  
  return { message, severity };
}

