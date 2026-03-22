import { mockMatches } from "./matches";
import { mockPlayers } from "./players";

export const mockPlayerHubData = {
  // Current logged-in player (would come from auth context in real app)
  player: mockPlayers[0] || {
    id: "player-1",
    name: "Jonathan Smith",
    team: "Ealing CC",
    primaryRole: "Batter",
    metrics: {
      runs: 1250,
      wickets: 0,
      average: 41.7,
      strikeRate: 78.5,
      economy: 0,
    },
    ratings: {
      batting: 8.2,
      bowling: 0,
      fielding: 7.9,
      consistency: 8.1,
    },
  },

  // Next upcoming fixture
  nextFixture: (() => {
    const upcoming = mockMatches.filter((m) => m.id.startsWith("f"));
    return upcoming[0] || {
      id: "f-1",
      homeTeam: "Ealing CC",
      awayTeam: "Richmond CC",
      date: "2024-06-22",
      time: "14:00",
      venue: "Ealing Cricket Club Ground",
      format: "T20",
      opposition: {
        name: "Richmond CC",
        topBatter: "Mike Johnson",
        topBowler: "David Miller",
        players: [],
      },
    };
  })(),

  // Opponent top performer data
  opponent: {
    name: "Richmond CC",
    topPerformer: {
      id: "opp-player-1",
      name: "Mike Johnson",
      role: "Batter",
      stats: {
        runs: 580,
        average: 48.3,
        strikeRate: 152.5,
        matches: 12,
      },
      recentForm: "W W L W W",
    },
    topBowler: {
      id: "opp-player-2",
      name: "David Miller",
      role: "Bowler",
      stats: {
        wickets: 24,
        economy: 7.2,
        average: 18.5,
        matches: 12,
      },
      recentForm: "3w 1w 2w 1w 4w",
    },
  },

  // Personal performance last 5 matches
  performanceData: {
    last5Matches: [
      {
        id: "match-1",
        date: "2024-06-15",
        opposition: "Surrey CC",
        runs: 67,
        strikeRate: 78.8,
        dismissal: "Caught",
        ballsFaced: 85,
        fours: 6,
        sixes: 1,
      },
      {
        id: "match-2",
        date: "2024-06-08",
        opposition: "Middlesex 2nd",
        runs: 42,
        strikeRate: 65.6,
        dismissal: "Bowled",
        ballsFaced: 64,
        fours: 4,
        sixes: 0,
      },
      {
        id: "match-3",
        date: "2024-06-01",
        opposition: "Sussex CC",
        runs: 89,
        strikeRate: 92.7,
        dismissal: "Not Out",
        ballsFaced: 96,
        fours: 8,
        sixes: 2,
      },
      {
        id: "match-4",
        date: "2024-05-25",
        opposition: "Hampshire CC",
        runs: 56,
        strikeRate: 73.7,
        dismissal: "LBW",
        ballsFaced: 76,
        fours: 5,
        sixes: 1,
      },
      {
        id: "match-5",
        date: "2024-05-18",
        opposition: "Kent CC",
        runs: 73,
        strikeRate: 85.9,
        dismissal: "Caught",
        ballsFaced: 85,
        fours: 7,
        sixes: 2,
      },
    ],
  },

  // Team data
  team: {
    members: [
      {
        id: "tm-1",
        name: "David Brown",
        role: "Captain / Batter",
        stats: { runs: 1450, average: 48.3 },
      },
      {
        id: "tm-2",
        name: "James Wilson",
        role: "Bowler",
        stats: { wickets: 32, economy: 6.8 },
      },
      {
        id: "tm-3",
        name: "Robert Taylor",
        role: "All-rounder",
        stats: { runs: 820, wickets: 18 },
      },
      {
        id: "tm-4",
        name: "Michael Chen",
        role: "Batter",
        stats: { runs: 1120, average: 44.2 },
      },
      {
        id: "tm-5",
        name: "Alex Kumar",
        role: "Bowler",
        stats: { wickets: 28, economy: 7.1 },
      },
      {
        id: "tm-6",
        name: "Sophie Morris",
        role: "Wicket Keeper",
        stats: { runs: 680, average: 38.2 },
      },
    ],
    analytics: {
      matchesPlayed: 12,
      wins: 8,
      losses: 3,
      draws: 1,
      avgScore: 168.5,
      bowlingEconomy: 7.2,
      topBatter: { name: "David Brown", runs: 1450 },
      topBowler: { name: "James Wilson", wickets: 32 },
      winRate: 67,
    },
  },

  // AI Response templates
  aiResponses: {
    opponentStrategy: `**Playing against Mike Johnson:**

Mike is a confident strokemaker with a strong record against spin. Key areas to focus on:

1. **Early aggression** - He likes to dominate from ball one. Bowl tight lines early to build dot balls.

2. **Change of pace** - Mix up your speeds. He struggles against slower deliveries bowled into his stumps.

3. **Short ball strategy** - He has a weakness to short-pitched bowling but is quick to pull. Use tactical short balls with a deep square leg.

4. **Field placement** - Set a mid-off, mid-on, and slip cordon. He tends to drive hard through mid-off against medium pace.

5. **Attack the stumps** - Keep deliveries full on off stump. Avoid short stuff outside his range.

**Dismissal history:** Caught drives (35%), LBW (25%), Bowled (20%), Run out (15%)

Recent form suggests he's in excellent touch (240 runs in last 4 matches). Play disciplined cricket.`,

    performanceInsights: `**Your form analysis (last 5 matches):**

You're getting starts consistently (avg 65.4 runs) but struggling to convert them into big scores. Key patterns:

1. **Early dismissals** - You're getting out in the middle overs (balls 40-60) rather than seeing matches through.

2. **Spin vulnerability** - 60% of your dismissals come against spinners. Concentration needed against slower bowlers.

3. **Strike rate dips** - Your SR drops to 65% when facing quality bowling, suggesting you're playing too defensively.

4. **Positive news** - Your one "Not Out" (89 runs) shows you can score big when you commit. Channel that aggression early.

**Next match focus:** Get through first 20 balls against medium pace, then accelerate against spin. Target 30+ before ball 40.`,

    teamStrategy: `**Richmond CC Analysis - Team Strategy for Ealing CC**

**Their Strengths:**
- Strong top order (Johnson, Ahmed averaging 45+)
- Quality pace attack led by Miller (24 wickets @ 18.5)
- Solid fielding unit, especially catching

**Our Game Plan:**

**Batting:**
1. Aggressive powerplay (target 50/0 in 6 overs)
2. Attack the spinners - they don't have a standout spinner
3. Build partnerships - avoid quick wickets in middle overs
4. Target: 180+

**Bowling:**
1. Early breakthroughs - Remove Johnson/Ahmed in first 10 overs
2. Maintain tight line against tail - they bat deep
3. Variations crucial - Mix pace, change of length
4. Death bowling - expect big hitters, plan accordingly

**Fielding:**
1. Keep catching sharp - they're strong on leg side
2. Save runs on boundaries - field aggressively
3. Run out opportunities - they're quick runners

**Key Players to Watch:**
- Our side: David (captain's role in powerplay), James (early wickets)
- Their side: Mike Johnson (most dangerous), David Miller (bowler)`,

    performanceInsightsQuestions: [
      "How can I improve my conversion rate?",
      "Why am I struggling against spin?",
      "What's my weakest dismissal pattern?",
      "How do I build bigger innings?",
    ],

    opponentStrategyQuestions: [
      "How should I face Mike Johnson?",
      "What's his weakness against my bowling style?",
      "Where does he usually bowl?",
      "What field should we set?",
    ],

    teamStrategyQuestions: [
      "How should our team play against Richmond CC?",
      "What's our best batting strategy?",
      "Who are their key threats?",
      "What should our bowling plan be?",
    ],
  },
};
