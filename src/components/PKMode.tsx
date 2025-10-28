/**
 * PK Mode - Player vs Template Battle
 * 
 * Learning Design:
 * - Gamification increases engagement and motivation
 * - Visual comparison enables observational learning
 * - Immediate feedback builds confidence
 * 
 * Design Principle: Playful Engagement
 * Competition motivates practice while maintaining focus on learning
 */

import { useState, useRef, useEffect } from 'react';
import CameraView from './CameraView';
import TemplateCanvas from './TemplateCanvas';
import type { PoseFrame } from '../lib/types';
import { computeJointAngles, accuracyScore } from '../lib/utils';
import { graspBirdsTailTemplate, getInterpolatedPose } from '../lib/templates';
import { formatCue, classifySeverity } from '../lib/feedback';
import { scoreAgainstTemplate } from '../lib/utils';

const PK_DURATION = 30; // seconds

export default function PKMode() {
  const [isActive, setIsActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [myScore, setMyScore] = useState(0);
  const [templateScore, setTemplateScore] = useState(100);
  const [showResult, setShowResult] = useState(false);
  
  // Session metrics
  const myScoresRef = useRef<number[]>([]);
  const templateScoresRef = useRef<number[]>([]);
  const startTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  
  // Current feedback (visual only, voice muted by default in PK)
  const [currentFeedback, setCurrentFeedback] = useState<{
    message: string;
    severity: 'low' | 'medium' | 'high';
  } | null>(null);
  const lastFeedbackTimeRef = useRef<number>(0);
  
  // Template playback state
  const [templateKeypoints, setTemplateKeypoints] = useState(getInterpolatedPose(0));
  
  /**
   * Start PK session
   */
  const startPK = () => {
    setIsActive(true);
    setElapsedTime(0);
    setShowResult(false);
    myScoresRef.current = [];
    templateScoresRef.current = [];
    startTimeRef.current = Date.now();
    lastFeedbackTimeRef.current = 0;
    setCurrentFeedback(null);
  };
  
  /**
   * Stop PK session and show results
   */
  const stopPK = () => {
    setIsActive(false);
    setShowResult(true);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };
  
  /**
   * Update template playback
   */
  useEffect(() => {
    if (!isActive) return;
    
    const updateTemplate = () => {
      const now = Date.now();
      const elapsed = (now - startTimeRef.current) / 1000;
      const t = Math.min(elapsed / PK_DURATION, 1);
      
      setElapsedTime(elapsed);
      
      // Update template keypoints
      const pose = getInterpolatedPose(t, graspBirdsTailTemplate);
      setTemplateKeypoints(pose);
      
      // Template always scores ~100 (perfect execution)
      // Add small noise to look natural
      const templateAccuracy = 98 + Math.random() * 2;
      setTemplateScore(Math.round(templateAccuracy));
      templateScoresRef.current.push(templateAccuracy);
      
      // Check if time's up
      if (elapsed >= PK_DURATION) {
        stopPK();
        return;
      }
      
      animationFrameRef.current = requestAnimationFrame(updateTemplate);
    };
    
    animationFrameRef.current = requestAnimationFrame(updateTemplate);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isActive]);
  
  /**
   * Handle pose from live camera
   */
  const handlePose = (frame: PoseFrame) => {
    if (!isActive) return;
    
    const now = Date.now();
    const t = Math.min(elapsedTime / PK_DURATION, 1);
    
    // Compute accuracy for player
    const currentAngles = computeJointAngles(frame);
    const accuracy = accuracyScore(currentAngles, {});
    
    setMyScore(Math.round(accuracy));
    myScoresRef.current.push(accuracy);
    
    // Generate feedback (visual only, every 2.5s)
    if (now - lastFeedbackTimeRef.current >= 2500) {
      const result = scoreAgainstTemplate(currentAngles, t, graspBirdsTailTemplate);
      
      if (result) {
        const severity = classifySeverity(result.joint, result.errorDeg, result.currentAngle);
        const cueText = formatCue(result.joint, result.errorDeg, 'zh');
        
        const visualSeverity = severity === 'risk' ? 'high' : 
                              severity === 'warn' ? 'medium' : 'low';
        
        setCurrentFeedback({
          message: cueText,
          severity: visualSeverity
        });
        
        lastFeedbackTimeRef.current = now;
      }
    }
  };
  
  /**
   * Calculate final results
   */
  const myAverage = myScoresRef.current.length > 0
    ? Math.round(myScoresRef.current.reduce((sum, s) => sum + s, 0) / myScoresRef.current.length)
    : 0;
  
  const templateAverage = templateScoresRef.current.length > 0
    ? Math.round(templateScoresRef.current.reduce((sum, s) => sum + s, 0) / templateScoresRef.current.length)
    : 100;
  
  const winner = myAverage >= templateAverage ? 'player' : 'template';
  const scoreDiff = Math.abs(myAverage - templateAverage);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                ⚔️ PK 模式
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                挑战模板，展示你的实力！
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {isActive && (
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {Math.floor(elapsedTime)}s
                  </div>
                  <div className="text-xs text-gray-500">
                    / {PK_DURATION}s
                  </div>
                </div>
              )}
              
              {!isActive && !showResult && (
                <button
                  onClick={startPK}
                  className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold text-lg hover:shadow-lg transition-all"
                >
                  开始 PK
                </button>
              )}
              
              {isActive && (
                <button
                  onClick={stopPK}
                  className="px-6 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600"
                >
                  停止
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Battle Arena */}
      {(isActive || showResult) && (
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left: Player (Me) */}
            <div className="relative">
              <div className="bg-white rounded-xl shadow-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-bold text-gray-800">
                    👤 我
                  </h2>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-purple-600">
                      {myScore}
                    </div>
                    <div className="text-xs text-gray-500">实时分数</div>
                  </div>
                </div>
                
                <CameraView onPose={handlePose} />
                
                {/* Feedback bubble */}
                {currentFeedback && isActive && (
                  <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-20 animate-fade-in">
                    <div className={`
                      px-4 py-2 rounded-lg shadow-xl backdrop-blur-sm
                      border-2 font-medium text-center text-sm
                      ${currentFeedback.severity === 'low'
                        ? 'bg-blue-500/90 border-blue-600 text-white'
                        : currentFeedback.severity === 'medium'
                        ? 'bg-amber-500/90 border-amber-600 text-white'
                        : 'bg-red-500/90 border-red-600 text-white'
                      }
                    `}>
                      {currentFeedback.message}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Right: Template */}
            <div className="relative">
              <div className="bg-white rounded-xl shadow-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-bold text-gray-800">
                    🤖 模板
                  </h2>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-blue-600">
                      {templateScore}
                    </div>
                    <div className="text-xs text-gray-500">实时分数</div>
                  </div>
                </div>
                
                <TemplateCanvas keypoints={templateKeypoints} />
              </div>
            </div>
            
          </div>
          
          {/* Progress Bar */}
          {isActive && (
            <div className="mt-6 bg-white rounded-xl shadow-lg p-4">
              <div className="bg-gray-200 rounded-full h-4 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 to-blue-600 transition-all duration-300"
                  style={{ width: `${(elapsedTime / PK_DURATION) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Result Modal */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8">
            {/* Winner Announcement */}
            <div className="text-center mb-8">
              {winner === 'player' ? (
                <>
                  <div className="text-6xl mb-4">🏆</div>
                  <h2 className="text-4xl font-bold text-purple-600 mb-2">
                    你赢了！
                  </h2>
                  <p className="text-gray-600">
                    太棒了！你的表现超越了模板
                  </p>
                </>
              ) : (
                <>
                  <div className="text-6xl mb-4">💪</div>
                  <h2 className="text-4xl font-bold text-blue-600 mb-2">
                    模板获胜
                  </h2>
                  <p className="text-gray-600">
                    继续努力！你已经很接近了
                  </p>
                </>
              )}
            </div>
            
            {/* Score Comparison */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="text-center p-6 bg-purple-50 rounded-xl">
                <div className="text-sm text-gray-600 mb-2">你的平均分</div>
                <div className="text-5xl font-bold text-purple-600">
                  {myAverage}
                </div>
              </div>
              
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <div className="text-sm text-gray-600 mb-2">模板平均分</div>
                <div className="text-5xl font-bold text-blue-600">
                  {templateAverage}
                </div>
              </div>
            </div>
            
            {/* Stats */}
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-gray-800">
                    {scoreDiff}
                  </div>
                  <div className="text-xs text-gray-500">分差</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-800">
                    {PK_DURATION}s
                  </div>
                  <div className="text-xs text-gray-500">时长</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-800">
                    {myScoresRef.current.length}
                  </div>
                  <div className="text-xs text-gray-500">采样数</div>
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex space-x-4">
              <button
                onClick={startPK}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg transition-all"
              >
                再战一次
              </button>
              
              <button
                onClick={() => setShowResult(false)}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
              >
                返回
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Instructions (when not active) */}
      {!isActive && !showResult && (
        <div className="max-w-3xl mx-auto mt-12">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              📖 游戏规则
            </h3>
            <div className="space-y-3 text-gray-700">
              <p>• <strong>目标</strong>: 在 30 秒内，尽可能准确地跟随模板动作</p>
              <p>• <strong>评分</strong>: 系统实时计算你的动作准确度（0-100 分）</p>
              <p>• <strong>对比</strong>: 左侧是你的实时画面，右侧是完美模板</p>
              <p>• <strong>提示</strong>: 屏幕上会显示改进建议（语音默认关闭）</p>
              <p>• <strong>获胜</strong>: 30 秒后，平均分更高的一方获胜</p>
            </div>
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                💡 <strong>学习设计提示</strong>: PK 模式通过游戏化激发学习动机，
                同时保持对技能提升的关注。竞争是手段，学习才是目的！
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

