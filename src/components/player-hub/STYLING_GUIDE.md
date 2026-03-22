# Player Hub - Styling & Theming Guide

## Design System Applied Across All Components

### Color System

#### Primary Colors (Indigo - Actions & Primary AI)
- `indigo-600` / `indigo-400` (dark)
- `indigo-50` / `indigo-950/20` (backgrounds)
- `indigo-200` / `indigo-800` (borders)
- **Usage:** Primary CTAs, Personal AI panels, PerformanceAIChat

#### Success Colors (Emerald - Personal Performance & Wins)
- `emerald-600` / `emerald-400` (dark)
- `emerald-50` / `emerald-950/20` (backgrounds)
- `emerald-200` / `emerald-800` (borders)
- **Usage:** Available status, wins, positive metrics, NextMatchCard hero

#### Opponent Alert Colors (Amber - Opposition Data)
- `amber-500` / `amber-400` (dark)
- `amber-50` / `amber-950/20` (backgrounds)
- `amber-200` / `amber-800` (borders)
- **Usage:** Opponent Analysis, top performer cards

#### Team Strategy Colors (Purple - Team-level AI)
- `purple-50` / `purple-950/20` (backgrounds)
- `purple-200` / `purple-800` (borders)
- `purple-900` / `purple-200` (text dark/light)
- **Usage:** TeamStrategyAI panel

#### Neutral Colors (Slate)
- Text: `slate-900` / `slate-50` (light/dark)
- Secondary text: `slate-600` / `slate-400` (light/dark)
- Borders: `slate-200` / `slate-700` (light/dark)
- Backgrounds: `white` / `slate-800` (light/dark)

#### Accent Colors (Role-based)
- Batters: `blue-100/800` (dark: `blue-900/40` `blue-200`)
- Bowlers: `amber-100/800` (dark: `amber-900/40` `amber-200`)
- Keepers: `violet-100/800` (dark: `violet-900/40` `violet-200`)
- Captain: `indigo-100/800` (dark: `indigo-900/40` `indigo-200`)

#### Status Colors
- Success/Available: `emerald-600` with white text
- Warning/Unavailable: `rose-600` with white text
- Neutral: `slate-200` with dark text (dark mode: `slate-700`)

### Typography System

#### Section Headers (H3)
- **Size:** `text-xl` (20px)
- **Weight:** `font-semibold`
- **Color:** `text-slate-900 dark:text-slate-50`
- **Spacing:** `tracking-tight` (letter spacing)
- **Margin:** `mb-5` after heading

#### Card Titles (H4)
- **Size:** `text-lg` (18px)
- **Weight:** `font-semibold`
- **Color:** `text-slate-900 dark:text-slate-100`

#### Labels
- **Size:** `text-xs` (12px)
- **Weight:** `font-semibold`
- **Transform:** `uppercase`
- **Spacing:** `tracking-wide`
- **Color:** `text-slate-600 dark:text-slate-400`

#### Body Text
- **Size:** `text-sm` or `text-base` (14px-16px)
- **Weight:** `normal` (400)
- **Color:** `text-slate-700 dark:text-slate-300`
- **Line Height:** `leading-relaxed` (1.625)

#### Stat Values
- **Size:** `text-2xl` or `text-3xl` (24px-30px)
- **Weight:** `font-bold`
- **Color:** Role-based (emerald for success, indigo for metrics, amber for opponent)

### Spacing System

#### Section Gaps
- Between major sections: `space-y-12` (48px)
- Between cards/components: `space-y-5` or `gap-5` (20px)
- Between subsections: `space-y-4` or `gap-4` (16px)
- Within card sections: `space-y-3` (12px)

#### Card Padding
- Standard card: `p-6` (24px all sides)
- Compact sections: `p-5` (20px)
- Dense tables: `px-4 py-3` (horizontal/vertical)

#### Button Spacing
- Horizontal gap between buttons: `gap-3` minimum (12px)
- Padding inside buttons: `px-3 py-2` (compact) to `px-4 py-3` (standard)

#### Grid Gaps
- Main grid gap: `gap-12` (large sections, desktop)
- Card grids: `gap-4` or `gap-5` (16-20px)
- Stat card grid: `gap-4` (16px)
- Team members: `gap-4` (16px)

### Card Styling (Consistent Across All Components)

#### Standard Card
```tailwind
rounded-lg
border border-slate-200 dark:border-slate-700
bg-white dark:bg-slate-800
shadow-sm
hover:shadow-md transition-shadow
p-6
```

#### Hero/Featured Card (NextMatchCard)
```tailwind
rounded-lg
border border-emerald-200 dark:border-emerald-800
bg-gradient-to-br from-emerald-50 to-teal-50 
dark:from-emerald-950/30 dark:to-teal-950/30
shadow-sm hover:shadow-md transition-shadow
p-8
```

#### AI Panel Cards (OpponentStrategyAI, PerformanceAIChat, TeamStrategyAI)
```tailwind
rounded-lg
border border-[color]-200 dark:border-[color]-800
bg-gradient-to-br from-[color]-50 to-[alternate]-50
dark:from-[color]-950/20 dark:to-[alternate]-950/20
p-6
```

### Dark Mode Implementation

**All components implement full dark mode support with:**
- `dark:` prefixed variants for ALL color changes
- Proper contrast ratios maintained in both modes
- Borders that are visible in both light and dark
- Text that remains readable (4.5:1+ contrast)
- No hardcoded colors - all use Tailwind's color system

**Example pattern:**
```tsx
className="bg-white dark:bg-slate-800 
           text-slate-900 dark:text-slate-100
           border-slate-200 dark:border-slate-700"
```

### Responsive Breakpoints

- **Mobile First:** All components start at mobile width
- **SM (640px):** Grid adjustments for small tablets
- **MD (768px):** Two-column layouts activate
- **LG (1024px):** Full desktop experience with optimized spacing

#### Specific Responsive Patterns
- `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` - Grid scaling
- `px-4 sm:px-6 lg:px-8` - Horizontal padding
- `text-xs md:text-sm` - Typography scaling
- `gap-4 lg:gap-12` - Gap scaling

---

## Verification Checklist

- [x] All components use Tailwind CSS variables, no hardcoded hex values
- [x] Color system is consistent across all 10 components
- [x] Dark mode `dark:` prefix applied to ALL color-dependent classes
- [x] Typography hierarchy follows spec (H3 → H4 → labels → body → metrics)
- [x] Spacing uses consistent increment system (4/8/12/16/20/24/48px)
- [x] Cards have consistent styling (border, radius, shadow, padding)
- [x] Responsive layouts tested (mobile/tablet/desktop)
- [x] Contrast ratios verified (4.5:1+ for text, 3:1+ for graphics)
- [x] Hover states provide visual feedback
- [x] Focus states visible for accessibility

---

## Component-Specific Notes

### NextMatchCard
- Hero section with emerald accent (represents upcoming match importance)
- Large typography (text-3xl for "vs")
- Gradient background for visual hierarchy
- Live indicator pulse animation

### OpponentAnalysis
- Amber accent color to distinguish from personal stats
- Two-card grid layout (batter + bowler)
- Color-coded stat values by importance

### PerformanceSummary
- Table layout with condensed typography
- Row highlighting for most recent match (emerald bg)
- Status badges with semantic colors (green for not out, red for caught, etc.)

### PerformanceAIInsights
- Indigo-themed panel for personal AI
- Prose formatting for readable AI text output
- Info banner at bottom with light icon

### TeamMembersList
- Responsive grid (1 col mobile → 3 cols desktop)
- Role badges with color coding
- Clickable cards with hover effect

### TeamInsights
- 4-stat card grid at top (plays, wins, losses, win rate)
- Top performers in colored gradient cards below
- Key metrics section with neutral styling

### AvailabilityToggle
- Two primary action buttons (emerald for IN, rose for OUT)
- Status indicator dot below selection
- Clear reset button

---

## Usage Notes

1. **Never override** the color system - use semantic naming (e.g., emerald for success)
2. **Always include** `dark:` variant for colors in dark mode
3. **Maintain spacing** - use gap utilities, not margins
4. **Respect typography** - section headers are H3, card titles are H4
5. **Test responsive** - components should work at 375px, 768px, 1024px+
