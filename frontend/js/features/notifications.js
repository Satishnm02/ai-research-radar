const Notifications = (() => {
  const KEY = 'rr_alerts';
  const NOTIF_KEY = 'rr_notifications';

  function getAlerts() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch { return []; }
  }

  function getNotifications() {
    try { return JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]'); }
    catch { return []; }
  }

  function addAlert(query, metric, threshold) {
    const alerts = getAlerts();
    alerts.push({ id: Date.now().toString(), query, metric, threshold: parseFloat(threshold), active: true });
    localStorage.setItem(KEY, JSON.stringify(alerts));
    showToast(`Alert set: ${query} ${metric} > ${threshold}`, '#00d4ff');
    renderBell();
  }

  function removeAlert(id) {
    const alerts = getAlerts().filter(a => a.id !== id);
    localStorage.setItem(KEY, JSON.stringify(alerts));
  }

  function check(query, scores) {
    const alerts = getAlerts();
    alerts.forEach(alert => {
      if (alert.query.toLowerCase() === query.toLowerCase()) {
        const val = scores[alert.metric];
        if (val && val >= alert.threshold) {
          fire(alert, val);
        }
      }
    });
  }

  function fire(alert, value) {
    const notifs = getNotifications();
    notifs.unshift({
      id: Date.now().toString(),
      message: `🔔 ${alert.query}: ${alert.metric.replace(/_/g,' ')} reached ${value.toFixed(1)} (threshold: ${alert.threshold})`,
      timestamp: Date.now(),
      read: false
    });
    localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs.slice(0, 50)));
    showToast(notifs[0].message, '#fbbf24');
    renderBell();
  }

  function showToast(msg, color = '#00d4ff') {
    const t = document.createElement('div');
    t.style.cssText = `
      position:fixed;bottom:32px;right:32px;z-index:9999;max-width:380px;
      background:rgba(10,22,40,0.95);border:1px solid ${color}44;
      color:${color};font-size:12px;padding:14px 18px;border-radius:10px;
      backdrop-filter:blur(12px);animation:fadeInUp 0.4s ease-out;line-height:1.5;
    `;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 4000);
  }

  function renderBell() {
    const unread = getNotifications().filter(n => !n.read).length;
    const bell = document.getElementById('notifBell');
    if (bell) {
      bell.innerHTML = `🔔${unread > 0 ? `<span style="position:absolute;top:-4px;right:-4px;
        background:#ef4444;border-radius:50%;width:14px;height:14px;font-size:9px;
        display:flex;align-items:center;justify-content:center;color:#fff">${unread}</span>` : ''}`;
      bell.style.position = 'relative';
    }
  }

  function renderPage() {
    const notifs = getNotifications();
    const alerts = getAlerts();
    // mark all as read
    const read = notifs.map(n => ({...n, read: true}));
    localStorage.setItem(NOTIF_KEY, JSON.stringify(read));
    renderBell();

    return `
      <div class="dash-section">
        <div class="dash-section-title">🔔 NOTIFICATIONS & ALERTS</div>

        <!-- Set new alert -->
        <div class="search-box" style="margin-bottom:20px">
          <span class="search-label">SET MOMENTUM ALERT</span>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <input id="alertQuery" class="search-input" style="flex:2;min-width:180px"
                   placeholder="Topic (e.g. quantum batteries)"/>
            <select id="alertMetric" class="search-input" style="flex:1;min-width:150px">
              <option value="momentum_score">Momentum Score</option>
              <option value="commercial_potential">Commercial Potential</option>
              <option value="innovation_velocity">Innovation Velocity</option>
              <option value="investment_attractiveness">Investment Score</option>
            </select>
            <input id="alertThreshold" class="search-input" type="number"
                   min="1" max="10" step="0.5" value="8.0" style="width:80px"/>
            <button class="btn btn-cyan"
                    onclick="Notifications.addAlert(
                      document.getElementById('alertQuery').value,
                      document.getElementById('alertMetric').value,
                      document.getElementById('alertThreshold').value
                    )">Set Alert</button>
          </div>
        </div>

        <!-- Active alerts -->
        ${alerts.length ? `
          <div style="margin-bottom:20px">
            <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#64748b;
                        letter-spacing:0.2em;margin-bottom:10px">ACTIVE ALERTS</div>
            ${alerts.map(a => `
              <div class="paper-item" style="align-items:center">
                <div style="flex:1">
                  <span style="color:#00d4ff;font-family:'Orbitron',sans-serif;font-size:10px">${a.query}</span>
                  <span style="color:#475569;font-size:10px;margin:0 8px">·</span>
                  <span style="color:#64748b;font-size:11px">${a.metric.replace(/_/g,' ')} > ${a.threshold}</span>
                </div>
                <button onclick="Notifications.removeAlert('${a.id}')"
                        style="color:#ef4444;background:none;border:none;cursor:pointer;font-size:12px">✕</button>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <!-- Notification history -->
        <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#64748b;
                    letter-spacing:0.2em;margin-bottom:10px">NOTIFICATION HISTORY</div>
        ${notifs.length ? notifs.map(n => `
          <div class="paper-item">
            <span style="font-size:14px">🔔</span>
            <div style="flex:1">
              <div style="font-size:12px;color:#fff">${n.message}</div>
              <div style="font-size:10px;color:#475569;margin-top:3px">
                ${new Date(n.timestamp).toLocaleString()}
              </div>
            </div>
          </div>
        `).join('') : '<div style="color:#334155;font-size:12px;padding:16px 0">No notifications yet. Set an alert above.</div>'}
      </div>
    `;
  }

  return { addAlert, removeAlert, check, renderBell, renderPage, showToast };
})();