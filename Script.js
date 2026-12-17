const LOCAL_API_BASE = 'http://localhost:8000';
const PROD_API_BASE = 'https://mental-score-prediction-2.onrender.com/'; // Replace with your deployed FastAPI URL

const isLocalHost = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
const API_BASE = (isLocalHost ? LOCAL_API_BASE : PROD_API_BASE).replace(/\/+$/, '');

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    lucide.createIcons();
  }

  const apiEndpointInput = document.getElementById('apiEndpoint');
  if (apiEndpointInput) {
    apiEndpointInput.value = `${API_BASE}/predict`;
  }

  // Mobile Menu Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  mobileMenuBtn?.addEventListener('click', () => {
    mobileDrawer.classList.toggle('open');
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => mobileDrawer.classList.remove('open'));
  });

  // Align input bounds with StudentData validation rules
  const socialRange = document.getElementById('socialHoursRange');
  const socialNum = document.getElementById('socialHoursNum');
  const unlocksRange = document.getElementById('unlocksRange');
  const unlocksNum = document.getElementById('unlocksNum');

  if (socialRange && socialNum) {
    socialRange.min = '6';
    socialRange.max = '34';
    socialNum.min = '6';
    socialNum.max = '34';
    if (parseFloat(socialNum.value) < 6) {
      socialNum.value = '6.5';
      socialRange.value = '6.5';
    }
  }

  if (unlocksRange && unlocksNum) {
    unlocksRange.min = '0';
    unlocksRange.max = '34';
    unlocksNum.min = '0';
    unlocksNum.max = '34';
    if (parseInt(unlocksNum.value, 10) > 34) {
      unlocksNum.value = '18';
      unlocksRange.value = '18';
    }
  }

  // Sync Range Sliders & Number Inputs
  const sliderPairs = [
    ['studyHoursRange', 'studyHoursNum'],
    ['socialHoursRange', 'socialHoursNum'],
    ['unlocksRange', 'unlocksNum'],
    ['activityHoursRange', 'activityHoursNum'],
    ['sleepHoursRange', 'sleepHoursNum'],
  ];

  sliderPairs.forEach(([rangeId, numId]) => {
    const rangeEl = document.getElementById(rangeId);
    const numEl = document.getElementById(numId);

    rangeEl?.addEventListener('input', () => {
      if (numEl) numEl.value = rangeEl.value;
      update24HourBar();
    });

    numEl?.addEventListener('input', () => {
      if (rangeEl) rangeEl.value = numEl.value;
      update24HourBar();
    });
  });

  // Segmented Stress Level Control
  const stressBtns = document.querySelectorAll('#stressSegmented .seg-btn');
  const stressInput = document.getElementById('stressLevel');

  stressBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stressBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (stressInput) stressInput.value = btn.dataset.value;
    });
  });

  // Country -> Grouped Region Mapper
  const countryInput = document.getElementById('country');
  const groupedCountryTag = document.getElementById('groupedCountryTag');

  function getGroupedCountry(countryName) {
    const c = (countryName || '').trim().toLowerCase();
    if (['nepal', 'india', 'bangladesh', 'pakistan', 'sri lanka'].includes(c)) return 'South Asia';
    if (['united states', 'usa', 'canada', 'mexico'].includes(c)) return 'North America';
    if (['united kingdom', 'uk', 'germany', 'france', 'italy', 'spain', 'netherlands'].includes(c)) return 'Europe';
    if (['japan', 'south korea', 'china', 'singapore', 'malaysia', 'indonesia'].includes(c)) return 'East & Southeast Asia';
    if (['australia', 'new zealand'].includes(c)) return 'Oceania';
    if (['brazil', 'argentina', 'colombia', 'chile'].includes(c)) return 'South America';
    if (['nigeria', 'kenya', 'south africa', 'egypt'].includes(c)) return 'Africa';
    return 'Global / Other';
  }

  countryInput?.addEventListener('input', () => {
    if (groupedCountryTag) {
      groupedCountryTag.textContent = `Region: ${getGroupedCountry(countryInput.value)}`;
    }
  });

  // Live 24-Hour Accounted Bar
  function update24HourBar() {
    const sleep = parseFloat(document.getElementById('sleepHoursNum')?.value) || 0;
    const study = parseFloat(document.getElementById('studyHoursNum')?.value) || 0;
    const social = parseFloat(document.getElementById('socialHoursNum')?.value) || 0;
    const activity = parseFloat(document.getElementById('activityHoursNum')?.value) || 0;

    const total = +(sleep + study + social + activity).toFixed(2);
    const remaining = Math.max(0, +(24 - total).toFixed(2));

    const accountedEl = document.getElementById('accountedHours');
    const remainingEl = document.getElementById('remainingHoursText');
    const pill = document.getElementById('accountedPill');
    const warnText = document.getElementById('timeWarningText');

    if (accountedEl) accountedEl.textContent = total;
    if (remainingEl) remainingEl.textContent = `${remaining} hrs personal/other`;

    if (total > 24) {
      pill?.classList.add('over-limit');
      if (warnText) warnText.textContent = 'Exceeds 24 hours — adjust sliders';
    } else {
      pill?.classList.remove('over-limit');
      if (warnText) warnText.textContent = 'Balanced 24h schedule';
    }

    const scale = Math.max(24, total);
    const barSleep = document.getElementById('barSleep');
    const barStudy = document.getElementById('barStudy');
    const barSocial = document.getElementById('barSocial');
    const barActivity = document.getElementById('barActivity');

    if (barSleep) barSleep.style.width = `${(sleep / scale) * 100}%`;
    if (barStudy) barStudy.style.width = `${(study / scale) * 100}%`;
    if (barSocial) barSocial.style.width = `${(social / scale) * 100}%`;
    if (barActivity) barActivity.style.width = `${(activity / scale) * 100}%`;
  }

  update24HourBar();

  // Schema Mappers for StudentData
  function mapGenderToModel(val) {
    return val === 'Male' || val === 'Female' ? val : 'Female';
  }

  function mapAcademicLevelToModel(val) {
    if (['Undergraduate', 'Graduate', 'High School'].includes(val)) return val;
    if (val === 'Doctorate') return 'Graduate';
    return 'Undergraduate';
  }

  function mapPlatformToModel(val) {
    const allowed = new Set([
      'Facebook', 'LinkedIn', 'Instagram', 'Snapchat', 'Twitter', 'YouTube',
      'TikTok', 'LINE', 'KakaoTalk', 'VKontakte', 'WhatsApp', 'WeChat',
    ]);
    if (val === 'X (Twitter)') return 'Twitter';
    return allowed.has(val) ? val : 'Instagram';
  }

  function mapPurposeToModel(val) {
    const allowed = new Set(['Networking', 'Education', 'Entertainment', 'News']);
    if (allowed.has(val)) return val;
    const map = {
      'Entertainment & Scrolling': 'Entertainment',
      'Socializing & Messaging': 'Networking',
      'Academic & Learning': 'Education',
      'News & Information': 'News',
      'Content Creation': 'Entertainment',
    };
    return map[val] || 'Entertainment';
  }

  function mapStressToModel(val) {
    const allowed = new Set(['Medium', 'Low', 'Very High', 'High']);
    if (allowed.has(val)) return val;
    const map = {
      Low: 'Low',
      Moderate: 'Medium',
      High: 'High',
      Severe: 'Very High',
    };
    return map[val] || 'Medium';
  }

  function clampNum(val, min, max, fallback, isInt = false) {
    const parsed = isInt ? parseInt(val, 10) : parseFloat(val);
    const safe = Number.isNaN(parsed) ? fallback : parsed;
    return Math.min(max, Math.max(min, safe));
  }

  function buildStudentDataPayload() {
    return {
      Age: clampNum(document.getElementById('age')?.value, 10, 100, 20, true),
      Gender: mapGenderToModel(document.getElementById('gender')?.value),
      Country: (document.getElementById('country')?.value || '').trim() || 'Nepal',
      Academic_Level: mapAcademicLevelToModel(document.getElementById('academicLevel')?.value),
      Most_Used_Platform: mapPlatformToModel(document.getElementById('platform')?.value),
      Purpose_Of_Use: mapPurposeToModel(document.getElementById('purpose')?.value),
      Avg_Daily_Usage_Hours: clampNum(document.getElementById('socialHoursNum')?.value, 6, 34, 6.5, false),
      Daily_Unlocks: clampNum(document.getElementById('unlocksNum')?.value, 0, 34, 18, true),
      Study_Hours: clampNum(document.getElementById('studyHoursNum')?.value, 0, 34, 4.5, false),
      Physical_Activity_Hours: clampNum(document.getElementById('activityHoursNum')?.value, 0, 34, 1.0, false),
      Sleep_Hours_Per_Night: clampNum(document.getElementById('sleepHoursNum')?.value, 0, 34, 7.5, false),
      Stress_Level: mapStressToModel(document.getElementById('stressLevel')?.value),
    };
  }

  // Sample Student Profiles
  const sampleProfiles = [
    {
      Age: 21,
      Gender: 'Female',
      Country: 'Nepal',
      Academic_Level: 'Undergraduate',
      Most_Used_Platform: 'TikTok',
      Purpose_Of_Use: 'Entertainment',
      Avg_Daily_Usage_Hours: 7.5,
      Daily_Unlocks: 24,
      Study_Hours: 5.5,
      Physical_Activity_Hours: 0.5,
      Sleep_Hours_Per_Night: 6.0,
      Stress_Level: 'High',
    },
    {
      Age: 23,
      Gender: 'Male',
      Country: 'United States',
      Academic_Level: 'Graduate',
      Most_Used_Platform: 'YouTube',
      Purpose_Of_Use: 'Education',
      Avg_Daily_Usage_Hours: 6.0,
      Daily_Unlocks: 12,
      Study_Hours: 4.5,
      Physical_Activity_Hours: 1.25,
      Sleep_Hours_Per_Night: 8.0,
      Stress_Level: 'Low',
    },
  ];

  let sampleIndex = 0;

  function loadSampleStudent() {
    const s = sampleProfiles[sampleIndex % sampleProfiles.length];
    sampleIndex += 1;

    document.getElementById('age').value = s.Age;
    document.getElementById('gender').value = s.Gender;
    document.getElementById('country').value = s.Country;
    if (groupedCountryTag) {
      groupedCountryTag.textContent = `Region: ${getGroupedCountry(s.Country)}`;
    }
    document.getElementById('academicLevel').value = s.Academic_Level;
    document.getElementById('platform').value = s.Most_Used_Platform;
    document.getElementById('purpose').value = s.Purpose_Of_Use;

    document.getElementById('socialHoursRange').value = s.Avg_Daily_Usage_Hours;
    document.getElementById('socialHoursNum').value = s.Avg_Daily_Usage_Hours;

    document.getElementById('unlocksRange').value = s.Daily_Unlocks;
    document.getElementById('unlocksNum').value = s.Daily_Unlocks;

    document.getElementById('studyHoursRange').value = s.Study_Hours;
    document.getElementById('studyHoursNum').value = s.Study_Hours;

    document.getElementById('activityHoursRange').value = s.Physical_Activity_Hours;
    document.getElementById('activityHoursNum').value = s.Physical_Activity_Hours;

    document.getElementById('sleepHoursRange').value = s.Sleep_Hours_Per_Night;
    document.getElementById('sleepHoursNum').value = s.Sleep_Hours_Per_Night;

    stressBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.value === s.Stress_Level);
    });
    if (stressInput) stressInput.value = s.Stress_Level;

    update24HourBar();
    document.getElementById('assessment')?.scrollIntoView({ behavior: 'smooth' });
  }

  document.getElementById('navSampleBtn')?.addEventListener('click', loadSampleStudent);
  document.getElementById('heroSampleBtn')?.addEventListener('click', loadSampleStudent);

  document.getElementById('resetBtn')?.addEventListener('click', () => {
    setTimeout(() => {
      if (groupedCountryTag && countryInput) {
        groupedCountryTag.textContent = `Region: ${getGroupedCountry(countryInput.value)}`;
      }
      stressBtns.forEach((b) => b.classList.toggle('active', b.dataset.value === 'Medium'));
      if (stressInput) stressInput.value = 'Medium';
      update24HourBar();
    }, 0);
  });

  function formatScoreOutOfTen(val) {
    const clamped = Math.max(0, Math.min(10, Number(val) || 0));
    return Number(clamped.toFixed(1));
  }

  // Chart.js Setup (0-10 scale)
  let radarChart;
  let doughnutChart;

  function initCharts(data) {
    if (typeof Chart === 'undefined') return;

    const radarCanvas = document.getElementById('radarChart');
    const doughnutCanvas = document.getElementById('doughnutChart');
    if (!radarCanvas || !doughnutCanvas) return;

    const radarCtx = radarCanvas.getContext('2d');
    const doughnutCtx = doughnutCanvas.getContext('2d');
    if (!radarCtx || !doughnutCtx) return;

    if (radarChart) radarChart.destroy();
    if (doughnutChart) doughnutChart.destroy();

    const sleepScore = Math.min(10, +((data.Sleep_Hours_Per_Night / 8) * 10).toFixed(1));
    const activityScore = Math.min(10, +((data.Physical_Activity_Hours / 1.5) * 10).toFixed(1));
    const digitalScore = Math.max(1.5, +(10 - data.Avg_Daily_Usage_Hours * 0.4).toFixed(1));
    const focusScore = Math.min(10, +((data.Study_Hours / 6) * 10).toFixed(1));
    const stressMap = { Low: 9.2, Medium: 7.2, High: 4.8, 'Very High': 2.8 };
    const calmScore = stressMap[data.Stress_Level] ?? 7.0;

    radarChart = new Chart(radarCtx, {
      type: 'radar',
      data: {
        labels: ['Sleep Recovery', 'Physical Activity', 'Digital Mindfulness', 'Study Focus', 'Stress Resilience'],
        datasets: [
          {
            label: 'Student Profile (/10)',
            data: [sleepScore, activityScore, digitalScore, focusScore, calmScore],
            backgroundColor: 'rgba(99, 102, 241, 0.2)',
            borderColor: '#6366f1',
            pointBackgroundColor: '#6366f1',
            borderWidth: 2,
          },
          {
            label: 'Optimal Benchmark (/10)',
            data: [9.0, 8.5, 8.5, 8.0, 8.8],
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            borderColor: '#10b981',
            borderDash: [5, 5],
            pointBackgroundColor: '#10b981',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            beginAtZero: true,
            max: 10,
            ticks: { display: false },
          },
        },
      },
    });

    const personalHours = Math.max(
      0,
      +(24 - (data.Sleep_Hours_Per_Night + data.Study_Hours + data.Avg_Daily_Usage_Hours + data.Physical_Activity_Hours)).toFixed(2)
    );

    doughnutChart = new Chart(doughnutCtx, {
      type: 'doughnut',
      data: {
        labels: ['Sleep', 'Study', 'Daily Usage', 'Physical Activity', 'Personal / Other'],
        datasets: [
          {
            data: [
              data.Sleep_Hours_Per_Night,
              data.Study_Hours,
              data.Avg_Daily_Usage_Hours,
              data.Physical_Activity_Hours,
              personalHours,
            ],
            backgroundColor: ['#6366f1', '#0ea5e9', '#f59e0b', '#10b981', '#cbd5e1'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 12, padding: 14 },
          },
        },
      },
    });
  }

  // Client-Side Simulation Engine (0-10 scale)
  function runSimulation(payload) {
    let score = 7.4;

    if (payload.Sleep_Hours_Per_Night >= 7 && payload.Sleep_Hours_Per_Night <= 9) score += 1.0;
    else if (payload.Sleep_Hours_Per_Night < 6) score -= 1.4;
    else score -= 0.5;

    if (payload.Avg_Daily_Usage_Hours > 10) score -= 1.4;
    else if (payload.Avg_Daily_Usage_Hours > 7) score -= 0.6;
    else score += 0.4;

    if (payload.Daily_Unlocks > 22) score -= 0.7;

    if (payload.Physical_Activity_Hours >= 1) score += 0.8;
    else if (payload.Physical_Activity_Hours < 0.5) score -= 0.6;

    const stressAdj = { Low: 0.8, Medium: 0, High: -1.0, 'Very High': -1.8 };
    score += stressAdj[payload.Stress_Level] ?? 0;

    if (payload.Study_Hours > 9) score -= 0.6;

    const finalScore = formatScoreOutOfTen(Math.max(1.8, Math.min(9.8, score)));

    const recommendations = [
      payload.Sleep_Hours_Per_Night < 7
        ? `Increase sleep from ${payload.Sleep_Hours_Per_Night} hrs toward 7.5–8 hrs to restore cognitive resilience.`
        : `Keep your ${payload.Sleep_Hours_Per_Night}-hour sleep routine consistent on both weekdays and weekends.`,
      payload.Avg_Daily_Usage_Hours > 7
        ? `Trim daily ${payload.Most_Used_Platform} usage (${payload.Avg_Daily_Usage_Hours} hrs) using scheduled focus blocks.`
        : `Your ${payload.Most_Used_Platform} usage (${payload.Avg_Daily_Usage_Hours} hrs/day) stays within a controlled window.`,
      payload.Physical_Activity_Hours < 0.75
        ? 'Add a brisk 30-minute walk or campus workout to buffer academic stress hormones.'
        : `Maintain your ${payload.Physical_Activity_Hours} hrs/day physical activity habit for mood regulation.`,
    ];

    return {
      wellness_score: finalScore,
      recommendations,
    };
  }

  function normalizeApiResponse(apiData, payload) {
    const rawScore =
      apiData?.wellness_score ??
      apiData?.prediction ??
      apiData?.predicted_score ??
      apiData?.score ??
      apiData?.result;

    const numericScore = Number(rawScore);
    let score;
    if (Number.isFinite(numericScore)) {
      score = numericScore > 10 ? formatScoreOutOfTen(numericScore / 10) : formatScoreOutOfTen(numericScore);
    } else {
      score = runSimulation(payload).wellness_score;
    }

    const recs = Array.isArray(apiData?.recommendations) && apiData.recommendations.length > 0
      ? apiData.recommendations
      : runSimulation(payload).recommendations;

    return { wellness_score: score, recommendations: recs };
  }

  function renderResults(payload, result, modeLabel) {
    const score = formatScoreOutOfTen(result.wellness_score);
    const scoreEl = document.getElementById('predictedScore');
    const modeEl = document.getElementById('engineModeBadge');
    const statusPill = document.getElementById('statusPill');
    const summaryText = document.getElementById('scoreSummaryText');

    if (scoreEl) scoreEl.textContent = `${score}/10`;
    if (modeEl) modeEl.textContent = modeLabel;

    if (statusPill && summaryText) {
      statusPill.className = 'status-pill';
      if (score >= 7.5) {
        statusPill.classList.add('optimal');
        statusPill.textContent = 'Optimal Balance';
        summaryText.textContent = 'Strong alignment between restorative sleep, physical movement, and manageable habits.';
      } else if (score >= 5.5) {
        statusPill.classList.add('moderate');
        statusPill.textContent = 'Moderate Strain';
        summaryText.textContent = 'Noticeable digital or academic load—targeted sleep and screen adjustments can lift wellness.';
      } else {
        statusPill.classList.add('attention');
        statusPill.textContent = 'Needs Recovery';
        summaryText.textContent = 'Elevated burnout signals detected. Prioritize rest, offline breaks, and campus support.';
      }
    }

    const recList = document.getElementById('recommendationsList');
    if (recList) {
      recList.innerHTML = '';
      (result.recommendations || []).forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        recList.appendChild(li);
      });
    }

    initCharts(payload);
  }

  const initialPayload = buildStudentDataPayload();
  window.addEventListener('load', () => {
    initCharts(initialPayload);
  });
  initCharts(initialPayload);

  // Form Submission Handler with Button Lock & Timeout
  document.getElementById('wellnessForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const analyzeBtn = document.getElementById('analyzeBtn');
    if (analyzeBtn?.dataset.loading === 'true') return;

    const originalBtnHtml = analyzeBtn ? analyzeBtn.innerHTML : '';
    if (analyzeBtn) {
      analyzeBtn.dataset.loading = 'true';
      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = '<span>Analyzing...</span>';
    }

    try {
      const payload = buildStudentDataPayload();
      const forceSimulation = Boolean(document.getElementById('forceSimulation')?.checked);
      const endpoint = (document.getElementById('apiEndpoint')?.value || `${API_BASE}/predict`).trim();

      if (forceSimulation || !endpoint) {
        const simResult = runSimulation(payload);
        renderResults(payload, simResult, 'Simulation Fallback Mode');
        document.getElementById('analytics')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errBody = await response.text().catch(() => '');
          throw new Error(`HTTP ${response.status} ${errBody}`);
        }

        const apiData = await response.json();
        const normalized = normalizeApiResponse(apiData, payload);
        renderResults(payload, normalized, 'FastAPI Live Inference');
      } catch (err) {
        clearTimeout(timeoutId);
        console.warn('FastAPI request fell back to simulation:', err);
        const simResult = runSimulation(payload);
        renderResults(payload, simResult, 'Simulation Fallback (API Offline/Timeout)');
      }

      document.getElementById('analytics')?.scrollIntoView({ behavior: 'smooth' });
    } finally {
      if (analyzeBtn) {
        analyzeBtn.dataset.loading = 'false';
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = originalBtnHtml;
        if (window.lucide) {
          lucide.createIcons();
        }
      }
    }
  });
});