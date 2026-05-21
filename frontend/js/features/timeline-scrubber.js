/* ================================================================
   timeline-scrubber.js — Interactive Timeline Scrubber
   Drag a year slider to travel through the research landscape.
   ================================================================ */

const TimelineScrubber = (() => {

  let allItems   = [];
  let currentYear = 2024;
  let minYear    = 2018;
  let maxYear    = 2024;

  function render(data) {
    const container = document.getElementById('dashMain');

    /* Build year range from timeline data if available */
    const timelineItems = data?.intelligence?.timeline || [];
    if (timelineItems.length) {
      const years = timelineItems.map(t => t.year).filter(Boolean);
      if (years.length) {
        minYear = Math.min(...years);
        maxYear = Math.max(...years);
      }
    }
    currentYear = maxYear;
    allItems    = timelineItems;

    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">⏱️ TIMELINE SCRUBBER
          <span class="count">Travel through research history</span>
        </div>

        ${!timelineItems.length ? `
          <div style="background:rgba(251,191,36,0.06);border:1px solid rgba(251,191,36,0.2);
                      border-radius:10px;padding:14px 18px;margin-bottom:16px;
                      font-size:11px;color:#fbbf24">
            ⚠️ No timeline data in current report — showing demo data.
            Run a query first for real timeline events.
          </div>
        ` : ''}

        <!-- Year scrubber -->
        <div class="summary-box" style="margin-bottom:20px">
          <div style="display:flex;justify-content:space-between;align-items:center;
                      margin-bottom:12px">
            <span style="font-family:'Orbitron',sans-serif;font-size:10px;
                         color:#475569;letter-spacing:0.2em">YEAR SELECTOR</span>
            <span id="scrubYearLabel"
                  style="font-family:'Orbitron',sans-serif;font-size:22px;
                         font-weight:900;color:#00d4ff">${currentYear}</span>
          </div>

          <!-- Custom slider track -->
          <div style="position:relative;margin:8px 0 20px">
            <input type="range"
                   id="yearScrubber"
                   min="${minYear}" max="${maxYear}"
                   value="${currentYear}" step="1"
                   style="width:100%;accent-color:#00d4ff;cursor:pointer"
                   oninput="TimelineScrubber.scrub(this.value)"/>
            <!-- Year markers -->
            <div style="display:flex;justify-content:space-between;
                        margin-top:6px;padding:0 2px">
              ${Array.from(
                  {length: maxYear - minYear + 1},
                  (_, i) => minYear + i
                ).map(y => `
                  <span style="font-family:'Orbitron',sans-serif;font-size:8px;
                               color:${y == currentYear ? '#00d4ff' : '#334155'}">
                    ${y}
                  </span>
                `).join('')}
            </div>
          </div>

          <!-- Play button -->
          <div style="display:flex;gap:10px;align-items:center">
            <button class="btn btn-cyan" style="font-size:10px;padding:6px 16px"
                    onclick="TimelineScrubber.play()" id="playBtn">▶ Play</button>
            <button class="btn btn-outline" style="font-size:10px;padding:6px 14px"
                    onclick="TimelineScrubber.reset()">↺ Reset</button>
            <span style="font-size:10px;color:#334155">
              Auto-advances through each year every 1.5s
            </span>
          </div>
        </div>

        <!-- Events for selected year -->
        <div id="scrubContent"></div>

        <!-- Full mini-timeline bar -->
        <div style="margin-top:24px">
          <div style="font-family:'Orbitron',sans-serif;font-size:10px;
                      color:#475569;letter-spacing:0.2em;margin-bottom:12px">
            ALL EVENTS OVERVIEW
          </div>
          <div style="display:flex;flex-direction:column;gap:4px" id="miniTimeline"></div>
        </div>
      </div>
    `;

    buildMiniTimeline();
    updateDisplay(currentYear);
  }

  function scrub(year) {
    currentYear = parseInt(year);
    document.getElementById('scrubYearLabel').textContent = currentYear;
    /* Update year marker colors */
    const markers = document.querySelectorAll('#yearScrubber ~ div span');
    markers.forEach((el, i) => {
      el.style.color = (minYear + i) == currentYear ? '#00d4ff' : '#334155';
    });
    updateDisplay(currentYear);
  }

  function updateDisplay(year) {
    const content = document.getElementById('scrubContent');
    if (!content) return;

    /* Get items up to and including selected year */
    const items = getItemsForYear(year);
    const exact = items.filter(i => i.year == year);
    const past  = items.filter(i => i.year < year);

    if (!items.length) {
      content.innerHTML = `
        <div class="empty-state" style="padding:32px">
          <div class="empty-radar">📅</div>
          <div class="empty-title">NO EVENTS IN ${year}</div>
          <div class="empty-sub">Try scrubbing to a different year</div>
        </div>
      `;
      return;
    }

    content.innerHTML = `
      ${exact.length ? `
        <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#00d4ff;
                    letter-spacing:0.2em;margin-bottom:12px">
          EVENTS IN ${year}
        </div>
        <div class="grid-3" style="margin-bottom:20px">
          ${exact.map(item => renderEventCard(item, true)).join('')}
        </div>
      ` : `
        <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#334155;
                    letter-spacing:0.2em;margin-bottom:12px;padding:12px 0">
          NO EVENTS IN ${year} — showing history up to this point
        </div>
      `}

      ${past.length ? `
        <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#475569;
                    letter-spacing:0.2em;margin-bottom:12px">
          RESEARCH HISTORY BEFORE ${year} (${past.length} events)
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${past.slice(-4).reverse().map(item => renderEventCard(item, false)).join('')}
        </div>
      ` : ''}
    `;
  }

  function renderEventCard(item, highlight) {
    const col = stageColor(item.stage);
    return `
      <div class="${highlight ? 'bt-card' : 'paper-item'}"
           style="${highlight ? `border-color:${col}33;` : ''}">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:${highlight?'8':'0'}px">
          <div style="font-family:'Orbitron',sans-serif;font-size:${highlight?'14':'11'}px;
                      font-weight:900;color:${col};min-width:36px">${item.year}</div>
          <div style="flex:1">
            <div style="font-size:${highlight?'13':'12'}px;color:${highlight?'#fff':'#94a3b8'};
                        font-weight:${highlight?'600':'400'};margin-bottom:3px">
              ${item.milestone}
            </div>
            ${highlight ? `
              <div style="font-size:11px;color:#64748b;line-height:1.5">${item.description}</div>
            ` : ''}
          </div>
          <span class="impact-badge"
                style="color:${col};border-color:${col}33;background:${col}11;
                       font-size:8px;white-space:nowrap">
            ${(item.stage||'').toUpperCase()}
          </span>
        </div>
      </div>
    `;
  }

  function buildMiniTimeline() {
    const mini = document.getElementById('miniTimeline');
    if (!mini) return;
    const items = getItemsForYear(maxYear);
    if (!items.length) return;

    mini.innerHTML = items.map(item => {
      const col = stageColor(item.stage);
      const pct = ((item.year - minYear) / Math.max(maxYear - minYear, 1)) * 100;
      return `
        <div style="display:flex;align-items:center;gap:10px;cursor:pointer;
                    padding:4px 0;opacity:${item.year <= currentYear ? '1' : '0.3'}"
             onclick="TimelineScrubber.jumpTo(${item.year})">
          <span style="font-family:'Orbitron',sans-serif;font-size:9px;
                       color:${col};min-width:32px">${item.year}</span>
          <div style="flex:1;height:3px;background:rgba(30,41,59,0.8);border-radius:2px;
                      position:relative">
            <div style="position:absolute;left:0;top:0;height:100%;width:${pct}%;
                        background:${col};border-radius:2px;
                        box-shadow:0 0 6px ${col}66"></div>
          </div>
          <span style="font-size:10px;color:#475569;flex:2;
                       white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
            ${item.milestone}
          </span>
        </div>
      `;
    }).join('');
  }

  function getItemsForYear(year) {
    const items = allItems.length ? allItems : demoItems();
    return items.filter(i => i.year <= year).sort((a,b) => a.year - b.year);
  }

  function stageColor(s) {
    const m = {
      theory:'#00d4ff', prototype:'#bf00ff',
      optimization:'#fbbf24', commercialization:'#00ff88'
    };
    return m[s] || '#64748b';
  }

  /* Auto-play timer */
  let playTimer = null;
  function play() {
    const btn = document.getElementById('playBtn');
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
      if (btn) btn.textContent = '▶ Play';
      return;
    }
    if (btn) btn.textContent = '⏸ Pause';
    let y = minYear;
    const slider = document.getElementById('yearScrubber');
    playTimer = setInterval(() => {
      if (y > maxYear) {
        clearInterval(playTimer);
        playTimer = null;
        if (btn) btn.textContent = '▶ Play';
        return;
      }
      if (slider) slider.value = y;
      scrub(y);
      y++;
    }, 1500);
  }

  function reset() {
    if (playTimer) { clearInterval(playTimer); playTimer = null; }
    const btn = document.getElementById('playBtn');
    if (btn) btn.textContent = '▶ Play';
    const slider = document.getElementById('yearScrubber');
    if (slider) slider.value = minYear;
    scrub(minYear);
  }

  function jumpTo(year) {
    const slider = document.getElementById('yearScrubber');
    if (slider) slider.value = year;
    scrub(year);
  }

  function demoItems() {
    minYear = 2018; maxYear = 2024;
    return [
      { year:2018, stage:'theory',          milestone:'Theoretical foundations published',
        description:'Core mathematical framework established in peer-reviewed literature.' },
      { year:2019, stage:'theory',          milestone:'First computational models proposed',
        description:'Initial simulations validate theoretical predictions.' },
      { year:2020, stage:'prototype',       milestone:'Lab-scale prototype demonstrated',
        description:'Proof-of-concept achieved under controlled conditions.' },
      { year:2021, stage:'prototype',       milestone:'Efficiency milestone reached',
        description:'Performance surpasses previous benchmark by 40%.' },
      { year:2022, stage:'optimization',    milestone:'Manufacturing process optimized',
        description:'Cost-per-unit reduced by 60% via new fabrication method.' },
      { year:2023, stage:'optimization',    milestone:'Pilot deployment at 3 sites',
        description:'Real-world validation across diverse operational environments.' },
      { year:2024, stage:'commercialization','milestone':'First commercial products launched',
        description:'Industry partners begin volume production and market rollout.' },
    ];
  }

  return { render, scrub, play, reset, jumpTo };
})();