/**
 * Type definitions for the AI Somatic Practice app
 * 
 * Learning Design: Type safety reduces cognitive load by catching errors early
 */

export interface Score {
  label: string;
  value: number;
  description: string;
  icon: string;
}

/**
 * Represents a single keypoint detected by the pose model
 * Learning Design: Structured data enables precise feedback on body position
 */
export interface PoseKeypoint {
  name: string;
  x: number;
  y: number;
  score: number;
}

/**
 * Represents a complete pose frame with all keypoints
 * Learning Design: Timestamped frames enable fluency analysis over time
 */
export interface PoseFrame {
  keypoints: PoseKeypoint[];
  timestamp: number;
}

