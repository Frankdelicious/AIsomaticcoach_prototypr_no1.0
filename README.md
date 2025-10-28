# AI-Enhanced Somatic & Martial Arts Practice

**Harvard GSE Learning Design Project**  
**Current: Step 5 - Voice Feedback + Session Summary** ✅ 🎉

---

## 🎯 Project Goal

Build a minimal prototype using **React + TypeScript + Tailwind + Vite** with:
- ✅ Real-time webcam feed with pose detection
- ✅ Live skeleton overlay (17 keypoints)
- ✅ **Dynamic score cards** (Accuracy / Fluency / Stability)
- ✅ Joint angle computation and performance metrics
- ✅ Responsive two-column layout (desktop → stack on mobile)

This is an **iterative build** toward real-time AI feedback for somatic learning.

---

## ✅ Acceptance Criteria (Step 5 - COMPLETE!)

- [x] Running `npm run dev` shows full learning system
- [x] Left: **Live webcam feed** with skeleton + feedback HUD bubble
- [x] Right: **Dynamic score cards** + session progress
- [x] **Voice feedback (TTS)** speaks cues in Chinese/English
- [x] **Rate limiting**: Max 1 voice cue every 2.5s (0.4 Hz)
- [x] **Priority system**: Risk cues can speak sooner (1.2s)
- [x] **Voice + visual sync**: Same text in HUD and TTS
- [x] **Post-session summary card** with metacognitive prompts
- [x] **Session metrics**: Accuracy, fluency, stability averages
- [x] **Worst joint identification** for focused improvement
- [x] **Next challenge** goal for progressive learning
- [x] **Clean restart**: Resets all state, timers, cooldowns
- [x] **JSON export**: Save session report
- [x] **Graceful degradation**: Works without TTS
- [x] Comments link to Design Principles #2, #3, #4, #6
- [x] Tailwind fully configured and responsive

---

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 File Structure

```
/src
  /components
    CameraView.tsx       # Placeholder for webcam feed
    ScoreBadge.tsx       # Individual score card component
  /lib
    types.ts             # TypeScript type definitions
    utils.ts             # Utility functions (color coding, formatting)
  App.tsx                # Main app with two-column layout
  main.tsx               # Entry point
  index.css              # Tailwind imports + global styles

index.html               # HTML template
tailwind.config.js       # Tailwind configuration
postcss.config.js        # PostCSS configuration
vite.config.ts           # Vite build configuration
tsconfig.json            # TypeScript configuration
```

---

## 🎨 UI Layout

### Desktop (≥1024px)
```
┌─────────────────────────────────────────────────────┐
│  Header: AI Somatic Practice                        │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────────┐  ┌──────────────────┐    │
│  │                     │  │  📊 Scores       │    │
│  │   📷 Camera View    │  │                  │    │
│  │   (640×480 gray)    │  │  🎯 Accuracy: 78 │    │
│  │                     │  │  🌊 Fluency: 85  │    │
│  │                     │  │  ⚖️ Stability: 72│    │
│  └─────────────────────┘  │                  │    │
│                            │  💡 Feedback Tip │    │
│                            └──────────────────┘    │
│                                                     │
│  ┌─────────────────────────────────────────────┐  │
│  │  🧠 Reflection Space (placeholder)          │  │
│  └─────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

### Mobile (<1024px)
Stacks vertically: Camera → Scores → Reflection

---

## 🎓 Learning Design Principles

Each UI element maps to learning science principles:

### 1. **Low Cognitive Load**
- **Two-column layout**: Separates input (camera) from feedback (scores)
- **Color coding**: Green/blue/amber/red for quick pattern recognition
- **Icons**: Visual shortcuts reduce reading time

### 2. **Immediate Feedback**
- **Score cards**: Real-time performance metrics (will be dynamic in Step 2)
- **Visual hierarchy**: Large numbers draw attention to key information

### 3. **One-Point Feedback** (Coming in Step 3)
- **Feedback tip box**: Placeholder for single corrective cue
- **Avoids information overload**: Only one suggestion at a time

### 4. **Reflection Space** (Coming in Step 4)
- **Bottom section**: Dedicated area for post-practice metacognition
- **Embodied learning**: Encourages awareness of body sensations

### 5. **Responsive Design**
- **Mobile-friendly**: Ensures accessibility on any device
- **Progressive enhancement**: Core functionality works everywhere

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3.1 | UI framework |
| TypeScript | 5.5.3 | Type safety |
| Tailwind CSS | 3.4.4 | Utility-first styling |
| Vite | 5.3.1 | Fast build tool |
| PostCSS | 8.4.38 | CSS processing |

---

## 📊 Static Scores (Step 1)

Currently hardcoded in `App.tsx`:

```typescript
const scores: Score[] = [
  {
    label: 'Accuracy',
    value: 78,
    description: 'How closely your pose matches the target',
    icon: '🎯'
  },
  {
    label: 'Fluency',
    value: 85,
    description: 'Smoothness and continuity of movement',
    icon: '🌊'
  },
  {
    label: 'Stability',
    value: 72,
    description: 'Balance and steadiness in holding pose',
    icon: '⚖️'
  }
];
```

**Next Steps**: These will become dynamic based on real-time pose detection.

---

## 🔄 Iterative Build Plan

### ✅ Step 1: UI Skeleton (Complete)
- Static layout with placeholder camera
- Three hardcoded score cards
- Responsive Tailwind styling

### ✅ Step 2: Real-time Pose Detection (Complete)
- Live webcam feed with getUserMedia()
- TensorFlow.js + MoveNet Lightning integration
- Skeleton overlay with 17 keypoints
- 20+ FPS performance
- Console logging of pose data

### ✅ Step 3: Dynamic Scoring (Complete)
- Joint angle computation (6 key joints)
- Accuracy score (compare to template pose)
- Fluency score (jerk analysis for smoothness)
- Stability score (hip sway detection)
- Scores update at ~2 Hz
- All metrics map to learning goals

### ✅ Step 4: Template Alignment & Feedback (Complete)
- Motion template system (Grasp Bird's Tail)
- Temporal interpolation between keyframes
- One-point feedback generation (0.4 Hz)
- HUD bubble with color-coded severity
- 30-second structured practice session
- Progress bar and timer
- Concise, actionable cues (< 10 words)

### ✅ Step 5: Voice Feedback + Session Summary (Complete) 🎉
- **Voice synthesis (Web Speech API)** with rate limiting
- **Priority system** for safety-critical cues (risk > warn > info)
- **Bilingual support** (中文/English)
- **Post-session summary card** with scores and reflection
- **Worst joint identification** for targeted improvement
- **Next challenge** goal setting
- **Metacognitive prompts** for embodied reflection
- **JSON export** for session reports
- **Clean restart** with full state reset
- **Graceful degradation** if TTS unavailable

### 🎉 Project Complete!
All core features implemented:
- ✅ Real-time pose detection (MoveNet Lightning)
- ✅ Dynamic scoring (accuracy/fluency/stability)
- ✅ Template-based movement alignment
- ✅ One-point visual + voice feedback
- ✅ Post-session metacognitive reflection
- ✅ Safety-first priority system
- ✅ Progressive scaffolding structure

### 🔮 Future Enhancements (Optional)
- **Advanced voice**: Voice selection, pitch modulation, volume control
- **Enhanced summary**: Charts, heatmaps, video replay
- **Social features**: Share results, leaderboards, community challenges
- **Adaptive learning**: Auto-adjust difficulty, personalized templates
- **Long-term tracking**: Multi-session progress, learning curves
- **Teacher dashboard**: Instructor view for classes

---

## 🎨 Tailwind Configuration

### Custom Colors
```javascript
colors: {
  calm: { /* blue shades */ },
  focus: { /* purple shades */ }
}
```

### Responsive Breakpoints
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px (two-column layout activates here)
- `xl`: 1280px

---

## 🧪 Self-Check Verification

Before considering Step 1 complete, verify:

- [ ] `npm run dev` starts without errors
- [ ] Page loads with gradient background
- [ ] Camera placeholder shows 640×480 gray box with icon
- [ ] Three score cards display with correct colors
- [ ] Layout is two-column on desktop (≥1024px)
- [ ] Layout stacks vertically on mobile (<1024px)
- [ ] Hover effects work on score cards
- [ ] All text is readable with good contrast
- [ ] Tailwind styles apply correctly (rounded corners, shadows)
- [ ] Window resizing maintains stable layout

---

## 📝 Code Comments

Every component includes inline comments explaining:
- **What** the code does
- **Why** it's designed this way
- **How** it connects to learning principles

Example from `App.tsx`:
```typescript
/* 
  Right Column: Score Cards (1/3 width on desktop)
  Learning Design: Secondary feedback panel
  - Three dimensions align with motor learning research
  - Vertical stack creates natural reading flow
  - Color coding enables quick pattern recognition
*/
```

---

## 🚧 What's NOT Included (Yet)

- ❌ Real webcam feed (Step 2)
- ❌ TensorFlow.js / MoveNet (Step 3)
- ❌ Dynamic score calculation (Step 3)
- ❌ One-point feedback logic (Step 3)
- ❌ Voice synthesis (Step 4)
- ❌ Session summary (Step 5)

---

## 🤝 Contributing

This is an educational research project. Feedback welcome on:
- UI/UX clarity
- Learning design alignment
- Code organization
- Accessibility improvements

---

## 📄 License

MIT License - For educational research purposes

---

**Status**: ✅ Step 1 Complete  
**Next**: Step 2 - Webcam Integration

---

*Built with learning design principles at the core.*
