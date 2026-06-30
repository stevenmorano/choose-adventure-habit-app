# Grovebound Architecture

## Overview

Grovebound is a static single-page web app. It uses plain HTML, CSS, and JavaScript, with no build process or external dependencies.

The app is intentionally small:

- `index.html` provides the app shell and bottom navigation.
- `styles.css` defines the mobile-first visual system and responsive layout.
- `app.js` owns data, rendering, persistence, and interactions.
- `manifest.webmanifest` provides basic PWA metadata.

## Runtime Flow

1. Browser loads `index.html`.
2. `app.js` reads saved state from `localStorage`.
3. State is normalized and passed through `beginDay()`.
4. The active view renders into `.app-main`.
5. Event listeners are rebound after each render.
6. Mutations update state, persist it, and rerender the active view.

The app does not use client-side routing. View state is stored in memory as `activeView`.

## State Model

State is stored under:

```text
grovebound.state.v1
```

Shape:

```js
{
  habits: [
    {
      id: "move",
      title: "Move for 10 minutes",
      cue: "Walk, stretch, dance, or do anything that wakes the body.",
      active: true
    }
  ],
  dailyLog: {
    "2026-06-29": {
      move: true
    }
  },
  dailyTarget: 2,
  story: {
    currentIndex: 0,
    unlockedNodeIds: ["threshold"],
    chosenTags: [],
    lastConsequence: "",
    completed: false
  },
  meta: {
    streak: 0,
    lastActiveDate: "",
    lastCompletedDate: "",
    lastStoryAdvanceDate: "",
    notice: ""
  }
}
```

## Habit Rules

- Only active habits count toward the daily target.
- The default daily target is 2.
- If active habits are fewer than the target, the target is clamped.
- If all habits are inactive or deleted, story progress is blocked until a habit is added or reactivated.
- Completing the target unlocks one story advance for the current day.
- Additional completions do not unlock additional story beats that same day.

## Story Rules

Story content lives in the `storyNodes` array in `app.js`.

Each node has:

- `id`: stable node identifier.
- `title`: display title.
- `scene`: short scene caption used in the forest panel and path map.
- `text`: main story passage.
- `choices`: two or more options.

Each choice has:

- `label`: button text.
- `tag`: stored choice marker for future branching or personalization.
- `consequence`: immediate flavor text shown after the choice.

The current prototype uses converging branches. Choices store tags and consequences, then advance to the next node in order.

## Adding Story Content

To add a new story beat:

1. Add a new object to `storyNodes`.
2. Give it a unique `id`.
3. Include at least two choices.
4. Keep passages short enough for mobile reading.
5. Verify the Path view shows the new node.

Avoid changing existing node ids after users have saved progress. Saved state depends on them.

## Adding App Features

Good next features:

- Export/import local progress as JSON.
- More chapters in separate data files.
- Optional reminder copy without notifications.
- A proper PWA icon set.
- Account-backed sync once the local model stabilizes.

Features to defer:

- Authentication.
- Payments.
- Social/accountability groups.
- Complex branching engine.
- Unlimited story advancement.

## Persistence Notes

The prototype stores data in browser `localStorage`, which is easy to inspect and reset but not secure storage. Do not treat it as private or durable across devices.

Future backend migration should preserve the state boundaries already present:

- habits
- dailyLog
- dailyTarget
- story
- meta

## Known Environment Notes

During local verification, port `8080` failed with a Windows socket permission error. Port `5173` worked. If serving fails, try another local port.
