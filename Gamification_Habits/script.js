// Tabs switching and small gamification interactions
document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tab');
  const panels = {
    points: document.getElementById('panel-points'),
    streaks: document.getElementById('panel-streaks'),
    badges: document.getElementById('panel-badges')
  };
  const pointsValue = document.getElementById('pointsValue');
  const habitList = document.getElementById('habitList');
  const streakCountEl = document.getElementById('streakCount');
  const streakSubEl = document.getElementById('streakSub');
  const badgeGrid = document.getElementById('badgeGrid');

  // Tab interactions
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    const tab = t.dataset.tab;
    Object.values(panels).forEach(p => p.classList.add('hidden'));
    (panels[tab] || panels.points).classList.remove('hidden');
  }));

  // Persist habits to localStorage
  const STORAGE_KEY = 'mindease_habits_v1';
  function loadState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
  }
  function saveState(state) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

  const state = loadState();
  if (state.items && Array.isArray(state.items)) {
    // restore if structure matches
    [...habitList.querySelectorAll('input[type="checkbox"]')].forEach((cb, idx) => {
      cb.checked = !!state.items[idx];
    });
  }

  // Points increment when checking habits
  habitList.addEventListener('change', () => {
    const boxes = [...habitList.querySelectorAll('input[type="checkbox"]')];
    const completed = boxes.filter(b => b.checked).length;
    const base = 1000; // simple baseline for demo
    const points = base + completed * 50;
    pointsValue.textContent = points.toLocaleString();

    // persist
    saveState({ items: boxes.map(b => b.checked) });

    // streak logic (demo): streak grows when all habits completed
    const total = boxes.length;
    updateStreak(completed, total);
  });

  // Initial streak update
  (function initStreak() {
    const boxes = [...habitList.querySelectorAll('input[type="checkbox"]')];
    updateStreak(boxes.filter(b=>b.checked).length, boxes.length, true);
  })();

  function updateStreak(completed, total, firstLoad=false) {
    let streak = parseInt(localStorage.getItem('mindease_streak') || '0', 10);
    if (!firstLoad) {
      if (completed === total && total > 0) {
        streak = Math.min(streak + 1, 999);
      } else if (streak > 0) {
        streak = Math.max(streak - 1, 0); // soft drop for demo
      }
      localStorage.setItem('mindease_streak', String(streak));
    }
    if (streakCountEl) streakCountEl.textContent = streak;
    if (streakSubEl) streakSubEl.textContent = `Today's progress: ${completed}/${total}`;
    // unlock badges based on streak/points
    renderBadges(parseInt(pointsValue.textContent.replace(/[,]/g,''),10) || 0, streak);
  }

  // Charts
  const primary = '#8ecae6';
  const primaryDark = '#5aa9d6';
  const accent = '#a78bfa';

  const barCtx = document.getElementById('habitsBar');
  const lineCtx = document.getElementById('moodLine');
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const habitsPerDayList = document.getElementById('habitsPerDay');
  const moodPerDayList = document.getElementById('moodPerDay');
  // Sample datasets (used for charts and summaries)
  const habitsData = [3,5,4,6,5,7,6];
  const moodData = [4,5,3,4,5,4,5];

  if (barCtx && lineCtx && window.Chart) {
    new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [{
          label: 'Habits Completed',
          data: habitsData,
          backgroundColor: primary,
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: true } },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 } }
        }
      }
    });

    new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          label: 'Mood Score',
          data: moodData,
          borderColor: accent,
          backgroundColor: 'rgba(167,139,250,0.15)',
          tension: 0.4,
          fill: true,
          pointRadius: 3
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: true } },
        scales: { y: { beginAtZero: true, suggestedMax: 6 } }
      }
    });

  }

  // Populate chart summaries and per-day lists regardless of chart availability
  const sum = arr => arr.reduce((a,b)=>a+b,0);
  const avg = arr => (arr.length ? (sum(arr)/arr.length) : 0);

  // Habits summary
  const totalHabits = sum(habitsData);
  const bestVal = Math.max(...habitsData);
  const bestDay = days[habitsData.indexOf(bestVal)];
  const habitsTotalEl = document.getElementById('habitsTotal');
  const habitsBestEl = document.getElementById('habitsBest');
  const habitsAvgEl = document.getElementById('habitsAvg');
  if (habitsTotalEl) habitsTotalEl.textContent = totalHabits;
  if (habitsBestEl) habitsBestEl.textContent = `${bestDay} (${bestVal})`;
  if (habitsAvgEl) habitsAvgEl.textContent = avg(habitsData).toFixed(1);

  // Mood summary
  const moodAverage = avg(moodData).toFixed(1);
  const moodPeakVal = Math.max(...moodData);
  const moodPeakDay = days[moodData.indexOf(moodPeakVal)];
  const trend = moodData[0] < moodData[moodData.length-1] ? 'Improving' : (moodData[0] > moodData[moodData.length-1] ? 'Declining' : 'Stable');
  const moodAvgEl = document.getElementById('moodAvg');
  const moodPeakEl = document.getElementById('moodPeak');
  const moodTrendEl = document.getElementById('moodTrend');
  if (moodAvgEl) moodAvgEl.textContent = moodAverage;
  if (moodPeakEl) moodPeakEl.textContent = `${moodPeakDay} (${moodPeakVal})`;
  if (moodTrendEl) moodTrendEl.textContent = trend;

  // Sample per-day lists
  if (habitsPerDayList) {
    habitsPerDayList.innerHTML = days.map((d,i)=>`<li><span class="day">${d}</span><span class="value">${habitsData[i]} habits</span></li>`).join('');
  }
  if (moodPerDayList) {
    moodPerDayList.innerHTML = days.map((d,i)=>`<li><span class="day">${d}</span><span class="value">${moodData[i]}/5</span></li>`).join('');
  }

  // Badges
  const BADGES = [
    { id:'starter', title:'First Step', sub:'Complete 1 habit', color:'#e0f2fe', icon:'fa-seedling', cond:(p,s)=>true },
    { id:'focused', title:'Focused', sub:'Earn 1200 points', color:'#f3e8ff', icon:'fa-bullseye', cond:(p)=>p>=1200 },
    { id:'streak3', title:'On Fire', sub:'3-day streak', color:'#ffedd5', icon:'fa-fire', cond:(p,s)=>s>=3 },
    { id:'weekly', title:'Consistent', sub:'6+ habits in a week', color:'#dcfce7', icon:'fa-check', cond:(p)=>true }
  ];

  function renderBadges(points, streak) {
    if (!badgeGrid) return;
    badgeGrid.innerHTML = '';
    BADGES.forEach(b => {
      const unlocked = b.cond(points, streak);
      const el = document.createElement('div');
      el.className = `badge ${unlocked ? '' : 'locked'}`;
      el.innerHTML = `
        <div class="icon" style="background:${b.color}"><i class="fa ${b.icon}"></i></div>
        <div class="badge-title">${b.title}</div>
        <div class="badge-sub">${unlocked ? 'Unlocked' : b.sub}</div>
      `;
      badgeGrid.appendChild(el);
    });
  }

  // initial render badges
  renderBadges(parseInt(pointsValue.textContent.replace(/[,]/g,''),10) || 0, parseInt(localStorage.getItem('mindease_streak')||'0',10));

  // Logout demo
  const logoutBtn = document.querySelector('.logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', () => alert('Logging out...'));
});


