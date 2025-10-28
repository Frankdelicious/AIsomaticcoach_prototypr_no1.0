# Step 1: UI Skeleton - Complete Guide

## 🎯 Goal
Build a **minimal prototype** with static UI layout. No AI, no webcam yet—just the visual structure.

---

## 📦 Setup Commands

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open browser (auto-opens at http://localhost:3000)
```

**Expected result**: A clean two-column layout with placeholder camera and three score cards.

---

## 📁 Deliverables

### File Structure (As Requested)

```
/src
  /components
    CameraView.tsx       ✅ Camera placeholder (640×480 gray box)
    ScoreBadge.tsx       ✅ Individual score card component
  /lib
    types.ts             ✅ TypeScript interfaces
    utils.ts             ✅ Color coding & formatting functions
  App.tsx                ✅ Main two-column layout
  main.tsx               ✅ React entry point
  index.css              ✅ Tailwind imports

index.html               ✅ HTML template
tailwind.config.js       ✅ Tailwind configuration
postcss.config.js        ✅ PostCSS configuration
vite.config.ts           ✅ Vite build config
tsconfig.json            ✅ TypeScript config
package.json             ✅ Dependencies
```

---

## 🎨 UI Layout Breakdown

### App.tsx - Two-Column Layout

```typescript
<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
  {/* Left: Camera (2/3 width on desktop) */}
  <div className="lg:col-span-2">
    <CameraView />
  </div>

  {/* Right: Scores (1/3 width on desktop) */}
  <div className="space-y-4">
    {scores.map(score => <ScoreBadge key={score.label} score={score} />)}
  </div>
</div>
```

**Learning Design Rationale**:
- **Desktop (≥1024px)**: Side-by-side enables simultaneous viewing of self + feedback
- **Mobile (<1024px)**: Stacks vertically to maintain clarity on small screens
- **Gap spacing**: Prevents visual crowding (reduces cognitive load)

---

## 🎯 Component Details

### 1. CameraView.tsx

**Purpose**: Placeholder for future webcam feed

**Key Features**:
- 640×480 gray box (standard aspect ratio for pose detection)
- Camera icon + text indicating "video will appear here"
- Rounded corners + shadow (consistent with design system)

**Learning Design Connection**:
```typescript
// Visual affordance - gray box signals "video will appear here"
// Aspect ratio 4:3 (640×480) is optimal for full-body pose detection
```

---

### 2. ScoreBadge.tsx

**Purpose**: Display individual score with color coding

**Key Features**:
- Large score number (5xl font) for quick scanning
- Icon + label for recognition
- Description text for context
- Color-coded background:
  - Green (≥85): Excellent
  - Blue (70-84): Good
  - Amber (50-69): Needs improvement
  - Red (<50): Requires attention

**Learning Design Connection**:
```typescript
// Color-coded feedback (green/blue/amber/red based on performance)
// Icons for quick recognition (reduces cognitive load)
// Reflection space: scores invite self-assessment
```

---

### 3. Static Scores (App.tsx)

```typescript
const scores: Score[] = [
  {
    label: 'Accuracy',
    value: 78,          // Static for Step 1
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

**Why these three dimensions?**
- Aligns with motor learning research (Schmidt & Lee, 2011)
- Provides multi-faceted feedback (not just "right" or "wrong")
- Each dimension is independently actionable

---

## 🎨 Tailwind Configuration

### Custom Theme Extensions

```javascript
// tailwind.config.js
theme: {
  extend: {
    colors: {
      calm: {
        50: '#f0f9ff',
        // ... blue shades for calm, focused UI
      },
      focus: {
        50: '#faf5ff',
        // ... purple shades for accents
      }
    }
  }
}
```

### Key Utility Classes Used

| Class | Purpose | Learning Design |
|-------|---------|-----------------|
| `rounded-2xl` | Soft corners | Friendly, approachable feel |
| `shadow-lg` | Depth | Visual hierarchy |
| `bg-gradient-to-br` | Subtle background | Calm, non-distracting |
| `hover:scale-105` | Interactive feedback | Affordance for clickable elements |
| `grid-cols-1 lg:grid-cols-3` | Responsive layout | Adapts to device size |

---

## ✅ Self-Check Before Submitting

### Visual Verification
- [ ] Background has soft gradient (blue → white → purple)
- [ ] Camera placeholder is 640×480 with gray background
- [ ] Three score cards display vertically on right side
- [ ] Score cards have colored backgrounds (blue for 78, green for 85, blue for 72)
- [ ] All text is readable with good contrast
- [ ] Rounded corners and shadows apply correctly

### Responsive Verification
- [ ] Desktop (≥1024px): Two-column layout
- [ ] Tablet (768-1023px): Still two-column but narrower
- [ ] Mobile (<768px): Stacks vertically (camera → scores)
- [ ] No horizontal scrolling on any screen size
- [ ] Layout remains stable when resizing window

### Code Quality
- [ ] No TypeScript errors (`npm run build` succeeds)
- [ ] All components have inline comments
- [ ] Comments explain learning design rationale
- [ ] File structure matches requested organization

---

## 🔍 Learning Design Comments (Examples)

### In CameraView.tsx:
```typescript
/**
 * Learning Design Principle: Low-friction learning
 * - Placeholder for webcam feed (will integrate real camera in Step 2)
 * - 640×480 standard aspect ratio for pose detection
 * - Gray background indicates "ready for video"
 */
```

### In ScoreBadge.tsx:
```typescript
/**
 * Learning Design Principles:
 * - Clear visual hierarchy (large score number, smaller description)
 * - Color-coded feedback (green/blue/amber/red based on performance)
 * - Icons for quick recognition (reduces cognitive load)
 * - Reflection space: scores invite self-assessment
 */
```

### In App.tsx:
```typescript
/* 
  Main Content: Two-column layout
  Learning Design Rationale:
  - Desktop: Side-by-side allows simultaneous viewing of self + feedback
  - Mobile: Stacked layout maintains clarity on small screens
  - Gap spacing prevents visual crowding (reduces cognitive load)
*/
```

---

## 🚀 What Happens Next?

### Step 2: Webcam Integration
- Replace gray box with real `<video>` element
- Add `getUserMedia()` API call
- Handle camera permissions

### Step 3: Pose Detection
- Integrate TensorFlow.js + MoveNet
- Draw skeleton overlay on video
- Calculate real-time scores (replace static values)

### Step 4: Feedback System
- Implement one-point feedback algorithm
- Add voice synthesis
- Progressive scaffolding logic

### Step 5: Session Summary
- Post-practice reflection interface
- Data visualization
- Improvement suggestions

---

## 🎓 Learning Design Principles Applied

| Principle | Implementation in Step 1 |
|-----------|-------------------------|
| **Low-friction learning** | Simple layout, no setup required |
| **Clear visual hierarchy** | Large scores, small descriptions |
| **Cognitive load management** | Color coding, icons, clean spacing |
| **Immediate feedback** | Scores visible at all times (will be real-time in Step 3) |
| **Reflection space** | Dedicated area for post-practice thoughts |
| **Responsive design** | Works on any device |

---

## 📊 Acceptance Criteria ✅

- [x] Running `npm run dev` shows two-column layout
- [x] Left column: 640×480 gray camera placeholder
- [x] Right column: Three score cards with static values (78, 85, 72)
- [x] Tailwind fully configured and responsive
- [x] Desktop → mobile stacking works correctly
- [x] No external APIs (just UI skeleton)
- [x] Inline comments explain learning design connections
- [x] Soft background with rounded cards
- [x] Layout stable when window shrinks
- [x] Clear visual affordance for future real-time feedback

---

## 🎉 Step 1 Complete!

You now have a solid UI foundation that:
- ✅ Looks professional and polished
- ✅ Is fully responsive
- ✅ Has clear visual hierarchy
- ✅ Includes learning design rationale
- ✅ Is ready for Step 2 (webcam integration)

**Next**: Integrate real webcam feed to replace the gray placeholder.

---

**Questions?** Check the inline comments in each component file—they explain the "why" behind every design decision.

