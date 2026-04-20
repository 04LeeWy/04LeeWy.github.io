/**
 * 会议内容管理页面（按区域管理）
 */
function renderMeetingPage(container) {
  var today = new Date().toISOString().split('T')[0];
  var modules = Store.getModules();

  var html = '<div class="page-title">中控例会内容</div>';

  // === 编辑区：选择区域 + 日期 + 内容 ===
  html += '<div class="card">' +
    '<div class="card-title">📝 编写例会内容</div>';

  // 日期选择
  html += '<div class="form-group">' +
    '<label class="form-label">日期</label>' +
    '<input class="form-input" type="date" id="meetingDate" value="' + today + '" onchange="onMeetingDateChange()">' +
    '</div>';

  // 区域多选
  html += '<div class="form-group">' +
    '<label class="form-label">选择区域 <span style="font-size:12px;font-weight:400;color:#999;">（可多选）</span></label>' +
    '<div class="meeting-area-select" id="meetingAreaSelect">';

  // 全选按钮
  html += '<label class="area-check-item area-check-all">' +
    '<input type="checkbox" id="meetingSelectAll" onchange="toggleMeetingSelectAll()">' +
    '<span class="area-check-label">全选</span>' +
    '</label>';

  for (var i = 0; i < modules.length; i++) {
    html += '<label class="area-check-item">' +
      '<input type="checkbox" class="meeting-area-cb" value="' + modules[i].id + '" onchange="onMeetingAreaChange()">' +
      '<span class="area-check-label">' + escapeHtml(modules[i].name) + '</span>' +
      '</label>';
  }

  html += '</div></div>';

  // 加载已有内容按钮
  html += '<div id="meetingLoadHint"></div>';

  // 内容输入
  html += '<div class="form-group">' +
    '<label class="form-label">例会内容</label>' +
    '<textarea class="form-textarea" id="meetingContentInput" rows="6" placeholder="请输入中控例会内容..."></textarea>' +
    '</div>';

  // 保存按钮
  html += '<div style="display:flex;gap:8px;">' +
    '<button class="btn btn-primary btn-block" onclick="saveMeetingContent()">💾 保存到选中区域</button>' +
    '</div>';

  html += '<div class="meeting-tips">' +
    '<div class="meeting-tip-title">💡 提示</div>' +
    '<div class="meeting-tip-text">选择多个区域可同时保存相同的例会内容。保存后生成签到表时会自动带入对应区域的内容。</div>' +
    '</div>';

  html += '</div>';

  // === 历史记录：按区域查看 ===
  html += '<div class="card">' +
    '<div class="card-title">📋 历史记录</div>';

  // 区域筛选
  var modOptHtml = '<option value="">全部区域</option>';
  for (var j = 0; j < modules.length; j++) {
    modOptHtml += '<option value="' + modules[j].id + '">' + escapeHtml(modules[j].name) + '</option>';
  }

  html += '<div class="form-group">' +
    '<label class="form-label">按区域查看</label>' +
    '<select class="form-select" id="meetingHistoryFilter" onchange="renderMeetingHistory()">' + modOptHtml + '</select>' +
    '</div>';

  html += '<div id="meetingHistoryContainer"></div>';

  // 导出按钮
  html += '<div class="export-actions-row" style="margin-top:12px;">' +
    '<button class="btn btn-block" onclick="exportMeetingContent()">📥 导出例会内容</button>' +
    '</div>';

  html += '</div>';

  container.innerHTML = html;

  // 初始渲染历史
  renderMeetingHistory();
}

/**
 * 全选/取消全选
 */
function toggleMeetingSelectAll() {
  var selectAll = document.getElementById('meetingSelectAll');
  var cbs = document.querySelectorAll('.meeting-area-cb');
  cbs.forEach(function(cb) { cb.checked = selectAll.checked; });
  onMeetingAreaChange();
}

/**
 * 区域选择变化时，检查是否已有内容可加载
 */
function onMeetingAreaChange() {
  var cbs = document.querySelectorAll('.meeting-area-cb');
  var allChecked = true;
  var checkedIds = [];
  cbs.forEach(function(cb) {
    if (cb.checked) checkedIds.push(cb.value);
    else allChecked = false;
  });
  var selectAll = document.getElementById('meetingSelectAll');
  selectAll.checked = allChecked && cbs.length > 0;

  updateMeetingLoadHint(checkedIds);
}

function onMeetingDateChange() {
  var cbs = document.querySelectorAll('.meeting-area-cb');
  var checkedIds = [];
  cbs.forEach(function(cb) { if (cb.checked) checkedIds.push(cb.value); });
  updateMeetingLoadHint(checkedIds);
}

/**
 * 当选了区域后，如果该日期+区域已有内容，提示可加载
 */
function updateMeetingLoadHint(checkedIds) {
  var hintEl = document.getElementById('meetingLoadHint');
  if (!hintEl) return;

  if (checkedIds.length === 0) {
    hintEl.innerHTML = '';
    return;
  }

  var date = document.getElementById('meetingDate').value;
  if (!date) { hintEl.innerHTML = ''; return; }

  // 检查第一个选中区域是否已有内容
  var firstContent = null;
  var firstModId = null;
  for (var i = 0; i < checkedIds.length; i++) {
    var mc = Store.getMeetingContent(date, checkedIds[i]);
    if (mc && mc.content) {
      firstContent = mc;
      firstModId = checkedIds[i];
      break;
    }
  }

  if (firstContent) {
    var modules = Store.getModules();
    var modName = (modules.find(function(m) { return m.id === firstModId; }) || {}).name || '';
    hintEl.innerHTML = '<div class="meeting-load-hint">' +
      '<span>📌 「' + escapeHtml(modName) + '」在 ' + formatDateCN(date) + ' 已有内容</span>' +
      '<button class="btn btn-sm" onclick="loadExistingMeetingContent(\'' + date + '\',\'' + firstModId + '\')">加载内容</button>' +
      '</div>';
  } else {
    hintEl.innerHTML = '';
  }
}

/**
 * 加载已有内容到输入框
 */
function loadExistingMeetingContent(date, moduleId) {
  var mc = Store.getMeetingContent(date, moduleId);
  if (mc && mc.content) {
    document.getElementById('meetingContentInput').value = mc.content;
    showToast('已加载内容');
  }
}

/**
 * 保存会议内容到选中区域
 */
function saveMeetingContent() {
  var content = document.getElementById('meetingContentInput').value.trim();
  if (!content) { showToast('请输入例会内容'); return; }

  var date = document.getElementById('meetingDate').value;
  if (!date) { showToast('请选择日期'); return; }

  var cbs = document.querySelectorAll('.meeting-area-cb');
  var checkedIds = [];
  cbs.forEach(function(cb) { if (cb.checked) checkedIds.push(cb.value); });

  if (checkedIds.length === 0) { showToast('请至少选择一个区域'); return; }

  Store.saveMeetingContentBatch(date, checkedIds, content);

  showToast('已保存到 ' + checkedIds.length + ' 个区域');
  renderMeetingHistory();
}

/**
 * 渲染历史记录
 */
function renderMeetingHistory() {
  var container = document.getElementById('meetingHistoryContainer');
  if (!container) return;

  var filterModuleId = document.getElementById('meetingHistoryFilter').value;
  var all = Store.getMeetingContents();
  var modules = Store.getModules();

  // 收集记录
  var records = [];
  Object.keys(all).forEach(function(k) {
    var r = all[k];
    if (!r || !r.date || !r.moduleId) return;
    if (filterModuleId && r.moduleId !== filterModuleId) return;
    records.push(r);
  });

  if (records.length === 0) {
    container.innerHTML = '<div class="empty-state" style="padding:20px 0;">' +
      '<div class="empty-icon" style="font-size:24px;">📭</div>' +
      '<p style="font-size:12px;">暂无历史记录</p></div>';
    return;
  }

  // 按日期分组
  var grouped = {};
  records.forEach(function(r) {
    if (!grouped[r.date]) grouped[r.date] = [];
    grouped[r.date].push(r);
  });

  var sortedDates = Object.keys(grouped).sort(function(a, b) { return b.localeCompare(a); });

  // 只展示最近30天
  sortedDates = sortedDates.slice(0, 30);

  var html = '<div class="meeting-history-list">';

  sortedDates.forEach(function(date) {
    var items = grouped[date];
    items.sort(function(a, b) { return (a.moduleName || '').localeCompare(b.moduleName || ''); });

    html += '<div class="meeting-history-date-group">' +
      '<div class="meeting-history-date-header">' +
        '<span class="meeting-h-date">' + formatDateCN(date) + '</span>' +
        '<span class="meeting-h-dow">' + getDayOfWeek(date) + '</span>' +
        '<span class="meeting-h-count">' + items.length + ' 个区域</span>' +
      '</div>';

    items.forEach(function(item) {
      var preview = item.content ? item.content.replace(/\n/g, ' ') : '';
      if (preview.length > 30) preview = preview.substring(0, 30) + '...';

      html += '<div class="meeting-history-item" onclick="viewMeetingDetail(\'' + item.date + '\',\'' + item.moduleId + '\')">' +
        '<div class="meeting-history-item-left">' +
          '<span class="tag tag-module">' + escapeHtml(item.moduleName || '') + '</span>' +
        '</div>' +
        '<div class="meeting-history-item-mid">' + escapeHtml(preview) + '</div>' +
        '<div class="meeting-history-arrow">›</div>' +
      '</div>';
    });

    html += '</div>';
  });

  html += '</div>';
  container.innerHTML = html;
}

/**
 * 查看某条会议记录详情
 */
function viewMeetingDetail(date, moduleId) {
  var mc = Store.getMeetingContent(date, moduleId);
  if (!mc) return;

  var modules = Store.getModules();
  var modName = (modules.find(function(m) { return m.id === moduleId; }) || {}).name || '';

  openModal(formatDateCN(date) + ' · ' + modName,
    '<div class="meeting-detail-content">' +
      '<div class="meeting-detail-meta">' +
        '<span class="tag tag-module">' + escapeHtml(modName) + '</span>' +
        '<span style="font-size:12px;color:#999;">保存于 ' + (mc.updateTime || '-') + '</span>' +
      '</div>' +
      '<div class="meeting-view-text">' + escapeHtml(mc.content).replace(/\n/g, '<br>') + '</div>' +
    '</div>' +
    '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">' +
      '<button class="btn btn-sm" onclick="copyMeetingToEdit(\'' + date + '\',\'' + moduleId + '\')">📋 复制到编辑区</button>' +
      '<button class="btn btn-sm btn-danger" onclick="deleteMeetingRecord(\'' + date + '\',\'' + moduleId + '\')">🗑 删除</button>' +
    '</div>',
    function() { closeModal(); },
    '关闭'
  );
}

/**
 * 复制历史内容到编辑区
 */
function copyMeetingToEdit(date, moduleId) {
  var mc = Store.getMeetingContent(date, moduleId);
  if (!mc) return;
  closeModal();

  var textarea = document.getElementById('meetingContentInput');
  if (textarea) {
    textarea.value = mc.content;
    textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('内容已复制到编辑区');
  }
}

/**
 * 删除某条会议记录
 */
function deleteMeetingRecord(date, moduleId) {
  var modules = Store.getModules();
  var modName = (modules.find(function(m) { return m.id === moduleId; }) || {}).name || '';

  closeModal();
  openModal('确认删除',
    '<div class="confirm-msg">确定要删除 <strong>' + formatDateCN(date) + '</strong> · 「<strong>' + escapeHtml(modName) + '</strong>」的会议内容吗？<br><span style="color:#dc2626;">此操作不可撤销！</span></div>',
    function() {
      Store.deleteMeetingRecord(date, moduleId);
      closeModal();
      showToast('已删除');
      renderMeetingHistory();
    },
    '删除'
  );
}

/**
 * 导出例会内容
 */
function exportMeetingContent() {
  var filterModuleId = document.getElementById('meetingHistoryFilter').value;
  var all = Store.getMeetingContents();
  var modules = Store.getModules();
  var dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  // 收集记录
  var records = [];
  Object.keys(all).forEach(function(k) {
    var r = all[k];
    if (!r || !r.date || !r.moduleId) return;
    if (filterModuleId && r.moduleId !== filterModuleId) return;
    records.push(r);
  });

  if (records.length === 0) {
    showToast('暂无例会内容可导出');
    return;
  }

  // 按日期倒序，同日期按区域名排序
  records.sort(function(a, b) {
    var d = b.date.localeCompare(a.date);
    if (d !== 0) return d;
    return (a.moduleName || '').localeCompare(b.moduleName || '');
  });

  var header = '日期,星期,区域,例会内容,保存时间';
  var rows = [];

  records.forEach(function(r) {
    var dow = dayNames[new Date(r.date).getDay()];
    var contentClean = (r.content || '').replace(/\r?\n/g, '；');
    rows.push(
      r.date + ',' +
      dow + ',' +
      csvEscape(r.moduleName || '-') + ',' +
      csvEscape(contentClean) + ',' +
      csvEscape(r.updateTime || '-')
    );
  });

  rows.push('');
  rows.push('"合计",,共 ' + records.length + ' 条记录,,');

  var csvContent = header + '\n' + rows.join('\n');

  // 文件名
  var fileName = '例会内容';
  if (filterModuleId) {
    var mod = modules.find(function(m) { return m.id === filterModuleId; });
    if (mod) fileName += '_' + mod.name;
  }
  var today = new Date().toISOString().split('T')[0].replace(/-/g, '');
  fileName += '_' + today + '.csv';

  downloadCSV(csvContent, fileName);
  showToast('例会内容已导出');
}


// 工具函数
function formatDateCN(d) {
  if (!d) return '';
  var parts = d.split('-');
  return parts[0] + '年' + parseInt(parts[1]) + '月' + parseInt(parts[2]) + '日';
}

function getDayOfWeek(dateStr) {
  var names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[new Date(dateStr).getDay()];
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
