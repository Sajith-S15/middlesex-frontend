# Player Hub - Match Preparation Center

## Overview

The **Player Hub** is a comprehensive match preparation dashboard that serves as the central place for cricket players to:

- 🎯 **Prepare for upcoming matches** - View fixture details and team context
- 📊 **Analyze personal performance** - Track recent form and batting/bowling stats
- 🔍 **Study opponents** - Understand key opponent threats and strategies
- 🤖 **Receive AI coaching** - Get personalized insights and team strategy advice
- 👥 **Understand team dynamics** - See squad composition and team analytics
- ✅ **Mark availability** - Quickly confirm participation in upcoming matches

## Architecture

### Component Structure

```
player-hub/
├── NextMatchCard.tsx              # Hero section - upcoming fixture display
├── AvailabilityToggle.tsx         # IN/OUT toggle with localStorage persistence
├── OpponentAnalysis.tsx           # Top performer cards (batter + bowler)
├── OpponentStrategyAI.tsx         # AI panel for opponent strategy questions
├── PerformanceSummary.tsx         # Last 5 matches table view
├── PerformanceAIInsights.tsx      # AI analysis of personal form
├── PerformanceAIChat.tsx          # Interactive AI Q&A panel
├── TeamMembersList.tsx            # Squad roster grid with stats
├── TeamInsights.tsx               # Team analytics and key performers
├── TeamStrategyAI.tsx             # AI panel for team-level strategy
├── index.ts                       # Barrel export
└── README.md                      # This file
```

### Data Flow

```
PlayerHubPage (main page)
  ├─ Receives: user context, mock data
  ├─ Provides: match, player, opponent, performance, team data
  └─ Children components (read-only, no mutations up)
```

### Mock Data

All data is currently served from `lib/mock/playerHubData.ts`:

- **Player:** Current logged-in player profile
- **Fixtures:** Next upcoming match
- **Opponent:** Top performers (batter + bowler) with stats
- **Performance:** Last 5 matches stats (runs, SR, dismissal type)
- **Team:** Squad members + analytics
- **AI Responses:** Mock responses for three AI assistants

## Layout & Sections

### Page Structure (Top to Bottom)

```
1. PageHeader         [Page title + breadcrumb]
2. NextMatchCard      [Hero fixture card - full width]
3. AvailabilityToggle [IN/OUT toggle]
4. Two-column grid (desktop only):
   Left:              Right:
   ├─ OpponentAnalysis        ├─ PerformanceSummary
   └─ OpponentStrategyAI      ├─ PerformanceAIInsights
                              └─ PerformanceAIChat
5. TeamMembersList    [Squad roster grid]
6. TeamInsights       [Team analytics cards]
7. TeamStrategyAI     [Team-level AI Q&A]
```

### Responsive Behavior

- **Mobile (< 768px):** Single column, sections stack vertically
- **Tablet (768px):** Two-column layout activates
- **Desktop (1024px+):** Optimized spacing, expanded components

## Components

### NextMatchCard
**Purpose:** Display upcoming fixture with visual team context

**Props:**
```typescript
interface NextMatchCardProps {
  match: Match;           // Match object with date, time, venue, teams
  isHome: boolean;        // Whether current player's team is home
}
```

**Features:**
- Team logo placeholders (initials in circles)
- Date, time, venue information
- Match format badge
- Days until match countdown
- Emerald accent styling (hero importance)

---

### AvailabilityToggle
**Purpose:** Mark availability (IN/OUT) for upcoming match

**Props:**
```typescript
interface AvailabilityToggleProps {
  matchId: string;                              // Match ID for persistence
  onStatusChange?: (status: AvailabilityStatus) => void; // Optional parent callback
}
```

**Features:**
- Two-button toggle: Available / Unavailable
- Persists to localStorage automatically
- Clear visual feedback (emerald for IN, rose for OUT)
- Optional "Clear selection" button
- Helper text explaining purpose

---

### OpponentAnalysis
**Purpose:** Spotlight top performers from opposing team

**Props:**
```typescript
interface OpponentAnalysisProps {
  topBatter?: OpponentPlayer;
  topBowler?: OpponentPlayer;
}

interface OpponentPlayer {
  id: string;
  name: string;
  role: string;
  stats: PlayerStats;
  recentForm: string;  // e.g., "W W L W W"
}
```

**Features:**
- Two-card grid (batter + bowler)
- Key stats displayed (runs/wickets, average, economy/SR)
- Recent form visual (colored boxes showing W/L/D)
- Amber accent color (alert/warning)

---

### OpponentStrategyAI
**Purpose:** AI assistance for understanding opponent strategy

**Props:**
```typescript
interface OpponentStrategyAIProps {
  opponentName: string;
  topBatterName?: string;
  topBowlerName?: string;
  quickQuestions?: string[];
}
```

**Features:**
- Quick question suggestions
- Opens modal dialog with ChatPanel
- Contextual AI assistance
- ESC key closes dialog
- Focus trapped in modal

---

### PerformanceSummary
**Purpose:** Display player's last 5 matches at a glance

**Props:**
```typescript
interface PerformanceSummaryProps {
  last5Matches: MatchStats[];
}

interface MatchStats {
  id: string;
  date: string;
  opposition: string;
  runs: number;
  strikeRate: number;
  dismissal: string;
  ballsFaced: number;
}
```

**Features:**
- Summary stats (avg runs, avg SR, not outs)
- Responsive table showing last 5 matches
- Most recent match highlighted (emerald bg)
- Status badges (Not Out → green, Caught → red)
- Horizontal scroll on mobile

---

### PerformanceAIInsights
**Purpose:** Display AI analysis of personal form

**Props:**
```typescript
interface PerformanceAIInsightsProps {
  insight: string;  // Markdown-like AI response
}
```

**Features:**
- Formatted AI insight text
- Bold text support
- Numbered lists support
- Info footer with context
- Indigo accent (personal AI)

---

### PerformanceAIChat
**Purpose:** Interactive Q&A about personal performance

**Props:**
```typescript
interface PerformanceAIChatProps {
  playerName?: string;
  quickQuestions?: string[];
}
```

**Features:**
- Quick question suggestions
- Opens modal with ChatPanel
- Contextual AI Q&A
- Same modal pattern as OpponentStrategyAI
- Focus management

---

### TeamMembersList
**Purpose:** Display squad roster with key stats

**Props:**
```typescript
interface TeamMembersListProps {
  members: TeamMember[];
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  stats: {
    runs?: number;
    average?: number;
    wickets?: number;
    economy?: number;
  };
}
```

**Features:**
- Responsive grid (1 col mobile → 3 cols desktop)
- Role badges with color coding (Batter→blue, Bowler→amber, etc.)
- Key stat summary per player
- Clickable cards (future drill-down)
- Hover effects

---

### TeamInsights
**Purpose:** Display team-level analytics

**Props:**
```typescript
interface TeamInsightsProps {
  analytics: TeamAnalytics;
}

interface TeamAnalytics {
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  avgScore: number;
  bowlingEconomy: number;
  topBatter: { name: string; runs: number };
  topBowler: { name: string; wickets: number };
  winRate: number;
}
```

**Features:**
- 4-card stat grid (plays, wins, losses, win rate)
- Top batter highlight card
- Top bowler highlight card
- Key metrics section
- Semantic color coding (emerald for wins, rose for losses)

---

### TeamStrategyAI
**Purpose:** AI assistance for team-level match preparation

**Props:**
```typescript
interface TeamStrategyAIProps {
  teamName: string;
  opponentName: string;
  quickQuestions?: string[];
}
```

**Features:**
- Quick questions about team strategy
- Modal dialog with ChatPanel
- Team context in title
- Same accessibility pattern as other AI panels
- Purple accent (team-level distinction)

---

## Styling & Design System

### Color Scheme

| Purpose | Light | Dark | Usage |
|---------|-------|------|-------|
| **Primary Actions** | Indigo-600 | Indigo-400 | Buttons, links, personal AI |
| **Success/Wins** | Emerald-600 | Emerald-400 | Available status, wins, positive metrics |
| **Opponent** | Amber-500 | Amber-400 | Opposition data, threats |
| **Team** | Purple (theme) | Purple (theme) | Team-level AI, strategy |
| **Neutral** | Slate-600 | Slate-400 | Text, borders, secondary info |

### Typography

- **Section Headers (H3):** 20px, semibold, slate-900, tracked
- **Card Titles (H4):** 18px, semibold, slate-900
- **Body Text:** 14px, normal weight, slate-700
- **Labels:** 12px, uppercase, semibold, slate-600, tracked-wide
- **Stat Values:** 24-30px, bold, color-semantic (emerald/indigo/amber)

### Spacing

- **Section gaps:** 48px (`space-y-12`)
- **Component gaps:** 20px (`gap-5`)
- **Card padding:** 24px (`p-6`)
- **Button spacing:** 12px minimum (`gap-3`)

### Dark Mode

All components fully support dark mode with proper contrast:
- Text remains readable (4.5:1+ ratio)
- Backgrounds adapt (white → slate-800)
- Borders remain visible (slate-200 → slate-700)
- Colors semantic (emerald for success in both modes)

## Running the Dashboard

### Prerequisites

```bash
# Install dependencies (from project root)
npm install
cd frontend && npm install
cd ../backend && npm install
```

### Development Server

```bash
# From project root, start both frontend & backend
npm run dev

# Frontend: http://localhost:3000 (or next available port)
# Backend: http://localhost:4000
```

### Access the Player Hub

1. Navigate to `http://localhost:3000/auth/login`
2. Login as Player: `jonathan@example.com` (any password)
3. Go to `/player-hub` or click "Match Prep" in navbar (if nav item added)

### Mock Data

All data is served from `frontend/src/lib/mock/playerHubData.ts`:
- Fixture data from `mockMatches`
- Player data from `mockPlayers`
- AI responses are hardcoded templates

## Accessibility

Full WCAG 2.1 AA compliance:

- ✅ Keyboard navigation (tab, enter, escape)
- ✅ Screen reader support (semantic HTML, ARIA labels)
- ✅ Color contrast (4.5:1 for text, 3:1 for graphics)
- ✅ Responsive design (375px to 1440px+)
- ✅ Motion preferences respected (prefers-reduced-motion)

See `ACCESSIBILITY_REPORT.md` for full details.

## Future Enhancements

### Phase 2 (Real Data Integration)
- [ ] Connect to real API for match fixtures
- [ ] Load player performance from database
- [ ] Real team roster and stats
- [ ] Backend AI service integration

### Phase 3 (Enhanced Features)
- [ ] Video clips of opponents
- [ ] Head-to-head statistics
- [ ] Historical match analysis
- [ ] Drill recommendations
- [ ] Team strategy comparison

### Phase 4 (Advanced AI)
- [ ] Real LLM integration (Claude, GPT)
- [ ] Historical data training
- [ ] Predictive analytics
- [ ] Match outcome probabilities

## Troubleshooting

### Modal Not Opening
- Ensure ChatPanel component is properly imported
- Check browser console for React errors
- Verify match ID is being passed

### localStorage Not Persisting
- Check if private browsing mode is enabled
- Verify browser privacy settings allow localStorage
- Clear cache and try again

### Dark Mode Not Working
- Ensure `dark` class is applied to document root
- Check if tailwind dark mode is configured in `tailwind.config.ts`
- Verify all components use `dark:` prefix

## File Structure

```
frontend/
├── src/
│   ├── app/
│   │   └── player-hub/
│   │       └── page.tsx              # Main page component
│   ├── components/
│   │   └── player-hub/
│   │       ├── NextMatchCard.tsx
│   │       ├── AvailabilityToggle.tsx
│   │       ├── OpponentAnalysis.tsx
│   │       ├── OpponentStrategyAI.tsx
│   │       ├── PerformanceSummary.tsx
│   │       ├── PerformanceAIInsights.tsx
│   │       ├── PerformanceAIChat.tsx
│   │       ├── TeamMembersList.tsx
│   │       ├── TeamInsights.tsx
│   │       ├── TeamStrategyAI.tsx
│   │       ├── index.ts
│   │       ├── README.md
│   │       ├── STYLING_GUIDE.md
│   │       └── ACCESSIBILITY_REPORT.md
│   └── lib/
│       └── mock/
│           └── playerHubData.ts
```

## Contributing

When modifying Player Hub components:

1. Maintain color system consistency (use semantic colors)
2. Keep spacing proportional (use gap utilities, not margins)
3. Test responsive layouts (375px, 768px, 1024px)
4. Verify dark mode works
5. Check accessibility (keyboard nav, contrast, ARIA)
6. Update STYLING_GUIDE.md if adding new patterns

## Support

For issues or questions:
1. Check STYLING_GUIDE.md for design system
2. Check ACCESSIBILITY_REPORT.md for a11y guidance
3. Review component props in README sections above
4. Check console for React warnings/errors

---

**Last Updated:** March 2026  
**Status:** Production-ready (mock data)  
**Next Step:** Real data integration (Phase 2)
