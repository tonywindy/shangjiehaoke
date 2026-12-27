import { workspaceApi as api } from './api-client.js';
import { lockedWorkspace, unlockWorkspace, signOut } from './encrypted-sync.js';

const recoverForm = document.getElementById('recoverForm');
const unlockForm = document.getElementById('unlockForm');
const issuedCode = document.getElementById('issuedCode');
const recoveryPanel = document.getElementById('accountRecovery');
let accountId;

const signedOutView = document.getElementById('signedOutView');
const signedInView = document.getElementById('signedInView');
const alertBox = document.getElementById('authAlert');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const invitation = new URLSearchParams(location.hash.slice(1)).get('invite');
const setupKey = new URLSearchParams(location.hash.slice(1)).get('setup');
const toMath = new URLSearchParams(location.search).get('to') === 'math';
const destination = toMath ? '../ai-math-assistant/' : './class.html';
if (invitation || setupKey) history.replaceState(null, '', location.pathname + location.search);
let inviteOnly = false;

function showAlert(message, type = 'error') {
  alertBox.textContent = message;
  alertBox.className = `form-alert ${type}`;
  alertBox.hidden = !message;
}

function setTab(tab) {
  const register = tab === 'register';
  document.querySelectorAll('.auth-tab').forEach((button) => button.classList.toggle('active', button.dataset.tab === tab));
  loginForm.hidden = tab !== 'login';
  recoverForm.hidden = tab !== 'recover';
  registerForm.hidden = !register;
  showAlert('');
  history.replaceState(null, '', `${location.pathname}${register ? '?tab=register' : ''}`);
}

function setSubmitting(form, submitting, text) {
  const button = form.querySelector('button[type="submit"]');
  if (!button.dataset.label) button.dataset.label = button.textContent;
  button.disabled = submitting;
  button.textContent = submitting ? text : button.dataset.label;
}

function showAccount(session) {
  accountId = session.user.id;
  if (['localhost', '127.0.0.1'].includes(location.hostname)) sessionStorage.setItem('sjhk-local-auth', '1');
  recoveryPanel.hidden = session.user.mustChangePassword;
  recoveryPanel.open = location.hash === '#accountRecovery';
  signedOutView.hidden = true;
  signedInView.hidden = false;
  document.getElementById('accountAvatar').textContent = session.user.username.slice(0, 1).toUpperCase();
  document.getElementById('accountName').textContent = session.user.username;
  document.getElementById('accountRole').textContent = session.user.role === 'admin' ? '管理员' : '授权用户';
  const status = document.getElementById('accountStatus');
  status.textContent = session.user.mustChangePassword
    ? '请先修改密码'
    : session.authorized ? '已授权' : '授权已失效';
  status.classList.toggle('authorized', session.authorized);
  document.getElementById('accountExpiry').textContent = session.expiresAt ? new Date(session.expiresAt).toLocaleDateString('zh-CN') : '长期有效';
  document.getElementById('adminEntry').hidden = session.user.role !== 'admin' || !session.authorized;
  document.getElementById('enterWorkspace').hidden = !session.authorized;
  if (session.personal || session.inviteOnly) {
    document.getElementById('accountRole').textContent = session.user.role === 'admin' ? '总管理员' : '教师';
    document.getElementById('accountExpiry').parentElement.hidden = true;
  }
  document.getElementById('renewalSection').hidden = session.inviteOnly || session.user.role === 'admin';
  document.getElementById('passwordSection').hidden = false;
  const passwordNotice = document.getElementById('passwordNotice');
  passwordNotice.hidden = !session.user.mustChangePassword;
  if (session.user.mustChangePassword) {
    passwordNotice.textContent = '这是初始或临时密码。请先修改密码，再进入授权功能。';
    document.getElementById('passwordSection').open = true;
    document.querySelector('#passwordForm [name=currentPassword]').focus();
  }
}

document.querySelectorAll('.auth-tab').forEach((button) => button.addEventListener('click', () => setTab(button.dataset.tab)));

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setSubmitting(loginForm, true, '正在登录…');
  try {
    const values = Object.fromEntries(new FormData(loginForm));
    if (setupKey) values.setupKey = setupKey;
    const session = await api('/auth/login', { method: 'POST', body: JSON.stringify(values) });
    loginForm.reset();
    window.WorkspaceDevice.forget();
    if (!session.authorized || session.user.mustChangePassword) {
      showAccount(session);
      showAlert(session.user.mustChangePassword
        ? '登录成功，请先修改初始或临时密码。'
        : '登录成功，但授权已失效。你可以在下方输入新授权码续费。');
      return;
    }
    await window.WorkspaceDevice.observe(session);
    showAccount(session);
    if (await requireUnlock(session)) return;
    showAlert(toMath ? '登录成功，正在进入数学助手…' : '登录成功，正在进入工作台…', 'success');
    setTimeout(() => { location.href = destination; }, 500);
  } catch (error) {
    showAlert(error.message);
  } finally {
    setSubmitting(loginForm, false);
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(registerForm));
  if (values.password !== values.confirmPassword) return showAlert('两次输入的密码不一致。');
  setSubmitting(registerForm, true, '正在验证邀请…');
  try {
    const session = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: values.username,
        password: values.password,
        licenseCode: values.licenseCode,
        acceptedTerms: values.agreement === 'on',
        termsVersion: inviteOnly ? '2026-12-27' : '2026-08-27',
      }),
    });
    registerForm.reset();
    window.WorkspaceDevice.forget();
    await window.WorkspaceDevice.observe(session);
    showAccount(session);
    showAlert(session.message || '注册成功，正在进入工作台…', 'success');
    setTimeout(() => { location.href = './class.html'; }, 650);
  } catch (error) {
    showAlert(error.message);
  } finally {
    setSubmitting(registerForm, false);
  }
});

document.getElementById('logoutButton').addEventListener('click', async () => {
  try {
    if (await signOut()) location.replace('./account.html');
  } catch (error) {
    showAlert('退出未完成，请重试。' + error.message);
  }
});

async function requireUnlock(session) {
  if (!session.authorized) return false;
  const locked = await lockedWorkspace(session.user.id);
  if (!locked) return false;
  if (!locked.needsCode) {
    await unlockWorkspace(session.user.id);
    return false;
  }
  unlockForm.hidden = false;
  document.getElementById('enterWorkspace').hidden = true;
  return true;
}

unlockForm.addEventListener('submit', async event => {
  event.preventDefault();
  setSubmitting(unlockForm, true, '正在解锁…');
  try {
    const session = await api('/auth/session');
    if (!session.authorized || session.user.id !== accountId) throw new Error('请重新登录。');
    await unlockWorkspace(accountId, new FormData(unlockForm).get('dataCode'));
    location.replace(destination);
  } catch (error) {
    showAlert(error.message);
  } finally {
    unlockForm.reset();
    setSubmitting(unlockForm, false, '');
  }
});

document.getElementById('forgotPassword').onclick = () => setTab('recover');
document.getElementById('backToLogin').onclick = () => setTab('login');
recoverForm.addEventListener('submit', async event => {
  event.preventDefault();
  const { username, code, newPassword, confirmPassword } = Object.fromEntries(new FormData(recoverForm));
  if (newPassword !== confirmPassword) return showAlert('两次输入的新密码不一致。');
  if (!code.trim().startsWith('LOGIN-')) return showAlert('请使用 LOGIN- 开头的账号找回码。');
  setSubmitting(recoverForm, true, '正在重设…');
  try {
    const result = await api('/auth/recover', {
      method: 'POST', body: JSON.stringify({ username, code, newPassword }),
    });
    window.WorkspaceDevice.forget();
    recoverForm.reset();
    setTab('login');
    showAlert(result.message, 'success');
  } catch (error) {
    showAlert(error.message);
  } finally {
    setSubmitting(recoverForm, false, '');
  }
});

function hideIssuedCode() {
  issuedCode.hidden = true;
  issuedCode.querySelector('code').textContent = '';
}
document.getElementById('hideCode').onclick = hideIssuedCode;
window.addEventListener('pagehide', hideIssuedCode);
recoveryPanel.addEventListener('toggle', () => {
  if (!recoveryPanel.open) hideIssuedCode();
});
document.getElementById('issueCodeForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  setSubmitting(form, true, '正在生成…');
  try {
    const result = await api('/auth/recovery-code', {
      method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    showAlert('');
    issuedCode.querySelector('code').textContent = result.code;
    issuedCode.hidden = false;
  } catch (error) {
    showAlert(error.message);
  } finally {
    form.reset();
    setSubmitting(form, false, '');
  }
});

document.getElementById('renewalForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  setSubmitting(form, true, '正在兑换…');
  try {
    const result = await api('/auth/renew', {
      method: 'POST',
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    showAlert(result.message, 'success');
    form.reset();
    showAccount(await api('/auth/session'));
  } catch (error) {
    showAlert(error.message);
  } finally {
    setSubmitting(form, false);
  }
});

document.getElementById('passwordForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form));
  if (values.newPassword !== values.confirmPassword) return showAlert('两次输入的新密码不一致。');
  setSubmitting(form, true, '正在修改…');
  try {
    const result = await api('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
    });
    showAlert(result.message, 'success');
    form.reset();
    const session = await api('/auth/session');
    showAccount(session);
    if (session.authorized && !(await requireUnlock(session))) {
      setTimeout(() => { location.href = destination; }, 700);
    }
  } catch (error) {
    showAlert(error.message);
  } finally {
    setSubmitting(form, false);
  }
});

async function initialize() {
  if (setupKey) {
    document.querySelector('.auth-card-head h2').textContent = '管理员首次改密';
    document.querySelector('.auth-card-head p').textContent = '输入管理员账号和初始密码，登录后请立即设置新密码。此入口仅供本人使用。';
    document.querySelector('.auth-tabs').hidden = true;
  }
  const mode = await api('/mode').catch(() => ({personal:true}));
  inviteOnly = mode.inviteOnly === true;
  if (inviteOnly) {
    if (invitation) {
      registerForm.elements.licenseCode.value = invitation;
      setTab('register');
    } else if (new URLSearchParams(location.search).get('tab') === 'register') setTab('register');
  } else if (mode.personal) {
    document.querySelector('.auth-tabs').remove();
    document.querySelector('.auth-intro h1').textContent = '个人教学工作台';
    document.querySelector('.auth-intro h1 + p').textContent = '用已有账号登录，在电脑与手机之间同步课堂记录。';
    document.querySelector('.auth-card-head p').textContent = '请使用你的个人账号登录。';
    if (new URLSearchParams(location.search).get('tab') === 'register') setTab('login');
  } else if (new URLSearchParams(location.search).get('tab') === 'register') setTab('register');
  if (new URLSearchParams(location.search).has('recover')) return setTab('recover');
  try {
    const session = await api('/auth/session');
    if (!session.authenticated) window.WorkspaceDevice.forget();
    if (session.authenticated) {
      await window.WorkspaceDevice.observe(session);
      showAccount(session);
      if (invitation) showAlert('当前浏览器已有登录账号。请在未登录的浏览器中重新打开原邀请链接，邀请尚未使用。');
      const locked = await requireUnlock(session);
      if (!locked && session.authorized && (toMath || new URLSearchParams(location.search).has('unlock'))) {
        location.replace(destination);
      }
    }
  } catch (error) {
    showAlert(error.message || '暂时无法连接授权服务。你仍可以进入体验版，稍后再试。');
  }
}

window.addEventListener('storage', event => {
  if (event.key === 'sjhk-session-ended') location.replace('./account.html');
});
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});

initialize();
