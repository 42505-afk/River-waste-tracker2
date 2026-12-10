const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');
const authScreen = document.querySelector('#auth-screen');
const authForm = document.querySelector('#auth-form');
const authMessage = document.querySelector('#auth-message');
const authSwitch = document.querySelector('#auth-switch');
const setupNote = document.querySelector('#setup-note');
let isSignUp = false;
let wasteRecords = [];
const hasSupabaseConfig = window.SUPABASE_CONFIG && !window.SUPABASE_CONFIG.url.includes('YOUR_PROJECT_REF') && !window.SUPABASE_CONFIG.anonKey.includes('YOUR_SUPABASE_ANON_KEY');
const supabaseClient = hasSupabaseConfig && window.supabase ? window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey) : null;

function setAuthMessage(message, isError = false) { authMessage.textContent = message; authMessage.classList.toggle('error', isError); }
function showApp(user) { authScreen.classList.remove('visible'); document.querySelector('#user-email').textContent = user?.email || ''; if (user && supabaseClient) loadRecords(); }
function showLogin() { authScreen.classList.add('visible'); document.querySelector('#user-email').textContent = ''; }
function updateAuthMode() {
  document.querySelector('#auth-title').textContent = isSignUp ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ';
  document.querySelector('#auth-subtitle').textContent = isSignUp ? 'สร้างบัญชีเพื่อเริ่มบันทึกข้อมูลขยะ' : 'เข้าสู่ระบบเพื่อจัดการข้อมูลขยะของชุมชน';
  document.querySelector('#auth-submit').textContent = isSignUp ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ';
  authSwitch.textContent = isSignUp ? 'มีบัญชีแล้ว? เข้าสู่ระบบ' : 'ยังไม่มีบัญชี? สมัครสมาชิก';
}
authSwitch.addEventListener('click', () => { isSignUp = !isSignUp; setAuthMessage(''); updateAuthMode(); });
authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!supabaseClient) { setAuthMessage('ยังไม่ได้ตั้งค่า Supabase กรุณาดูข้อความด้านล่าง', true); return; }
  const email = document.querySelector('#auth-email').value;
  const password = document.querySelector('#auth-password').value;
  const action = isSignUp ? supabaseClient.auth.signUp({ email, password }) : supabaseClient.auth.signInWithPassword({ email, password });
  const { data, error } = await action;
  if (error) { setAuthMessage(error.message, true); return; }
  if (isSignUp && !data.session) setAuthMessage('สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี');
  else showApp(data.user);
});
document.querySelector('#logout-btn').addEventListener('click', async () => { if (supabaseClient) await supabaseClient.auth.signOut(); showLogin(); });
async function initializeAuth() {
  if (!supabaseClient) { setupNote.hidden = false; showLogin(); return; }
  setupNote.hidden = true;
  const { data: { session } } = await supabaseClient.auth.getSession();
  session ? showApp(session.user) : showLogin();
  supabaseClient.auth.onAuthStateChange((_event, nextSession) => nextSession ? showApp(nextSession.user) : showLogin());
}
initializeAuth();

function escapeHtml(value) { return String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char])); }
function formatAmount(value) { return Number(value || 0).toLocaleString('th-TH', { maximumFractionDigits: 2 }); }
function renderRecords() {
  const query = document.querySelector('#search').value.trim().toLowerCase();
  const rows = wasteRecords.filter((record) => [record.recorded_at, record.waste_type, record.location, record.note].join(' ').toLowerCase().includes(query));
  document.querySelector('#waste-table').innerHTML = rows.length ? rows.map((record) => `<tr><td>${new Date(`${record.recorded_at}T00:00:00`).toLocaleDateString('th-TH')}</td><td>${escapeHtml(record.waste_type)}</td><td>${formatAmount(record.amount)}</td><td>${escapeHtml(record.location)}</td><td>${escapeHtml(record.note || '-')}</td></tr>`).join('') : '<tr><td colspan="5" class="empty-state">ยังไม่มีข้อมูลที่ตรงกับการค้นหา</td></tr>';
}
function updateSummary() {
  const totals = wasteRecords.reduce((result, record) => { result.total += Number(record.amount) || 0; result[record.waste_type] = (result[record.waste_type] || 0) + (Number(record.amount) || 0); return result; }, { total: 0 });
  const values = { total: totals.total, recycle: totals['ขยะรีไซเคิล'] || 0, general: totals['ขยะทั่วไป'] || 0, organic: totals['ขยะอินทรีย์'] || 0, danger: totals['ขยะอันตราย'] || 0 };
  Object.entries(values).forEach(([key, value]) => { const stat = document.querySelector(`#stat-${key}`); const report = document.querySelector(`#report-${key}`); if (stat) stat.innerHTML = `${formatAmount(value)} <em>กก.</em>`; if (report) report.textContent = `${formatAmount(value)} กก.`; });
  document.querySelector('#report-total').textContent = formatAmount(values.total);
  const total = values.total || 1;
  document.querySelector('#report-donut').style.background = `conic-gradient(#55aee8 0 ${(values.general / total) * 100}%, #55bd6b ${(values.general / total) * 100}% ${((values.general + values.recycle) / total) * 100}%, #f2a12e ${((values.general + values.recycle) / total) * 100}% ${((values.general + values.recycle + values.organic) / total) * 100}%, #e95b59 ${((values.general + values.recycle + values.organic) / total) * 100}% 100%)`;
}
async function loadRecords() {
  const { data, error } = await supabaseClient.from('waste_records').select('recorded_at, waste_type, amount, location, note').order('recorded_at', { ascending: false }).limit(200);
  if (error) { document.querySelector('#waste-table').innerHTML = `<tr><td colspan="5" class="empty-state">โหลดข้อมูลไม่สำเร็จ: ${escapeHtml(error.message)}</td></tr>`; return; }
  wasteRecords = data || [];
  renderRecords();
  updateSummary();
}

function showPage(id) {
  pages.forEach((page) => page.classList.toggle('active-page', page.id === id));
  navLinks.forEach((link) => link.classList.toggle('active', link.dataset.page === id));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-page]');
  if (trigger) showPage(trigger.dataset.page);
});

document.querySelector('#waste-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!supabaseClient) { alert('กรุณาตั้งค่า Supabase ก่อนบันทึกข้อมูล'); return; }
  const form = event.target;
  const { data: { user } } = await supabaseClient.auth.getUser();
  const [recorded_at, waste_type, amount, location, note] = [...form.querySelectorAll('input, select, textarea')].map((field) => field.value);
  const { error } = await supabaseClient.from('waste_records').insert({ user_id: user.id, recorded_at, waste_type, amount: Number(amount), location, note });
  if (error) { alert(`บันทึกไม่สำเร็จ: ${error.message}`); return; }
  alert('บันทึกข้อมูลเรียบร้อยแล้ว');
  event.target.reset();
  await loadRecords();
});

document.querySelector('#search-btn').addEventListener('click', renderRecords);
document.querySelector('#search').addEventListener('input', renderRecords);
