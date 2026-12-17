/**
 * 广州储美内部员工专用工具箱 —— 前端登录门
 * 账号来自 js/accounts.js；仅用于挡住外人随手打开，不是安全鉴权。
 */
(function () {
  'use strict';

  var SESSION_KEY = 'nav_auth_user';
  var accounts = window.NAV_ACCOUNTS || [];

  function byId(id) { return document.getElementById(id); }

  var gate = byId('loginGate');
  var form = byId('loginForm');
  var userInput = byId('loginUser');
  var passInput = byId('loginPass');
  var errorEl = byId('loginError');
  var logoutBtn = byId('logoutBtn');

  function isLoggedIn() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function showApp() {
    if (gate) gate.hidden = true;
    document.body.classList.remove('auth-locked');
    if (logoutBtn) logoutBtn.hidden = false;
  }

  function showGate(msg) {
    if (gate) gate.hidden = false;
    document.body.classList.add('auth-locked');
    if (logoutBtn) logoutBtn.hidden = true;
    if (errorEl) errorEl.textContent = msg || '';
  }

  // 启动：已登录放行，否则显示登录门
  if (isLoggedIn()) {
    showApp();
  } else {
    showGate('');
  }

  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var u = (userInput && userInput.value || '').trim();
      var p = passInput && passInput.value || '';
      var ok = false;
      for (var i = 0; i < accounts.length; i++) {
        if (accounts[i].username === u && accounts[i].password === p) {
          ok = true;
          break;
        }
      }
      if (!ok) {
        showGate('账号或密码不正确');
        if (passInput) { passInput.value = ''; passInput.focus(); }
        return;
      }
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
      if (passInput) passInput.value = '';
      showApp();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
      showGate('');
    });
  }
})();
