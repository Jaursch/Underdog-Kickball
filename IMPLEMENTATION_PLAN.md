# Selectable League Configuration - Implementation Plan

## Overview
This document outlines the changes needed to implement a Settings tab where users can select and switch between different Underdog Sports leagues.

---

## Current Architecture

### League ID Hardcoding
- **Primary source**: `lib/scrape/constants.ts`
  - `LEAGUE_ID = "99964"` is hardcoded
  - `MY_TEAM_ID = "1004292"` (The Walk-On Wonders) is hardcoded
  - URLs are built using these constants:
    - `STANDINGS_URL = https://www.underdogportland.com/league/99964/standings`
    - `SCHEDULE_URL = https://www.underdogportland.com/league/99964/schedule`

### Data Flow
1. **Entry point**: `app/page.tsx` (server component, `force-dynamic`)
2. **Fetches data**:
   - `fetchStandings()` → scrapes standings using hardcoded LEAGUE_ID
   - `fetchSchedule()` → scrapes schedule using hardcoded LEAGUE_ID
3. **Calculates stats**:
   - `computeStrengthOfSchedule()` (lib/sos.ts)
   - `computeColleyRatings()` (lib/colley.ts)
4. **Renders**: Components receive pre-computed data
   - TeamHero, StandingsTable, AdvancedStatsPanel, etc.

### Client State
- Currently: None (pure server-side rendering)
- Uses: Next.js `router.refresh()` for updates (RefreshButton component)

---

## Proposed Implementation

### Phase 1: Settings Storage & UI

#### 1.1 Create Settings Context/Hook
**File**: `lib/settings-context.tsx`

- Store selected league ID in `localStorage` (client-side)
- Provide context provider for accessing current league
- Also store MY_TEAM_ID per league (configurable)

```typescript
// Example structure
interface LeagueSetting {
  leagueId: string;
  teamId: string;
  leagueName?: string; // Display name
}

interface SettingsContextType {
  currentLeague: LeagueSetting;
  setCurrentLeague: (league: LeagueSetting) => void;
  savedLeagues: LeagueSetting[];
  addLeague: (league: LeagueSetting) => void;
  removeLeague: (leagueId: string) => void;
}
```

#### 1.2 Create Settings Modal Component
**File**: `components/SettingsModal.tsx`

- Accessible from header (add gear icon next to Refresh button)
- Form to input League ID and Team ID
- List of saved leagues with quick-select
- Add/Remove league functionality

#### 1.3 Update Layout
**File**: `app/layout.tsx`

- Wrap app with SettingsProvider
- Add SettingsModal trigger

---

### Phase 2: Make API Layer Dynamic

#### 2.1 Refactor scraping functions
**Files**: `lib/scrape/standings.ts`, `lib/scrape/schedule.ts`

**Current**:
```typescript
export async function fetchStandings(): Promise<Team[]> {
  const html = await fetchHtml(STANDINGS_URL);
  // ...
}
```

**Proposed**:
```typescript
export async function fetchStandings(leagueId: string): Promise<Team[]> {
  const url = `${BASE_URL}/league/${leagueId}/standings`;
  const html = await fetchHtml(url);
  // ...
}
```

- Add `leagueId` parameter to:
  - `fetchStandings(leagueId)`
  - `fetchSchedule(leagueId)`
  - Update `lib/scrape/constants.ts` to export URL builder functions

#### 2.2 Pass League ID Through App
**File**: `app/page.tsx`

- Accept league ID from client (via URL search params or server action)
- Pass to fetch functions
- Handle missing/invalid league ID gracefully

**Options**:
1. **URL Search Params** (recommended for initial load): `/?league=99964&team=1004292`
2. **Server Action** (for dynamic switching): Create action to fetch data with given league ID

```typescript
// Option 1: URL params
export default async function DashboardPage(props: {
  searchParams: Promise<{ league?: string; team?: string }>;
}) {
  const params = await props.searchParams;
  const leagueId = params.league ?? "99964"; // fallback
  const teamId = params.team ?? "1004292";
  
  const [teams, games] = await Promise.all([
    fetchStandings(leagueId),
    fetchSchedule(leagueId),
  ]);
  // ...
}
```

---

### Phase 3: Client-Side Integration

#### 3.1 Create Settings Hook
**File**: `hooks/useSettings.ts`

- Read from context
- Provide function to update league
- Trigger router navigation with new params

```typescript
export function useSettings() {
  const [league, setLeague] = useContext(SettingsContext);
  const router = useRouter();
  
  const switchLeague = (leagueId: string, teamId: string) => {
    router.push(`/?league=${leagueId}&team=${teamId}`);
  };
  
  return { currentLeague: league, switchLeague };
}
```

#### 3.2 Update SettingsModal
- Call `switchLeague()` when user selects a league
- Show loading state while fetching
- Display error if league data fails to load

#### 3.3 Update Header
**File**: `app/page.tsx`

- Make title dynamic based on selected league
- Update "Underdog Sports Leagues Portland" subtitle if needed

---

### Phase 4: Handle Edge Cases

#### 4.1 Invalid League IDs
- Return user-friendly error
- Fall back to default league
- Provide guidance on finding league ID

#### 4.2 Missing/Invalid Team ID
- Show list of teams in league
- Let user select their team
- Or show full standings without hero section

#### 4.3 Network Errors
- Cache failed requests gracefully
- Show error message with retry option
- Maintain previous data if available

---

## Affected Files

### Direct Changes Required
| File | Change | Complexity |
|------|--------|-----------|
| `lib/scrape/constants.ts` | Add URL builders, remove hardcoded IDs | Low |
| `lib/scrape/standings.ts` | Add `leagueId` parameter | Low |
| `lib/scrape/schedule.ts` | Add `leagueId` parameter | Low |
| `app/page.tsx` | Accept league ID from params, update UI | Medium |
| `app/layout.tsx` | Add SettingsProvider | Low |
| `components/RefreshButton.tsx` | Update to use settings context | Low |

### New Files
| File | Purpose | Complexity |
|------|---------|-----------|
| `lib/settings-context.tsx` | Settings management | Medium |
| `hooks/useSettings.ts` | Settings hook | Low |
| `components/SettingsModal.tsx` | UI for settings | Medium |

### No Changes (Logic is generic)
- `lib/colley.ts` ✅ (works with any teams/games)
- `lib/sos.ts` ✅ (works with any teams/games)
- `lib/rank-history.ts` ✅ (works with any teams)
- `components/StandingsTable.tsx` ✅ (receives data as prop)
- `components/AdvancedStatsPanel.tsx` ✅ (receives data as prop)

---

## Potential Issues & Mitigations

### Issue 1: **Data Recalculation Performance**
**Problem**: Colley ratings, SoS calculations run on every league switch (could be slow for large leagues)

**Mitigation**:
- Results are already computed server-side, should be fine
- Consider adding a loading skeleton while fetching
- Could cache results temporarily in-client if switching back and forth

**Risk Level**: 🟡 Medium

---

### Issue 2: **Hardcoded Text in UI**
**Problem**: 
```tsx
<p className="text-xs...">Underdog Sports Leagues Portland</p>
<h1>Summer Softcore Kickball at Irving Tuesdays</h1>
```
These are hardcoded league-specific names

**Mitigation**:
- Store league metadata (name, subtitle) with league settings
- Fetch this from Underdog site, or let user input
- OR: Parse from Underdog page title/h1

**Risk Level**: 🟡 Medium

---

### Issue 3: **MY_TEAM_ID Not Universal**
**Problem**: The "highlighted team" (MY_TEAM_ID) is currently hardcoded. Different leagues need different team IDs.

**Mitigation**:
- Store MY_TEAM_ID per league in settings
- Require user to select their team when switching leagues
- Show full standings without hero if team not found

**Risk Level**: 🟡 Medium

---

### Issue 4: **URL Structure Assumptions**
**Problem**: `fetchSchedule()`, `fetchStandings()` scrape HTML. URL structure could change between leagues.

**Mitigation**:
- Add error handling for unexpected HTML structures
- Log/display helpful error if parsing fails
- Test with multiple leagues during implementation
- Consider adding validations (e.g., check table class names exist)

**Risk Level**: 🟡 Medium

---

### Issue 5: **localStorage Persistence**
**Problem**: Using `localStorage` for settings might not work:
- User might expect sync across devices
- Incognito/private browsing loses data
- Could confuse users who clear cache

**Mitigation**:
- Add in-session memory fallback if localStorage unavailable
- Consider using URL params as source-of-truth (users can bookmark)
- Optional: Add backend storage if privacy concerns resolved

**Risk Level**: 🟡 Medium

---

### Issue 6: **Cross-League Consistency**
**Problem**: Different leagues might have:
- Different number of divisions
- Different schedule formats
- Different scoring systems

**Mitigation**:
- Code is generic (works with any division count, schedule format, scoring)
- Test with 2-3 leagues before deploying
- Add league validation to catch structure differences early

**Risk Level**: 🟡 Medium

---

### Issue 7: **Rate Limiting / Scraping**
**Problem**: Switching leagues frequently might trigger rate limits on Underdog site

**Mitigation**:
- Add 1-2 second debounce between requests
- Cache results for 30-60 seconds
- Show "updated X minutes ago" and explain caching

**Risk Level**: 🟢 Low (Underdog site doesn't seem to rate limit aggressively)

---

### Issue 8: **Concurrent Requests**
**Problem**: User switches league quickly → old request comes back after new one → stale data shown

**Mitigation**:
- Use React `useTransition()` (already in RefreshButton)
- Track request ID/timestamp, ignore older responses
- Show loading skeleton while fetching

**Risk Level**: 🟡 Medium

---

## Implementation Sequence

1. **Day 1**: Refactor scraping functions (`constants.ts`, `standings.ts`, `schedule.ts`)
2. **Day 1-2**: Create settings context and hook (`settings-context.tsx`, `useSettings.ts`)
3. **Day 2**: Update `app/page.tsx` to accept league params
4. **Day 2-3**: Build SettingsModal component
5. **Day 3**: Integration testing, error handling
6. **Day 3+**: Polish, styling, edge case handling

---

## Testing Checklist

- [ ] Switch between 2+ leagues successfully
- [ ] Standings, Schedule, Advanced Stats update correctly
- [ ] Settings persist after page reload
- [ ] Invalid league ID shows error
- [ ] Missing team ID is handled gracefully
- [ ] Mobile responsive (settings modal)
- [ ] Concurrent requests handled (rapid switching)
- [ ] Back button doesn't break state
- [ ] Copy/paste league link (with params) works

---

## Future Enhancements

- League directory (discover available leagues)
- Multi-team tracking per league
- Favorite leagues pinned at top
- Share league links with friends
- Historical data tracking across seasons
- Export standings to CSV/JSON
