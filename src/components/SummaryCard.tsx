/**
 * Session Summary Card
 * 
 * Learning Design:
 * - Post-practice reflection supports metacognition
 * - Visualizes progress to build self-efficacy
 * - Provides specific next steps for improvement
 * 
 * Design Principle #4 (Embodied Reflection):
 * Structured reflection promotes awareness of learning process
 * 
 * HPL Framework: Metacognition
 * - "How did I do?" → Self-assessment
 * - "What should I focus on next?" → Goal setting
 */

interface SummaryData {
  avgAccuracy: number;
  avgFluency: number;
  avgStability: number;
  worstJoint: { name: string; meanErrorDeg: number };
  nextChallenge: string;
  bestFrameImage?: string; // dataURL
  duration: number; // seconds
}

interface SummaryCardProps {
  data: SummaryData;
  onRestart: () => void;
  onSaveReport?: () => void;
}

export default function SummaryCard({ data, onRestart, onSaveReport }: SummaryCardProps) {
  const { avgAccuracy, avgFluency, avgStability, worstJoint, nextChallenge, bestFrameImage, duration } = data;
  
  /**
   * Get color class for score
   */
  const getScoreColor = (score: number): string => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 50) return 'text-amber-600';
    return 'text-red-600';
  };
  
  /**
   * Get overall performance message
   * Learning Design: Positive framing builds motivation
   */
  const getPerformanceMessage = (): string => {
    const avg = (avgAccuracy + avgFluency + avgStability) / 3;
    if (avg >= 85) return '优秀！动作标准流畅';
    if (avg >= 70) return '良好！继续保持练习';
    if (avg >= 50) return '不错！还有提升空间';
    return '加油！熟能生巧';
  };
  
  /**
   * Joint name translation
   */
  const jointNames: Record<string, string> = {
    left_elbow: '左肘',
    right_elbow: '右肘',
    left_knee: '左膝',
    right_knee: '右膝',
    left_hip: '左髋',
    right_hip: '右髋',
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-calm-600 to-focus-600 text-white p-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold mb-2">
            🎉 练习总结
          </h2>
          <p className="text-sm opacity-90">
            时长: {duration}秒 · {getPerformanceMessage()}
          </p>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Score Badges */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
              <div className="text-xs text-gray-600 mb-1">准确度</div>
              <div className={`text-4xl font-bold ${getScoreColor(avgAccuracy)}`}>
                {Math.round(avgAccuracy)}
              </div>
              <div className="text-xs text-gray-500 mt-1">🎯</div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-xl">
              <div className="text-xs text-gray-600 mb-1">流畅度</div>
              <div className={`text-4xl font-bold ${getScoreColor(avgFluency)}`}>
                {Math.round(avgFluency)}
              </div>
              <div className="text-xs text-gray-500 mt-1">🌊</div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
              <div className="text-xs text-gray-600 mb-1">稳定性</div>
              <div className={`text-4xl font-bold ${getScoreColor(avgStability)}`}>
                {Math.round(avgStability)}
              </div>
              <div className="text-xs text-gray-500 mt-1">⚖️</div>
            </div>
          </div>
          
          {/* Best Frame Thumbnail */}
          {bestFrameImage && (
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="text-sm font-medium text-gray-700 mb-2">
                📸 最佳瞬间
              </div>
              <img 
                src={bestFrameImage} 
                alt="Best frame" 
                className="w-full rounded-lg shadow-md"
              />
            </div>
          )}
          
          {/* Most to Improve */}
          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <div className="text-2xl">💡</div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-amber-900 mb-1">
                  重点改进
                </div>
                <div className="text-sm text-amber-800">
                  <strong>{jointNames[worstJoint.name] || worstJoint.name}</strong>
                  {' '}平均偏差 {Math.abs(worstJoint.meanErrorDeg).toFixed(1)}°
                </div>
              </div>
            </div>
          </div>
          
          {/* Next Challenge */}
          <div className="bg-gradient-to-br from-focus-50 to-calm-50 border-2 border-focus-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <div className="text-2xl">🎯</div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-focus-900 mb-1">
                  下次挑战
                </div>
                <div className="text-sm text-focus-800">
                  {nextChallenge}
                </div>
              </div>
            </div>
          </div>
          
          {/* Metacognitive Prompts */}
          {/* Design Principle #4: Structured reflection questions */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-sm font-semibold text-gray-800 mb-3">
              🧠 反思时刻
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-start space-x-2">
                <span className="text-gray-400">•</span>
                <span>哪个动作让你感觉最舒服？</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-gray-400">•</span>
                <span>你注意到身体的哪些变化？</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-gray-400">•</span>
                <span>下次练习时，你想重点改进什么？</span>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={onRestart}
              className="flex-1 px-6 py-3 bg-calm-600 text-white rounded-lg font-medium hover:bg-calm-700 transition-colors shadow-md"
            >
              再练一次
            </button>
            
            {onSaveReport && (
              <button
                onClick={onSaveReport}
                className="px-6 py-3 bg-white text-calm-700 rounded-lg font-medium border-2 border-calm-300 hover:border-calm-400 transition-colors"
              >
                保存报告
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

