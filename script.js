const defaultHabits = [
  { id: 'workout', name: 'Workout', xp: 15 },
  { id: 'reading', name: 'Reading', xp: 10 },
  { id: 'coding', name: 'Coding', xp: 12 },
  { id: 'meditation', name: 'Meditation', xp: 8 },
  { id: 'water', name: 'Water', xp: 6 },
  { id: 'sleep', name: 'Sleep', xp: 8 },
  { id: 'noSocial', name: 'No Social Media', xp: 14 },
  { id: 'journal', name: 'Journal', xp: 7 },
  { id: 'running', name: 'Running', xp: 10 },
  { id: 'study', name: 'Study', xp: 13 }
];
let habits = [];
const reminders = [
  { time: '8:00 AM', label: 'Time to workout 💪' },
  { time: '10:00 AM', label: 'Water break 💧' },
  { time: '6:00 PM', label: 'Journal reflection 📝' }
];
const storageKey = 'disciplineHabitTrackerState';
const now = new Date();
const currentYear = now.getFullYear();
const currentMonthIndex = now.getMonth();
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
const dayLabels = Array.from({ length: daysInMonth }, (_, index) => index + 1);

let state = {};
const habitGrid = document.getElementById('habitGrid');
const monthLabel = document.getElementById('monthLabel');
const todayPercentage = document.getElementById('todayPercentage');
const todayCompleteCount = document.getElementById('todayCompleteCount');
const todayGoalCount = document.getElementById('todayGoalCount');
const progressBar = document.getElementById('progressBar');
const currentStreakLabel = document.getElementById('currentStreak');
const currentLevelLabel = document.getElementById('currentLevel');
const currentXpLabel = document.getElementById('currentXp');
const totalCompletedLabel = document.getElementById('totalCompleted');
const totalMissedLabel = document.getElementById('totalMissed');
const perfectDaysLabel = document.getElementById('perfectDays');
const dailyRateLabel = document.getElementById('dailyRate');
const bestHabitLabel = document.getElementById('bestHabit');
const worstHabitLabel = document.getElementById('worstHabit');
const longestStreakLabel = document.getElementById('longestStreak');
const totalXpLabel = document.getElementById('totalXp');
const avgCompletionLabel = document.getElementById('avgCompletion');
const streakSummary = document.getElementById('streakSummary');
const streakList = document.getElementById('streakList');
const levelList = document.getElementById('levelList');
const achievementList = document.getElementById('achievementList');
// Note/Reminder elements (may not exist after removal)
const noteDaySelect = document.getElementById('noteDaySelect');
const noteText = document.getElementById('noteText');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const reminderList = document.getElementById('reminderList');
const enableRemindersBtn = document.getElementById('enableReminders');
const calendarStrip = document.getElementById('calendarStrip');
const themeToggle = document.getElementById('themeToggle');
const audioToggleBtn = document.getElementById('audioToggleBtn');
const audioTrackSelect = document.getElementById('audioTrackSelect');
const audioVolume = document.getElementById('audioVolume');
const audioMuted = document.getElementById('audioMuted');
const audioStatus = document.getElementById('audioStatus');
const focusAudio = document.getElementById('focusAudio');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const dailyCompletionChart = document.getElementById('dailyCompletionChart');
const weeklyChart = document.getElementById('weeklyChart');
const monthlyChart = document.getElementById('monthlyChart');
const heatmap = document.getElementById('heatmap');
const habitSettingsList = document.getElementById('habitSettingsList');
const newHabitName = document.getElementById('newHabitName');
const newHabitXp = document.getElementById('newHabitXp');
const addHabitBtn = document.getElementById('addHabitBtn');
const themeToggleSettings = document.getElementById('themeToggleSettings');
const themeSelect = document.getElementById('themeSelect');
const toggleRemindersBtn = document.getElementById('toggleRemindersBtn');
const weekDonut1 = document.getElementById('weekDonut1');
const weekDonut2 = document.getElementById('weekDonut2');
const weekDonut3 = document.getElementById('weekDonut3');
const weekDonut4 = document.getElementById('weekDonut4');
const weekLabel1 = document.getElementById('weekLabel1');
const weekLabel2 = document.getElementById('weekLabel2');
const weekLabel3 = document.getElementById('weekLabel3');
const weekLabel4 = document.getElementById('weekLabel4');
const monthlyDonut = document.getElementById('monthlyDonut');
const totalPercentLabel = document.getElementById('totalPercent');
const noteDayCount = daysInMonth;

// Calendar full-view elements
const calendarView = document.getElementById('calendarView');
const calendarViewContainer = document.getElementById('calendarViewContainer');
const calPrev = document.getElementById('calPrev');
const calNext = document.getElementById('calNext');
const calendarMonthLabel = document.getElementById('calendarMonthLabel');
const calendarYearSelect = document.getElementById('calendarYearSelect');
let calViewMonth = currentMonthIndex;
let calViewYear = currentYear;

state = loadState();

function normalizeHabits(savedHabits) {
  if (!Array.isArray(savedHabits) || savedHabits.length === 0) {
    return JSON.parse(JSON.stringify(defaultHabits));
  }
  return savedHabits.map(habit => ({
    id: habit.id || generateHabitId(habit.name),
    name: habit.name || 'Untitled Habit',
    xp: Number(habit.xp) || 10
  }));
}

function syncHabitCompletions() {
  // Ensure legacy `state.completions` exists for backward compatibility
  state.completions = state.completions || {};
  // Ensure a per-month history structure exists
  state.history = state.history || {};
  const monthKey = getMonthKey(state.year || currentYear, state.monthIndex || currentMonthIndex);
  state.history[monthKey] = state.history[monthKey] || {};
  habits.forEach(habit => {
    // normalize legacy completions into history if needed
    if (!state.history[monthKey][habit.id]) {
      if (state.completions[habit.id]) {
        state.history[monthKey][habit.id] = state.completions[habit.id].slice(0, daysInMonth).concat(Array(Math.max(0, daysInMonth - (state.completions[habit.id]||[]).length)).fill(0));
      } else {
        state.history[monthKey][habit.id] = Array(daysInMonth).fill(0);
      }
    }
    // keep legacy key in sync for older code paths
    state.completions[habit.id] = state.history[monthKey][habit.id];
  });
  // remove completions for removed habits
  Object.keys(state.completions).forEach(id => {
    if (!habits.some(habit => habit.id === id)) delete state.completions[id];
  });
}

function getMonthKey(year, month) {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

function getCompletionsFor(habitId, year, month) {
  state.history = state.history || {};
  const key = getMonthKey(year, month);
  const days = new Date(year, month + 1, 0).getDate();
  if (!state.history[key]) state.history[key] = {};
  if (!state.history[key][habitId]) state.history[key][habitId] = Array(days).fill(0);
  return state.history[key][habitId];
}

function setCompletionAt(habitId, year, month, idx, value) {
  state.history = state.history || {};
  const key = getMonthKey(year, month);
  const days = new Date(year, month + 1, 0).getDate();
  state.history[key] = state.history[key] || {};
  state.history[key][habitId] = state.history[key][habitId] || Array(days).fill(0);
  state.history[key][habitId][idx] = value;
  // keep legacy view in sync for current month
  if (state.monthIndex === month && state.year === year) state.completions[habitId] = state.history[key][habitId];
}

function generateHabitId(name) {
  const base = String(name || 'habit').trim().replace(/[^a-zA-Z0-9]+/g, '').toLowerCase() || 'habit';
  let id = base;
  let counter = 1;
  while (habits.some(habit => habit.id === id) || (state.completions && state.completions[id])) {
    id = `${base}${counter++}`;
  }
  return id;
}

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      habits = normalizeHabits(parsed.habits);
      state = {
        monthIndex: parsed.monthIndex || currentMonthIndex,
        year: parsed.year || currentYear,
        completions: parsed.completions || {},
        notes: parsed.notes || {},
        remindersEnabled: parsed.remindersEnabled || false,
        theme: parsed.theme || 'dark',
        audioEnabled: parsed.audioEnabled || false,
        audioVolume: parsed.audioVolume ?? 0.35,
        audioMuted: parsed.audioMuted || false,
        audioTrack: parsed.audioTrack || 'assets/focus-slowed-reverb_4ttCfi9S.mp3'
      };
      state.completions = state.completions || {};
      syncHabitCompletions();
      return state;
    } catch (err) { }
  }
  habits = normalizeHabits();
  const completions = {};
  habits.forEach(habit => { completions[habit.id] = Array(daysInMonth).fill(0); });
  state = {
    monthIndex: currentMonthIndex,
    year: currentYear,
    completions,
    notes: {},
    remindersEnabled: false,
    theme: 'dark',
    audioEnabled: false,
    audioVolume: 0.35,
    audioMuted: false,
    audioTrack: 'assets/focus-slowed-reverb_4ttCfi9S.mp3'
  };
  return state;
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify({ ...state, habits }));
}

function updateMonthLabel() {
  monthLabel.textContent = `${monthNames[currentMonthIndex]} ${currentYear}`;
}

function createHabitGrid() {
  habitGrid.innerHTML = '';
  habitGrid.style.setProperty('--days', daysInMonth);
  const headerRow = document.createElement('div');
  headerRow.className = 'grid-header';
  headerRow.innerHTML = `<div>Habit / Day</div>` + dayLabels.map(day => `<div>${day}</div>`).join('');
  habitGrid.appendChild(headerRow);

  habits.forEach(habit => {
    const row = document.createElement('div');
    row.className = 'habit-row';
    const title = document.createElement('div');
    title.className = 'habit-title';
    title.textContent = habit.name;
    row.appendChild(title);
    const monthComps = getCompletionsFor(habit.id, state.year, state.monthIndex);
    monthComps.forEach((status, index) => {
      const cell = document.createElement('div');
      cell.className = `day-cell ${statusClass(status, habit.id, index)}`;
      cell.textContent = statusLabel(status);
      cell.title = `Day ${index + 1}`;
      cell.addEventListener('click', () => {
        const newStatus = (status + 1) % 3;
        setCompletionAt(habit.id, state.year, state.monthIndex, index, newStatus);
        saveState();
        render();
      });
      row.appendChild(cell);
    });
    habitGrid.appendChild(row);
  });
}

function renderHabitSettings() {
  habitSettingsList.innerHTML = habits.map(habit => `
    <div class="habit-settings-item" data-id="${habit.id}">
      <input type="text" class="habit-name-input" data-field="name" data-id="${habit.id}" value="${habit.name}" placeholder="Habit name">
      <input type="number" class="habit-xp-input" data-field="xp" data-id="${habit.id}" min="1" value="${habit.xp}">
      <button class="button secondary danger habit-delete" data-id="${habit.id}">Delete</button>
    </div>
  `).join('');
}

function updateHabitFromInput(id, field, value) {
  const habit = habits.find(item => item.id === id);
  if (!habit) return;
  if (field === 'name') {
    habit.name = String(value).trim() || 'Untitled Habit';
  } else if (field === 'xp') {
    habit.xp = Math.max(1, Number(value) || 1);
  }
  saveState();
}

function addHabit() {
  const name = newHabitName.value.trim();
  const xp = Math.max(1, Number(newHabitXp.value) || 10);
  if (!name) {
    return alert('Enter a habit name first.');
  }
  const id = generateHabitId(name);
  const newHabit = { id, name, xp };
  habits.push(newHabit);
  state.completions[id] = Array(daysInMonth).fill(0);
  saveState();
  newHabitName.value = '';
  newHabitXp.value = 10;
  render();
}

function deleteHabit(id) {
  if (!confirm('Delete this habit and its progress?')) return;
  habits = habits.filter(habit => habit.id !== id);
  delete state.completions[id];
  saveState();
  render();
}

function toggleRemindersSetting() {
  state.remindersEnabled = !state.remindersEnabled;
  if (state.remindersEnabled) {
    requestNotifications();
  } else {
    saveState();
    renderReminders();
    alert('Reminders turned off.');
  }
}

function handleHabitSettingsInteraction(event) {
  const target = event.target;
  const id = target.dataset.id;
  const field = target.dataset.field;
  if (target.classList.contains('habit-delete')) {
    deleteHabit(id);
    return;
  }
  if (field) {
    updateHabitFromInput(id, field, target.value);
    render();
  }
}

function statusClass(value, habitId, dayIndex) {
  if (value === 1) return 'done';
  if (value === 2) return 'missed';
  const isPerfect = isPerfectDay(dayIndex);
  return isPerfect ? 'perfect' : 'empty';
}

function statusLabel(value) {
  if (value === 1) return '✅';
  if (value === 2) return '❌';
  return '';
}

function isPerfectDay(dayIndex) {
  return habits.every(habit => getCompletionsFor(habit.id, state.year, state.monthIndex)[dayIndex] === 1);
}

function render() {
  updateMonthLabel();
  createHabitGrid();
  renderHabitSettings();
  updateSummary();
  updateCharts();
  updateProgressGraphs();
  updateStats();
  updateStreaks();
  updateLevels();
  updateAchievements();
  updateNotes();
  renderReminders();
  renderCalendar();
}

function countStatus() {
  const counts = { completed: 0, missed: 0, total: 0, perfectDays: 0, todayCompleted: 0, todayTotal: habits.length };
  const viewingCurrent = (state.monthIndex === currentMonthIndex && state.year === currentYear);
  const todayIndex = viewingCurrent ? now.getDate() - 1 : -1;
  habits.forEach(habit => {
    const comps = getCompletionsFor(habit.id, state.year, state.monthIndex);
    comps.forEach(status => {
      if (status === 1) counts.completed += 1;
      if (status === 2) counts.missed += 1;
      counts.total += 1;
    });
    if (todayIndex >= 0 && comps[todayIndex] === 1) counts.todayCompleted += 1;
  });
  for (let day = 0; day < daysInMonth; day += 1) {
    if (isPerfectDay(day)) counts.perfectDays += 1;
  }
  return counts;
}

function updateSummary() {
  const counts = countStatus();
  const percent = counts.todayTotal ? Math.round((counts.todayCompleted / counts.todayTotal) * 100) : 0;
  todayPercentage.textContent = `${percent}%`;
  todayCompleteCount.textContent = counts.todayCompleted;
  todayGoalCount.textContent = counts.todayTotal;
  progressBar.style.width = `${percent}%`;
  totalCompletedLabel.textContent = counts.completed;
  totalMissedLabel.textContent = counts.missed;
  perfectDaysLabel.textContent = counts.perfectDays;
  dailyRateLabel.textContent = `${percent}%`;
  dailyCompletionChart.style.background = `conic-gradient(var(--primary) 0 ${percent}%, rgba(255,255,255,.06) ${percent}% 100%)`;
}

function updateProgressGraphs() {
  const weeklyData = getWeeklyCompletion();
  [weekDonut1, weekDonut2, weekDonut3, weekDonut4].forEach((donut, index) => {
    const value = weeklyData[index] || 0;
    if (donut) donut.style.background = `conic-gradient(var(--primary) 0 ${value}%, rgba(255,255,255,.08) ${value}% 100%)`;
  });
  [weekLabel1, weekLabel2, weekLabel3, weekLabel4].forEach((label, index) => {
    if (label) label.textContent = `${weeklyData[index] || 0}%`;
  });
  const total = getTotalMonthlyCompletion();
  if (monthlyDonut) monthlyDonut.style.background = `conic-gradient(var(--success) 0 ${total}%, rgba(255,255,255,.08) ${total}% 100%)`;
  if (totalPercentLabel) totalPercentLabel.textContent = `${total}%`;
}

function getTotalMonthlyCompletion() {
  const totalCompleted = habits.reduce((sum, habit) => {
    const comps = getCompletionsFor(habit.id, state.year, state.monthIndex);
    return sum + comps.filter(status => status === 1).length;
  }, 0);
  const totalPossible = habits.length * daysInMonth;
  return totalPossible ? Math.round((totalCompleted / totalPossible) * 100) : 0;
}

function updateCharts() {
  weeklyChart.innerHTML = '';
  monthlyChart.innerHTML = '';
  heatmap.innerHTML = '';

  const weeklyData = getWeeklyCompletion();
  weeklyData.forEach((value, index) => {
    const row = document.createElement('div');
    row.className = 'bar-row';
    const label = document.createElement('div');
    label.className = 'bar-label';
    label.textContent = `Week ${index + 1}`;
    const bar = document.createElement('span');
    bar.innerHTML = `<span style="width:${value}%"></span>`;
    row.append(label, bar);
    weeklyChart.appendChild(row);
  });

  const monthlyData = getMonthWeekCompletion();
  monthlyData.forEach((value, index) => {
    const row = document.createElement('div');
    row.className = 'bar-row';
    const label = document.createElement('div');
    label.className = 'bar-label';
    label.textContent = `W${index + 1}`;
    const bar = document.createElement('span');
    bar.innerHTML = `<span style="width:${value}%"></span>`;
    row.append(label, bar);
    monthlyChart.appendChild(row);
  });

  const totalDays = daysInMonth;
  for (let day = 0; day < totalDays; day += 1) {
    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    const dayPercent = habits.reduce((acc, habit) => acc + (getCompletionsFor(habit.id, state.year, state.monthIndex)[day] === 1 ? 1 : 0), 0) / habits.length;
    if (dayPercent >= .9) cell.classList.add('level-4');
    else if (dayPercent >= .66) cell.classList.add('level-3');
    else if (dayPercent >= .33) cell.classList.add('level-2');
    else cell.classList.add('level-1');
    cell.title = `Day ${day + 1}: ${Math.round(dayPercent * 100)}% completed`;
    heatmap.appendChild(cell);
  }
}

function getWeeklyCompletion() {
  const weekSize = 7;
  const list = [];
  for (let start = 0; start < daysInMonth; start += weekSize) {
    const end = Math.min(start + weekSize, daysInMonth);
    const completed = habits.reduce((sum, habit) => {
      for (let day = start; day < end; day += 1) {
        if (getCompletionsFor(habit.id, state.year, state.monthIndex)[day] === 1) sum += 1;
      }
      return sum;
    }, 0);
    const total = habits.length * (end - start);
    list.push(total ? Math.round((completed / total) * 100) : 0);
  }
  return list;
}

function getMonthWeekCompletion() {
  const weekEndpoints = [7, 14, 21, 28];
  return weekEndpoints.map((end, index) => {
    const start = index * 7;
    const limit = Math.min(end, daysInMonth);
    const completed = habits.reduce((sum, habit) => {
      for (let day = start; day < limit; day += 1) {
        if (getCompletionsFor(habit.id, state.year, state.monthIndex)[day] === 1) sum += 1;
      }
      return sum;
    }, 0);
    const total = habits.length * (limit - start);
    return total ? Math.round((completed / total) * 100) : 0;
  });
}

function updateStats() {
  const habitScores = habits.map(habit => {
    const completed = getCompletionsFor(habit.id, state.year, state.monthIndex).filter(status => status === 1).length;
    return { ...habit, completed };
  });
  habitScores.sort((a, b) => b.completed - a.completed);
  bestHabitLabel.textContent = habitScores[0]?.name || '—';
  worstHabitLabel.textContent = habitScores[habitScores.length - 1]?.name || '—';
  const longest = calculateLongestStreak();
  longestStreakLabel.textContent = `${longest} Days`;
  totalXpLabel.textContent = calculateXp();
  const totalCompleted = habitScores.reduce((sum, item) => sum + item.completed, 0);
  const totalPossible = habits.length * daysInMonth;
  avgCompletionLabel.textContent = `${totalPossible ? Math.round((totalCompleted / totalPossible) * 100) : 0}%`;
}

function calculateXp() {
  return habits.reduce((sum, habit) => {
    const completedCount = getCompletionsFor(habit.id, state.year, state.monthIndex).filter(status => status === 1).length;
    return sum + completedCount * habit.xp;
  }, 0);
}

function getDayCompletionRate(day) {
  return habits.reduce((count, habit) => count + (getCompletionsFor(habit.id, state.year, state.monthIndex)[day] === 1 ? 1 : 0), 0);
}

function calculateLongestStreak() {
  let longest = 0;
  let current = 0;
  for (let day = 0; day < daysInMonth; day += 1) {
    const allDone = habits.every(habit => getCompletionsFor(habit.id, state.year, state.monthIndex)[day] === 1);
    if (allDone) current += 1;
    else { longest = Math.max(longest, current); current = 0; }
  }
  return Math.max(longest, current);
}

function calculateActiveStreak(threshold = 0.75) {
  let current = 0;
  let best = 0;
  for (let day = 0; day < daysInMonth; day += 1) {
    const rate = getDayCompletionRate(day) / habits.length;
    if (rate >= threshold) current += 1;
    else { best = Math.max(best, current); current = 0; }
  }
  return { current: Math.max(best, current), best: Math.max(best, current) };
}

function updateStreaks() {
  const rows = [];
  let bestHabitStreak = 0;
  habits.forEach(habit => {
    let current = 0;
    let best = 0;
    for (let day = 0; day < daysInMonth; day += 1) {
      if (getCompletionsFor(habit.id, state.year, state.monthIndex)[day] === 1) current += 1;
      else { best = Math.max(best, current); current = 0; }
    }
    best = Math.max(best, current);
    bestHabitStreak = Math.max(bestHabitStreak, current);
    rows.push({ name: habit.name, current, best });
  });
  rows.sort((a,b) => b.current - a.current);
  const active = calculateActiveStreak(0.75);
  const perfect = calculateLongestStreak();
  if (streakSummary) streakSummary.textContent = `Consistency: ${active.current} days on the go · Perfect-day streak best: ${perfect} days`;
  currentStreakLabel.textContent = `${active.current} Days`;
  longestStreakLabel.textContent = `${perfect} Days`;
  if (streakList) streakList.innerHTML = rows.map(item => `<div class="streak-item"><span>${item.name}</span><strong>${item.current}d / best ${item.best}d</strong></div>`).join('');
}

function updateLevels() {
  const xp = calculateXp();
  const level = 1 + Math.floor(xp / 200);
  const nextLevelXp = (level + 1) * 200;
  currentLevelLabel.textContent = level;
  currentXpLabel.textContent = xp;
  levelList.innerHTML = [
    { name: `Level ${level}`, value: `${xp} XP` },
    { name: `Next level`, value: `${nextLevelXp} XP` }
  ].map(item => `<div class="level-item"><span>${item.name}</span><strong>${item.value}</strong></div>`).join('');
}

function updateAchievements() {
  const xp = calculateXp();
  const completions = habits.reduce((sum, habit) => sum + getCompletionsFor(habit.id, state.year, state.monthIndex).filter(status => status === 1).length, 0);
  const earned = [
    { name: 'First Habit', earned: completions >= 1 },
    { name: '7 Day Streak', earned: calculateLongestStreak() >= 7 },
    { name: '30 Day Streak', earned: calculateLongestStreak() >= 30 },
    { name: 'No Miss Month', earned: countStatus().missed === 0 },
    { name: '1000 XP', earned: xp >= 1000 },
    { name: 'Discipline Master', earned: xp >= 2000 }
  ];
  achievementList.innerHTML = earned.map(item => `<li>${item.earned ? '🏅' : '▫️'} <span>${item.name}</span><strong>${item.earned ? 'Unlocked' : 'Locked'}</strong></li>`).join('');
}

function buildNoteDaySelect() {
  if (noteDaySelect.children.length === 0) {
    noteDaySelect.innerHTML = dayLabels.map(day => `<option value="${day}">June ${day}</option>`).join('');
  }
}

function updateNotes() {
  buildNoteDaySelect();
  const selectedDay = Number(noteDaySelect.value || now.getDate());
  noteText.value = state.notes[selectedDay] || '';
}

function renderReminders() {
  if (!reminderList) return;
  reminderList.innerHTML = reminders.map(item => `<div class="reminder-row"><div><strong>${item.time}</strong><div class="reminder-chip">${item.label}</div></div><span>${state.remindersEnabled ? 'On' : 'Off'}</span></div>`).join('');
}

function renderCalendar() {
  // Render compact calendar strip (keeps for backward compatibility)
  if (!calendarStrip) return;
  calendarStrip.innerHTML = dayLabels.map(day => {
    const allDone = habits.every(habit => getCompletionsFor(habit.id, state.year, state.monthIndex)[day - 1] === 1);
    const anyMissed = habits.some(habit => getCompletionsFor(habit.id, state.year, state.monthIndex)[day - 1] === 2);
    return `<div class="calendar-day ${allDone ? 'completed' : ''} ${anyMissed ? 'missed' : ''}"><span>${day}</span><small>${allDone ? '✔' : anyMissed ? '✖' : '—'}</small></div>`;
  }).join('');

  // Render full calendar view for selected month/year
  if (!calendarView) return;
  // Ensure view aligns with state month/year
  calViewMonth = typeof calViewMonth === 'number' ? calViewMonth : state.monthIndex;
  calViewYear = typeof calViewYear === 'number' ? calViewYear : state.year;
  calendarMonthLabel.textContent = `${monthNames[calViewMonth]} ${calViewYear}`;
  populateYears();
  // If user navigated to a different month, update state so completion arrays map
  state.monthIndex = calViewMonth;
  state.year = calViewYear;
  syncHabitCompletions();
  saveState();

  const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
  const days = new Date(calViewYear, calViewMonth + 1, 0).getDate();
  calendarView.innerHTML = '';
  // fill blanks
  for (let i = 0; i < firstDay; i += 1) {
    const blank = document.createElement('div'); blank.className = 'calendar-day-cell'; blank.innerHTML = '';
    calendarView.appendChild(blank);
  }
  for (let d = 1; d <= days; d += 1) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell';
    const idx = d - 1;
    const allDone = habits.length ? habits.every(habit => getCompletionsFor(habit.id, calViewYear, calViewMonth)[idx] === 1) : false;
    const anyMissed = habits.length ? habits.some(habit => getCompletionsFor(habit.id, calViewYear, calViewMonth)[idx] === 2) : false;
    if (allDone) cell.classList.add('perfect');
    else if (anyMissed) cell.classList.add('missed');
    else if (habits.some(habit => getCompletionsFor(habit.id, calViewYear, calViewMonth)[idx] === 1)) cell.classList.add('done');
    cell.innerHTML = `<div class="day-number">${d}</div><div class="day-meta">${allDone ? 'Perfect' : anyMissed ? 'Missed' : ''}</div>`;
    cell.addEventListener('click', () => {
      cell.classList.add('clicked');
      toggleCalendarDay(idx, cell);
    });
    cell.addEventListener('animationend', () => cell.classList.remove('clicked'));
    calendarView.appendChild(cell);
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  const themeMap = {
    dark: {
      bg: '#080a11', 'surface': '#121828', 'surface-strong': '#171f35', 'surface-soft': '#1f2a46', text: '#e9edf7', 'text-muted': '#91a1c1', border: 'rgba(255,255,255,.08)', primary: '#40c7d8', success: '#5be6a3', warn: '#f3aa4e', danger: '#ff5e7a', 'accent': '#6ef2c1', 'info': '#64b5ff', shadow: '0 24px 80px rgba(1, 12, 38, 0.22)'
    },
    light: {
      bg: '#f4f7ff', 'surface': '#ffffff', 'surface-strong': '#f6f9ff', 'surface-soft': '#e9efff', text: '#0f172a', 'text-muted': '#475569', border: 'rgba(15,23,42,.08)', primary: '#4b6cff', success: '#13c96f', warn: '#f08d36', danger: '#e53e3e', 'accent': '#00d4aa', 'info': '#2563eb', shadow: '0 24px 80px rgba(15,23,42,0.08)'
    },
    sunset: {
      bg: '#180f19', 'surface': '#2d152d', 'surface-strong': '#3c213f', 'surface-soft': '#5b2b5e', text: '#ffe4e4', 'text-muted': '#c9a3b4', border: 'rgba(255,255,255,.08)', primary: '#ff6b96', success: '#ffb86a', warn: '#ffd166', danger: '#ff4c4c', 'accent': '#ffa5d2', 'info': '#ffb800', shadow: '0 24px 80px rgba(66, 14, 37, 0.24)'
    },
    ocean: {
      bg: '#061b28', 'surface': '#0f2f44', 'surface-strong': '#15394f', 'surface-soft': '#1d5270', text: '#d8eef7', 'text-muted': '#8fb9ce', border: 'rgba(255,255,255,.08)', primary: '#42d6ff', success: '#68f2b6', warn: '#ffbc57', danger: '#ff5977', 'accent': '#00f0ff', 'info': '#6eb4ff', shadow: '0 24px 80px rgba(2, 22, 39, 0.24)'
    },
    forest: {
      bg: '#08140d', 'surface': '#112219', 'surface-strong': '#1a3423', 'surface-soft': '#2a4f34', text: '#e5f5e9', 'text-muted': '#8bb89c', border: 'rgba(255,255,255,.08)', primary: '#62d784', success: '#8ee2a6', warn: '#f0cb5f', danger: '#f26c53', 'accent': '#4ade80', 'info': '#34d399', shadow: '0 24px 80px rgba(7, 24, 15, 0.24)'
    },
    galaxy: {
      bg: 'rgba(2,6,18,0.9)', 'surface': '#071426', 'surface-strong': '#071426', 'surface-soft': '#092235', text: '#e7fbff', 'text-muted': '#9bd3e6', border: 'rgba(255,255,255,.04)', primary: '#6ef2c1', success: '#62e6a8', warn: '#ffd58a', danger: '#ff8aa1', 'accent': '#00ffdd', 'info': '#7dd3fc', 'bg-image': "url('assets/space-bg.svg')", shadow: '0 32px 90px rgba(6,20,40,0.5)'
    }
    ,
    spreadsheet: {
      bg: '#ffffff', 'surface': '#ffffff', 'surface-strong': '#f6f8fb', 'surface-soft': '#f0f4f8', text: '#081424', 'text-muted': '#567189', border: 'rgba(8,20,36,.06)', primary: '#2e7d32', success: '#1b9e77', warn: '#f2c94c', danger: '#ef5350', 'accent': '#8e44ad', 'info': '#2b7cff', 'bg-image': 'none', shadow: '0 18px 40px rgba(11,22,33,0.06)'
    }
  };
  const chosen = themeMap[theme] || themeMap.dark;
  Object.entries(chosen).forEach(([key, value]) => {
    root.style.setProperty(`--${key}`, value);
  });
  state.theme = theme;
  if (themeSelect) themeSelect.value = theme;
}

function setTheme(theme) {
  applyTheme(theme);
  saveState();
}

function toggleTheme() {
  const list = ['dark','sunset','ocean','forest','light','spreadsheet','galaxy'];
  const next = list[(list.indexOf(state.theme) + 1) % list.length];
  setTheme(next);
}

function updateAudioUI() {
  if (audioToggleBtn) audioToggleBtn.textContent = state.audioEnabled && !state.audioMuted ? 'Pause' : 'Play';
  if (audioStatus) audioStatus.textContent = state.audioMuted ? 'Muted' : (state.audioEnabled ? 'Playing' : 'Stopped');
  if (audioVolume) audioVolume.value = state.audioVolume ?? 0.35;
  if (audioMuted) audioMuted.checked = !!state.audioMuted;
  if (audioTrackSelect) audioTrackSelect.value = state.audioTrack || 'assets/focus-slowed-reverb_4ttCfi9S.mp3';
}

function applyAudioSettings() {
  if (!focusAudio) return;
  const source = focusAudio.querySelector('source');
  if (source) source.src = state.audioTrack || 'assets/focus-slowed-reverb_4ttCfi9S.mp3';
  focusAudio.load();
  focusAudio.volume = Number(state.audioVolume ?? 0.35);
  if (state.audioMuted || !state.audioEnabled) {
    focusAudio.pause();
    return;
  }
  focusAudio.play().catch(() => {
    state.audioEnabled = false;
    updateAudioUI();
    saveState();
  });
}

function toggleAudioPlayback() {
  state.audioEnabled = !state.audioEnabled;
  if (state.audioMuted) state.audioMuted = false;
  saveState();
  updateAudioUI();
  applyAudioSettings();
}

function handleAudioVolumeChange(event) {
  state.audioVolume = Number(event.target.value);
  saveState();
  updateAudioUI();
  applyAudioSettings();
}

function handleAudioMuteChange(event) {
  state.audioMuted = event.target.checked;
  saveState();
  updateAudioUI();
  applyAudioSettings();
}

function handleAudioTrackChange(event) {
  state.audioTrack = event.target.value;
  saveState();
  updateAudioUI();
  applyAudioSettings();
}

function requestNotifications() {
  if (!('Notification' in window)) return alert('Notifications are not supported in this browser.');
  Notification.requestPermission().then(permission => {
    if (permission === 'granted') {
      state.remindersEnabled = true;
      saveState();
      renderReminders();
      scheduleReminder('8:00 AM', 'Time to Workout 💪');
    } else {
      alert('Notifications disabled.');
    }
  });
}

function scheduleReminder(time, message) {
  if (!state.remindersEnabled || !('Notification' in window)) return;
  setTimeout(() => {
    new Notification(message);
  }, 1000);
}

if (noteDaySelect) {
  noteDaySelect.addEventListener('change', () => { updateNotes(); });
}
if (saveNoteBtn) {
  saveNoteBtn.addEventListener('click', () => {
    const day = Number(noteDaySelect?.value || now.getDate());
    state.notes = state.notes || {};
    state.notes[day] = (noteText?.value || '').trim();
    saveState();
    alert('Note saved.');
  });
}

if (enableRemindersBtn) enableRemindersBtn.addEventListener('click', requestNotifications);
addHabitBtn.addEventListener('click', addHabit);
habitSettingsList.addEventListener('input', handleHabitSettingsInteraction);
habitSettingsList.addEventListener('click', handleHabitSettingsInteraction);
if (themeSelect) {
  themeSelect.addEventListener('change', event => setTheme(event.target.value));
}
if (audioToggleBtn) audioToggleBtn.addEventListener('click', toggleAudioPlayback);
if (audioTrackSelect) audioTrackSelect.addEventListener('change', handleAudioTrackChange);
if (audioVolume) audioVolume.addEventListener('input', handleAudioVolumeChange);
if (audioMuted) audioMuted.addEventListener('change', handleAudioMuteChange);
themeToggleSettings.addEventListener('click', toggleTheme);
if (toggleRemindersBtn) toggleRemindersBtn.addEventListener('click', toggleRemindersSetting);

themeToggle.addEventListener('click', toggleTheme);
loginBtn.addEventListener('click', () => alert('Login flow placeholder.'));
registerBtn.addEventListener('click', () => alert('Register flow placeholder.'));

// Calendar navigation handlers
if (calPrev) calPrev.addEventListener('click', () => {
  if (calViewMonth === 0) { calViewMonth = 11; calViewYear -= 1; } else calViewMonth -= 1;
  state.monthIndex = calViewMonth; state.year = calViewYear; syncHabitCompletions(); saveState(); render();
});
if (calNext) calNext.addEventListener('click', () => {
  if (calViewMonth === 11) { calViewMonth = 0; calViewYear += 1; } else calViewMonth += 1;
  state.monthIndex = calViewMonth; state.year = calViewYear; syncHabitCompletions(); saveState(); render();
});
if (calendarYearSelect) calendarYearSelect.addEventListener('change', (e) => {
  calViewYear = Number(e.target.value);
  state.year = calViewYear; syncHabitCompletions(); saveState(); render();
});

function populateYears() {
  if (!calendarYearSelect) return;
  const start = calViewYear - 3;
  calendarYearSelect.innerHTML = '';
  for (let y = start; y <= calViewYear + 3; y += 1) {
    const opt = document.createElement('option'); opt.value = y; opt.textContent = y; if (y === calViewYear) opt.selected = true; calendarYearSelect.appendChild(opt);
  }
}

function toggleCalendarDay(idx, cell) {
  if (!habits.length) return;
  const statuses = habits.map(h => getCompletionsFor(h.id, calViewYear, calViewMonth)[idx] || 0);
  const allOne = statuses.every(s => s === 1);
  const allTwo = statuses.every(s => s === 2);
  let newStatus = 1;
  if (!allOne && !allTwo) newStatus = 1;
  else if (allOne) newStatus = 2;
  else newStatus = 0;
  habits.forEach(h => { setCompletionAt(h.id, calViewYear, calViewMonth, idx, newStatus); });
  saveState();
  render();
}

updateAudioUI();
applyAudioSettings();
render();
applyTheme(state.theme);
