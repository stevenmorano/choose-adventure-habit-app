# Grovebound Testing

## Quick Checks

Run after JavaScript changes:

```powershell
node --check app.js
```

Serve locally:

```powershell
python -m http.server 5173
```

Open:

```text
http://127.0.0.1:5173
```

## Manual Smoke Test

1. Open the app.
2. Confirm the Today view renders with three starter habits.
3. Confirm the daily target shows `0/2`.
4. Complete one habit.
5. Confirm the target shows `1/2` and the story button remains disabled.
6. Complete a second habit.
7. Confirm the target shows `2/2` and the story button enables.
8. Select **Continue the path**.
9. Choose a story option.
10. Confirm the app advances to the next scene and shows consequence text.
11. Return to Today and confirm another story advance is not available on the same day.

## Persistence Test

1. Complete at least two habits.
2. Advance the story once.
3. Refresh the browser.
4. Confirm completed habits remain checked for the current day.
5. Confirm story progress remains advanced.

## Habit Editing Test

1. Open Habits.
2. Add a new habit.
3. Confirm it appears in Today.
4. Edit the habit title.
5. Confirm the updated title appears in Today.
6. Disable the habit.
7. Confirm it no longer appears in Today.
8. Delete the habit.
9. Confirm it is removed from Habits.

## Target Clamp Test

1. Open Habits.
2. Disable or delete habits until only one active habit remains.
3. Confirm the daily target clamps to `1`.
4. Disable or delete all habits.
5. Confirm Today shows an empty state and story unlock is blocked.

## Reset Test

1. Open Path.
2. Select **Reset prototype**.
3. Confirm starter habits and the first story node return.

## Mobile Layout Test

Use browser responsive mode or a phone-sized viewport:

- 375 x 667
- 390 x 844
- 430 x 932

Check:

- Bottom navigation remains visible.
- Habit rows are easy to tap.
- Story text does not overflow.
- Forest scene does not overlap controls.
- Buttons have enough vertical spacing.

## Troubleshooting During Tests

- Use **Path -> Reset prototype** to clear app state.
- If reset is not enough, clear site data for `127.0.0.1`.
- If a local server fails on one port, try another port such as `3000`, `5173`, or `9000`.
