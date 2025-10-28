/**
 * Main App Component
 * 
 * Learning Design: Two-column layout separates input (camera) from feedback (scores)
 * - Left: Camera view (where learner sees themselves)
 * - Right: Score cards (immediate feedback on performance)
 * - Responsive: Stacks vertically on mobile to maintain usability
 * 
 * Step 3: Dynamic scoring based on real-time pose analysis
 * - Accuracy: Procedural knowledge formation
 * - Fluency: Cognitive load & automaticity
 * - Stability: Safety and mindful control
 */

import { useRef, useState } from 'react';
import CameraView from './components/CameraView';
import ScoreBadge from './components/ScoreBadge';
import PKMode from './components/PKMode';
import type { Score, PoseFrame } from './lib/types';
import { 
  computeJointAngles, 
  accuracyScore, 
  jerkScore, 
  stabilityScore,
  movingAverage,
  scoreAgainstTemplate
} from './lib/utils';
import { graspBirdsTailTemplate } from './lib/templates';
import { 
  speak, 
  shouldSpeak, 
  formatCue, 
  classifySeverity, 
  stopSpeaking
} from './lib/feedback';
import SummaryCard from './components/SummaryCard';

/**
 * Sliding window configuration
 * 60 frames ≈ 2 seconds at 30 FPS
 * Provides enough history for fluency and stability analysis
 */
const WINDOW_SIZE = 60;
const SCORE_UPDATE_INTERVAL = 500; // Update UI every 500ms (2 Hz)

/**
 * Feedback configuration
 * Design Principle #2 (One-point Feedback): 
 * Limit frequency to avoid overwhelming learner
 */
const FEEDBACK_INTERVAL = 2500; // Show new feedback every 2.5 seconds (0.4 Hz)
const SESSION_DURATION = 30; // seconds

function App() {
  // Sliding window of recent frames
  const frameWindowRef = useRef<PoseFrame[]>([]);
  
  // Time series for fluency and stability calculations
  const hipXSeriesRef = useRef<number[]>([]);
  const velocitySeriesRef = useRef<number[]>([]);
  
  // Last update time for score display
  const lastScoreUpdateRef = useRef<number>(0);
  const lastLogTimeRef = useRef<number>(0);
  
  // Session timing for template alignment
  // Design Principle #3 (Progressive Scaffolding): 
  // Tracks progress through structured movement sequence
  const sessionStartRef = useRef<number>(0);
  const lastFeedbackTimeRef = useRef<number>(0);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionTime, setSessionTime] = useState(0); // elapsed seconds
  
  // Current feedback cue
  // Design Principle #2 (One-point Feedback): Only one cue at a time
  const [currentFeedback, setCurrentFeedback] = useState<{
    message: string;
    severity: 'low' | 'medium' | 'high';
  } | null>(null);
  
  // Voice feedback state
  const lastSpokenTimeRef = useRef<number | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [locale, setLocale] = useState<'en' | 'zh'>('zh');
  
  // Session metrics aggregation
  const sessionMetricsRef = useRef<{
    accuracyScores: number[];
    fluencyScores: number[];
    stabilityScores: number[];
    jointErrors: Map<string, number[]>; // joint -> array of errors
    bestFrameScore: number;
    bestFrameImage: string | null;
  }>({
    accuracyScores: [],
    fluencyScores: [],
    stabilityScores: [],
    jointErrors: new Map(),
    bestFrameScore: 0,
    bestFrameImage: null
  });
  
  // Summary state
  const [showSummary, setShowSummary] = useState(false);
  const [summaryData, setSummaryData] = useState<any>(null);
  
  // Tab routing
  const [activeTab, setActiveTab] = useState<'practice' | 'pk'>('practice');
  
  // Dynamic scores (updated ~2 Hz)
  const [scores, setScores] = useState<Score[]>([
    {
      label: 'Accuracy',
      value: 0,
      description: 'How closely your pose matches the target',
      icon: '🎯'
    },
    {
      label: 'Fluency',
      value: 0,
      description: 'Smoothness and continuity of movement',
      icon: '🌊'
    },
    {
      label: 'Stability',
      value: 0,
      description: 'Balance and steadiness in holding pose',
      icon: '⚖️'
    }
  ]);

  /**
   * Start practice session
   * Design Principle #3 (Progressive Scaffolding):
   * Structured 30s session provides temporal context for movement learning
   */
  const startSession = () => {
    sessionStartRef.current = Date.now();
    setIsSessionActive(true);
    setSessionTime(0);
    setCurrentFeedback(null);
    setShowSummary(false);
    
    // Reset session metrics
    sessionMetricsRef.current = {
      accuracyScores: [],
      fluencyScores: [],
      stabilityScores: [],
      jointErrors: new Map(),
      bestFrameScore: 0,
      bestFrameImage: null
    };
    
    // Reset voice cooldown
    lastSpokenTimeRef.current = null;
  };
  
  /**
   * Stop practice session and show summary
   * Design Principle #4 (Embodied Reflection):
   * Post-session reflection supports metacognition
   */
  const stopSession = () => {
    setIsSessionActive(false);
    setCurrentFeedback(null);
    stopSpeaking(); // Cancel any ongoing speech
    
    // Generate summary
    generateSummary();
  };
  
  /**
   * Restart session (clean reset)
   */
  const restartSession = () => {
    // Clear all state
    frameWindowRef.current = [];
    hipXSeriesRef.current = [];
    velocitySeriesRef.current = [];
    lastScoreUpdateRef.current = 0;
    lastLogTimeRef.current = 0;
    lastFeedbackTimeRef.current = 0;
    lastSpokenTimeRef.current = null;
    
    setShowSummary(false);
    setSummaryData(null);
    
    // Start fresh session
    startSession();
  };
  
  /**
   * Handle incoming pose frames from camera
   * 
   * Learning Design: Real-time data processing enables immediate feedback
   * Design Principle #2 (One-point feedback): Scores help identify priority corrections
   * Design Principle #6 (Safety): Missing keypoints handled gracefully
   */
  const handlePose = (frame: PoseFrame) => {
    const now = Date.now();
    
    // Update session timer if active
    if (isSessionActive && sessionStartRef.current > 0) {
      const elapsed = (now - sessionStartRef.current) / 1000; // seconds
      setSessionTime(elapsed);
      
      // Auto-stop after 30 seconds
      if (elapsed >= SESSION_DURATION) {
        stopSession();
      }
    }
    
    // Add frame to sliding window
    frameWindowRef.current.push(frame);
    if (frameWindowRef.current.length > WINDOW_SIZE) {
      frameWindowRef.current.shift(); // Remove oldest frame
    }
    
    // Extract hip position for stability tracking
    // Design Principle #6 (Safety): Stability monitoring prevents falls
    const leftHip = frame.keypoints.find(kp => kp.name === 'left_hip');
    const rightHip = frame.keypoints.find(kp => kp.name === 'right_hip');
    
    if (leftHip && rightHip && leftHip.score > 0.5 && rightHip.score > 0.5) {
      const centerHipX = (leftHip.x + rightHip.x) / 2;
      hipXSeriesRef.current.push(centerHipX);
      
      if (hipXSeriesRef.current.length > WINDOW_SIZE) {
        hipXSeriesRef.current.shift();
      }
    }
    
    // Calculate velocity for fluency tracking
    // Learning Design (Fluency): Tracks progression to automaticity
    if (frameWindowRef.current.length >= 2) {
      const prevFrame = frameWindowRef.current[frameWindowRef.current.length - 2];
      const currFrame = frameWindowRef.current[frameWindowRef.current.length - 1];
      
      // Use nose position as proxy for overall body movement
      const prevNose = prevFrame.keypoints.find(kp => kp.name === 'nose');
      const currNose = currFrame.keypoints.find(kp => kp.name === 'nose');
      
      if (prevNose && currNose && prevNose.score > 0.5 && currNose.score > 0.5) {
        const dx = currNose.x - prevNose.x;
        const dy = currNose.y - prevNose.y;
        const velocity = Math.sqrt(dx * dx + dy * dy);
        
        velocitySeriesRef.current.push(velocity);
        
        if (velocitySeriesRef.current.length > WINDOW_SIZE) {
          velocitySeriesRef.current.shift();
        }
      }
    }
    
    // Update scores at ~2 Hz (not every frame, to reduce UI jitter)
    if (now - lastScoreUpdateRef.current >= SCORE_UPDATE_INTERVAL) {
      updateScores();
      lastScoreUpdateRef.current = now;
    }
    
    // Generate template-based feedback if session is active
    // Design Principle #2 (One-point Feedback): Max 1 message every 2-3 seconds
    if (isSessionActive && now - lastFeedbackTimeRef.current >= FEEDBACK_INTERVAL) {
      generateTemplateFeedback(frame);
      lastFeedbackTimeRef.current = now;
    }
    
    // Log to console every 500ms (for debugging)
    if (now - lastLogTimeRef.current >= 500) {
      const angles = computeJointAngles(frame);
      console.log('📊 PoseFrame + Angles:', {
        timestamp: frame.timestamp,
        angles: Object.entries(angles).map(([joint, angle]) => 
          `${joint}: ${Math.round(angle)}°`
        ).join(', '),
        windowSize: frameWindowRef.current.length
      });
      lastLogTimeRef.current = now;
    }
  };

  /**
   * Generate feedback based on template alignment
   * 
   * Design Principle #2 (One-point Feedback):
   * Identifies single worst deviation and generates actionable cue
   * 
   * Design Principle #3 (Progressive Scaffolding):
   * Compares to time-aligned template, supporting learning of dynamic sequences
   * 
   * Design Principle #6 (Safety):
   * Priority system ensures safety-critical cues are heard first
   */
  const generateTemplateFeedback = (frame: PoseFrame) => {
    const currentAngles = computeJointAngles(frame);
    
    // Calculate normalized time (0-1) through the 30s session
    const t = Math.min(sessionTime / SESSION_DURATION, 1);
    
    // Score against template
    const result = scoreAgainstTemplate(currentAngles, t, graspBirdsTailTemplate);
    
    if (!result) return;
    
    // Classify severity
    // Design Principle #6: Safety-critical positions get priority
    const severity = classifySeverity(result.joint, result.errorDeg, result.currentAngle);
    
    // Generate human-readable cue
    const cueText = formatCue(result.joint, result.errorDeg, locale);
    
    // Map severity to visual severity
    const visualSeverity = severity === 'risk' ? 'high' : 
                          severity === 'warn' ? 'medium' : 'low';
    
    // Update visual feedback
    setCurrentFeedback({
      message: cueText,
      severity: visualSeverity
    });
    
    // Voice feedback with rate limiting
    // Design Principle #2: Only one voice cue at a time
    if (voiceEnabled && shouldSpeak(lastSpokenTimeRef.current, severity, Date.now())) {
      speak(cueText, locale);
      lastSpokenTimeRef.current = Date.now();
    }
    
    // Track joint errors for summary
    if (!sessionMetricsRef.current.jointErrors.has(result.joint)) {
      sessionMetricsRef.current.jointErrors.set(result.joint, []);
    }
    sessionMetricsRef.current.jointErrors.get(result.joint)!.push(Math.abs(result.errorDeg));
    
    // Log for debugging
    console.log('💬 Feedback:', cueText, `(${result.errorDeg.toFixed(1)}°, ${severity})`);
  };
  
  /**
   * Generate session summary
   * Design Principle #4 (Embodied Reflection):
   * Aggregates metrics and provides structured reflection
   */
  const generateSummary = () => {
    const metrics = sessionMetricsRef.current;
    
    // Calculate averages
    const avgAccuracy = metrics.accuracyScores.length > 0
      ? metrics.accuracyScores.reduce((sum, s) => sum + s, 0) / metrics.accuracyScores.length
      : 0;
    
    const avgFluency = metrics.fluencyScores.length > 0
      ? metrics.fluencyScores.reduce((sum, s) => sum + s, 0) / metrics.fluencyScores.length
      : 0;
    
    const avgStability = metrics.stabilityScores.length > 0
      ? metrics.stabilityScores.reduce((sum, s) => sum + s, 0) / metrics.stabilityScores.length
      : 0;
    
    // Find worst joint (highest mean error)
    let worstJoint = { name: 'left_elbow', meanErrorDeg: 0 };
    let maxMeanError = 0;
    
    metrics.jointErrors.forEach((errors, joint) => {
      if (errors.length > 0) {
        const meanError = errors.reduce((sum, e) => sum + e, 0) / errors.length;
        if (meanError > maxMeanError) {
          maxMeanError = meanError;
          worstJoint = { name: joint, meanErrorDeg: meanError };
        }
      }
    });
    
    // Generate next challenge
    const targetError = 8; // degrees
    const jointNames: Record<string, string> = {
      left_elbow: '左肘',
      right_elbow: '右肘',
      left_knee: '左膝',
      right_knee: '右膝',
      left_hip: '左髋',
      right_hip: '右髋',
    };
    
    const jointName = jointNames[worstJoint.name] || worstJoint.name;
    const nextChallenge = `将${jointName}偏差控制在${targetError}度以内`;
    
    setSummaryData({
      avgAccuracy: Math.round(avgAccuracy),
      avgFluency: Math.round(avgFluency),
      avgStability: Math.round(avgStability),
      worstJoint,
      nextChallenge,
      bestFrameImage: metrics.bestFrameImage,
      duration: SESSION_DURATION
    });
    
    setShowSummary(true);
  };
  
  /**
   * Save session report as JSON
   */
  const saveReport = () => {
    if (!summaryData) return;
    
    const report = {
      timestamp: new Date().toISOString(),
      duration: SESSION_DURATION,
      ...summaryData,
      bestFrameImage: undefined // Exclude large dataURL
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `session-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  /**
   * Update dynamic scores based on sliding window
   * 
   * Learning Design Connections:
   * - Accuracy → Procedural knowledge (am I doing it right?)
   * - Fluency → Automaticity (is my movement smooth?)
   * - Stability → Safety (am I balanced and controlled?)
   */
  const updateScores = () => {
    if (frameWindowRef.current.length === 0) return;
    
    const latestFrame = frameWindowRef.current[frameWindowRef.current.length - 1];
    
    // 1. ACCURACY SCORE
    // Learning Design: Immediate comparison to correct form
    // Design Principle #2: Enables identification of worst joint for one-point feedback
    const currentAngles = computeJointAngles(latestFrame);
    const accuracy = accuracyScore(currentAngles);
    
    // 2. FLUENCY SCORE
    // Learning Design: Smooth movement indicates skill acquisition
    // Jerky movement suggests cognitive overload or lack of practice
    let fluency = 100;
    if (velocitySeriesRef.current.length >= 3) {
      // Smooth velocity data before calculating jerk
      const smoothedVelocity = movingAverage(velocitySeriesRef.current, 5);
      fluency = jerkScore(smoothedVelocity);
    }
    
    // 3. STABILITY SCORE
    // Learning Design: Stability indicates proper muscle engagement and safety
    // Design Principle #6 (Safety): Excessive sway may indicate fatigue or injury risk
    let stability = 100;
    if (hipXSeriesRef.current.length >= 10) {
      // Calculate shoulder width for normalization
      const leftShoulder = latestFrame.keypoints.find(kp => kp.name === 'left_shoulder');
      const rightShoulder = latestFrame.keypoints.find(kp => kp.name === 'right_shoulder');
      
      let shoulderWidth = 100; // Default fallback
      if (leftShoulder && rightShoulder && leftShoulder.score > 0.5 && rightShoulder.score > 0.5) {
        const dx = rightShoulder.x - leftShoulder.x;
        const dy = rightShoulder.y - leftShoulder.y;
        shoulderWidth = Math.sqrt(dx * dx + dy * dy);
      }
      
      stability = stabilityScore(hipXSeriesRef.current, shoulderWidth);
    }
    
    // Update UI (React state)
    setScores([
      {
        label: 'Accuracy',
        value: accuracy,
        description: 'How closely your pose matches the target',
        icon: '🎯'
      },
      {
        label: 'Fluency',
        value: fluency,
        description: 'Smoothness and continuity of movement',
        icon: '🌊'
      },
      {
        label: 'Stability',
        value: stability,
        description: 'Balance and steadiness in holding pose',
        icon: '⚖️'
      }
    ]);
    
    // Collect metrics for session summary
    // Design Principle #4: Aggregate data for post-session reflection
    if (isSessionActive) {
      sessionMetricsRef.current.accuracyScores.push(accuracy);
      sessionMetricsRef.current.fluencyScores.push(fluency);
      sessionMetricsRef.current.stabilityScores.push(stability);
      
      // Track best frame (for thumbnail)
      const overallScore = (accuracy + fluency + stability) / 3;
      if (overallScore > sessionMetricsRef.current.bestFrameScore) {
        sessionMetricsRef.current.bestFrameScore = overallScore;
        // TODO: Capture canvas snapshot here if needed
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* 
        Header
        Learning Design: Clear title sets context and expectations
      */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                🧘‍♀️ AI Somatic Practice
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Harvard GSE Learning Design Project · Step 5: Voice + Summary
              </p>
            </div>
            
            {/* Tab Navigation */}
            <div className="flex space-x-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('practice')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeTab === 'practice'
                    ? 'bg-white text-calm-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                练习模式
              </button>
              <button
                onClick={() => setActiveTab('pk')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeTab === 'pk'
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                ⚔️ PK 模式
              </button>
            </div>
            
            {/* Session controls */}
            <div className="flex items-center space-x-3">
              {/* Voice toggle */}
              <button
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  voiceEnabled 
                    ? 'bg-calm-100 text-calm-700 border-2 border-calm-300' 
                    : 'bg-gray-100 text-gray-500 border-2 border-gray-300'
                }`}
                title={voiceEnabled ? '语音开启' : '语音关闭'}
              >
                {voiceEnabled ? '🔊' : '🔇'}
              </button>
              
              {/* Language toggle */}
              <button
                onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')}
                className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium border-2 border-gray-300 hover:border-gray-400 transition-colors"
                title="切换语言"
              >
                {locale === 'zh' ? '中文' : 'EN'}
              </button>
              
              {isSessionActive ? (
                <>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-calm-600">
                      {Math.floor(sessionTime)}s
                    </div>
                    <div className="text-xs text-gray-500">
                      / {SESSION_DURATION}s
                    </div>
                  </div>
                  <button
                    onClick={stopSession}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600"
                  >
                    停止
                  </button>
                </>
              ) : (
                <button
                  onClick={startSession}
                  className="px-6 py-3 bg-calm-600 text-white rounded-lg font-medium hover:bg-calm-700 shadow-md"
                >
                  开始练习
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 
        Main Content: Two-column layout
        Learning Design Rationale:
        - Desktop: Side-by-side allows simultaneous viewing of self + feedback
        - Mobile: Stacked layout maintains clarity on small screens
        - Gap spacing prevents visual crowding (reduces cognitive load)
      */}
      {activeTab === 'pk' ? (
        <PKMode />
      ) : (
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* 
            Left Column: Camera View (2/3 width on desktop)
            Learning Design: Primary focus on learner's body position
            Step 4: Now with template-aligned feedback overlay
          */}
          <div className="lg:col-span-2 relative">
            <CameraView onPose={handlePose} />
            
            {/* 
              Feedback HUD Bubble
              Design Principle #2 (One-point Feedback):
              Single, concise correction cue displayed above camera
              
              Position: Top center, doesn't overlap skeleton
            */}
            {currentFeedback && isSessionActive && (
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 animate-fade-in">
                <div className={`
                  px-6 py-3 rounded-xl shadow-2xl backdrop-blur-sm
                  border-2 font-medium text-center
                  ${currentFeedback.severity === 'low' 
                    ? 'bg-blue-500/90 border-blue-600 text-white' 
                    : currentFeedback.severity === 'medium'
                    ? 'bg-amber-500/90 border-amber-600 text-white'
                    : 'bg-red-500/90 border-red-600 text-white'
                  }
                `}>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">💡</span>
                    <span className="text-sm">{currentFeedback.message}</span>
                  </div>
                </div>
              </div>
            )}
            
            {/* Session progress bar */}
            {isSessionActive && (
              <div className="absolute bottom-4 left-4 right-4 z-20">
                <div className="bg-white/80 backdrop-blur-sm rounded-full h-2 overflow-hidden">
                  <div 
                    className="h-full bg-calm-500 transition-all duration-300"
                    style={{ width: `${(sessionTime / SESSION_DURATION) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 
            Right Column: Score Cards (1/3 width on desktop)
            Learning Design: Secondary feedback panel
            Step 3: NOW DYNAMIC - updates based on real-time analysis
            
            Design Principle #2 (One-point feedback): These scores help identify
            which dimension needs the most attention
          */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              📊 Real-time Feedback
            </h2>
            
            {scores.map((score) => (
              <ScoreBadge key={score.label} score={score} />
            ))}

            {/* 
              Learning Design Explainer
              Helps learner understand what each metric means
            */}
            <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200">
              <p className="text-xs text-gray-700 font-medium mb-2">
                💡 Understanding Your Scores
              </p>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>🎯 <strong>Accuracy</strong>: Procedural knowledge formation</li>
                <li>🌊 <strong>Fluency</strong>: Movement automaticity</li>
                <li>⚖️ <strong>Stability</strong>: Safety & control</li>
              </ul>
            </div>

            {/* 
              Session Info
              Design Principle #3 (Progressive Scaffolding):
              Shows learner where they are in the movement sequence
            */}
            <div className="mt-4 p-4 bg-gradient-to-br from-calm-50 to-focus-50 rounded-xl border border-calm-200">
              <p className="text-sm text-gray-800 font-medium mb-2">
                📋 Current Sequence
              </p>
              <p className="text-xs text-gray-700">
                Grasp Bird's Tail (揽雀尾)
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {isSessionActive 
                  ? `Progress: ${Math.round((sessionTime / SESSION_DURATION) * 100)}%`
                  : 'Click "Start Practice" to begin'
                }
              </p>
            </div>
          </div>
        </div>

        {/* 
          Bottom Section: Reflection Space
          Learning Design: Post-practice metacognition support (Step 5)
        */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            🧠 Reflection Space
          </h3>
          <p className="text-sm text-gray-600">
            After your practice session, this area will guide you through reflective questions
            to deepen your embodied learning. (Step 5: Session summary)
          </p>
        </div>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center text-sm text-gray-500">
        <p>Built with React + TypeScript + Tailwind + TensorFlow.js</p>
        <p className="mt-1">
          Learning Design: Accuracy (procedural) · Fluency (automaticity) · Stability (safety)
        </p>
      </footer>
      </main>
      )}
      
      {/* Session Summary Modal */}
      {/* Design Principle #4 (Embodied Reflection): Post-session metacognition */}
      {showSummary && summaryData && (
        <SummaryCard
          data={summaryData}
          onRestart={restartSession}
          onSaveReport={saveReport}
        />
      )}
    </div>
  );
}

export default App;
