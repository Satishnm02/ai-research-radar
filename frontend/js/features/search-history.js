const SearchHistory = (() => {
  const KEY = 'rr_search_history';
  const MAX = 20;

  function getAll() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch { return []; }
  }

  function add(query) {
    const history = getAll().filter(h => h.query !== query);
    history.unshift({ query, timestamp: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(history.slice(0, MAX)));
    renderSidebarHistory();
  }

  function clear() {
    localStorage.removeItem(KEY);
    renderSidebarHistory();
  }

  function renderSidebarHistory() {
    const container = document.getElementById('historyList');
    if (!container) return;
    const history = getAll();
    if (!history.length) {
      container.innerHTML = '<div style="padding:8px 12px;font-size:10px;color:#334155">No history yet</div>';
      return;
    }
    container.innerHTML = history.slice(0, 8).map(h => `
      <div class="history-item" onclick="historySearch('${h.query.replace(/'/g, "\\'")}')">
        <span class="history-icon">🕐</span>
        <span class="history-query">${h.query}</span>
      </div>
    `).join('') + `
      <div onclick="SearchHistory.clear()"
           style="padding:6px 12px;font-size:9px;color:#ef4444;cursor:pointer;
                  font-family:'Orbitron',sans-serif;letter-spacing:0.1em;
                  border-top:1px solid rgba(239,68,68,0.1);margin-top:4px">
        CLEAR HISTORY
      </div>
    `;
  }

  function renderFullPage() {
    const history = getAll();
    if (!history.length) {
      return `<div class="empty-state">
        <div class="empty-radar">🕐</div>
        <div class="empty-title">NO SEARCH HISTORY</div>
        <div class="empty-sub">Your queries will appear here</div>
      </div>`;
    }
    return `
      <div class="dash-section">
        <div class="dash-section-title">
          🕐 SEARCH HISTORY
          <button onclick="SearchHistory.clear()"
                  style="margin-left:auto;font-size:10px;color:#ef4444;
                         background:none;border:none;cursor:pointer;
                         font-family:'Orbitron',sans-serif;letter-spacing:0.1em">
            CLEAR ALL
          </button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px">
          ${history.map((h, i) => `
            <div class="bt-card" style="cursor:pointer"
                 onclick="historySearch('${h.query.replace(/'/g, "\\'")}')">
              <div style="display:flex;align-items:center;gap:10px">
                <span style="font-size:20px">🔍</span>
                <div style="flex:1;min-width:0">
                  <div class="bt-title" style="font-size:12px">${h.query}</div>
                  <div style="font-size:10px;color:#475569;margin-top:3px">
                    ${new Date(h.timestamp).toLocaleDateString()} ·
                    ${new Date(h.timestamp).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}
                  </div>
                </div>
                <span style="font-size:18px;color:#475569">→</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  return { add, clear, getAll, renderSidebarHistory, renderFullPage };
})();