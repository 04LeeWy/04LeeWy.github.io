/**
 * 统计页面 - 密码验证
 */
function renderStatsLockPage(container) {
  container.innerHTML = '<div class="lock-page"><div class="lock-card">' +
    '<div class="lock-icon">🔒</div>' +
    '<div class="lock-title">统计页面需要密码</div>' +
    '<div class="lock-desc">请输入管理密码以访问统计数据</div>' +
    '<div class="lock-form">' +
      '<div class="form-group"><div class="password-input-wrap">' +
        '<input class="form-input password-input" type="password" id="statsPasswordInput" placeholder="请输入密码" autocomplete="off" onkeydown="if(event.key===\'Enter\') verifyStatsPassword()">' +
        '<button class="password-toggle" type="button" onclick="togglePasswordVisibility()" id="pwdToggleBtn"><span id="pwdEyeIcon">👁</span></button>' +
      '</div></div>' +
      '<button class="btn btn-primary btn-block" onclick="verifyStatsPassword()">确认进入</button>' +
    '</div>' +
    '<div class="lock-error" id="lockError"></div>' +
  '</div></div>';

  setTimeout(function() {
    var inp = document.getElementById('statsPasswordInput');
    if (inp) inp.focus();
  }, 100);
}

function togglePasswordVisibility() {
  var inp = document.getElementById('statsPasswordInput');
  var icon = document.getElementById('pwdEyeIcon');
  if (inp.type === 'password') { inp.type = 'text'; icon.textContent = '🙈'; }
  else { inp.type = 'password'; icon.textContent = '👁'; }
}

function verifyStatsPassword() {
  var input = document.getElementById('statsPasswordInput');
  var errorEl = document.getElementById('lockError');
  var pwd = input.value.trim();
  if (!pwd) { errorEl.textContent = '请输入密码'; errorEl.style.display = 'block'; input.focus(); return; }
  if (pwd === Store.getPassword()) {
    statsUnlocked = true; renderPage(); showToast('验证成功');
  } else {
    errorEl.textContent = '密码错误，请重新输入'; errorEl.style.display = 'block';
    input.value = ''; input.focus();
    var card = document.querySelector('.lock-card');
    if (card) { card.classList.add('shake'); setTimeout(function() { card.classList.remove('shake'); }, 500); }
  }
}

/**
 * 区域管理
 */
function renderModulesPage(container) {
  var modules = Store.getModules();
  var staff = Store.getStaff();
  var totalDay = staff.filter(function(s) { return s.shift === 'day'; }).length;
  var totalNight = staff.filter(function(s) { return s.shift === 'night'; }).length;

  var rowsHtml = '';
  for (var i = 0; i < modules.length; i++) {
    var m = modules[i];
    var dc = staff.filter(function(s) { return s.moduleId === m.id && s.shift === 'day'; }).length;
    var nc = staff.filter(function(s) { return s.moduleId === m.id && s.shift === 'night'; }).length;
    rowsHtml += '<div class="area-list-row">' +
      '<span class="area-name">' + escapeHtml(m.name) + '</span>' +
      '<span class="area-count"><span class="tag tag-day">' + dc + '</span></span>' +
      '<span class="area-count"><span class="tag tag-night">' + nc + '</span></span>' +
      '<span class="area-count area-total">' + (dc + nc) + '</span>' +
      '<span class="area-action-btns">' +
        '<button class="area-btn area-btn-edit" onclick="openEditModule(\'' + m.id + '\')" title="编辑">✏️</button>' +
        '<button class="area-btn area-btn-del" onclick="openDeleteModule(\'' + m.id + '\')" title="删除">🗑</button>' +
      '</span>' +
    '</div>';
  }

  container.innerHTML = '<div class="page-title">区域管理</div>' +
    '<div class="stats-row">' +
      '<div class="stat-card"><div class="stat-value">' + modules.length + '</div><div class="stat-label">区域总数</div></div>' +
      '<div class="stat-card"><div class="stat-value">' + totalDay + '</div><div class="stat-label">白班总人数</div></div>' +
      '<div class="stat-card"><div class="stat-value">' + totalNight + '</div><div class="stat-label">晚班总人数</div></div>' +
    '</div>' +
    '<div class="add-area-wrap"><button class="btn btn-primary btn-block" onclick="openAddModule()">＋ 添加新区域</button></div>' +
    '<div class="area-list-header"><span>区域名称</span><span>白班</span><span>晚班</span><span>合计</span><span>操作</span></div>' +
    '<div class="list-card">' + rowsHtml + '</div>' +
    '<div class="area-note"><p>点击 ✏️ 修改区域名称，点击 🗑 删除区域。<br>删除区域将同时清除该区域下的所有人员数据。</p></div>';
}

/**
 * 打开添加区域弹窗
 */
function openAddModule() {
  openModal('添加新区域',
    '<div class="form-group">' +
      '<label class="form-label">区域名称</label>' +
      '<input class="form-input" id="addModuleNameInput" placeholder="请输入区域名称">' +
    '</div>',
    function() {
      var name = document.getElementById('addModuleNameInput').value.trim();
      if (!name) { showToast('区域名称不能为空'); return; }
      var modules = Store.getModules();
      var dup = modules.find(function(x) { return x.name === name; });
      if (dup) { showToast('该区域名称已存在'); return; }
      Store.addModule(name);
      closeModal();
      showToast('区域「' + name + '」已添加');
      renderPage();
    },
    '添加'
  );

  setTimeout(function() {
    var inp = document.getElementById('addModuleNameInput');
    if (inp) inp.focus();
  }, 100);
}

/**
 * 打开编辑区域名称弹窗
 */
function openEditModule(moduleId) {
  var modules = Store.getModules();
  var m = modules.find(function(x) { return x.id === moduleId; });
  if (!m) return;

  openModal('修改区域名称',
    '<div class="form-group">' +
      '<label class="form-label">当前名称</label>' +
      '<div class="current-module-name">' + escapeHtml(m.name) + '</div>' +
    '</div>' +
    '<div class="form-group">' +
      '<label class="form-label">新名称</label>' +
      '<input class="form-input" id="editModuleNameInput" value="' + escapeHtml(m.name) + '" placeholder="请输入新的区域名称">' +
    '</div>',
    function() {
      var newName = document.getElementById('editModuleNameInput').value.trim();
      if (!newName) { showToast('区域名称不能为空'); return; }
      if (newName === m.name) { closeModal(); return; }
      var dup = modules.find(function(x) { return x.id !== moduleId && x.name === newName; });
      if (dup) { showToast('该名称已被其他区域使用'); return; }
      Store.updateModuleName(moduleId, newName);
      closeModal();
      showToast('区域名称已更新');
      renderPage();
    },
    '保存'
  );

  setTimeout(function() {
    var inp = document.getElementById('editModuleNameInput');
    if (inp) { inp.focus(); inp.select(); }
  }, 100);
}

/**
 * 打开删除区域确认弹窗
 */
function openDeleteModule(moduleId) {
  var modules = Store.getModules();
  var m = modules.find(function(x) { return x.id === moduleId; });
  if (!m) return;

  var staff = Store.getStaff();
  var count = staff.filter(function(s) { return s.moduleId === moduleId; }).length;
  var warnText = count > 0
    ? '<br><span style="color:#dc2626;">⚠ 该区域下有 <strong>' + count + '</strong> 名人员，删除后将一并清除！</span>'
    : '';

  openModal('确认删除区域',
    '<div class="confirm-msg">确定要删除区域「<strong>' + escapeHtml(m.name) + '</strong>」吗？' + warnText + '</div>',
    function() {
      Store.deleteModule(moduleId);
      closeModal();
      showToast('区域「' + m.name + '」已删除');
      renderPage();
    },
    '删除'
  );
}


/**
 * 人员管理
 */
function renderStaffPage(container) {
  var staff = Store.getStaff();
  var modules = Store.getModules();
  var dayCount = staff.filter(function(s) { return s.shift === 'day'; }).length;
  var nightCount = staff.filter(function(s) { return s.shift === 'night'; }).length;

  function getModuleName(id) {
    var m = modules.find(function(x) { return x.id === id; });
    return m ? m.name : '-';
  }
  function shiftLabel(s) {
    return s === 'day' ? '<span class="tag tag-day">白班</span>' : '<span class="tag tag-night">晚班</span>';
  }

  var listHtml = '';
  if (staff.length === 0) {
    listHtml = '<div class="empty-state"><div class="empty-icon">👤</div><p>暂无人员数据<br>请通过上方导入或手动添加</p></div>';
  } else {
    var optHtml = '';
    for (var i = 0; i < modules.length; i++) {
      optHtml += '<option value="' + modules[i].id + '">' + escapeHtml(modules[i].name) + '</option>';
    }

    listHtml = '<div class="page-title" style="margin-top:8px;">人员列表 (' + staff.length + '人)' +
      '<span class="staff-filter-toggle" onclick="toggleStaffFilter()">筛选 ▾</span></div>' +
      '<div id="staffFilterBar" class="staff-filter-bar" style="display:none;">' +
        '<select class="form-select form-select-mini" id="staffFilterModule" onchange="filterStaffList()"><option value="">全部区域</option>' + optHtml + '</select>' +
        '<select class="form-select form-select-mini" id="staffFilterShift" onchange="filterStaffList()"><option value="">全部班次</option><option value="day">白班</option><option value="night">晚班</option></select>' +
      '</div>' +
      '<div class="list-card" id="staffListContainer">';
    for (var j = 0; j < staff.length; j++) {
      var s = staff[j];
      listHtml += '<div class="list-item" data-module="' + s.moduleId + '" data-shift="' + s.shift + '">' +
        '<div class="list-item-info"><div class="list-item-name">' + escapeHtml(s.name) +
        (s.empId ? ' <span style="color:#999;font-size:12px;font-weight:400;">' + escapeHtml(s.empId) + '</span>' : '') +
        '</div><div class="list-item-meta"><span class="tag tag-module">' + escapeHtml(getModuleName(s.moduleId)) + '</span>' + shiftLabel(s.shift) + '</div></div>' +
        '<div class="list-item-actions"><button class="btn btn-sm" onclick="openEditStaff(\'' + s.id + '\')">编辑</button>' +
        '<button class="btn btn-sm btn-danger" onclick="deleteStaff(\'' + s.id + '\')">删除</button></div></div>';
    }
    listHtml += '</div>';
  }

  container.innerHTML = '<div class="page-title">人员管理</div>' +
    '<div class="stats-row">' +
      '<div class="stat-card"><div class="stat-value">' + staff.length + '</div><div class="stat-label">总人数</div></div>' +
      '<div class="stat-card"><div class="stat-value">' + dayCount + '</div><div class="stat-label">白班</div></div>' +
      '<div class="stat-card"><div class="stat-value">' + nightCount + '</div><div class="stat-label">晚班</div></div>' +
    '</div>' +
    '<div class="card import-card">' +
      '<div class="card-title">📥 Excel表格导入</div>' +
      '<p class="import-desc">通过Excel表格批量导入人员，模板中已包含<strong>所属区域、班次、工号、姓名</strong>，无需额外选择。</p>' +
      '<div class="import-steps">' +
        '<div class="step-item"><span class="step-num">1</span><span class="step-text">下载导入模板，在模板中填写<strong>所属区域、班次、工号、姓名</strong></span></div>' +
        '<div class="step-item"><span class="step-num">2</span><span class="step-text">上传填好的Excel文件，系统自动解析并导入</span></div>' +
      '</div>' +
      '<button class="btn btn-block" onclick="downloadTemplate()" style="margin-bottom:10px;">📋 下载导入模板</button>' +
      '<div class="import-upload-area" id="importUploadArea" onclick="document.getElementById(\'excelFileInput\').click()">' +
        '<div class="upload-icon">📁</div><div class="upload-text">点击选择Excel文件</div><div class="upload-hint">支持 .xlsx / .xls / .csv 格式</div>' +
        '<input type="file" id="excelFileInput" accept=".xlsx,.xls,.csv" style="display:none;" onchange="handleFileSelect(event)">' +
      '</div>' +
      '<div id="importPreview"></div>' +
    '</div>' +
    '<div class="card"><div class="card-title">✏️ 手动操作</div>' +
      '<div class="staff-action-grid">' +
        '<button class="btn btn-primary" onclick="openAddStaff()">+ 添加人员</button>' +
        '<button class="btn btn-swap" onclick="confirmSwapShifts()">🔄 白晚班互换</button>' +
        '<button class="btn btn-danger" onclick="confirmClearAll()">清空全部</button>' +
      '</div>' +
    '</div>' +
    listHtml;
}

function toggleStaffFilter() {
  var bar = document.getElementById('staffFilterBar');
  if (bar) bar.style.display = bar.style.display === 'none' ? 'flex' : 'none';
}

function filterStaffList() {
  var modFilter = document.getElementById('staffFilterModule').value;
  var shiftFilter = document.getElementById('staffFilterShift').value;
  var items = document.querySelectorAll('#staffListContainer .list-item');
  items.forEach(function(item) {
    var mod = item.dataset.module;
    var shift = item.dataset.shift;
    var show = true;
    if (modFilter && mod !== modFilter) show = false;
    if (shiftFilter && shift !== shiftFilter) show = false;
    item.style.display = show ? '' : 'none';
  });
}

/**
 * 白晚班互换 - 确认弹窗
 */
function confirmSwapShifts() {
  var staff = Store.getStaff();
  if (staff.length === 0) { showToast('当前没有人员数据'); return; }

  var dayCount = staff.filter(function(s) { return s.shift === 'day'; }).length;
  var nightCount = staff.filter(function(s) { return s.shift === 'night'; }).length;

  openModal('白晚班互换',
    '<div class="swap-confirm">' +
      '<div class="swap-icon">🔄</div>' +
      '<div class="swap-desc">确定要将所有人员的白班和晚班<strong>全部互换</strong>吗？</div>' +
      '<div class="swap-detail">' +
        '<div class="swap-detail-row">' +
          '<div class="swap-before">' +
            '<div class="swap-label">互换前</div>' +
            '<div class="swap-counts">' +
              '<span class="tag tag-day">白班 ' + dayCount + ' 人</span>' +
              '<span class="tag tag-night">晚班 ' + nightCount + ' 人</span>' +
            '</div>' +
          '</div>' +
          '<div class="swap-arrow">→</div>' +
          '<div class="swap-after">' +
            '<div class="swap-label">互换后</div>' +
            '<div class="swap-counts">' +
              '<span class="tag tag-day">白班 ' + nightCount + ' 人</span>' +
              '<span class="tag tag-night">晚班 ' + dayCount + ' 人</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="swap-tip">即原白班人员变为晚班，原晚班人员变为白班，所有区域同时翻转。</div>' +
    '</div>',
    function() {
      executeSwapShifts();
    },
    '确认互换'
  );
}

/**
 * 执行白晚班互换
 */
function executeSwapShifts() {
  var staff = Store.getStaff();
  var swapped = staff.map(function(s) {
    return {
      id: s.id,
      name: s.name,
      empId: s.empId,
      moduleId: s.moduleId,
      shift: s.shift === 'day' ? 'night' : 'day'
    };
  });
  Store.setStaff(swapped);
  closeModal();
  showToast('已完成白晚班互换，共 ' + swapped.length + ' 人');
  renderPage();
}

function downloadTemplate() {
  var modules = Store.getModules();
  var names = modules.map(function(m) { return m.name; });
  var BOM = '\uFEFF';
  var header = '所属区域,班次,工号,姓名';
  var rows = [];
  modules.forEach(function(m, idx) {
    rows.push(m.name + ',白班,EMP' + String(idx * 2 + 1).padStart(3, '0') + ',示例员工（请删除）');
    rows.push(m.name + ',晚班,EMP' + String(idx * 2 + 2).padStart(3, '0') + ',示例员工（请删除）');
  });
  var notes = ['', '【填写说明】',
    '"所属区域：必填。可用的区域名称有：' + names.join('、') + '"',
    '"班次：必填，填写【白班】或【晚班】"',
    '"工号：必填，员工工号"',
    '"姓名：必填，员工真实姓名"',
    '"注意：请删除所有带「示例」字样的行，只保留真实数据"'];
  var csv = BOM + header + '\n' + rows.join('\n') + '\n' + notes.join('\n');
  var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = '班前例会人员导入模板.csv';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('模板已下载');
}

var pendingImportData = null;

function handleFileSelect(event) {
  var file = event.target.files[0];
  if (!file) return;
  var uploadArea = document.getElementById('importUploadArea');
  uploadArea.innerHTML = '<div class="upload-icon">⏳</div><div class="upload-text">正在解析文件...</div><div class="upload-hint">' + escapeHtml(file.name) + '</div>';
  var reader = new FileReader();
  if (file.name.endsWith('.csv')) {
    reader.onload = function(e) { parseCSV(e.target.result, file.name); };
    reader.readAsText(file);
  } else {
    loadSheetJS(function() {
      reader.onload = function(e) {
        try {
          var data = new Uint8Array(e.target.result);
          var wb = XLSX.read(data, { type: 'array' });
          var csvText = XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]]);
          parseCSV(csvText, file.name);
        } catch (err) { showToast('文件解析失败：' + err.message); resetUploadArea(); }
      };
      reader.readAsArrayBuffer(file);
    });
  }
  event.target.value = '';
}

function loadSheetJS(cb) {
  if (window.XLSX) { cb(); return; }
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
  s.onload = cb;
  s.onerror = function() { showToast('加载Excel解析库失败'); resetUploadArea(); };
  document.head.appendChild(s);
}

function parseCSVRow(row) {
  var result = [], current = '', inQ = false;
  for (var i = 0; i < row.length; i++) {
    var ch = row[i];
    if (inQ) {
      if (ch === '"') { if (i + 1 < row.length && row[i + 1] === '"') { current += '"'; i++; } else inQ = false; }
      else current += ch;
    } else {
      if (ch === '"') inQ = true;
      else if (ch === ',') { result.push(current); current = ''; }
      else current += ch;
    }
  }
  result.push(current);
  return result;
}

function parseCSV(text, fileName) {
  var modules = Store.getModules();
  var rows = text.split('\n').map(function(r) { return r.trim(); }).filter(Boolean);
  if (rows.length < 2) { showToast('文件为空或格式不正确'); resetUploadArea(); return; }
  var headerIdx = -1, colM = -1, colS = -1, colE = -1, colN = -1;
  for (var i = 0; i < Math.min(rows.length, 5); i++) {
    var cols = parseCSVRow(rows[i]);
    var t = cols.map(function(c) { return c.trim(); });
    var mi = t.findIndex(function(c) { return c.includes('区域'); });
    var si = t.findIndex(function(c) { return c.includes('班次'); });
    var ei = t.findIndex(function(c) { return c.includes('工号'); });
    var ni = t.findIndex(function(c) { return c.includes('姓名'); });
    if (ei >= 0 && ni >= 0) { headerIdx = i; colM = mi; colS = si; colE = ei; colN = ni; break; }
  }
  if (headerIdx < 0) { headerIdx = 0; colM = 0; colS = 1; colE = 2; colN = 3; }
  var moduleMap = {};
  modules.forEach(function(m) { moduleMap[m.name.trim().toUpperCase()] = m.id; moduleMap[m.name.trim()] = m.id; });
  var parsed = [], unknownMods = {};
  for (var j = headerIdx + 1; j < rows.length; j++) {
    var c = parseCSVRow(rows[j]);
    if (c.length < 2) continue;
    var mn = colM >= 0 ? (c[colM] || '').trim() : '';
    var st = colS >= 0 ? (c[colS] || '').trim() : '';
    var empId = colE >= 0 ? (c[colE] || '').trim() : '';
    var name = colN >= 0 ? (c[colN] || '').trim() : '';
    if (!name || !empId) continue;
    if (name.includes('示例') || name.includes('说明') || name.includes('注意')) continue;
    if (empId.includes('说明') || empId.includes('注意') || empId.includes('填写')) continue;
    if (mn.includes('说明') || mn.includes('注意') || mn.includes('填写')) continue;
    var modId = moduleMap[mn.toUpperCase()] || moduleMap[mn] || '';
    if (!modId && mn) {
      var found = modules.find(function(m) { return m.name.toUpperCase().includes(mn.toUpperCase()) || mn.toUpperCase().includes(m.name.toUpperCase()); });
      if (found) modId = found.id; else unknownMods[mn] = true;
    }
    var shift = 'day';
    if (st.includes('晚') || st.includes('夜') || st.toLowerCase().includes('night')) shift = 'night';
    parsed.push({ id: uid(), name: name, empId: empId, moduleId: modId, moduleName: mn, shift: shift, shiftText: shift === 'day' ? '白班' : '晚班' });
  }
  if (parsed.length === 0) { showToast('未识别到有效数据'); resetUploadArea(); return; }
  var warnings = [];
  var unk = Object.keys(unknownMods);
  if (unk.length > 0) warnings.push('以下区域名称未匹配：「' + unk.join('、') + '」');
  pendingImportData = parsed;
  var uploadArea = document.getElementById('importUploadArea');
  uploadArea.innerHTML = '<div class="upload-icon">✅</div><div class="upload-text">解析完成：' + escapeHtml(fileName) + '</div><div class="upload-hint">点击可重新选择文件</div><input type="file" id="excelFileInput" accept=".xlsx,.xls,.csv" style="display:none;" onchange="handleFileSelect(event)">';
  uploadArea.onclick = function() { document.getElementById('excelFileInput').click(); };
  var groups = {};
  parsed.forEach(function(p) {
    var key = (p.moduleId || 'unknown') + '_' + p.shift;
    if (!groups[key]) groups[key] = { moduleName: p.moduleName || '未知区域', moduleId: p.moduleId, shift: p.shift, shiftText: p.shiftText, items: [] };
    groups[key].items.push(p);
  });
  var gHtml = '';
  Object.values(groups).forEach(function(g) {
    var isU = !g.moduleId;
    gHtml += '<div class="preview-group ' + (isU ? 'preview-group-warn' : '') + '">' +
      '<div class="preview-group-header"><span class="tag tag-module">' + escapeHtml(g.moduleName) + '</span><span class="tag ' + (g.shift === 'day' ? 'tag-day' : 'tag-night') + '">' + g.shiftText + '</span><span style="color:#888;font-size:12px;margin-left:auto;">' + g.items.length + '人</span>' + (isU ? '<span style="color:#dc2626;font-size:11px;">⚠ 区域未匹配</span>' : '') + '</div>' +
      '<div class="preview-group-list">';
    g.items.forEach(function(p, i) { gHtml += '<div class="preview-row"><span class="preview-idx">' + (i+1) + '</span><span class="preview-empid">' + escapeHtml(p.empId) + '</span><span class="preview-name">' + escapeHtml(p.name) + '</span></div>'; });
    gHtml += '</div></div>';
  });
  var preview = document.getElementById('importPreview');
  preview.innerHTML = '<div class="import-preview-card"><div class="preview-header"><div class="preview-title">📋 数据预览</div><div class="preview-meta">共解析 ' + parsed.length + ' 人，' + Object.keys(groups).length + ' 个分组</div></div>' +
    (warnings.length > 0 ? '<div class="preview-warnings">' + warnings.map(function(w) { return '<div class="preview-warn-item">⚠️ ' + w + '</div>'; }).join('') + '</div>' : '') +
    '<div class="preview-groups-container">' + gHtml + '</div>' +
    '<div class="preview-actions"><button class="btn" onclick="cancelImport()">取消</button><button class="btn btn-primary" onclick="confirmImport(false)">追加导入</button><button class="btn btn-danger" onclick="confirmImport(true)">覆盖导入</button></div>' +
    '<div class="preview-tip"><strong>追加导入</strong>：保留现有人员，追加新人员<br><strong>覆盖导入</strong>：清空所有旧人员后重新导入</div></div>';
}

function cancelImport() {
  pendingImportData = null;
  document.getElementById('importPreview').innerHTML = '';
  resetUploadArea(); showToast('已取消导入');
}

function confirmImport(overwrite) {
  if (!pendingImportData || pendingImportData.length === 0) { showToast('无数据可导入'); return; }
  var cleaned = pendingImportData.map(function(p) { return { id: p.id, name: p.name, empId: p.empId, moduleId: p.moduleId, shift: p.shift }; });
  var staff = overwrite ? cleaned : Store.getStaff().concat(cleaned);
  Store.setStaff(staff);
  var count = pendingImportData.length;
  pendingImportData = null;
  showToast('已成功导入 ' + count + ' 名人员'); renderPage();
}

function resetUploadArea() {
  var el = document.getElementById('importUploadArea');
  if (el) {
    el.innerHTML = '<div class="upload-icon">📁</div><div class="upload-text">点击选择Excel文件</div><div class="upload-hint">支持 .xlsx / .xls / .csv 格式</div><input type="file" id="excelFileInput" accept=".xlsx,.xls,.csv" style="display:none;" onchange="handleFileSelect(event)">';
    el.onclick = function() { document.getElementById('excelFileInput').click(); };
  }
}

function staffFormHtml(data) {
  data = data || {};
  var modules = Store.getModules();
  var optHtml = '<option value="">请选择</option>';
  modules.forEach(function(m) { optHtml += '<option value="' + m.id + '"' + (data.moduleId === m.id ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>'; });
  return '<div class="form-group"><label class="form-label">姓名</label><input class="form-input" id="staffNameInput" value="' + escapeHtml(data.name || '') + '" placeholder="请输入姓名"></div>' +
    '<div class="form-group"><label class="form-label">工号</label><input class="form-input" id="staffEmpIdInput" value="' + escapeHtml(data.empId || '') + '" placeholder="请输入工号"></div>' +
    '<div class="form-group"><label class="form-label">所属区域</label><select class="form-select" id="staffModuleInput">' + optHtml + '</select></div>' +
    '<div class="form-group"><label class="form-label">班次</label><select class="form-select" id="staffShiftInput"><option value="day"' + (data.shift === 'day' || !data.shift ? ' selected' : '') + '>白班</option><option value="night"' + (data.shift === 'night' ? ' selected' : '') + '>晚班</option></select></div>';
}

function getStaffFormValues() {
  var name = document.getElementById('staffNameInput').value.trim();
  var empId = document.getElementById('staffEmpIdInput').value.trim();
  var moduleId = document.getElementById('staffModuleInput').value;
  var shift = document.getElementById('staffShiftInput').value;
  if (!name) { showToast('请输入姓名'); return null; }
  if (!moduleId) { showToast('请选择区域'); return null; }
  return { name: name, empId: empId, moduleId: moduleId, shift: shift };
}

function openAddStaff() {
  openModal('添加人员', staffFormHtml(), function() {
    var val = getStaffFormValues(); if (!val) return;
    var staff = Store.getStaff(); staff.push({ id: uid(), name: val.name, empId: val.empId, moduleId: val.moduleId, shift: val.shift });
    Store.setStaff(staff); closeModal(); showToast('人员已添加'); renderPage();
  });
}

function openEditStaff(id) {
  var staff = Store.getStaff();
  var s = staff.find(function(x) { return x.id === id; });
  if (!s) return;
  openModal('编辑人员', staffFormHtml(s), function() {
    var val = getStaffFormValues(); if (!val) return;
    Object.assign(s, val); Store.setStaff(staff); closeModal(); showToast('人员已更新'); renderPage();
  });
}

function deleteStaff(id) {
  var staff = Store.getStaff();
  var s = staff.find(function(x) { return x.id === id; });
  openModal('确认删除', '<div class="confirm-msg">确定要删除人员「<strong>' + escapeHtml(s.name) + '</strong>」吗？</div>', function() {
    Store.setStaff(staff.filter(function(x) { return x.id !== id; })); closeModal(); showToast('人员已删除'); renderPage();
  }, '删除');
}

function confirmClearAll() {
  var staff = Store.getStaff();
  if (staff.length === 0) { showToast('当前没有人员数据'); return; }
  openModal('确认清空', '<div class="confirm-msg">确定要清空全部 <strong>' + staff.length + '</strong> 名人员数据吗？<br><span style="color:#dc2626;">此操作不可撤销！</span></div>', function() {
    Store.setStaff([]); closeModal(); showToast('已清空全部人员'); renderPage();
  }, '确认清空');
}
