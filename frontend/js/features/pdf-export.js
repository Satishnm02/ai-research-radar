const PDFExport = (() => {
  function export_report(data) {
    if (!data) {
      alert('No report loaded. Run a query first.');
      return;
    }

    const intel = data.intelligence;
    const scores = intel.scores || {};

    // Build HTML content for printing
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Research Radar AI — ${data.query}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Space+Mono&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Space Mono', monospace; background: #010810; color: #cbd5e1; padding: 40px; }
          h1 { font-family: 'Orbitron', sans-serif; font-size: 28px; color: #00d4ff;
               border-bottom: 2px solid #00d4ff44; padding-bottom: 16px; margin-bottom: 8px; }
          h2 { font-family: 'Orbitron', sans-serif; font-size: 13px; color: #00d4ff;
               letter-spacing: 0.2em; margin: 32px 0 12px; border-left: 3px solid #00d4ff;
               padding-left: 12px; }
          .meta { font-size: 11px; color: #475569; margin-bottom: 32px; }
          .summary { font-size: 13px; line-height: 1.8; color: #94a3b8;
                     background: rgba(0,212,255,0.05); border: 1px solid rgba(0,212,255,0.1);
                     padding: 20px; border-radius: 8px; margin-bottom: 16px; }
          .scores-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-bottom: 12px; }
          .score-item { background: rgba(0,212,255,0.05); border: 1px solid rgba(0,212,255,0.1);
                        padding: 14px; border-radius: 8px; text-align: center; }
          .score-val { font-family: 'Orbitron', sans-serif; font-size: 24px; font-weight: 900; }
          .score-lbl { font-size: 9px; color: #475569; letter-spacing: 0.1em; margin-top: 4px; }
          .bt-item { background: rgba(0,255,136,0.04); border: 1px solid rgba(0,255,136,0.12);
                     padding: 14px; border-radius: 8px; margin-bottom: 10px; }
          .bt-title { font-family: 'Orbitron', sans-serif; font-size: 11px; color: #fff; margin-bottom: 6px; }
          .bt-desc { font-size: 12px; color: #64748b; line-height: 1.6; }
          .ct-item { border: 1px solid rgba(239,68,68,0.15); padding: 14px;
                     border-radius: 8px; margin-bottom: 10px; }
          .ct-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 8px; }
          .ct-claim { font-size: 12px; color: #94a3b8; line-height: 1.5; }
          .ct-src { font-family: 'Orbitron', sans-serif; font-size: 9px; margin-bottom: 4px; }
          .fc-item { border: 1px solid rgba(191,0,255,0.15); padding: 14px;
                     border-radius: 8px; margin-bottom: 10px; }
          .fc-tech { font-family: 'Orbitron', sans-serif; font-size: 12px; color: #fff; }
          .st-item { border: 1px solid rgba(0,255,136,0.12); padding: 14px;
                     border-radius: 8px; margin-bottom: 10px; }
          .st-name { font-family: 'Orbitron', sans-serif; font-size: 12px; color: #00ff88; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(0,212,255,0.15);
                    font-size: 10px; color: #334155; text-align: center; }
          .tag { display:inline-block; padding:2px 8px; border-radius:999px; font-size:10px;
                 border:1px solid rgba(0,212,255,0.3); color:#00d4ff; margin:2px; }
        </style>
      </head>
      <body>
        <h1>Research Radar AI</h1>
        <div class="meta">
          Query: <strong style="color:#fff">${data.query}</strong> &nbsp;·&nbsp;
          ${data.papers_analyzed} papers analyzed &nbsp;·&nbsp;
          Generated: ${new Date().toLocaleDateString()}
        </div>

        <h2>EXECUTIVE SUMMARY</h2>
        <div class="summary">${intel.summary || 'No summary available.'}</div>

        ${intel.key_themes?.length ? `
          <div style="margin-bottom:24px">
            ${intel.key_themes.map(t => `<span class="tag">${t}</span>`).join('')}
          </div>` : ''}

        <h2>INTELLIGENCE SCORES</h2>
        <div class="scores-grid">
          ${Object.entries(scores).map(([k,v]) => `
            <div class="score-item">
              <div class="score-val" style="color:${v>=8?'#00ff88':v>=6?'#00d4ff':'#fbbf24'}">${v.toFixed(1)}</div>
              <div class="score-lbl">${k.replace(/_/g,' ').toUpperCase()}</div>
            </div>
          `).join('')}
        </div>

        <h2>BREAKTHROUGHS (${(intel.breakthroughs||[]).length})</h2>
        ${(intel.breakthroughs||[]).map(b => `
          <div class="bt-item">
            <div class="bt-title">${b.title} &nbsp;
              <span style="font-size:9px;color:${b.impact_level==='HIGH'?'#00ff88':b.impact_level==='MEDIUM'?'#00d4ff':'#fbbf24'}">
                ${b.impact_level} IMPACT · ${b.momentum_score.toFixed(1)}/10
              </span>
            </div>
            <div class="bt-desc">${b.description}</div>
          </div>
        `).join('')}

        <h2>CONTRADICTIONS (${(intel.contradictions||[]).length})</h2>
        ${(intel.contradictions||[]).map(c => `
          <div class="ct-item">
            <div style="font-size:10px;color:#ef4444;font-family:'Orbitron',sans-serif;margin-bottom:8px">
              ${c.conflict_type.toUpperCase()} CONFLICT · credibility ${c.credibility_score}/10
            </div>
            <div class="ct-grid">
              <div><div class="ct-src" style="color:#00d4ff">CLAIM A · ${c.paper_a}</div>
                   <div class="ct-claim">${c.claim_a}</div></div>
              <div><div class="ct-src" style="color:#ef4444">CLAIM B · ${c.paper_b}</div>
                   <div class="ct-claim">${c.claim_b}</div></div>
            </div>
          </div>
        `).join('')}

        <h2>FORECASTS (${(intel.forecasts||[]).length})</h2>
        ${(intel.forecasts||[]).map(f => `
          <div class="fc-item">
            <div class="fc-tech">${f.technology}</div>
            <div style="font-size:11px;color:#bf00ff;margin:4px 0">${f.timeline} · ${Math.round(f.confidence*100)}% confidence · ${f.growth_trajectory}</div>
            <div style="font-size:12px;color:#00ff88">${f.market_size_estimate}</div>
          </div>
        `).join('')}

        <h2>STARTUP OPPORTUNITIES (${(intel.startups||[]).length})</h2>
        ${(intel.startups||[]).map(s => `
          <div class="st-item">
            <div class="st-name">${s.name}</div>
            <div style="font-size:10px;color:#64748b;margin:3px 0">${s.tagline}</div>
            <div style="font-size:12px;color:#94a3b8">${s.description}</div>
            <div style="font-size:11px;color:#00ff88;margin-top:6px">${s.market_potential}</div>
          </div>
        `).join('')}

        <div class="footer">
          Research Radar AI · Mission Control for Global Innovation · research-radar.ai
        </div>
      </body>
      </html>
    `;

    const win = window.open('', '_blank');
    win.document.write(content);
    win.document.close();
    setTimeout(() => {
      win.focus();
      win.print();
    }, 500);
  }

  return { export_report };
})();