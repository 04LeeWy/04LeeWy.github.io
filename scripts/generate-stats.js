/**
 * 签到表生成 + 统计页面
 */

// ===== 生成签字表 =====
function renderGeneratePage(container) {
  var modules = Store.getModules();
  var today = new Date().toISOString().split('T')[0];
  var optHtml = '';
  modules.forEach(function(m) { optHtml += '<option value="' + m.id + '">' + m.name + '</option>'; });

  container.innerHTML = '<div class="page-title no-print">签到表</div>' +
    '<div class="card no-print"><div class="card-title"><span>筛选条件</span></div>' +
      '<div class="filter-section">' +
        '<div class="form-group"><label class="form-label">日期</label><input class="form-input" type="date" id="filterDate" value="' + today + '"></div>' +
        '<div class="form-row">' +
          '<div class="form-group"><label class="form-label">区域</label><select class="form-select" id="filterModule"><option value="">请选择区域</option>' + optHtml + '</select></div>' +
          '<div class="form-group"><label class="form-label">班次</label><select class="form-select" id="filterShift"><option value="day">白班</option><option value="night">晚班</option></select></div>' +
        '</div>' +
        '<button class="btn btn-primary btn-block" onclick="generateSheet()" style="margin-top:4px;">生成签到表</button>' +
      '</div>' +
    '</div>' +
    '<div id="sheetOutput"><div class="empty-state no-print"><div class="empty-icon">📄</div><p>请选择筛选条件后生成签到表</p></div></div>';
}

function generateSheet() {
  var date = document.getElementById('filterDate').value;
  var moduleId = document.getElementById('filterModule').value;
  var shift = document.getElementById('filterShift').value;
  if (!moduleId) { showToast('请选择区域'); return; }
  if (!shift) { showToast('请选择班次'); return; }

  var modules = Store.getModules();
  var staff = Store.getStaff().filter(function(s) { return s.moduleId === moduleId && s.shift === shift; });
  var moduleName = (modules.find(function(m) { return m.id === moduleId; }) || {}).name || '';
  var shiftText = shift === 'day' ? '白班' : '晚班';

  var meetingContent = Store.getMeetingContent(date, moduleId);
  var meetingText = meetingContent ? meetingContent.content : '';

  // 减少4行，从33行改为29行
  var TOTAL_ROWS = 29;
  var tableRows = '';
  for (var i = 0; i < TOTAL_ROWS; i++) {
    var p1 = staff[i] || null;
    var p2 = staff[i + TOTAL_ROWS] || null;
    tableRows += '<tr>' +
      '<td class="col-num">' + (i + 1) + '</td>' +
      '<td class="col-empid">' + (p1 ? escapeHtml(p1.empId || '') : '') + '</td>' +
      '<td class="col-name">' + (p1 ? escapeHtml(p1.name) : '') + '</td>' +
      '<td class="col-sign"></td>' +
      '<td class="col-num">' + (i + TOTAL_ROWS + 1) + '</td>' +
      '<td class="col-empid">' + (p2 ? escapeHtml(p2.empId || '') : '') + '</td>' +
      '<td class="col-name">' + (p2 ? escapeHtml(p2.name) : '') + '</td>' +
      '<td class="col-sign"></td>' +
      '<td class="col-absent-empid"></td>' +
      '<td class="col-absent-name"></td>' +
      '<td class="col-absent-reason"></td>' +
    '</tr>';
  }

  window._currentPrintParams = {
    date: date, moduleId: moduleId, moduleName: moduleName,
    shift: shift, shiftText: shiftText, staffCount: staff.length
  };

  var meetingHtml = meetingText ? escapeHtml(meetingText).replace(/\n/g, '<br>') : '';

  var output = document.getElementById('sheetOutput');
  output.innerHTML = '<div class="no-print" style="margin-bottom:12px;display:flex;gap:8px;">' +
    '<button class="btn btn-success" style="flex:1;" onclick="printSheet()">🖨️ 打印签到表</button></div>' +
    '<div class="sign-sheet"><div class="sheet-title">长兴转运中心班前例会签到表</div>' +
    '<div class="sheet-table-scroll">' +
      '<table class="sheet-meta-table"><tr>' +
        '<td class="label-cell">区域</td><td class="value-cell" colspan="2"><strong>' + moduleName + '</strong></td>' +
        '<td class="label-cell">主持人</td><td class="value-cell"></td>' +
        '<td class="label-cell">日期</td><td class="value-cell">' + formatDateCN(date) + '</td>' +
        '<td class="label-cell">开班时间</td><td class="value-cell"></td>' +
      '</tr><tr>' +
        '<td class="label-cell">班次</td><td class="value-cell"><strong>' + shiftText + '</strong></td>' +
        '<td class="label-cell" style="width:90px;">应到参会人数</td><td class="value-cell" style="text-align:center;">' + staff.length + '</td>' +
        '<td class="label-cell" style="width:90px;">实到参会人数</td><td class="value-cell"></td>' +
        '<td class="label-cell">缺席人数</td><td class="value-cell" colspan="2"></td>' +
      '</tr></table>' +
      '<div class="sheet-content-area"><div class="sheet-content-label">中控例会内容</div><div class="sheet-content-text">' + (meetingHtml || '<span style="color:#ccc;">（暂无内容，请到「例会内容」页面填写）</span>') + '</div></div>' +
      '<div class="sheet-content-area" style="border-top:none;"><div class="sheet-content-label">班组长补充</div><div style="min-height:16px;"></div></div>' +
      '<table class="sheet-sign-table"><thead><tr class="header-row-group">' +
        '<th colspan="4" class="section-attend">参会人员</th>' +
        '<th colspan="4" class="section-attend2">参会人员</th>' +
        '<th colspan="3" class="section-absent">缺席人员</th>' +
      '</tr><tr class="header-row-sub">' +
        '<th class="col-num">编号</th><th class="col-empid">工号</th><th class="col-name">姓名</th><th class="col-sign">签到</th>' +
        '<th class="col-num">编号</th><th class="col-empid">工号</th><th class="col-name">姓名</th><th class="col-sign">签到</th>' +
        '<th class="col-absent-empid">工号</th><th class="col-absent-name">姓名</th><th class="col-absent-reason">原因</th>' +
      '</tr></thead><tbody>' + tableRows + '</tbody></table>' +
    '</div></div>';

  showToast('签到表已生成');
  setTimeout(function() { output.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100);
}

function printSheet() {
  var params = window._currentPrintParams;
  if (params) {
    var now = new Date();
    var timeStr = now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0') + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0') + ':' +
      String(now.getSeconds()).padStart(2, '0');
    Store.addPrintRecord({
      date: params.date, moduleId: params.moduleId, moduleName: params.moduleName,
      shift: params.shift, shiftText: params.shiftText, staffCount: params.staffCount, printTime: timeStr
    });
  }
  window.print();
}


// ===== 统计页面 =====
function renderStatsPage(container) {
  var today = new Date().toISOString().split('T')[0];
  var modules = Store.getModules();

  // 区域选项
  var modOptHtml = '';
  modules.forEach(function(m) {
    modOptHtml += '<option value="' + m.id + '">' + escapeHtml(m.name) + '</option>';
  });

  container.innerHTML = '<div class="page-title">打印统计' +
    '<div class="stats-header-actions"><button class="btn btn-sm" onclick="openChangePassword()">🔑 修改密码</button>' +
    '<button class="btn btn-sm" onclick="lockStats()">🔒 锁定</button></div></div>' +

    // 当日总览
    '<div class="card"><div class="card-title">📅 当日总览</div>' +
      '<div class="form-group" style="margin-bottom:0;"><input class="form-input" type="date" id="statsDate" value="' + today + '" onchange="renderStatsTable()"></div></div>' +
    '<div id="statsContent"></div>' +

    // 历史记录 - 日历方块视图
    '<div class="card" style="margin-top:12px;">' +
      '<div class="card-title">📅 历史打印记录</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">选择区域</label>' +
          '<select class="form-select" id="historyModule" onchange="renderHistoryCalendar()">' +
            '<option value="">请选择区域</option>' + modOptHtml +
          '</select>' +
        '</div>' +
        '<div class="form-group"><label class="form-label">选择班次</label>' +
          '<select class="form-select" id="historyShift" onchange="renderHistoryCalendar()">' +
            '<option value="day">白班</option><option value="night">晚班</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div class="form-group"><label class="form-label">选择月份</label>' +
        '<input class="form-input" type="month" id="historyMonth" value="' + today.substring(0, 7) + '" onchange="renderHistoryCalendar()">' +
      '</div>' +
      '<div id="historyCalendarContent"></div>' +
      '<div class="export-actions-row" style="margin-top:12px;">' +
        '<button class="btn btn-block" onclick="exportHistoryCalendar()">📥 导出历史记录</button>' +
      '</div>' +
    '</div>' +

    // 数据管理
    '<div class="card" style="margin-top:12px;">' +
      '<div class="card-title">⚙️ 数据管理</div>' +
      '<button class="btn btn-danger btn-block" onclick="confirmClearPrintLog()">🗑 清空全部打印记录</button>' +
    '</div>';

  renderStatsTable();
  renderHistoryCalendar();
}

function lockStats() { statsUnlocked = false; renderPage(); showToast('已锁定统计页面'); }

function openChangePassword() {
  openModal('修改密码',
    '<div class="form-group"><label class="form-label">当前密码</label><input class="form-input" type="password" id="oldPwdInput" placeholder="请输入当前密码"></div>' +
    '<div class="form-group"><label class="form-label">新密码</label><input class="form-input" type="password" id="newPwdInput" placeholder="请输入新密码"></div>' +
    '<div class="form-group"><label class="form-label">确认新密码</label><input class="form-input" type="password" id="confirmPwdInput" placeholder="请再次输入新密码"></div>',
    function() {
      var o = document.getElementById('oldPwdInput').value.trim();
      var n = document.getElementById('newPwdInput').value.trim();
      var c = document.getElementById('confirmPwdInput').value.trim();
      if (!o) { showToast('请输入当前密码'); return; }
      if (!n) { showToast('请输入新密码'); return; }
      if (n.length < 4) { showToast('新密码至少4位'); return; }
      if (n !== c) { showToast('两次输入的密码不一致'); return; }
      if (o !== Store.getPassword()) { showToast('当前密码错误'); return; }
      Store.setPassword(n); closeModal(); showToast('密码修改成功');
    }, '确认修改');
}

function getDateOffset(dateStr, days) {
  var d = new Date(dateStr); d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/**
 * 渲染当日总览表
 */
function renderStatsTable() {
  var date = document.getElementById('statsDate').value;
  var modules = Store.getModules();
  var dayLogs = Store.getDayPrintStatus(date);
  var staff = Store.getStaff();
  var pD = 0, pN = 0, uD = 0, uN = 0;

  var rowsHtml = '';
  modules.forEach(function(m) {
    var dl = dayLogs.find(function(l) { return l.moduleId === m.id && l.shift === 'day'; });
    var nl = dayLogs.find(function(l) { return l.moduleId === m.id && l.shift === 'night'; });
    var dsc = staff.filter(function(s) { return s.moduleId === m.id && s.shift === 'day'; }).length;
    var nsc = staff.filter(function(s) { return s.moduleId === m.id && s.shift === 'night'; }).length;
    if (dsc > 0) { if (dl) pD++; else uD++; }
    if (nsc > 0) { if (nl) pN++; else uN++; }

    var dayCell = dsc === 0 ? '<span class="status-badge status-empty">无人员</span>' :
      (dl ? '<span class="status-badge status-printed" onclick="showPrintDetail(event,\'' + m.id + '\',\'day\',\'' + date + '\')">已打印</span>' :
       '<span class="status-badge status-unprinted">未打印</span>');
    var nightCell = nsc === 0 ? '<span class="status-badge status-empty">无人员</span>' :
      (nl ? '<span class="status-badge status-printed" onclick="showPrintDetail(event,\'' + m.id + '\',\'night\',\'' + date + '\')">已打印</span>' :
       '<span class="status-badge status-unprinted">未打印</span>');

    rowsHtml += '<tr><td class="stats-td-area">' + escapeHtml(m.name) + '</td><td class="stats-td-status">' + dayCell + '</td><td class="stats-td-status">' + nightCell + '</td></tr>';
  });

  var fmtDate = function(d) { var p = d.split('-'); return parseInt(p[1]) + '月' + parseInt(p[2]) + '日'; };
  var statsContent = document.getElementById('statsContent');
  statsContent.innerHTML = '<div class="stats-row">' +
    '<div class="stat-card stat-card-printed"><div class="stat-value">' + (pD + pN) + '</div><div class="stat-label">已打印</div></div>' +
    '<div class="stat-card stat-card-unprinted"><div class="stat-value">' + (uD + uN) + '</div><div class="stat-label">未打印</div></div></div>' +
    '<div class="stats-date-label">' + fmtDate(date) + ' 各区域打印情况</div>' +
    '<div class="stats-table-wrap"><table class="stats-table"><thead><tr><th class="stats-th-area">区域</th><th class="stats-th-shift">白班</th><th class="stats-th-shift">晚班</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
    '<div class="stats-legend"><span class="legend-item"><span class="status-badge status-printed">已打印</span> 点击可查看详情</span><span class="legend-item"><span class="status-badge status-unprinted">未打印</span> 尚未打印签到表</span><span class="legend-item"><span class="status-badge status-empty">无人员</span> 该班次无人员</span></div>' +
    '<div class="export-actions-row" style="margin-top:8px;"><button class="btn btn-block" onclick="exportDayStats()">📥 导出当日统计</button></div>';
}

function showPrintDetail(event, moduleId, shift, date) {
  event.stopPropagation();
  var logs = Store.getPrintLog();
  var log = logs.find(function(l) { return l.moduleId === moduleId && l.shift === shift && l.date === date; });
  if (!log) return;
  openModal('打印详情',
    '<div class="print-detail">' +
      '<div class="print-detail-row"><span class="print-detail-label">区域</span><span class="print-detail-value">' + escapeHtml(log.moduleName || '-') + '</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">班次</span><span class="print-detail-value">' + (log.shiftText || (shift === 'day' ? '白班' : '晚班')) + '</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">日期</span><span class="print-detail-value">' + log.date + '</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">参会人数</span><span class="print-detail-value">' + (log.staffCount || '-') + ' 人</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">打印时间</span><span class="print-detail-value">' + (log.printTime || '-') + '</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">打印次数</span><span class="print-detail-value">' + (log.printCount || 1) + ' 次</span></div>' +
    '</div>',
    function() { closeModal(); }, '关闭');
}

/**
 * 渲染历史日历方块视图
 */
function renderHistoryCalendar() {
  var container = document.getElementById('historyCalendarContent');
  if (!container) return;

  var moduleId = document.getElementById('historyModule').value;
  var shift = document.getElementById('historyShift').value;
  var monthStr = document.getElementById('historyMonth').value;

  if (!moduleId) {
    container.innerHTML = '<div class="empty-state" style="padding:20px 0;">' +
      '<div class="empty-icon" style="font-size:24px;">📋</div>' +
      '<p style="font-size:12px;">请选择区域和班次查看打印记录</p></div>';
    return;
  }

  // 解析月份
  var parts = monthStr.split('-');
  var year = parseInt(parts[0]);
  var month = parseInt(parts[1]); // 1-based

  // 获取该月天数
  var daysInMonth = new Date(year, month, 0).getDate();
  // 该月第一天是星期几 (0=周日)
  var firstDayOfWeek = new Date(year, month - 1, 1).getDay();

  // 获取模块名
  var modules = Store.getModules();
  var modObj = modules.find(function(m) { return m.id === moduleId; });
  var moduleName = modObj ? modObj.name : '';
  var shiftText = shift === 'day' ? '白班' : '晚班';

  // 获取打印记录
  var logs = Store.getPrintLog();
  var printedMap = {};
  logs.forEach(function(l) {
    if (l.moduleId === moduleId && l.shift === shift) {
      printedMap[l.date] = l;
    }
  });

  // 检查该区域该班次是否有人员
  var staff = Store.getStaff();
  var hasStaff = staff.some(function(s) { return s.moduleId === moduleId && s.shift === shift; });

  // 今天
  var today = new Date().toISOString().split('T')[0];

  // 统计本月已打印和未打印
  var printedCount = 0;
  var unprintedCount = 0;
  for (var d = 1; d <= daysInMonth; d++) {
    var dateStr = year + '-' + String(month).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    if (dateStr > today) continue;
    if (printedMap[dateStr]) {
      printedCount++;
    } else {
      unprintedCount++;
    }
  }

  // 构建日历 HTML
  var html = '';

  // 信息头
  html += '<div class="cal-info">' +
    '<span class="cal-info-area">' + escapeHtml(moduleName) + '</span>' +
    '<span class="cal-info-shift tag ' + (shift === 'day' ? 'tag-day' : 'tag-night') + '">' + shiftText + '</span>' +
    '</div>';

  // 月统计
  html += '<div class="cal-month-stats">' +
    '<div class="cal-stat-item cal-stat-printed"><span class="cal-stat-num">' + printedCount + '</span><span class="cal-stat-text">天已打印</span></div>' +
    '<div class="cal-stat-item cal-stat-unprinted"><span class="cal-stat-num">' + unprintedCount + '</span><span class="cal-stat-text">天未打印</span></div>' +
    '<div class="cal-stat-item cal-stat-rate"><span class="cal-stat-num">' + (printedCount + unprintedCount > 0 ? Math.round(printedCount / (printedCount + unprintedCount) * 100) : 0) + '%</span><span class="cal-stat-text">打印率</span></div>' +
    '</div>';

  if (!hasStaff) {
    html += '<div class="cal-no-staff">⚠ 该区域该班次暂无人员配置</div>';
  }

  // 星期表头
  var weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  html += '<div class="cal-grid">';
  html += '<div class="cal-week-header">';
  for (var w = 0; w < 7; w++) {
    html += '<div class="cal-week-cell">' + weekDays[w] + '</div>';
  }
  html += '</div>';

  // 日历方块
  html += '<div class="cal-days">';

  // 填充月初空白
  for (var blank = 0; blank < firstDayOfWeek; blank++) {
    html += '<div class="cal-day-cell cal-day-empty"></div>';
  }

  // 每天的方块
  for (var day = 1; day <= daysInMonth; day++) {
    var dateKey = year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    var isFuture = dateKey > today;
    var isToday = dateKey === today;
    var log = printedMap[dateKey];

    var cellClass = 'cal-day-cell';
    var statusIcon = '';

    if (isFuture) {
      cellClass += ' cal-day-future';
    } else if (log) {
      cellClass += ' cal-day-printed';
      statusIcon = '<span class="cal-day-icon">✓</span>';
    } else {
      cellClass += ' cal-day-not-printed';
      statusIcon = '<span class="cal-day-icon">✗</span>';
    }

    if (isToday) {
      cellClass += ' cal-day-today';
    }

    var onclick = '';
    if (log) {
      onclick = ' onclick="showCalDayDetail(\'' + moduleId + '\',\'' + shift + '\',\'' + dateKey + '\')"';
    }

    html += '<div class="' + cellClass + '"' + onclick + '>' +
      '<span class="cal-day-num">' + day + '</span>' +
      statusIcon +
      '</div>';
  }

  html += '</div>'; // cal-days
  html += '</div>'; // cal-grid

  // 图例
  html += '<div class="cal-legend">' +
    '<span class="cal-legend-item"><span class="cal-legend-dot cal-legend-printed"></span>已打印</span>' +
    '<span class="cal-legend-item"><span class="cal-legend-dot cal-legend-unprinted"></span>未打印</span>' +
    '<span class="cal-legend-item"><span class="cal-legend-dot cal-legend-future"></span>未到</span>' +
    '<span class="cal-legend-item"><span class="cal-legend-dot cal-legend-today-dot"></span>今天</span>' +
    '</div>';

  container.innerHTML = html;
}

/**
 * 点击已打印日期查看详情
 */
function showCalDayDetail(moduleId, shift, date) {
  var logs = Store.getPrintLog();
  var log = logs.find(function(l) { return l.moduleId === moduleId && l.shift === shift && l.date === date; });
  if (!log) return;

  var fmtDate = formatDateCN(date);
  var dow = getDayOfWeek(date);

  openModal(fmtDate + ' ' + dow,
    '<div class="print-detail">' +
      '<div class="print-detail-row"><span class="print-detail-label">区域</span><span class="print-detail-value">' + escapeHtml(log.moduleName || '-') + '</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">班次</span><span class="print-detail-value">' + (log.shiftText || (shift === 'day' ? '白班' : '晚班')) + '</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">日期</span><span class="print-detail-value">' + log.date + '</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">参会人数</span><span class="print-detail-value">' + (log.staffCount || '-') + ' 人</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">打印时间</span><span class="print-detail-value">' + (log.printTime || '-') + '</span></div>' +
      '<div class="print-detail-row"><span class="print-detail-label">打印次数</span><span class="print-detail-value">' + (log.printCount || 1) + ' 次</span></div>' +
    '</div>',
    function() { closeModal(); }, '关闭');
}

function confirmClearPrintLog() {
  var logs = Store.getPrintLog();
  if (logs.length === 0) { showToast('暂无打印记录'); return; }
  openModal('确认清空', '<div class="confirm-msg">确定要清空全部 <strong>' + logs.length + '</strong> 条打印记录吗？<br><span style="color:#dc2626;">此操作不可撤销！</span></div>', function() {
    Store.setPrintLog([]); closeModal(); showToast('已清空全部打印记录'); renderPage();
  }, '确认清空');
}


// ===== 导出功能 =====

/**
 * 通用 CSV 下载方法
 */
function downloadCSV(csvContent, fileName) {
  var BOM = '\uFEFF';
  var blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * 导出当日打印统计
 */
function exportDayStats() {
  var date = document.getElementById('statsDate').value;
  var modules = Store.getModules();
  var dayLogs = Store.getDayPrintStatus(date);
  var staff = Store.getStaff();

  var header = '区域,白班状态,白班人数,白班打印时间,白班打印次数,晚班状态,晚班人数,晚班打印时间,晚班打印次数';
  var rows = [];

  modules.forEach(function(m) {
    var dl = dayLogs.find(function(l) { return l.moduleId === m.id && l.shift === 'day'; });
    var nl = dayLogs.find(function(l) { return l.moduleId === m.id && l.shift === 'night'; });
    var dsc = staff.filter(function(s) { return s.moduleId === m.id && s.shift === 'day'; }).length;
    var nsc = staff.filter(function(s) { return s.moduleId === m.id && s.shift === 'night'; }).length;

    var dayStatus = dsc === 0 ? '无人员' : (dl ? '已打印' : '未打印');
    var nightStatus = nsc === 0 ? '无人员' : (nl ? '已打印' : '未打印');
    var dayTime = dl ? (dl.printTime || '-') : '-';
    var dayCount = dl ? (dl.printCount || 1) : 0;
    var nightTime = nl ? (nl.printTime || '-') : '-';
    var nightCount = nl ? (nl.printCount || 1) : 0;

    rows.push(csvEscape(m.name) + ',' + dayStatus + ',' + dsc + ',' + csvEscape(dayTime) + ',' + dayCount + ',' +
      nightStatus + ',' + nsc + ',' + csvEscape(nightTime) + ',' + nightCount);
  });

  var pTotal = dayLogs.length;
  var hasStaff = 0;
  modules.forEach(function(m) {
    var dc = staff.filter(function(s) { return s.moduleId === m.id && s.shift === 'day'; }).length;
    var nc = staff.filter(function(s) { return s.moduleId === m.id && s.shift === 'night'; }).length;
    if (dc > 0) hasStaff++;
    if (nc > 0) hasStaff++;
  });
  rows.push('');
  rows.push('"汇总",已打印: ' + pTotal + ',未打印: ' + (hasStaff - pTotal) + ',,,,,,');

  var csvContent = header + '\n' + rows.join('\n');
  var fmtDate = date.replace(/-/g, '');
  downloadCSV(csvContent, '打印统计_' + fmtDate + '.csv');
  showToast('当日统计已导出');
}

/**
 * 导出历史日历记录（按选中的区域+班次+月份）
 */
function exportHistoryCalendar() {
  var moduleId = document.getElementById('historyModule').value;
  var shift = document.getElementById('historyShift').value;
  var monthStr = document.getElementById('historyMonth').value;

  if (!moduleId) {
    showToast('请先选择区域');
    return;
  }

  var parts = monthStr.split('-');
  var year = parseInt(parts[0]);
  var month = parseInt(parts[1]);
  var daysInMonth = new Date(year, month, 0).getDate();

  var modules = Store.getModules();
  var modObj = modules.find(function(m) { return m.id === moduleId; });
  var moduleName = modObj ? modObj.name : '';
  var shiftText = shift === 'day' ? '白班' : '晚班';

  var logs = Store.getPrintLog();
  var printedMap = {};
  logs.forEach(function(l) {
    if (l.moduleId === moduleId && l.shift === shift) {
      printedMap[l.date] = l;
    }
  });

  var today = new Date().toISOString().split('T')[0];
  var dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  var header = '日期,星期,状态,参会人数,打印时间,打印次数';
  var rows = [];

  var printedCount = 0;
  var unprintedCount = 0;

  for (var d = 1; d <= daysInMonth; d++) {
    var dateStr = year + '-' + String(month).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    var dow = dayNames[new Date(dateStr).getDay()];
    var log = printedMap[dateStr];
    var isFuture = dateStr > today;

    var status, staffCount, printTime, printCount;

    if (isFuture) {
      status = '未到';
      staffCount = '-';
      printTime = '-';
      printCount = '-';
    } else if (log) {
      status = '已打印';
      staffCount = log.staffCount || '-';
      printTime = log.printTime || '-';
      printCount = log.printCount || 1;
      printedCount++;
    } else {
      status = '未打印';
      staffCount = '-';
      printTime = '-';
      printCount = '-';
      unprintedCount++;
    }

    rows.push(dateStr + ',' + dow + ',' + status + ',' + staffCount + ',' + csvEscape(String(printTime)) + ',' + printCount);
  }

  rows.push('');
  rows.push('"' + moduleName + ' - ' + shiftText + '",, ' + year + '年' + month + '月汇总,,,');
  rows.push('"已打印",,  ' + printedCount + ' 天,,,');
  rows.push('"未打印",,  ' + unprintedCount + ' 天,,,');
  var total = printedCount + unprintedCount;
  rows.push('"打印率",,  ' + (total > 0 ? Math.round(printedCount / total * 100) : 0) + '%,,,');

  var csvContent = header + '\n' + rows.join('\n');
  var fileName = '打印记录_' + moduleName + '_' + shiftText + '_' + year + String(month).padStart(2, '0') + '.csv';
  downloadCSV(csvContent, fileName);
  showToast('历史记录已导出');
}

/**
 * CSV 字段转义
 */
function csvEscape(str) {
  if (!str) return '';
  str = String(str);
  if (str.indexOf(',') >= 0 || str.indexOf('"') >= 0 || str.indexOf('\n') >= 0) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}
