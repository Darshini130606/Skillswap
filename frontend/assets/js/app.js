const API = localStorage.getItem('skillswap_api') || 'http://localhost:5000/api';
let token = localStorage.getItem('skillswap_token');
let socket;
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

async function api(path, options = {}) {
  const headers = options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...headers, ...(options.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function toast(message) {
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = message;
  Object.assign(node.style, { position: 'fixed', right: '1rem', bottom: '1rem', padding: '1rem', background: '#111827', border: '1px solid rgba(255,255,255,.16)', borderRadius: '8px', zIndex: 99 });
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 3200);
}

function card(title, body, meta = '') {
  return `<article class="card"><span class="pill">${meta}</span><h3>${title}</h3><p>${body || ''}</p></article>`;
}

function initCharts() {
  new Chart($('#heroChart'), { type: 'radar', data: { labels: ['Match', 'Sessions', 'XP', 'Reviews', 'Skills'], datasets: [{ label: 'SkillSwap', data: [94, 78, 88, 92, 84], borderColor: '#2dd4bf', backgroundColor: 'rgba(45,212,191,.16)' }] }, options: { plugins: { legend: { labels: { color: '#eef4ff' } } }, scales: { r: { grid: { color: 'rgba(255,255,255,.12)' }, pointLabels: { color: '#9fb0c8' }, ticks: { display: false } } } } });
}

async function loadPublic() {
  try {
    const [skills, mentors] = await Promise.all([api('/skills/trending'), api('/reviews/top-mentors')]);
    $('#skillsGrid').innerHTML = skills.map((s) => card(s.name, s.description, s.category)).join('');
    $('#mentorsGrid').innerHTML = mentors.length ? mentors.map((m) => card(m.full_name, `${Number(m.avg_rating).toFixed(1)} stars from ${m.reviews} reviews`, m.department || 'Mentor')).join('') : card('Aarav Mehta', 'Top mentor data appears after users complete reviews.', 'Featured');
  } catch (error) {
    $('#skillsGrid').innerHTML = ['Web Development','UI/UX Design','Graphic Design','Python','Java','Data Science'].map((s) => card(s, 'Connect with people who teach and want this skill.', 'Popular')).join('');
  }
}

function animateCounts() {
  $$('.stats b').forEach((el) => {
    const target = Number(el.dataset.count);
    let n = 0;
    const tick = () => { n += Math.ceil(target / 34); el.textContent = Math.min(n, target); if (n < target) requestAnimationFrame(tick); };
    tick();
  });
}

function connectSocket() {
  if (!token || socket) return;
  socket = io(API.replace('/api', ''), { auth: { token } });
  socket.on('notification:new', (n) => toast(n.title || 'New notification'));
  socket.on('chat:message', (m) => addMessage(m));
}

function addMessage(m) {
  const node = document.createElement('div');
  node.className = 'message';
  node.textContent = `${m.sender_id}: ${m.body}`;
  $('#chatLog').appendChild(node);
  $('#chatLog').scrollTop = $('#chatLog').scrollHeight;
}

async function loadDashboard() {
  const data = await api('/dashboard/user');
  const stats = data.stats;
  $('#dashCards').innerHTML = Object.entries(stats).map(([k, v]) => `<article class="metric"><span>${k}</span><b>${v ?? 0}</b></article>`).join('');
  $('#notifications').innerHTML = data.notifications.map((n) => `<article><b>${n.title}</b><p>${n.body}</p></article>`).join('');
  new Chart($('#userChart'), { type: 'bar', data: { labels: Object.keys(stats), datasets: [{ data: Object.values(stats).map((x) => Number(x) || 0), backgroundColor: ['#60a5fa','#2dd4bf','#fb7185','#fbbf24','#a78bfa'] }] }, options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#9fb0c8' } }, y: { ticks: { color: '#9fb0c8' } } } } });
}

async function loadMatches() {
  const rows = await api('/matches/suggestions');
  $('#matchesList').innerHTML = rows.length ? rows.map((m) => `<article><b>${m.full_name}</b><p>${m.offered_skill || 'Skill'} • ${m.score}% match</p><button data-request="${m.user_id}">Send Exchange Request</button></article>`).join('') : '<article>No matches yet. Add offered and wanted skills.</article>';
}

async function loadExchanges() {
  const rows = await api('/exchanges');
  $('#exchangeList').innerHTML = rows.map((e) => `<article><b>${e.offered_skill} ↔ ${e.wanted_skill}</b><p>${e.requester_name} and ${e.receiver_name} • ${e.status}</p></article>`).join('');
}

async function loadSessions() {
  const rows = await api('/sessions/calendar');
  $('#sessionList').innerHTML = rows.map((s) => `<article><b>${s.skill_name}</b><p>${s.session_date} ${s.session_time} • ${s.status} • ${s.meeting_link || ''}</p></article>`).join('');
}

async function loadAdmin() {
  const [data, users] = await Promise.all([api('/dashboard/admin'), api('/users')]);
  $('#adminCards').innerHTML = Object.entries(data.totals).map(([k, v]) => `<article class="metric"><span>${k}</span><b>${v}</b></article>`).join('');
  $('#pendingUsers').innerHTML = users.filter((u) => u.status === 'pending').map((u) => `<article><b>${u.full_name}</b><p>${u.email} • ${u.role}</p><button data-approve="${u.id}">Approve</button></article>`).join('') || '<article>No pending users.</article>';
  new Chart($('#adminChart'), { type: 'line', data: { labels: data.growth.map((g) => g.day).reverse(), datasets: [{ label: 'User Growth', data: data.growth.map((g) => g.users).reverse(), borderColor: '#60a5fa', tension: .35 }] }, options: { plugins: { legend: { labels: { color: '#eef4ff' } } }, scales: { x: { ticks: { color: '#9fb0c8' } }, y: { ticks: { color: '#9fb0c8' } } } } });
}

document.addEventListener('click', async (e) => {
  const open = e.target.dataset.open;
  const close = e.target.dataset.close;
  const tab = e.target.dataset.tab;
  if (open) $(`#${open}`).showModal();
  if (close !== undefined) e.target.closest('dialog').close();
  if (tab) {
    $$('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    $$('[data-panel]').forEach((p) => p.classList.toggle('active', p.dataset.panel === tab));
  }
  if (e.target.dataset.approve) {
    await api(`/users/${e.target.dataset.approve}/approve`, { method: 'PATCH' });
    toast('User approved');
    loadAdmin();
  }
});

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(body) });
  token = data.token;
  localStorage.setItem('skillswap_token', token);
  connectSocket();
  e.target.closest('dialog').close();
  toast(`Welcome ${data.user.full_name}`);
});

$('#registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  const data = await api('/auth/register', { method: 'POST', body: JSON.stringify(body) });
  e.target.closest('dialog').close();
  toast(data.message);
});

$('#profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  await api('/users/me', { method: 'PUT', body: new FormData(e.target) });
  toast('Profile saved');
});

$('#chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  if (!socket) connectSocket();
  socket.emit('chat:join', { exchangeId: body.exchangeId });
  socket.emit('chat:message', { exchangeId: body.exchangeId, receiverId: Number(body.receiverId), body: body.body });
  e.target.body.value = '';
});

$('#loadDashboard').onclick = () => loadDashboard().catch((e) => toast(e.message));
$('#loadMatches').onclick = () => loadMatches().catch((e) => toast(e.message));
$('#loadExchanges').onclick = () => loadExchanges().catch((e) => toast(e.message));
$('#loadSessions').onclick = () => loadSessions().catch((e) => toast(e.message));
$('#loadAdmin').onclick = () => loadAdmin().catch((e) => toast(e.message));
$('#refreshSkills').onclick = loadPublic;

initCharts();
loadPublic();
animateCounts();
connectSocket();
