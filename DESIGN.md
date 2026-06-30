# Grovebound Design

## Understanding Summary

- Build a mobile-ready web app for personal habit builders.
- The core loop is: complete enough daily habits, then unlock the next beat of a text-based choose-your-own-adventure story.
- The first story world is a cozy mystic forest / lost realm with light graphics.
- The app optimizes for daily consistency and emotional immersion.
- Missing a day gently pauses progress. It does not remove unlocked story progress.
- Habits begin as suggested defaults but can be customized.
- Story choices create short-term branches that converge back into a main chapter path.

## Assumptions

- First version is a single-user local web app using browser storage.
- The data model should be clean enough to support future accounts or cloud sync.
- No backend, authentication, payments, social sharing, or notifications are included in the first version.
- Daily unlock requires a target number of completed habits, such as 2 of 3.
- Habit data is not treated as highly sensitive for this prototype.
- The app should be fast on typical phones and maintainable by one developer.
- Light graphics means atmospheric UI elements and simple scene art, not a full illustrated game engine.

## Decision Log

| Decision | Alternatives Considered | Rationale |
| --- | --- | --- |
| Target audience is personal habit builders. | Students, coaches, groups. | Keeps the first product focused on individual motivation and daily consistency. |
| Optimize for daily consistency and emotional immersion. | Habit customization, fastest prototype only. | The app needs both practical habit support and enough story pull to make the reward meaningful. |
| Missed days use a gentle pause. | Narrative consequence, hard lock, catch-up window. | Avoids shame spirals and preserves the story as a positive incentive. |
| Story world is a mystic forest / lost realm. | Space, post-apocalyptic town, magical realism. | Strong visual language with low asset burden. |
| Habit setup is hybrid. | Starter habits only, fully user-defined only. | Lets users start immediately while still making the app personal. |
| Daily progress uses a target number of habits. | All habits, energy points, one keystone habit. | Provides flexibility and avoids brittle all-or-nothing behavior. |
| Story structure uses converging short-term branches. | Single path, fully branching paths. | Gives agency without making content production explode. |
| Persistence is local now, backend-ready later. | Local-only with no structure, accounts/cloud from start. | Fast to build while preserving a migration path. |
| Technical approach is a static PWA-ready local app. | React/Vite app, content-first story engine. | Best balance of speed, polish, maintainability, and low setup cost for the first version. |

## Final Design

The app is called **Grovebound**. The first screen is the actual app, not a landing page: a mobile-first adventure dashboard showing today's habit progress, the current forest scene, and the next locked or unlocked story beat. The story is the reward layer. The habits are the gate. When the user completes the daily target, for example 2 of 3 habits, the "Continue the path" action unlocks and advances the story.

Core screens:

- **Today**: habit checklist, daily target progress, unlock button, current scene.
- **Story**: current chapter text, two or three choices, recent consequence text.
- **Habits**: edit starter habits, add/delete habits, adjust daily target.
- **Progress**: streak, unlocked chapters, small map/path view.

The first version can live in a single page with tab-like navigation to keep the prototype simple and mobile-friendly.

## State Model

- `habits`: editable list of habits with id, title, cue or description, and active flag.
- `dailyLog`: records completions by date and habit id.
- `dailyTarget`: number of habits needed to unlock today's story progress.
- `story`: current chapter/node, chosen path tags, and unlocked node ids.
- `meta`: streak, last active date, onboarding/customization status, and daily story advance date.

On each load, the app checks today's date. If it is a new day, it shows fresh habit checkboxes and keeps the story where it was. If the user missed yesterday, nothing is removed; the streak can reset or become paused, but story progress remains intact. Completing enough habits unlocks one story advance for the day. After advancing, additional habits can add flavor rewards, but should not unlock unlimited story beats.

## Story Content

The first demo includes a short Chapter 1 with 4-6 story beats. Each beat offers a choice such as "follow the lanterns" or "listen at the old gate." Choices create immediate flavor text and store a tag, then converge to the next main beat.

## UI Direction

The UI should feel like a restrained fantasy tool, not a decorative landing page. Mobile comes first: one-column layout, large tap targets, bottom navigation, readable story text, and progress always visible. Desktop can expand into a two-column layout with habits on one side and story on the other.

Graphics should be lightweight but meaningful:

- A forest scene panel that changes as chapters unlock.
- Small path/map markers for story progress.
- Visual glow or gate-opening state when today's target is met.
- Simple CSS or SVG accents for trees, lanterns, ruins, and mist.

## Edge Cases

- If localStorage is unavailable, the app still renders and warns that progress may not persist.
- If saved state is malformed, reset to defaults with a visible notice.
- If all habits are deleted or inactive, show an empty state and block story unlock until a habit is added.
- If the daily target exceeds active habits, clamp it to the active habit count.

## Verification Plan

- Manual mobile viewport check.
- Verify first-run default state.
- Verify habit completion unlocks exactly one story beat per day.
- Verify refresh preserves progress.
- Verify missed-day behavior does not erase story progress.
