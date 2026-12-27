import { workspaceApi as api } from './api-client.js';
import {
  encryptedSyncManager,
  signOut,
  formatRecoveryCode,
  generateRecoveryCode,
  validateRecoveryCode,
} from './encrypted-sync.js';

export function mount(viewLife) {
const guestCard = viewLife.root.getElementById('guestCard');
const profileContent = viewLife.root.getElementById('profileContent');
const form = viewLife.root.getElementById('profileForm');
const input = viewLife.root.getElementById('displayNameInput');
const toast = viewLife.root.getElementById('profileToast');
const onboardingCard = viewLife.root.getElementById('onboardingCard');
let currentSession = null;
const syncManager = encryptedSyncManager();
const historyButton = viewLife.root.getElementById('historyButton');
const archiveButton = viewLife.root.getElementById('archiveButton');
const historyDialog = viewLife.root.getElementById('historyDialog');
const historyVersion = viewLife.root.getElementById('historyVersion');
const historySummary = viewLife.root.getElementById('historySummary');
const previewHistory = viewLife.root.getElementById('previewHistory');
const restoreHistory = viewLife.root.getElementById('restoreHistory');
const oldCode = viewLife.root.getElementById('oldCode');
const verifyPassword = viewLife.root.getElementById('verifyPassword');
const syncError = viewLife.root.getElementById('syncError');
let selectedPreview;
const syncStatus = viewLife.root.getElementById('syncStatus');
const syncDeviceState = viewLife.root.getElementById('syncDeviceState');
const syncCloudState = viewLife.root.getElementById('syncCloudState');
const syncLastTime = viewLife.root.getElementById('syncLastTime');
const syncMessage = viewLife.root.getElementById('syncMessage');
const syncConflict = viewLife.root.getElementById('syncConflict');
const enableCloudSync = viewLife.root.getElementById('enableCloudSync');
const enterRecoveryCode = viewLife.root.getElementById('enterRecoveryCode');
const syncNowButton = viewLife.root.getElementById('syncNow');
const showRecoveryCode = viewLife.root.getElementById('showRecoveryCode');
const rotateRecoveryCode = viewLife.root.getElementById('rotateRecoveryCode');
const syncDialog = viewLife.root.getElementById('syncDialog');
const recoveryInputWrap = viewLife.root.getElementById('recoveryInputWrap');
const recoveryCodeInput = viewLife.root.getElementById('recoveryCodeInput');
const recoveryOutput = viewLife.root.getElementById('recoveryOutput');
const recoveryCodeOutput = viewLife.root.getElementById('recoveryCodeOutput');
const recoveryConfirmWrap = viewLife.root.getElementById('recoveryConfirmWrap');
const recoverySavedConfirm = viewLife.root.getElementById('recoverySavedConfirm');
const syncDialogSummary = viewLife.root.getElementById('syncDialogSummary');
const syncDialogPrimary = viewLife.root.getElementById('syncDialogPrimary');
let syncDialogMode = '';
let rotating = false;
let generatedRecoveryCode = '';

const planLabels = { authorized: '旧版会员', yearly: '一年会员', permanent: '长期会员', admin: '管理员' };

function notify(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(notify.timer);
  notify.timer = viewLife.delay(() => toast.classList.remove('show'), 2400);
}

function teacherName(session, draft = null) {
  const value = (draft === null ? session?.user?.displayName : draft)?.trim();
  if (value) return value;
  const username = session?.user?.username || '';
  if (!username) return '老师';
  return username.endsWith('老师') ? username : `${username}老师`;
}

function formatDate(value, fallback = '—') {
  if (!value) return fallback;
  return new Date(value).toLocaleString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatSyncTime(value) {
  if (!value) return '尚未同步';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '尚未同步';
  return date.toLocaleString('zh-CN', {
    month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  });
}

function setSyncButtonBusy(button, busy, text) {
  if (!button) return;
  if (!button.dataset.label) button.dataset.label = button.textContent;
  button.disabled = busy;
  button.textContent = busy ? text : button.dataset.label;
}

function setSyncStatus(label, tone = '') {
  syncStatus.textContent = label;
  syncStatus.className = `sync-status ${tone}`.trim();
}

function renderSyncStatus(status) {
  const local = status.localState || {};
  const conflict = local.status === 'conflict';
  const recoveryIssue = local.status === 'error' && /恢复码|解密/.test(local.error || '');
  syncConflict.hidden = !conflict;
  enableCloudSync.hidden = status.enabled;
  enterRecoveryCode.hidden = !status.enabled || (status.deviceReady && !recoveryIssue);
  enterRecoveryCode.textContent = status.deviceReady ? '更新恢复码' : '输入恢复码';
  syncNowButton.hidden = !status.enabled || !status.deviceReady;
  historyButton.hidden = syncNowButton.hidden;
  archiveButton.hidden = syncNowButton.hidden;
  showRecoveryCode.hidden = !status.enabled || !status.deviceReady;
  rotateRecoveryCode.hidden = !status.enabled || !status.deviceReady;
  syncCloudState.textContent = status.enabled ? `已有加密数据 · 版本 ${status.revision}` : '尚未开启';
  syncDeviceState.textContent = status.deviceReady ? '已保存解密钥匙' : status.enabled ? '需要输入恢复码' : '尚未生成恢复码';
  syncLastTime.textContent = formatSyncTime(local.lastSyncAt || status.updatedAt);
  if (conflict) {
    setSyncStatus('需要选择', 'warning');
    syncMessage.textContent = '系统检测到两台设备分别修改了数据，没有自动覆盖任何一边。';
  } else if (!status.enabled) {
    setSyncStatus('尚未开启');
    syncMessage.textContent = '开启后会生成长期有效的恢复码，并把当前本机数据加密上传。';
  } else if (!status.deviceReady) {
    setSyncStatus('需要恢复码', 'warning');
    syncMessage.textContent = '这是这台设备第一次使用云同步。输入一次原恢复码，即可恢复数据并自动同步。';
  } else if (local.status === 'error') {
    setSyncStatus('同步异常', 'error');
    syncMessage.textContent = local.error || '同步暂时失败，本机数据不受影响。';
  } else {
    setSyncStatus('已加密同步', 'ready');
    syncMessage.textContent = '这台设备已获得解密授权，联网后将自动同步。';
  }
}

async function refreshSyncStatus() {
  if (!currentSession?.authenticated || !currentSession.authorized) return;
  try {
    renderSyncStatus(await syncManager.status());
  } catch (error) {
    setSyncStatus('暂时不可用', 'error');
    syncDeviceState.textContent = '无法检查';
    syncCloudState.textContent = '无法连接';
    syncMessage.textContent = error.message || '加密云同步服务暂时无法连接，本机数据不受影响。';
  }
}

function resetSyncDialog() {
  generatedRecoveryCode = '';
  recoveryCodeOutput.textContent = '';
  verifyPassword.value = '';
  viewLife.root.getElementById('verifyWrap').hidden = true;
  syncError.hidden = true;
  recoveryCodeInput.value = '';
  recoveryInputWrap.hidden = true;
  recoveryOutput.hidden = true;
  recoveryConfirmWrap.hidden = true;
  recoverySavedConfirm.checked = false;
  syncDialogSummary.hidden = true;
  syncDialogSummary.textContent = '';
  syncDialogPrimary.disabled = false;
  delete syncDialogPrimary.dataset.label;
}

function openSyncDialog(mode) {
  resetSyncDialog();
  syncDialogMode = mode;
  const title = viewLife.root.getElementById('syncDialogTitle');
  const copy = viewLife.root.getElementById('syncDialogCopy');
  const kicker = viewLife.root.getElementById('syncDialogKicker');
  if (mode === 'enable') {
    kicker.textContent = '首次开启';
    title.textContent = '生成恢复码并开启同步';
    copy.textContent = '系统会用新恢复码加密当前电脑里的全部班级数据。恢复码不会上传，请务必自行保存。';
    syncDialogPrimary.textContent = '生成恢复码';
  } else if (mode === 'restore') {
    kicker.textContent = '新设备恢复';
    title.textContent = '输入原来的恢复码';
    copy.textContent = '解密成功后，云端数据会恢复到这台电脑，并在以后自动同步。当前本机班级数据会被云端版本替换。';
    recoveryInputWrap.hidden = false;
    syncDialogPrimary.textContent = '恢复并开始同步';
    viewLife.delay(() => recoveryCodeInput.focus(), 80);
  } else if (mode === 'show') {
    kicker.textContent = '请妥善保管';
    title.textContent = '当前账号的恢复码';
    copy.textContent = '验证当前登录密码后，可查看本设备保存的数据恢复码。';
    viewLife.root.getElementById('verifyWrap').hidden = false;
    syncDialogPrimary.textContent = '验证并查看';
  } else if (mode === 'rotate') {
    kicker.textContent = '安全操作';
    title.textContent = '更换恢复码';
    viewLife.root.getElementById('verifyWrap').hidden = false;
    copy.textContent = '请先保存旧恢复码，历史版本仍需要它解密。新版本将使用新码，其他设备需重新输入。';
    syncDialogPrimary.textContent = '确认更换';
  }
  syncDialog.showModal();
}

function showGeneratedCode() {
  rotating = syncDialogMode === 'rotate';
  syncDialogMode = 'generated';
  generatedRecoveryCode = generateRecoveryCode();
  viewLife.root.getElementById('syncDialogTitle').textContent = '先保存数据恢复码';
  viewLife.root.getElementById('syncDialogCopy').textContent = '请将新码保存到密码管理器。确认后才会用它加密并上传当前所有班级。';
  recoveryOutput.hidden = false;
  recoveryCodeOutput.textContent = generatedRecoveryCode;
  recoveryConfirmWrap.hidden = false;
  syncDialogPrimary.textContent = rotating ? '已保存，确认更换' : '已保存，开启同步';
  syncDialogPrimary.dataset.label = syncDialogPrimary.textContent;
  syncDialogPrimary.disabled = true;
}

async function handleSyncDialogPrimary() {
  if (syncDialogMode === 'revealed') {
    syncDialog.close();
    return;
  }
  if (syncDialogMode === 'generated') {
    if (!recoverySavedConfirm.checked) return;
    const code = generatedRecoveryCode;
    const rotate = rotating;
    setSyncButtonBusy(syncDialogPrimary, true, '正在加密…');
    recoverySavedConfirm.disabled = true;
    try {
      await syncManager.exclusive(() => rotate ? syncManager.rotateRecoveryCode(code) : syncManager.enable(code));
      syncDialog.close();
      await refreshSyncStatus();
      notify(rotate ? '新恢复码已生效。' : '已开启加密同步。');
    } catch (error) {
      syncError.hidden = false;
      syncError.textContent = error.message;
    } finally {
      recoverySavedConfirm.disabled = false;
      setSyncButtonBusy(syncDialogPrimary, false, '');
    }
    return;
  }
  setSyncButtonBusy(syncDialogPrimary, true, syncDialogMode === 'restore' ? '正在解密…' : '正在加密…');
  try {
    syncError.hidden = true;
    if (['show', 'rotate'].includes(syncDialogMode)) {
      const verified = await api('/auth/verify-password', {
        method: 'POST', body: JSON.stringify({ currentPassword: verifyPassword.value }),
      });
      if (verified.userId !== currentSession.user.id || !syncDialog.open) throw new Error('请重新验证。');
      verifyPassword.value = '';
    }
    if (syncDialogMode === 'show') {
      const code = await syncManager.getRecoveryCode();
      if (!syncDialog.open || syncDialogMode !== 'show') return;
      generatedRecoveryCode = code;
      recoveryCodeOutput.textContent = generatedRecoveryCode;
      recoveryOutput.hidden = false;
      viewLife.root.getElementById('verifyWrap').hidden = true;
      syncDialogMode = 'revealed';
      syncDialogPrimary.dataset.label = '完成';
    } else if (syncDialogMode === 'enable') {
      showGeneratedCode();
    } else if (syncDialogMode === 'restore') {
      if (!validateRecoveryCode(recoveryCodeInput.value)) throw new Error('请输入完整的32位恢复码。');
      const result = await syncManager.exclusive(() => syncManager.restore(recoveryCodeInput.value));
      syncDialogMode = 'restored';
      recoveryInputWrap.hidden = true;
      viewLife.root.getElementById('syncDialogTitle').textContent = '数据已经安全恢复';
      viewLife.root.getElementById('syncDialogCopy').textContent = '这台电脑将自动同步，主动退出账号后需再次输入恢复码。';
      syncDialogSummary.hidden = false;
      syncDialogSummary.textContent = `已恢复：${result.summary.classes} 个班级、${result.summary.students} 名学生、${result.summary.homeworks} 次作业和 ${result.summary.judgements} 条学情判断。`;
      syncDialogPrimary.dataset.label = '完成并刷新';
      syncDialogPrimary.textContent = '完成并刷新';
      syncDialogPrimary.disabled = false;
    } else if (syncDialogMode === 'restored') {
      location.reload();
    } else if (syncDialogMode === 'rotate') {
      viewLife.root.getElementById('verifyWrap').hidden = true;
      showGeneratedCode();
    }
  } catch (error) {
    syncError.hidden = false;
    syncError.textContent = error.message || '操作没有完成。';
    if (syncDialogMode === 'rotate') viewLife.root.getElementById('verifyWrap').hidden = false;
    syncDialogPrimary.disabled = false;
  } finally {
    if (!['generated', 'restored'].includes(syncDialogMode)) {
      setSyncButtonBusy(syncDialogPrimary, false, '');
    }
  }
}

function updatePreview(value = input.value) {
  const hour = new Date().getHours();
  const greeting = hour < 11 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
  viewLife.root.getElementById('greetingPreview').textContent = `${greeting}，${teacherName(currentSession, value)}`;
}

function cacheTeacherName(session) {
  if (!session?.authenticated) return;
  const name = teacherName(session);
  localStorage.setItem('sjhk-workspace-display-name', name);
  localStorage.setItem(`sjhk-workspace-display-name:${session.user.id}`, name);
}

function dbAll(db, storeName) {
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

function setOnboardingStep(name, complete, locked = false) {
  const step = onboardingCard.querySelector(`[data-onboarding-step="${name}"]`);
  step.classList.toggle('complete', complete);
  step.classList.toggle('locked', locked && !complete);
  step.querySelector('i').textContent = complete ? '✓' : ({ class: '1', seats: '2', kps: '3' })[name];
  step.querySelector('a').textContent = complete ? '已完成' : ({ class: '开始设置', seats: '编辑座位', kps: '导入知识点' })[name];
}

async function renderOnboarding() {
  await window.TeacherWorkspaceAccess?.ready;
  if (!window.TeacherWorkspaceAccess?.isAuthorized) {
    onboardingCard.hidden = true;
    return;
  }
  const context = await window.TeacherClassManager?.getContext();
  if (!context?.db) return;
  const activeClass = context.classes.find((item) => item.id === context.activeClassId && item.status !== 'archived');
  const [students, kps, meta] = await Promise.all([
    dbAll(context.db, 'students'), dbAll(context.db, 'kps'), dbAll(context.db, 'meta'),
  ]);
  const scopedStudents = students.filter((item) => Boolean(context.activeClassId) && (item.classId || 'class-local') === context.activeClassId);
  const scopedKps = kps.filter((item) => Boolean(context.activeClassId) && (item.classId || 'class-local') === context.activeClassId && !item.archivedAt);
  const assignments = meta.find((item) => item.id === `seat-assignments:${context.activeClassId}`)?.value || {};
  const assigned = new Set(Object.values(assignments));
  const classComplete = Boolean(activeClass && scopedStudents.length);
  const seatsComplete = classComplete && scopedStudents.every((student) => assigned.has(student.id));
  const kpsComplete = classComplete && scopedKps.length > 0;
  const completed = [classComplete, seatsComplete, kpsComplete].filter(Boolean).length;
  onboardingCard.hidden = completed === 3;
  viewLife.root.getElementById('onboardingProgress').textContent = `${completed}/3`;
  setOnboardingStep('class', classComplete);
  setOnboardingStep('seats', seatsComplete, !classComplete);
  setOnboardingStep('kps', kpsComplete, !classComplete);
}

function render(session) {
  currentSession = session;
  const authenticated = Boolean(session?.authenticated);
  guestCard.hidden = authenticated;
  profileContent.hidden = !authenticated;
  if (!authenticated) return;
  if (session.inviteOnly && session.user.role === 'admin' && !viewLife.root.getElementById('inviteTeachers')) {
    const link = document.createElement('a');
    link.id = 'inviteTeachers';
    link.href = 'admin.html';
    link.className = 'profile-button primary';
    link.textContent = '邀请教师';
    viewLife.root.querySelector('.profile-actions').prepend(link);
    const assistant = link.cloneNode();
    assistant.id = 'mathAssistant';
    assistant.href = '../ai-math-assistant/';
    assistant.textContent = 'AI 数学助手';
    link.after(assistant);
  }
  if (session.personal || session.inviteOnly) {
    viewLife.root.querySelector('.profile-meta').firstElementChild.hidden = true;
    viewLife.root.getElementById('profileStatus').parentElement.hidden = true;
    viewLife.root.getElementById('profileExpiry').parentElement.hidden = true;
    viewLife.root.querySelector('.identity-head p').textContent = session.user.role === 'admin' ? '总管理员' : '教师账号';
  }
  cacheTeacherName(session);
  const name = teacherName(session);
  viewLife.root.getElementById('profileAvatar').textContent = name.slice(0, 1).toUpperCase();
  viewLife.root.getElementById('profileDisplayHeading').textContent = name;
  viewLife.root.getElementById('profileUsername').textContent = `登录账号：${session.user.username}`;
  viewLife.root.getElementById('profilePlan').textContent = planLabels[session.plan] || '会员账号';
  viewLife.root.getElementById('profileStatus').textContent = session.user.mustChangePassword ? '需要修改密码' : session.authorized || session.user.role === 'admin' ? '使用中' : '需要续费';
  viewLife.root.getElementById('profileExpiry').textContent = session.expiresAt ? formatDate(session.expiresAt) : '长期有效';
  viewLife.root.getElementById('profileLastLogin').textContent = formatDate(session.user.lastLoginAt, '首次使用');
  input.value = session.user.displayName || '';
  updatePreview();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = '正在保存…';
  try {
    const result = await api('/auth/profile', { method: 'POST', body: JSON.stringify({ displayName: input.value }) });
    render(result);
    await window.TeacherWorkspaceAccess?.refreshSession?.();
    notify(result.message || '个人信息已保存。');
  } catch (error) {
    notify(error.message);
  } finally {
    button.disabled = false;
    button.textContent = '保存个人信息';
  }
});

function resetPreview() {
  selectedPreview = null;
  restoreHistory.disabled = true;
  oldCode.value = '';
  viewLife.root.getElementById('oldCodeWrap').hidden = true;
  historySummary.textContent = '预览会在本机解密。恢复时会先备份当前记录，再同步到其他设备。';
}

syncDialog.addEventListener('close', resetSyncDialog);
viewLife.on(window, 'pagehide', resetSyncDialog);
viewLife.signal.addEventListener('abort', resetSyncDialog, { once: true });
historyDialog.addEventListener('close', resetPreview);
historyVersion.onchange = resetPreview;
viewLife.root.getElementById('closeHistory').onclick = () => historyDialog.close();
historyButton.onclick = async () => {
  try {
    const { versions } = await api('/sync/history');
    const labels = { archive: '学期归档', checkpoint: '操作前备份', auto: '自动同步' };
    historyVersion.replaceChildren();
    for (const item of versions) {
      const date = new Date(item.updatedAt).toLocaleString('zh-CN', { hour12: false });
      historyVersion.add(new Option(date + ' · ' + labels[item.purpose] + ' · v' + item.revision, item.revision));
    }
    resetPreview();
    historyDialog.showModal();
  } catch (error) {
    notify(error.message);
  }
};
previewHistory.onclick = async () => {
  previewHistory.disabled = historyVersion.disabled = restoreHistory.disabled = true;
  historySummary.textContent = '正在解密…';
  try {
    selectedPreview = await syncManager.previewVersion(historyVersion.value, oldCode.value);
    const summary = selectedPreview.summary;
    historySummary.textContent = summary.classes + ' 个班级，' + summary.students + ' 名学生，'
      + summary.homeworks + ' 次作业，' + summary.judgements + ' 条学情判断，'
      + selectedPreview.snapshot.stores.notes.length + ' 条随记。';
    restoreHistory.disabled = false;
  } catch (error) {
    viewLife.root.getElementById('oldCodeWrap').hidden = false;
    historySummary.textContent = error.message;
  } finally {
    previewHistory.disabled = historyVersion.disabled = false;
  }
};
restoreHistory.onclick = async () => {
  if (!selectedPreview || !confirm('将当前所有班级恢复至所选版本，并同步到其他设备？恢复前会自动备份当前数据。')) return;
  restoreHistory.disabled = previewHistory.disabled = historyVersion.disabled = true;
  historySummary.textContent = '正在备份当前数据并恢复…';
  try {
    await syncManager.exclusive(() => syncManager.restoreVersion(selectedPreview));
    location.reload();
  } catch (error) {
    restoreHistory.disabled = previewHistory.disabled = historyVersion.disabled = false;
    historySummary.textContent = error.message;
  }
};
archiveButton.onclick = async () => {
  archiveButton.disabled = true;
  try {
    await syncManager.exclusive(() => syncManager.upload({ purpose: 'archive' }));
    notify('已加密归档，可在历史版本中查看。');
  } catch (error) {
    notify(error.message);
  } finally {
    archiveButton.disabled = false;
  }
};

input.addEventListener('input', () => updatePreview());
enableCloudSync.addEventListener('click', () => openSyncDialog('enable'));
enterRecoveryCode.addEventListener('click', () => openSyncDialog('restore'));
showRecoveryCode.addEventListener('click', () => openSyncDialog('show'));
rotateRecoveryCode.addEventListener('click', () => openSyncDialog('rotate'));
syncDialogPrimary.addEventListener('click', () => handleSyncDialogPrimary());
recoverySavedConfirm.addEventListener('change', () => {
  if (syncDialogMode === 'generated') syncDialogPrimary.disabled = !recoverySavedConfirm.checked;
});
recoveryCodeInput.addEventListener('input', () => {
  recoveryCodeInput.value = formatRecoveryCode(recoveryCodeInput.value).slice(0, 39);
});
viewLife.root.getElementById('copyRecoveryCode').addEventListener('click', async () => {
  if (!generatedRecoveryCode) return;
  try {
    await navigator.clipboard.writeText(generatedRecoveryCode);
    notify('恢复码已复制，请妥善保存。');
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(recoveryCodeOutput);
    selection.removeAllRanges();
    selection.addRange(range);
    notify('浏览器未允许自动复制，请手动复制。');
  }
});
syncNowButton.addEventListener('click', async () => {
  setSyncButtonBusy(syncNowButton, true, '正在同步…');
  try {
    const result = await syncManager.syncNow();
    notify(result?.conflict ? '检测到同步冲突，请选择保留版本。' : '同步已完成。');
    await refreshSyncStatus();
  } catch (error) {
    notify(error.message || '同步暂时失败。');
    await refreshSyncStatus();
  } finally {
    setSyncButtonBusy(syncNowButton, false, '');
  }
});
viewLife.root.getElementById('keepCloudVersion').addEventListener('click', async () => {
  if (!confirm('确定用云端版本覆盖这台电脑的班级数据吗？')) return;
  try {
    await syncManager.exclusive(() => syncManager.useCloudVersion());
    location.reload();
  } catch (error) {
    notify(error.message || '云端版本恢复失败。');
  }
});
viewLife.root.getElementById('keepLocalVersion').addEventListener('click', async () => {
  if (!confirm('确定用这台电脑的数据覆盖云端版本吗？其他电脑下次会收到这个版本。')) return;
  try {
    await syncManager.exclusive(() => syncManager.upload({ force: true }));
    notify('已保留本机版本并更新云端。');
    await refreshSyncStatus();
  } catch (error) {
    notify(error.message || '本机版本上传失败。');
  }
});
viewLife.on(window, 'teacher-workspace-sync-state', () => {
  refreshSyncStatus().catch(() => undefined);
});
viewLife.root.getElementById('profileLogout').addEventListener('click', async () => {
  try {
    if (await signOut()) location.replace('./account.html');
  } catch (error) {
    notify('退出未完成，请重试。' + error.message);
  }
});

const deviceForm = viewLife.root.getElementById('deviceForm');
const deviceName = viewLife.root.getElementById('deviceName');
const trustedDevice = viewLife.root.getElementById('trustedDevice');
const rememberLogin = viewLife.root.getElementById('rememberLogin');
const devicePassword = viewLife.root.getElementById('devicePassword');
const deviceInfo = viewLife.root.getElementById('deviceInfo');
const deviceList = viewLife.root.getElementById('deviceList');
let currentDevice;

async function loadDevices() {
  const result = await api('/auth/devices');
  currentDevice = result.devices.find(item => item.id === result.current);
  if (!currentDevice) return;
  deviceName.value = currentDevice.name;
  trustedDevice.checked = Boolean(currentDevice.trusted);
  rememberLogin.checked = Boolean(currentDevice.remember);
  devicePassword.hidden = true;
  devicePassword.required = false;
  deviceInfo.textContent = (currentDevice.remember ? '免登录至 ' + formatSyncTime(currentDevice.expiresAt) + '。' : '') + (currentDevice.trusted
    ? '本机已信任。离线权限最长 24 小时，重新联网后核对设备状态。'
    : '本机仅限联网使用。移除其他设备会结束其登录，离线设备重新联网后生效。');
  deviceList.replaceChildren();
  for (const item of result.devices) {
    const row = document.createElement('div');
    const label = document.createElement('span');
    const current = currentDevice.id === item.id;
    label.textContent = [item.name, current ? '本机' : '', item.remember ? '免登录' : '自动锁屏', item.trusted ? '可信' : '', formatSyncTime(item.lastSeen)].filter(Boolean).join(' · ');
    row.append(label);
    if (!current) {
      const remove = document.createElement('button');
      remove.className = 'profile-button quiet';
      remove.textContent = '移除';
      remove.onclick = async () => {
        if (!confirm('结束这台设备的登录？重新联网后将停止同步，已保存在该设备的记录仍在本地。')) return;
        try {
          await api('/auth/devices', { method: 'POST', body: JSON.stringify({ action: 'revoke', id: item.id }) });
          await loadDevices();
        } catch (error) { notify(error.message); }
      };
      row.append(remove);
    }
    deviceList.append(row);
  }
}

rememberLogin.onchange = trustedDevice.onchange = () => {
  devicePassword.hidden = !((trustedDevice.checked && !currentDevice?.trusted) || (rememberLogin.checked && !currentDevice?.remember));
  devicePassword.required = !devicePassword.hidden;
};

deviceForm.onsubmit = async event => {
  event.preventDefault();
  const button = deviceForm.querySelector('button');
  button.disabled = true;
  try {
    await api('/auth/devices', { method: 'POST', body: JSON.stringify({
      action: 'update', id: currentDevice.id, trusted: trustedDevice.checked, remember: rememberLogin.checked,
      name: deviceName.value, password: devicePassword.value,
    }) });
    if (!trustedDevice.checked) window.WorkspaceDevice.forget();
    location.reload();
  } catch (error) {
    deviceInfo.textContent = error.message;
  } finally {
    devicePassword.value = '';
    button.disabled = false;
  }
};

async function initializeProfile() {
  await window.TeacherWorkspaceAccess.ready;
  const session = window.TeacherWorkspaceAccess.isLocalPreview
    ? await api('/auth/session') : window.TeacherWorkspaceAccess.session;
  render(session);
  if (!session?.authenticated) return;
  if (session.offline) {
    deviceForm.hidden = true;
    deviceInfo.textContent = '离线使用中。联网后可管理设备。';
    viewLife.root.getElementById('cloudSyncCard').hidden = true;
    viewLife.root.getElementById('profileForm').hidden = true;
    viewLife.on(window, 'workspace-connected', () => location.reload(), { once: true });
  } else {
    refreshSyncStatus();
    loadDevices().catch(error => { deviceInfo.textContent = error.message; });
  }
  await renderOnboarding();
}

return initializeProfile().catch(() => notify('暂时无法读取个人设置。'));
}
