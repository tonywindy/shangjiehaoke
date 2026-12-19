import { workspaceApi } from './api-client.js';

workspaceApi('/mode').then(({ personal }) => {
  if (!personal) return;
  document.querySelectorAll('#plans, #access, a[href="#plans"], a[href="#access"], .js-open-access').forEach(node => node.remove());
  const login = document.createElement('a');
  login.className = 'button button-primary';
  login.href = './account.html';
  login.textContent = '登录个人工作台';
  const demo = document.querySelector('.hero-actions a');
  demo.href = './class.html?experience=1';
  demo.className = 'button button-ghost';
  demo.before(login);
  document.querySelector('.hero-note span:last-child').textContent = '个人账号可跨设备同步，体验版使用虚拟班级。';
  document.querySelector('.step-list strong').textContent = '登录个人账号';
  document.querySelector('.step-list p').textContent = '在常用的私人设备上开启信任，方便离线记录。';
  document.querySelector('.data-copy>p:nth-of-type(2)').textContent = '教学记录优先保存在浏览器。开启同步后，数据会在本机加密再上传。';
  document.querySelector('.data-copy ul').remove();
}).catch(() => {});

(function () {
  const dialog = document.getElementById('accessDialog');
  const closeButton = dialog.querySelector('.dialog-close');
  const cancelButton = dialog.querySelector('.dialog-cancel');
  const menuButton = document.querySelector('.menu-button');
  const mobileNav = document.getElementById('mobileNav');
  let lastFocused = null;

  function openDialog() {
    lastFocused = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add('dialog-open');
    closeButton.focus();
  }

  function closeDialog() {
    dialog.hidden = true;
    document.body.classList.remove('dialog-open');
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll('.js-open-access').forEach((button) => {
    button.addEventListener('click', openDialog);
  });

  closeButton.addEventListener('click', closeDialog);
  cancelButton.addEventListener('click', closeDialog);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !dialog.hidden) closeDialog();
  });

  menuButton.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    });
  });

  document.getElementById('copyrightYear').textContent = new Date().getFullYear();
})();
