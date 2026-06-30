(function () {
  "use strict";

  const STORAGE_KEY = "grovebound.state.v1";
  const DAY_MS = 24 * 60 * 60 * 1000;

  const storyNodes = [
    {
      id: "threshold",
      title: "The Green Threshold",
      scene: "A moss-soft archway waits where the walking path should end.",
      text: "At dusk, the old trail behind your home grows a second shadow. Lanterns blink awake between the trees, each one bright as a held breath. A gate made of living branches opens just wide enough for you.",
      choices: [
        {
          label: "Step through with one hand on the bark.",
          tag: "careful",
          consequence: "The bark warms under your palm and remembers your name."
        },
        {
          label: "Follow the lanterns without looking back.",
          tag: "bold",
          consequence: "The lanterns lift higher, pleased by your nerve."
        }
      ]
    },
    {
      id: "lantern-brook",
      title: "The Lantern Brook",
      scene: "A narrow brook carries golden lights instead of leaves.",
      text: "The path slopes toward black water, where small lanterns drift upstream against the current. A fox-shaped bell hangs from a cedar branch. When the wind moves it, the sound is almost a question.",
      choices: [
        {
          label: "Ring the fox bell.",
          tag: "bell",
          consequence: "A silver note crosses the brook. Something on the far bank answers."
        },
        {
          label: "Kneel and catch one lantern.",
          tag: "lantern",
          consequence: "The lantern shows a tiny map inked in moving green."
        }
      ]
    },
    {
      id: "root-library",
      title: "The Root Library",
      scene: "Books grow from roots under a roof of woven branches.",
      text: "Beyond the brook, the forest opens into a library with no walls. Its shelves are roots, its pages are leaves, and every book seems to be waiting for a reader who has kept one small promise today.",
      choices: [
        {
          label: "Read the book with your name on the spine.",
          tag: "self",
          consequence: "The first page is blank until your breath touches it."
        },
        {
          label: "Read the oldest book in the hollow.",
          tag: "lore",
          consequence: "The forest's oldest road curls across the page like a sleeping vine."
        }
      ]
    },
    {
      id: "sleeping-stag",
      title: "The Sleeping Stag",
      scene: "A stone stag sleeps beneath a crown of moonlit vines.",
      text: "At the hilltop, a stag carved from pale stone rests across the path. Vines bind its antlers to the moon. One eye opens, green and ancient, and the ground hums with the patience of roots.",
      choices: [
        {
          label: "Offer the stag a lantern from the brook.",
          tag: "gift",
          consequence: "The lantern settles between its antlers and burns blue."
        },
        {
          label: "Ask what the forest wants from you.",
          tag: "question",
          consequence: "The answer arrives as a feeling: return tomorrow, and return changed."
        }
      ]
    },
    {
      id: "dawn-grove",
      title: "The Dawn Grove",
      scene: "The first grove brightens, but a deeper path appears behind it.",
      text: "Morning touches the hidden grove before the rest of the world. The gate behind you remains open now, a quiet invitation. Ahead, three paths braid into the green distance, and each waits for another day of kept promises.",
      choices: [
        {
          label: "Mark the eastern path with a ribbon.",
          tag: "east",
          consequence: "The ribbon flutters toward a warm wind and a future chapter."
        },
        {
          label: "Leave a stone cairn by the gate.",
          tag: "cairn",
          consequence: "The stones settle into place as if they have always stood there."
        }
      ]
    }
  ];

  const defaultState = {
    habits: [
      {
        id: "move",
        title: "Move for 10 minutes",
        cue: "Walk, stretch, dance, or do anything that wakes the body.",
        active: true
      },
      {
        id: "water",
        title: "Drink a full glass of water",
        cue: "A small offering to the future version of you.",
        active: true
      },
      {
        id: "reflect",
        title: "Write one honest sentence",
        cue: "Name what mattered today, even if it was tiny.",
        active: true
      }
    ],
    dailyLog: {},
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
  };

  let state = loadState();
  let activeView = "today";
  const main = document.querySelector(".app-main");
  const navButtons = Array.from(document.querySelectorAll(".nav-item"));

  function todayKey(date = new Date()) {
    return date.toISOString().slice(0, 10);
  }

  function addDays(dateKey, days) {
    const date = new Date(`${dateKey}T00:00:00`);
    return todayKey(new Date(date.getTime() + days * DAY_MS));
  }

  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(defaultState));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return beginDay(cloneDefaultState());
      }
      const parsed = JSON.parse(raw);
      return beginDay(normalizeState(parsed));
    } catch (error) {
      const fallback = cloneDefaultState();
      fallback.meta.notice = "Saved progress could not be read, so Grovebound started fresh.";
      return beginDay(fallback);
    }
  }

  function normalizeState(value) {
    const next = cloneDefaultState();
    if (!value || typeof value !== "object") return next;
    next.habits = Array.isArray(value.habits) ? value.habits.filter(Boolean).map(normalizeHabit) : next.habits;
    next.dailyLog = value.dailyLog && typeof value.dailyLog === "object" ? value.dailyLog : {};
    next.dailyTarget = Number.isFinite(value.dailyTarget) ? value.dailyTarget : next.dailyTarget;
    next.story = { ...next.story, ...(value.story || {}) };
    next.meta = { ...next.meta, ...(value.meta || {}) };
    next.story.currentIndex = clampNumber(next.story.currentIndex, 0, storyNodes.length - 1);
    next.story.unlockedNodeIds = Array.isArray(next.story.unlockedNodeIds) ? next.story.unlockedNodeIds : ["threshold"];
    next.story.chosenTags = Array.isArray(next.story.chosenTags) ? next.story.chosenTags : [];
    return next;
  }

  function normalizeHabit(habit) {
    return {
      id: String(habit.id || makeId("habit")),
      title: String(habit.title || "Untitled habit").trim() || "Untitled habit",
      cue: String(habit.cue || "").trim(),
      active: habit.active !== false
    };
  }

  function beginDay(next) {
    const today = todayKey();
    const activeCount = activeHabits(next).length;
    next.dailyTarget = clampNumber(next.dailyTarget, activeCount > 0 ? 1 : 0, Math.max(activeCount, 0));
    if (!next.dailyLog[today]) next.dailyLog[today] = {};

    if (next.meta.lastActiveDate && next.meta.lastActiveDate !== today) {
      const yesterday = addDays(today, -1);
      const completedYesterday = next.meta.lastCompletedDate === yesterday;
      if (!completedYesterday) next.meta.streak = 0;
    }

    next.meta.lastActiveDate = today;
    persist(next);
    return next;
  }

  function persist(nextState = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (error) {
      nextState.meta.notice = "Progress is visible, but this browser is not saving local data.";
    }
  }

  function activeHabits(nextState = state) {
    return nextState.habits.filter((habit) => habit.active);
  }

  function todayCompletions() {
    const log = state.dailyLog[todayKey()] || {};
    return activeHabits().filter((habit) => log[habit.id]).length;
  }

  function isUnlockedToday() {
    return activeHabits().length > 0 && todayCompletions() >= state.dailyTarget;
  }

  function canAdvanceStory() {
    return isUnlockedToday() && state.meta.lastStoryAdvanceDate !== todayKey() && !state.story.completed;
  }

  function currentNode() {
    return storyNodes[state.story.currentIndex] || storyNodes[0];
  }

  function updateStreakAfterCompletion() {
    const today = todayKey();
    if (state.meta.lastCompletedDate === today) return;
    const yesterday = addDays(today, -1);
    state.meta.streak = state.meta.lastCompletedDate === yesterday ? state.meta.streak + 1 : 1;
    state.meta.lastCompletedDate = today;
  }

  function toggleHabit(habitId) {
    const today = todayKey();
    if (!state.dailyLog[today]) state.dailyLog[today] = {};
    state.dailyLog[today][habitId] = !state.dailyLog[today][habitId];
    if (isUnlockedToday()) updateStreakAfterCompletion();
    persist();
    render();
  }

  function chooseStory(choiceIndex) {
    if (!canAdvanceStory()) return;
    const node = currentNode();
    const choice = node.choices[choiceIndex];
    if (!choice) return;

    state.story.chosenTags.push(choice.tag);
    state.story.lastConsequence = choice.consequence;
    state.meta.lastStoryAdvanceDate = todayKey();

    if (state.story.currentIndex < storyNodes.length - 1) {
      state.story.currentIndex += 1;
      const nextNode = currentNode();
      if (!state.story.unlockedNodeIds.includes(nextNode.id)) {
        state.story.unlockedNodeIds.push(nextNode.id);
      }
    } else {
      state.story.completed = true;
    }

    updateStreakAfterCompletion();
    persist();
    activeView = "story";
    render();
  }

  function setActiveView(view) {
    activeView = view;
    render();
  }

  function render() {
    syncNav();
    const viewRenderers = {
      today: renderToday,
      story: renderStory,
      habits: renderHabits,
      progress: renderProgress
    };
    main.innerHTML = viewRenderers[activeView]();
    bindViewEvents();
  }

  function syncNav() {
    navButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.view === activeView);
    });
  }

  function renderHeader(title, subtitle, extra = "") {
    return `
      <header class="topbar">
        <div>
          <p class="eyebrow">Grovebound</p>
          <h1>${escapeHtml(title)}</h1>
          <p class="subtitle">${escapeHtml(subtitle)}</p>
        </div>
        ${extra}
      </header>
      ${state.meta.notice ? `<div class="notice">${escapeHtml(state.meta.notice)}</div>` : ""}
    `;
  }

  function renderScene() {
    const unlocked = isUnlockedToday();
    const node = currentNode();
    return `
      <section class="forest-scene ${unlocked ? "is-unlocked" : ""}" aria-label="Current forest scene">
        <div class="moon"></div>
        <div class="tree one"></div>
        <div class="tree two"></div>
        <div class="tree three"></div>
        <div class="gate"></div>
        <div class="path"></div>
        <div class="mist"></div>
        <p class="scene-caption">${escapeHtml(node.scene)} ${unlocked ? "The way ahead is glowing." : "The gate waits for today's promises."}</p>
      </section>
    `;
  }

  function renderToday() {
    const completed = todayCompletions();
    const active = activeHabits();
    const progress = state.dailyTarget > 0 ? Math.min(100, Math.round((completed / state.dailyTarget) * 100)) : 0;
    const lockedMessage = active.length
      ? `${Math.max(state.dailyTarget - completed, 0)} more habit${state.dailyTarget - completed === 1 ? "" : "s"} to open the path.`
      : "Add an active habit to open the path.";

    return `
      ${renderHeader("Today", "Keep a few promises. The forest answers.", `<span class="pill">${completed}/${state.dailyTarget} lit</span>`)}
      <div class="grid dashboard-grid">
        <div class="grid">
          ${renderScene()}
          <section class="panel">
            <div class="panel-body">
              <h2>Daily Gate</h2>
              <div class="progress-ring" style="--progress: ${progress}%"><span>${completed}/${state.dailyTarget}</span></div>
              <p class="muted">${isUnlockedToday() ? "The path is open for one story step today." : lockedMessage}</p>
              <div class="actions">
                <button class="btn" data-action="go-story" ${canAdvanceStory() ? "" : "disabled"} type="button">Continue the path</button>
                <button class="btn secondary" data-action="go-habits" type="button">Edit habits</button>
              </div>
            </div>
          </section>
        </div>
        <section class="panel">
          <div class="panel-body">
            <h2>Today's Habits</h2>
            ${renderHabitChecklist()}
          </div>
        </section>
      </div>
    `;
  }

  function renderHabitChecklist() {
    const active = activeHabits();
    if (!active.length) {
      return `<div class="empty">No active habits yet. Add one in Habits to start opening the forest gate.</div>`;
    }
    const log = state.dailyLog[todayKey()] || {};
    return `
      <ul class="habit-list">
        ${active.map((habit) => `
          <li class="habit-item">
            <input data-action="toggle-habit" data-id="${escapeAttr(habit.id)}" type="checkbox" ${log[habit.id] ? "checked" : ""} aria-label="${escapeAttr(habit.title)}">
            <div>
              <p class="habit-title">${escapeHtml(habit.title)}</p>
              <p class="habit-cue">${escapeHtml(habit.cue || "A small promise for today.")}</p>
            </div>
          </li>
        `).join("")}
      </ul>
    `;
  }

  function renderStory() {
    const node = currentNode();
    const status = canAdvanceStory()
      ? "Choose how you enter the next scene."
      : state.meta.lastStoryAdvanceDate === todayKey()
        ? "You have taken today's story step. Return tomorrow after your habits."
        : "Complete today's target to choose what happens next.";

    return `
      ${renderHeader("Story", status, `<span class="pill">Chapter ${state.story.currentIndex + 1}/${storyNodes.length}</span>`)}
      <div class="grid dashboard-grid">
        ${renderScene()}
        <section class="panel">
          <div class="panel-body">
            <p class="eyebrow">${escapeHtml(node.title)}</p>
            <p class="story-text">${escapeHtml(node.text)}</p>
            ${state.story.lastConsequence ? `<div class="notice">${escapeHtml(state.story.lastConsequence)}</div>` : ""}
            ${state.story.completed ? renderCompletedStory() : renderChoices(node)}
          </div>
        </section>
      </div>
    `;
  }

  function renderChoices(node) {
    return `
      <ul class="story-choice-list">
        ${node.choices.map((choice, index) => `
          <li>
            <button class="choice-card" data-action="choose-story" data-index="${index}" ${canAdvanceStory() ? "" : "disabled"} type="button">
              ${escapeHtml(choice.label)}
            </button>
          </li>
        `).join("")}
      </ul>
    `;
  }

  function renderCompletedStory() {
    return `
      <div class="empty">
        Chapter 1 is complete. The deeper forest is waiting for the next content drop.
      </div>
    `;
  }

  function renderHabits() {
    const activeCount = activeHabits().length;
    return `
      ${renderHeader("Habits", "Shape the promises that power your adventure.", `<span class="pill">${activeCount} active</span>`)}
      <div class="grid dashboard-grid">
        <section class="panel">
          <div class="panel-body">
            <h2>Daily Target</h2>
            <label class="field">
              <span>Habits needed to unlock one story beat</span>
              <select data-action="set-target">
                ${targetOptions(activeCount)}
              </select>
            </label>
            <p class="muted">The target clamps to your number of active habits, so the gate never asks for the impossible.</p>
          </div>
        </section>
        <section class="panel">
          <div class="panel-body">
            <h2>Add Habit</h2>
            <form class="form-grid" data-action="add-habit">
              <label class="field">
                <span>Habit name</span>
                <input name="title" required maxlength="60" placeholder="Read for 10 minutes">
              </label>
              <label class="field">
                <span>Cue or note</span>
                <textarea name="cue" rows="3" maxlength="140" placeholder="Make it small enough to do on a hard day."></textarea>
              </label>
              <button class="btn" type="submit">Add habit</button>
            </form>
          </div>
        </section>
      </div>
      <section class="panel" style="margin-top: 14px;">
        <div class="panel-body">
          <h2>Your Habits</h2>
          <div class="grid">
            ${state.habits.map(renderHabitEditor).join("")}
          </div>
        </div>
      </section>
    `;
  }

  function renderHabitEditor(habit) {
    return `
      <article class="habit-edit">
        <div class="habit-edit-row">
          <div>
            <h3>${escapeHtml(habit.title)}</h3>
            <p class="habit-cue">${escapeHtml(habit.cue || "No cue yet.")}</p>
          </div>
          <label class="pill">
            <input data-action="set-active" data-id="${escapeAttr(habit.id)}" type="checkbox" ${habit.active ? "checked" : ""}>
            Active
          </label>
        </div>
        <form class="form-grid" data-action="edit-habit" data-id="${escapeAttr(habit.id)}">
          <label class="field">
            <span>Name</span>
            <input name="title" required maxlength="60" value="${escapeAttr(habit.title)}">
          </label>
          <label class="field">
            <span>Cue</span>
            <textarea name="cue" rows="2" maxlength="140">${escapeHtml(habit.cue)}</textarea>
          </label>
          <div class="actions">
            <button class="btn secondary" type="submit">Save</button>
            <button class="btn danger" data-action="delete-habit" data-id="${escapeAttr(habit.id)}" type="button">Delete</button>
          </div>
        </form>
      </article>
    `;
  }

  function targetOptions(activeCount) {
    if (activeCount <= 0) return `<option value="0">0</option>`;
    return Array.from({ length: activeCount }, (_, index) => index + 1)
      .map((value) => `<option value="${value}" ${state.dailyTarget === value ? "selected" : ""}>${value}</option>`)
      .join("");
  }

  function renderProgress() {
    const completedToday = todayCompletions();
    const unlockedCount = state.story.unlockedNodeIds.length;
    return `
      ${renderHeader("Path", "A quiet record of promises kept and doors opened.", `<span class="pill">${unlockedCount}/${storyNodes.length} scenes</span>`)}
      <div class="grid dashboard-grid">
        <section class="panel">
          <div class="panel-body">
            <h2>Progress</h2>
            <div class="stat-grid">
              <div class="stat"><strong>${state.meta.streak}</strong><span>day streak</span></div>
              <div class="stat"><strong>${completedToday}</strong><span>habits today</span></div>
              <div class="stat"><strong>${unlockedCount}</strong><span>scenes found</span></div>
              <div class="stat"><strong>${state.story.chosenTags.length}</strong><span>choices made</span></div>
            </div>
            <div class="actions">
              <button class="btn danger" data-action="reset" type="button">Reset prototype</button>
            </div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-body">
            <h2>Chapter Map</h2>
            <ul class="path-list">
              ${storyNodes.map((node, index) => {
                const unlocked = state.story.unlockedNodeIds.includes(node.id);
                return `
                  <li class="${unlocked ? "is-unlocked" : ""}">
                    <span class="path-dot">${unlocked ? "✓" : index + 1}</span>
                    <div>
                      <h3>${escapeHtml(node.title)}</h3>
                      <p class="habit-cue">${unlocked ? escapeHtml(node.scene) : "Still hidden beyond the trees."}</p>
                    </div>
                  </li>
                `;
              }).join("")}
            </ul>
          </div>
        </section>
      </div>
    `;
  }

  function bindViewEvents() {
    main.querySelectorAll("[data-action='toggle-habit']").forEach((checkbox) => {
      checkbox.addEventListener("change", () => toggleHabit(checkbox.dataset.id));
    });

    main.querySelectorAll("[data-action='choose-story']").forEach((button) => {
      button.addEventListener("click", () => chooseStory(Number(button.dataset.index)));
    });

    const goStory = main.querySelector("[data-action='go-story']");
    if (goStory) goStory.addEventListener("click", () => setActiveView("story"));

    const goHabits = main.querySelector("[data-action='go-habits']");
    if (goHabits) goHabits.addEventListener("click", () => setActiveView("habits"));

    const addHabitForm = main.querySelector("[data-action='add-habit']");
    if (addHabitForm) {
      addHabitForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(addHabitForm);
        state.habits.push({
          id: makeId("habit"),
          title: String(data.get("title")).trim(),
          cue: String(data.get("cue")).trim(),
          active: true
        });
        beginDay(state);
        persist();
        render();
      });
    }

    main.querySelectorAll("[data-action='edit-habit']").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const habit = state.habits.find((item) => item.id === form.dataset.id);
        if (!habit) return;
        const data = new FormData(form);
        habit.title = String(data.get("title")).trim() || habit.title;
        habit.cue = String(data.get("cue")).trim();
        persist();
        render();
      });
    });

    main.querySelectorAll("[data-action='set-active']").forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        const habit = state.habits.find((item) => item.id === checkbox.dataset.id);
        if (!habit) return;
        habit.active = checkbox.checked;
        beginDay(state);
        persist();
        render();
      });
    });

    main.querySelectorAll("[data-action='delete-habit']").forEach((button) => {
      button.addEventListener("click", () => {
        state.habits = state.habits.filter((habit) => habit.id !== button.dataset.id);
        beginDay(state);
        persist();
        render();
      });
    });

    const targetSelect = main.querySelector("[data-action='set-target']");
    if (targetSelect) {
      targetSelect.addEventListener("change", () => {
        state.dailyTarget = Number(targetSelect.value);
        beginDay(state);
        persist();
        render();
      });
    }

    const resetButton = main.querySelector("[data-action='reset']");
    if (resetButton) {
      resetButton.addEventListener("click", () => {
        state = beginDay(cloneDefaultState());
        persist();
        activeView = "today";
        render();
      });
    }
  }

  navButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveView(button.dataset.view));
  });

  function makeId(prefix) {
    return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
  }

  function clampNumber(value, min, max) {
    const number = Number(value);
    if (!Number.isFinite(number)) return min;
    return Math.min(Math.max(Math.round(number), min), max);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  render();
})();
