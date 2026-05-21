const SavedReports = (() => {
  const KEY = 'rr_saved_reports';

  function getAll() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch { return []; }
  }

  function save(reportData, tag = 'General') {
    const reports = getAll();
    const id = Date.now().toString();
    reports.unshift({
      id,
      query: reportData.query,
      tag,
      timestamp: Date.now(),
      papers_analyzed: reportData.papers_analyzed,
      scores: reportData.intelligence?.scores || {},
      summary: reportData.intelligence?.summary?.slice(0, 200) || '',
      snapshot: reportData
    });
    localStorage.setItem(KEY, JSON.stringify(reports.slice(0, 50)));
    showSaveToast(reportData.query);
    return id;
  }

  function remove(id) {
    const reports = getAll().filter(r => r.id !== id);
    localStorage.setItem(KEY, JSON.stringify(reports));
    renderPage();
  }

  function showSaveToast(query) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position:fixed;bottom:32px;right:32px;z-index:9999;
      background:rgba(0,255,136,0.15);border:1px solid rgba(0,255,136,0.4);
      color:#00ff88;font-family:'Orbitron',sans-serif;font-size:11px;
      letter-spacing:0.15em;padding:12px 20px;border-radius:10px;
      backdrop-filter:blur(12px);animation:fadeInUp 0.4s ease-out;
    `;
    toast.textContent = `✓ REPORT SAVED — ${query.slice(0, 30)}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function renderPage() {
    const reports = getAll();
    const container = document.getElementById('dashMain');
    if (!container) return;

    if (!reports.length) {
      container.innerHTML = `<div class="empty-state">
        <div class="empty-radar">📚</div>
        <div class="empty-title">NO SAVED REPORTS</div>
        <div class="empty-sub">After running a query, click "Save Report" to archive it here</div>
      </div>`;
      return;
    }

    const tags = ['All', ...new Set(reports.map(r => r.tag))];
    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">
          📚 SAVED REPORTS
          <span class="count">${reports.length} reports</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px" id="tagFilters">
          ${tags.map(t => `
            <button onclick="filterSaved('${t}')"
                    class="ex-pill tag-filter ${t==='All'?'active-tag':''}"
                    data-tag="${t}">${t}</button>
          `).join('')}
        </div>
        <div id="savedGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px">
          ${reports.map(r => renderCard(r)).join('')}
        </div>
      </div>
    `;
  }

  function renderCard(r) {
    const scores = r.scores || {};
    const momentum = scores.momentum_score || 0;
    const col = momentum >= 8 ? '#00ff88' : momentum >= 6 ? '#00d4ff' : '#fbbf24';
    return `
      <div class="bt-card" style="cursor:default" data-tag="${r.tag}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
          <span class="impact-badge" style="color:#00d4ff;border-color:#00d4ff44;background:#00d4ff11;font-size:9px">
            ${r.tag.toUpperCase()}
          </span>
          <div style="display:flex;gap:8px">
            <button onclick="loadSavedReport('${r.id}')"
                    style="font-size:10px;color:#00d4ff;background:none;border:none;cursor:pointer;
                           font-family:'Orbitron',sans-serif;letter-spacing:0.1em">LOAD</button>
            <button onclick="SavedReports.remove('${r.id}')"
                    style="font-size:10px;color:#ef4444;background:none;border:none;cursor:pointer">✕</button>
          </div>
        </div>
        <div class="bt-title">${r.query}</div>
        <div class="bt-desc" style="margin-top:6px">${r.summary}...</div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;
                    padding-top:10px;border-top:1px solid rgba(30,41,59,0.5)">
          <span style="font-size:10px;color:#475569">${new Date(r.timestamp).toLocaleDateString()}</span>
          <span style="font-size:10px;font-family:'Orbitron',sans-serif;color:${col}">
            MOMENTUM ${momentum.toFixed(1)}
          </span>
          <span style="font-size:10px;color:#475569">${r.papers_analyzed} papers</span>
        </div>
      </div>
    `;
  }

  function filterSaved(tag) {
    document.querySelectorAll('.tag-filter').forEach(b => b.classList.remove('active-tag'));
    document.querySelector(`[data-tag="${tag}"]`)?.classList.add('active-tag');
    const cards = document.querySelectorAll('#savedGrid [data-tag]');
    cards.forEach(c => {
      c.style.display = (tag === 'All' || c.dataset.tag === tag) ? 'block' : 'none';
    });
  }

  return { save, remove, getAll, renderPage };
})();