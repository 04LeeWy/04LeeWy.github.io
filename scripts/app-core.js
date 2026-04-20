/**
 * 班前例会签字表 - 核心模块 (导航、模态框、Toast)
 */

var currentPage = 'generate';
var statsUnlocked = false;

document.addEventListener('DOMContentLoaded', function() {
  Store.init();
  renderApp();
  navigateTo('generate');
});

function navigateTo(page) {
  currentPage = page;
  document.querySelectorAll('.bottom-nav .nav-tab').forEach(function(el) {
    el.classList.toggle('active', el.dataset.page === page);
  });
  renderPage();
  window.scrollTo(0, 0);
}

function renderApp() {
  var app = document.getElementById('app');
  app.innerHTML = '<header class="app-header"><h1>班前例会签字表</h1></header>' +
    '<main class="main-content" id="pageContent"></main>' +
    '<nav class="bottom-nav">' +
      '<button class="nav-tab" data-page="generate" onclick="navigateTo(\'generate\')"><span class="nav-icon">📄</span><span>签到表</span></button>' +
      '<button class="nav-tab" data-page="meeting" onclick="navigateTo(\'meeting\')"><span class="nav-icon">📝</span><span>例会内容</span></button>' +
      '<button class="nav-tab" data-page="modules" onclick="navigateTo(\'modules\')"><span class="nav-icon">🏷</span><span>区域</span></button>' +
      '<button class="nav-tab" data-page="staff" onclick="navigateTo(\'staff\')"><span class="nav-icon">👤</span><span>人员</span></button>' +
      '<button class="nav-tab" data-page="stats" onclick="navigateTo(\'stats\')"><span class="nav-icon">📊</span><span>统计</span></button>' +
    '</nav>' +
    '<div class="toast" id="toast"></div>';
}

function renderPage() {
  var container = document.getElementById('pageContent');
  switch (currentPage) {
    case 'generate': renderGeneratePage(container); break;
    case 'meeting': renderMeetingPage(container); break;
    case 'modules': renderModulesPage(container); break;
    case 'staff': renderStaffPage(container); break;
    case 'stats':
      if (statsUnlocked) { renderStatsPage(container); }
      else { renderStatsLockPage(container); }
      break;
  }
}

function showToast(msg) {
  var t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 2000);
}

function openModal(title, bodyHtml, onConfirm, confirmText) {
  confirmText = confirmText || '确定';
  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = '<div class="modal">' +
    '<div class="modal-header"><h3>' + title + '</h3><button class="modal-close" onclick="closeModal()">&times;</button></div>' +
    '<div class="modal-body">' + bodyHtml + '</div>' +
    '<div class="modal-footer"><button class="btn" onclick="closeModal()">取消</button><button class="btn btn-primary" id="modalConfirmBtn">' + confirmText + '</button></div>' +
    '</div>';
  document.body.appendChild(overlay);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) closeModal(); });
  document.getElementById('modalConfirmBtn').addEventListener('click', function() {
    if (onConfirm) onConfirm();
  });
}

function closeModal() {
  var overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
}
