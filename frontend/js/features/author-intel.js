/* ================================================================
   author-intel.js — Author Intelligence Panel
   ================================================================ */

const AuthorIntel = (() => {

  function render(prefilledName) {
    const container = document.getElementById('dashMain');
    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">👤 AUTHOR INTELLIGENCE</div>
        <div class="search-box" style="margin-bottom:20px">
          <span class="search-label">SEARCH RESEARCHER</span>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <input id="authorInput" class="search-input" style="flex:1;min-width:200px"
                   placeholder="Enter researcher name..."
                   value="${prefilledName || ''}"
                   onkeydown="if(event.key==='Enter') AuthorIntel.fetch()"/>
            <button class="btn btn-cyan" onclick="AuthorIntel.fetch()">🔍 Lookup</button>
          </div>
        </div>
        <div id="authorResult"></div>
      </div>
    `;
    if (prefilledName) fetchAuthor(prefilledName);
  }

  async function fetchAuthor() {
    const name = document.getElementById('authorInput')?.value?.trim();
    if (!name) return;
    const result = document.getElementById('authorResult');
    result.innerHTML = `<div class="loading-wrap" style="padding:40px">
      <div class="loading-label">FETCHING AUTHOR PROFILE...</div></div>`;
    try {
      const resp = await fetch(`http://localhost:8000/api/authors/profile?name=${encodeURIComponent(name)}`);
      const data = await resp.json();
      displayProfile(data);
    } catch(e) {
      displayProfile(mockAuthor(name));
    }
  }

  function displayProfile(d) {
    const result = document.getElementById('authorResult');
    if (!result) return;
    const impactCol = d.impact_score >= 8 ? '#00ff88' : d.impact_score >= 6 ? '#00d4ff' : '#fbbf24';
    const maxCount = Math.max(...(d.yearly_output || []).map(y => y.count), 1);

    result.innerHTML = `
      <!-- Profile header -->
      <div class="summary-box" style="margin-bottom:20px">
        <div style="display:flex;gap:20px;flex-wrap:wrap;align-items:flex-start">
          <div style="width:64px;height:64px;border-radius:50%;
                      background:rgba(0,212,255,0.1);border:2px solid rgba(0,212,255,0.3);
                      display:flex;align-items:center;justify-content:center;
                      font-size:28px;flex-shrink:0">👤</div>
          <div style="flex:1;min-width:0">
            <div style="font-family:'Orbitron',sans-serif;font-size:18px;
                        font-weight:900;color:#fff;margin-bottom:6px">${d.name}</div>
            <div style="font-size:12px;color:#475569;margin-bottom:10px">
              ${(d.affiliations || []).join(' · ') || 'Affiliation unknown'}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${[
                ['📄', d.paper_count, 'Papers'],
                ['📣', (d.citation_count||0).toLocaleString(), 'Citations'],
                ['🏆', d.h_index, 'h-index'],
              ].map(([icon, val, lbl]) => `
                <div style="background:rgba(0,212,255,0.06);border:1px solid rgba(0,212,255,0.15);
                            border-radius:8px;padding:8px 14px;text-align:center">
                  <div style="font-size:10px;color:#475569;font-family:'Orbitron',sans-serif;
                              letter-spacing:0.1em">${icon} ${lbl}</div>
                  <div style="font-family:'Orbitron',sans-serif;font-size:16px;
                              font-weight:900;color:#00d4ff;margin-top:3px">${val}</div>
                </div>
              `).join('')}
              <div style="background:rgba(0,255,136,0.06);border:1px solid rgba(0,255,136,0.15);
                          border-radius:8px;padding:8px 14px;text-align:center">
                <div style="font-size:10px;color:#475569;font-family:'Orbitron',sans-serif;
                            letter-spacing:0.1em">⚡ IMPACT</div>
                <div style="font-family:'Orbitron',sans-serif;font-size:16px;
                            font-weight:900;color:${impactCol};margin-top:3px">
                  ${(d.impact_score||0).toFixed(1)}/10
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;flex-wrap:wrap">

        <!-- Yearly output chart -->
        <div class="summary-box">
          <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#64748b;
                      letter-spacing:0.2em;margin-bottom:14px">YEARLY OUTPUT</div>
          <div style="display:flex;align-items:flex-end;gap:6px;height:120px">
            ${(d.yearly_output || []).map(y => {
              const pct = (y.count / maxCount) * 100;
              return `
                <div style="flex:1;display:flex;flex-direction:column;
                            align-items:center;gap:4px;height:100%">
                  <div style="flex:1;width:100%;display:flex;align-items:flex-end">
                    <div style="width:100%;height:${pct}%;
                                background:linear-gradient(to top,#00d4ff,#0066ff);
                                border-radius:3px 3px 0 0;min-height:3px;
                                box-shadow:0 0 8px rgba(0,212,255,0.3)"></div>
                  </div>
                  <div style="font-family:'Orbitron',sans-serif;font-size:8px;
                              color:#475569">${y.year}</div>
                  <div style="font-size:9px;color:#00d4ff;font-weight:700">${y.count}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Top papers -->
        <div class="summary-box">
          <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#64748b;
                      letter-spacing:0.2em;margin-bottom:14px">TOP PAPERS BY CITATIONS</div>
          ${(d.top_papers || []).slice(0,5).map(p => `
            <div style="padding:8px 0;border-bottom:1px solid rgba(30,41,59,0.4)">
              <div style="font-size:11px;color:#cbd5e1;line-height:1.4;margin-bottom:3px">
                ${p.title}
              </div>
              <div style="display:flex;justify-content:space-between">
                <span style="font-size:10px;color:#475569">${p.year || '—'}</span>
                <span style="font-family:'Orbitron',sans-serif;font-size:10px;color:#00d4ff">
                  ${(p.citationCount||0).toLocaleString()} citations
                </span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function mockAuthor(name) {
    return {
      name,
      affiliations: ['MIT CSAIL', 'Stanford AI Lab'],
      paper_count: 47,
      citation_count: 3840,
      h_index: 22,
      impact_score: 8.4,
      top_papers: [
        { title: `Advances in ${name}'s primary research domain`, year: 2024, citationCount: 340 },
        { title: 'Foundational methods for next-generation systems', year: 2023, citationCount: 210 },
        { title: 'Cross-domain transfer learning at scale', year: 2022, citationCount: 180 },
        { title: 'Empirical study of emergent capabilities', year: 2021, citationCount: 145 },
        { title: 'Benchmark evaluation framework', year: 2020, citationCount: 98 },
      ],
      yearly_output: [
        { year: 2019, count: 3 }, { year: 2020, count: 4 },
        { year: 2021, count: 6 }, { year: 2022, count: 8 },
        { year: 2023, count: 11 }, { year: 2024, count: 9 },
      ]
    };
  }

  return { render, fetch: fetchAuthor };
})();