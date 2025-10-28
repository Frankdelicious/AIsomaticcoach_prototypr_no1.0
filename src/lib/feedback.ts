/**
 * Voice Feedback System
 * 
 * Learning Design:
 * - Multimodal feedback (visual + auditory) reinforces learning
 * - Rate limiting prevents cognitive overload
 * - Priority system ensures safety-critical cues are heard
 * 
 * Design Principle #2 (One-point Feedback):
 * Only one voice cue at a time, synchronized with visual HUD
 * 
 * Design Principle #6 (Safety):
 * Risk-level cues get priority and faster delivery
 */

export type Severity = 'info' | 'warn' | 'risk';

export interface Cue {
  joint: string;             // e.g., "left_elbow"
  delta: number;             // e.g., +8 (degrees)
  severity: Severity;        // risk > warn > info
  text: string;              // final human-friendly cue
}

/**
 * Default cooldown settings
 * Design Principle #2: Rate limiting prevents information overload
 */
const DEFAULT_BASE_COOLDOWN_MS = 2500; // ~0.4 Hz
const DEFAULT_RISK_PRIORITY_MS = 1200; // Risk cues can speak sooner

/**
 * Web Speech API singleton
 */
let speechSynthesis: SpeechSynthesis | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;

/**
 * Initialize speech synthesis
 */
function initSpeech(): SpeechSynthesis | null {
  if (speechSynthesis) return speechSynthesis;
  
  if ('speechSynthesis' in window) {
    speechSynthesis = window.speechSynthesis;
    return speechSynthesis;
  }
  
  console.warn('⚠️ Web Speech API not available');
  return null;
}

/**
 * Format joint + delta into concise human-readable cue
 * 
 * Learning Design: Concise, directional language reduces cognitive load
 * Design Principle #2: Clear, actionable instructions (< 10 words)
 * 
 * @param joint - Joint identifier (e.g., "left_elbow")
 * @param delta - Angle error in degrees (+ = too large, - = too small)
 * @param locale - Language for cue
 * @returns Human-friendly instruction
 */
export function formatCue(
  joint: string, 
  delta: number, 
  locale: 'en' | 'zh' = 'zh'
): string {
  const absDelta = Math.abs(delta);
  const roundedDelta = Math.round(absDelta);
  
  // Joint name mapping
  const jointNames: Record<string, { zh: string; en: string }> = {
    left_elbow: { zh: '左肘', en: 'left elbow' },
    right_elbow: { zh: '右肘', en: 'right elbow' },
    left_knee: { zh: '左膝', en: 'left knee' },
    right_knee: { zh: '右膝', en: 'right knee' },
    left_hip: { zh: '左髋', en: 'left hip' },
    right_hip: { zh: '右髋', en: 'right hip' },
  };
  
  const jointName = jointNames[joint]?.[locale] || joint;
  
  if (locale === 'zh') {
    // Chinese format: "左肘再抬8度" or "右膝再弯5度"
    if (joint.includes('elbow') || joint.includes('knee')) {
      if (delta > 0) {
        return `${jointName}再弯${roundedDelta}度`;
      } else {
        return `${jointName}再伸${roundedDelta}度`;
      }
    } else if (joint.includes('hip')) {
      if (delta > 0) {
        return `${jointName}再倾${roundedDelta}度`;
      } else {
        return `${jointName}再正${roundedDelta}度`;
      }
    }
    return `调整${jointName}${roundedDelta}度`;
  } else {
    // English format: "Raise left elbow 8 degrees" or "Bend right knee 5 degrees"
    if (joint.includes('elbow') || joint.includes('knee')) {
      const action = delta > 0 ? 'Bend' : 'Straighten';
      return `${action} ${jointName} ${roundedDelta} degrees`;
    } else if (joint.includes('hip')) {
      const action = delta > 0 ? 'Tilt' : 'Align';
      return `${action} ${jointName} ${roundedDelta} degrees`;
    }
    return `Adjust ${jointName} ${roundedDelta} degrees`;
  }
}

/**
 * Determine if we should speak now based on cooldowns and priority
 * 
 * Learning Design: Intelligent rate limiting prevents cognitive overload
 * Design Principle #6 (Safety): Risk cues get priority
 * 
 * @param lastSpokenAt - Timestamp of last speech (null if never spoken)
 * @param severity - Current cue severity
 * @param now - Current timestamp
 * @param opts - Optional cooldown overrides
 * @returns true if should speak now
 */
export function shouldSpeak(
  lastSpokenAt: number | null,
  severity: Severity,
  now: number,
  opts?: { baseCooldownMs?: number; riskPriorityMs?: number }
): boolean {
  const baseCooldown = opts?.baseCooldownMs ?? DEFAULT_BASE_COOLDOWN_MS;
  const riskPriority = opts?.riskPriorityMs ?? DEFAULT_RISK_PRIORITY_MS;
  
  // First time speaking
  if (lastSpokenAt === null) return true;
  
  const elapsed = now - lastSpokenAt;
  
  // Risk cues can interrupt sooner
  // Design Principle #6: Safety-critical feedback gets priority
  if (severity === 'risk') {
    return elapsed >= riskPriority;
  }
  
  // Normal cooldown for warn/info
  return elapsed >= baseCooldown;
}

/**
 * Speak text using Web Speech API
 * 
 * Learning Design: Multimodal feedback (auditory + visual) enhances retention
 * Design Principle #2: Single utterance at a time (cancels previous)
 * 
 * @param text - Text to speak
 * @param locale - Language code
 */
export function speak(text: string, locale: 'en' | 'zh' = 'zh'): void {
  const synth = initSpeech();
  if (!synth) return; // Graceful degradation
  
  // Cancel any ongoing speech
  // Design Principle #2: Only one cue at a time
  if (currentUtterance && synth.speaking) {
    synth.cancel();
  }
  
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Set language
  utterance.lang = locale === 'zh' ? 'zh-CN' : 'en-US';
  
  // Voice parameters
  utterance.rate = 0.9;  // Slightly slower for clarity
  utterance.pitch = 1.0;
  utterance.volume = 0.8;
  
  // Error handling
  utterance.onerror = (event) => {
    console.warn('Speech synthesis error:', event.error);
  };
  
  utterance.onend = () => {
    currentUtterance = null;
  };
  
  currentUtterance = utterance;
  synth.speak(utterance);
  
  console.log('🔊 Speaking:', text);
}

/**
 * Classify severity based on joint and error magnitude
 * 
 * Design Principle #6 (Safety): Detect potentially dangerous positions
 * 
 * @param joint - Joint identifier
 * @param delta - Angle error
 * @param currentAngle - Current joint angle
 * @returns Severity level
 */
export function classifySeverity(
  joint: string,
  delta: number,
  currentAngle: number
): Severity {
  const absDelta = Math.abs(delta);
  
  // Safety checks for specific joints
  // Design Principle #6: Prevent injury-risk positions
  
  // Knee valgus (knee angle too small, < 90°) is risky
  if (joint.includes('knee') && currentAngle < 90) {
    return 'risk';
  }
  
  // Excessive spine flexion (hip angle too small, < 120°) is risky
  if (joint.includes('hip') && currentAngle < 120) {
    return 'risk';
  }
  
  // Large deviations (>15°) are concerning
  if (absDelta > 15) {
    return 'warn';
  }
  
  // Medium deviations (>8°) are noteworthy
  if (absDelta > 8) {
    return 'warn';
  }
  
  // Small deviations are just info
  return 'info';
}

/**
 * Stop all speech (for cleanup)
 */
export function stopSpeaking(): void {
  const synth = initSpeech();
  if (synth && synth.speaking) {
    synth.cancel();
  }
  currentUtterance = null;
}

