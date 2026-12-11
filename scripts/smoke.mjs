/**
 * Headless smoke test for Club Connect.
 * Boots the production bundle inside jsdom, navigates across routes and
 * asserts that key UI renders for each role (guest / student / head / admin).
 *
 *   node scripts/smoke.mjs            # guest mode
 *   node scripts/smoke.mjs student    # logged-in student
 *   node scripts/smoke.mjs head
 *   node scripts/smoke.mjs admin
 */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const mode = process.argv[2] || 'guest';

// --- Build must exist -------------------------------------------------------
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const jsMatch = html.match(/src="\/(dist\/assets\/[^"]+\.js|assets\/[^"]+\.js)"/);
const cssMatch = html.match(/href="\/(dist\/assets\/[^"]+\.css|assets\/[^"]+\.css)"/);
if (!jsMatch) {
  console.error('Could not find bundle in dist/index.html');
  process.exit(1);
}
const bundlePath = path.join(root, 'dist', jsMatch[1].replace(/^dist\//, ''));
const bundleUrl = 'file://' + bundlePath;

// --- jsdom setup ------------------------------------------------------------
const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: `http://localhost/${mode === 'guest' ? '' : mode}`,
  pretendToBeVisual: true,
  runScripts: 'outside-only',
});

const { window } = dom;

// Seed a session for logged-in modes (localStorage key used by the app).
const SESSION_USERS = { student: 'u_student', head: 'u_head', admin: 'u_admin', apply: 'u_student' };
if (mode !== 'guest') {
  window.localStorage.setItem('clubconnect_v1:session', JSON.stringify(SESSION_USERS[mode]));
}

// --- Install browser globals the bundle expects -----------------------------
const assign = (key, value) => {
  try {
    Object.defineProperty(window, key, { value, configurable: true, writable: true });
  } catch {
    /* ignore */
  }
};

const setGlobal = (key, value) => {
  try {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  } catch {
    /* read-only global – skip */
  }
};

setGlobal('window', window);
setGlobal('document', window.document);
setGlobal('navigator', window.navigator);
setGlobal('location', window.location);
setGlobal('history', window.history);
setGlobal('localStorage', window.localStorage);
setGlobal('sessionStorage', window.sessionStorage);
setGlobal('HTMLElement', window.HTMLElement);
setGlobal('HTMLImageElement', window.HTMLImageElement);
setGlobal('Element', window.Element);
setGlobal('Node', window.Node);
setGlobal('Event', window.Event);
setGlobal('CustomEvent', window.CustomEvent);
setGlobal('getComputedStyle', window.getComputedStyle.bind(window));
setGlobal('requestAnimationFrame', window.requestAnimationFrame.bind(window));
setGlobal('cancelAnimationFrame', window.cancelAnimationFrame.bind(window));
setGlobal('CSS', { supports: () => false });
setGlobal('MutationObserver', window.MutationObserver || class { observe() {} disconnect() {} takeRecords() { return []; } });
setGlobal('DOMParser', window.DOMParser);
setGlobal('FileReader', window.FileReader);
setGlobal('Blob', window.Blob);
setGlobal('File', window.File);
setGlobal('FormData', window.FormData);

window.scrollTo = () => {};
global.scrollTo = window.scrollTo;

if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  });
}
global.matchMedia = window.matchMedia;

class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.IntersectionObserver = IO;
window.IntersectionObserver = IO;
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
window.ResizeObserver = global.ResizeObserver;

// Capture console errors from the app.
const errors = [];
const origError = console.error;
console.error = (...args) => {
  errors.push(args.map(String).join(' '));
  origError(...args);
};
window.addEventListener('error', (e) => errors.push(`window.error: ${e.message}`));
window.addEventListener('unhandledrejection', (e) => errors.push(`unhandled: ${e.reason}`));

// --- Helpers ----------------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function goto(pathname) {
  window.history.pushState({}, '', pathname);
  window.dispatchEvent(new window.PopStateEvent('popstate', { state: {} }));
  // Some pages show a brief loading skeleton (400–500 ms) before content.
  await sleep(750);
}

function text() {
  return window.document.body.textContent.replace(/\s+/g, ' ');
}

function assert(conditions) {
  const failures = [];
  for (const [label, ok] of conditions) {
    if (ok) console.log(`  ✓ ${label}`);
    else failures.push(label);
  }
  return failures;
}

// --- Run --------------------------------------------------------------------
let failed = [];

console.log(`\n▶ Smoke test [mode=${mode}]`);

// Boot the bundle.
await import(bundleUrl);
await sleep(600);

// --- Interaction tests (login / signup forms) -------------------------------
function setNativeValue(el, value) {
  const proto = Object.getPrototypeOf(el);
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  if (desc && desc.set) desc.set.call(el, value);
  else el.value = value;
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
}

if (mode === 'login' || mode === 'signup' || mode === 'apply') {
  if (mode === 'apply') {
    // Aisha is not a member of RoboTech → she can apply from the club page.
    await goto('/clubs/robotech-society');
    const doc = window.document;
    const applyBtn = [...doc.querySelectorAll('button')].find((b) => b.textContent.includes('Apply Now'));
    if (applyBtn) applyBtn.click();
    await sleep(400);
    const msgField = doc.getElementById('apply-msg');
    if (msgField) setNativeValue(msgField, 'I love building robots and want to join RoboWar!');
    const modalForm = [...doc.querySelectorAll('form')].find((f) =>
      f.textContent.includes('Submit application'),
    );
    if (modalForm) modalForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    await sleep(1400);
    const t = text();
    failed = failed.concat(
      assert([
        ['apply button opened the modal', Boolean(msgField)],
        ['application submitted successfully', t.includes('Application pending')],
        ['pending state shown instead of Apply', !t.includes('Apply Now')],
      ]).map((f) => `[apply] ${f}`),
    );

    // The pending application must appear on the student dashboard.
    await goto('/dashboard');
    const dt = text();
    failed = failed.concat(
      assert([
        ['dashboard lists the pending application', dt.includes('Pending applications')],
        ['dashboard shows RoboTech pending row', dt.includes('RoboTech Society')],
      ]).map((f) => `[apply] ${f}`),
    );
  } else if (mode === 'login') {
    await goto('/login');
    const doc = window.document;
    setNativeValue(doc.getElementById('login-email'), 'student@clubconnect.edu');    setNativeValue(doc.getElementById('login-password'), 'student123');
    doc.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    await sleep(1600);
    const t = text();
    const ok =
      window.location.pathname === '/dashboard' && t.includes('Aisha Khan') && t.includes('Joined clubs');
    failed = failed.concat(
      assert([
        ['login form redirects to student dashboard', window.location.pathname === '/dashboard'],
        ['logged-in user is greeted', t.includes('Aisha Khan')],
        ['dashboard stats rendered', t.includes('Joined clubs')],
      ]).map((f) => `[login] ${f}`),
    );
    if (!ok) console.log('   (path was', window.location.pathname, ')');
  } else {
    await goto('/signup');
    const doc = window.document;
    const fill = (id, val) => setNativeValue(doc.getElementById(id), val);
    fill('su-name', 'Test Student');
    fill('su-email', `test.student.${Date.now()}@campus.edu`);
    fill('su-sid', `TS-${Date.now().toString().slice(-6)}`);
    const dept = doc.getElementById('su-dept');
    setNativeValue(dept, 'Computer Science');
    dept.dispatchEvent(new window.Event('change', { bubbles: true }));
    const year = doc.getElementById('su-year');
    setNativeValue(year, '2nd Year');
    year.dispatchEvent(new window.Event('change', { bubbles: true }));
    fill('su-pw', 'secret123');
    fill('su-pw2', 'secret123');
    doc.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    await sleep(1800);
    const t = text();
    failed = failed.concat(
      assert([
        ['signup form redirects to dashboard', window.location.pathname === '/dashboard'],
        ['new account greeted', t.includes('Test Student')],
        ['signup shows empty joined-clubs state', t.includes("haven't joined") || t.includes('Joined clubs')],
      ]).map((f) => `[signup] ${f}`),
    );
  }

  if (failed.length === 0) {
    console.log(`\n✅ ALL SMOKE CHECKS PASSED [${mode}]\n`);
    process.exit(0);
  }
  console.log(`\n❌ ${failed.length} check(s) failed [${mode}]\n`);
  failed.forEach((f) => console.log('   ✗', f));
  process.exit(1);
}

const routes = ['/', '/login', '/signup', '/clubs', '/clubs/code-warriors', '/events', '/announcements', '/about', '/contact'];

for (const route of routes) {
  await goto(route);
  const t = text();
  const notFound = t.includes('This page wandered off campus');
  failed = failed.concat(
    assert([
      [`${route} renders content`, t.length > 400],
      [`${route} is not 404`, !notFound],
    ]).map((f) => `[${mode}] ${f}`),
  );
}

// Role-specific protected routes.
if (mode === 'guest') {
  await goto('/dashboard');
  failed = failed.concat(
    assert([
      ['/dashboard redirects to login', text().includes('Log in to your account')],
    ]).map((f) => `[guest] ${f}`),
  );
  await goto('/admin');
  failed = failed.concat(
    assert([['guest /admin redirects to login', text().includes('Log in to your account')]]).map(
      (f) => `[guest] ${f}`,
    ),
  );
}

if (mode === 'student') {
  await goto('/dashboard');
  let t = text();
  failed = failed.concat(
    assert([
      ['student dashboard greets user', t.includes('Aisha Khan')],
      ['student dashboard shows stats', t.includes('Joined clubs')],
      ['student dashboard shows announcements', t.includes('Announcements')],
    ]).map((f) => `[student] ${f}`),
  );

  await goto('/my-clubs');
  t = text();
  failed = failed.concat(
    assert([
      ['my-clubs shows joined club', t.includes('Code Warriors')],
      ['my-clubs shows pending application', t.includes('pending') || t.includes('Pending')],
    ]).map((f) => `[student] ${f}`),
  );

  await goto('/profile');
  t = text();
  failed = failed.concat(
    assert([
      ['profile shows edit form', t.includes('Edit profile')],
      ['profile shows change password', t.includes('Change password')],
    ]).map((f) => `[student] ${f}`),
  );

  await goto('/admin');
  t = text();
  failed = failed.concat(
    assert([['student denied admin access', t.includes('Access denied')]]).map((f) => `[student] ${f}`),
  );

  await goto('/clubs/code-warriors');
  t = text();
  failed = failed.concat(
    assert([
      ['club details shows head', t.includes('Rahul Verma')],
      ['club details shows apply/member state', t.includes('member') || t.includes('Apply')],
    ]).map((f) => `[student] ${f}`),
  );
}

if (mode === 'head') {
  await goto('/head');
  let t = text();
  failed = failed.concat(
    assert([
      ['head console renders', t.includes('Club head console') || t.includes('Rahul Verma')],
      ['head console shows tabs', t.includes('Applications') && t.includes('Attendance')],
      ['head console shows pending count', t.includes('Pending applications')],
    ]).map((f) => `[head] ${f}`),
  );
}

if (mode === 'admin') {
  await goto('/admin');
  const t = text();
  failed = failed.concat(
    assert([
      ['admin dashboard renders', t.includes('Admin Dashboard')],
      ['admin shows students tab', t.includes('Students')],
      ['admin shows clubs stats', t.includes('Clubs')],
      ['admin shows platform stats', t.includes('Pending apps')],
    ]).map((f) => `[admin] ${f}`),
  );
}

// Filter out React dev warnings that are not failures (hydration etc.).
const realErrors = errors.filter(
  (e) => !e.includes('Warning: ReactDOM') && !e.includes('not wrapped in act'),
);

if (realErrors.length) {
  console.log('\n⚠ Console errors captured:');
  realErrors.slice(0, 10).forEach((e) => console.log('   ', e.slice(0, 300)));
}

if (failed.length === 0 && realErrors.length === 0) {
  console.log(`\n✅ ALL SMOKE CHECKS PASSED [${mode}]\n`);
  process.exit(0);
} else {
  console.log(`\n❌ ${failed.length} check(s) failed [${mode}]\n`);
  failed.forEach((f) => console.log('   ✗', f));
  process.exit(1);
}
