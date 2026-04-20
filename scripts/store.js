/**
 * 数据存储管理 - 使用 localStorage
 * 所有数据以「区域」为核心进行统计
 */
const Store = {
  KEY_MODULES: 'bqhl_modules',
  KEY_STAFF: 'bqhl_staff',
  KEY_SETTINGS: 'bqhl_settings',
  KEY_VERSION: 'bqhl_version',
  KEY_PRINT_LOG: 'bqhl_print_log',
  KEY_PASSWORD: 'bqhl_stats_pwd',
  KEY_MEETING: 'bqhl_meeting_content',

  DEFAULT_MODULES: [
    { id: 'gagb', name: '装车区-GAGB' },
    { id: 'gcgd', name: '装车区-GCGD' },
    { id: 'gegf', name: '装车区-GEGF' },
    { id: 'gg', name: '装车区-GG' },
    { id: 'gh', name: '装车区-GH' },
    { id: 'gi', name: '装车区-GI' },
    { id: 'gjgk', name: '装车区-GJGK' },
    { id: 'gmgngp', name: '装车区-GM/GN/GP' },
    { id: 'xhk_a', name: '卸货口-A区' },
    { id: 'xhk_c', name: '卸货口-C区' },
    { id: 'jz', name: '矩阵' },
    { id: 'nc', name: 'NC区' },
    { id: 'yy', name: '医院区' },
    { id: 'xj', name: '小件区' },
  ],

  _get(key, fallback) {
    if (fallback === undefined) fallback = [];
    try {
      var data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch(e) {
      return fallback;
    }
  },

  _set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  // 区域
  getModules() { return this._get(this.KEY_MODULES); },
  setModules(v) { this._set(this.KEY_MODULES, v); },

  addModule(name) {
    var modules = this.getModules();
    var newId = 'mod_' + uid();
    modules.push({ id: newId, name: name });
    this.setModules(modules);
    return newId;
  },

  deleteModule(id) {
    var modules = this.getModules();
    modules = modules.filter(function(m) { return m.id !== id; });
    this.setModules(modules);
    var staff = this.getStaff();
    staff = staff.filter(function(s) { return s.moduleId !== id; });
    this.setStaff(staff);
    var logs = this.getPrintLog();
    logs = logs.filter(function(l) { return l.moduleId !== id; });
    this.setPrintLog(logs);
    // 删除该区域的会议内容
    this.deleteMeetingByModule(id);
  },

  updateModuleName(id, newName) {
    var modules = this.getModules();
    var m = modules.find(function(x) { return x.id === id; });
    if (m) {
      m.name = newName;
      this.setModules(modules);
    }
    var logs = this.getPrintLog();
    var changed = false;
    logs.forEach(function(l) {
      if (l.moduleId === id) { l.moduleName = newName; changed = true; }
    });
    if (changed) this.setPrintLog(logs);
  },

  // 人员
  getStaff() { return this._get(this.KEY_STAFF); },
  setStaff(v) { this._set(this.KEY_STAFF, v); },

  // 设置
  getSettings() { return this._get(this.KEY_SETTINGS, {}); },
  setSettings(v) { this._set(this.KEY_SETTINGS, v); },

  // 打印记录
  getPrintLog() { return this._get(this.KEY_PRINT_LOG); },
  setPrintLog(v) { this._set(this.KEY_PRINT_LOG, v); },

  // 密码
  getPassword() {
    var pwd = localStorage.getItem(this.KEY_PASSWORD);
    return pwd || '123789';
  },
  setPassword(pwd) {
    localStorage.setItem(this.KEY_PASSWORD, pwd);
  },

  // ===== 会议内容管理（按区域+日期存储）=====
  // 存储结构: { "date|moduleId": { content, updateTime, moduleId, moduleName, date } }
  getMeetingContents() { return this._get(this.KEY_MEETING, {}); },
  setMeetingContents(v) { this._set(this.KEY_MEETING, v); },

  // 获取某个区域某天的会议内容
  getMeetingContent(date, moduleId) {
    var all = this.getMeetingContents();
    var key = date + '|' + moduleId;
    return all[key] || null;
  },

  // 保存某个区域某天的会议内容
  saveMeetingContent(date, moduleId, content) {
    var all = this.getMeetingContents();
    var modules = this.getModules();
    var mod = modules.find(function(m) { return m.id === moduleId; });
    var moduleName = mod ? mod.name : '';
    var now = new Date();
    var timeStr = now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0') + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0') + ':' +
      String(now.getSeconds()).padStart(2, '0');
    var key = date + '|' + moduleId;
    all[key] = { content: content, updateTime: timeStr, moduleId: moduleId, moduleName: moduleName, date: date };
    this.setMeetingContents(all);
  },

  // 批量保存（多个区域同一内容）
  saveMeetingContentBatch(date, moduleIds, content) {
    var self = this;
    moduleIds.forEach(function(mid) {
      self.saveMeetingContent(date, mid, content);
    });
  },

  deleteMeetingRecord(date, moduleId) {
    var all = this.getMeetingContents();
    var key = date + '|' + moduleId;
    delete all[key];
    this.setMeetingContents(all);
  },

  // 删除某区域的所有会议内容
  deleteMeetingByModule(moduleId) {
    var all = this.getMeetingContents();
    var keys = Object.keys(all);
    keys.forEach(function(k) {
      if (all[k] && all[k].moduleId === moduleId) {
        delete all[k];
      }
    });
    this.setMeetingContents(all);
  },

  // 获取某天所有区域的会议记录
  getMeetingByDate(date) {
    var all = this.getMeetingContents();
    var result = [];
    Object.keys(all).forEach(function(k) {
      if (all[k] && all[k].date === date) {
        result.push(all[k]);
      }
    });
    return result;
  },

  // 获取某区域的所有会议日期（倒序）
  getMeetingDatesByModule(moduleId) {
    var all = this.getMeetingContents();
    var dates = [];
    Object.keys(all).forEach(function(k) {
      if (all[k] && all[k].moduleId === moduleId) {
        dates.push(all[k].date);
      }
    });
    dates.sort(function(a, b) { return b.localeCompare(a); });
    return dates;
  },

  // 获取所有会议记录的日期列表（去重，倒序）
  getAllMeetingDates() {
    var all = this.getMeetingContents();
    var dateSet = {};
    Object.keys(all).forEach(function(k) {
      if (all[k] && all[k].date) {
        dateSet[all[k].date] = true;
      }
    });
    return Object.keys(dateSet).sort(function(a, b) { return b.localeCompare(a); });
  },

  // 添加一条打印记录
  addPrintRecord(record) {
    var logs = this.getPrintLog();
    var idx = logs.findIndex(function(l) {
      return l.date === record.date &&
        l.moduleId === record.moduleId &&
        l.shift === record.shift;
    });
    if (idx >= 0) {
      logs[idx] = Object.assign({}, logs[idx], record, { printCount: (logs[idx].printCount || 1) + 1 });
    } else {
      logs.push(Object.assign({}, record, { printCount: 1 }));
    }
    this.setPrintLog(logs);
  },

  getDayPrintStatus(date) {
    var logs = this.getPrintLog();
    return logs.filter(function(l) { return l.date === date; });
  },

  getDateRangePrintLog(startDate, endDate) {
    var logs = this.getPrintLog();
    return logs.filter(function(l) { return l.date >= startDate && l.date <= endDate; });
  },

  // 迁移旧版会议数据（从全局 -> 按区域）
  _migrateMeetingData() {
    var all = this.getMeetingContents();
    if (!all || typeof all !== 'object') return;
    var keys = Object.keys(all);
    if (keys.length === 0) return;
    // 检查是否是旧格式（key 是日期格式，没有 | 分隔符）
    var hasOldFormat = keys.some(function(k) { return k.indexOf('|') === -1 && /^\d{4}-\d{2}-\d{2}$/.test(k); });
    if (!hasOldFormat) return;
    // 迁移：旧格式的内容分配给所有区域
    var modules = this.getModules();
    var newAll = {};
    var self = this;
    keys.forEach(function(k) {
      if (k.indexOf('|') === -1 && /^\d{4}-\d{2}-\d{2}$/.test(k)) {
        // 旧格式：给所有区域都复制一份
        var oldData = all[k];
        modules.forEach(function(m) {
          var newKey = k + '|' + m.id;
          if (!newAll[newKey]) {
            newAll[newKey] = {
              content: oldData.content || '',
              updateTime: oldData.updateTime || '',
              moduleId: m.id,
              moduleName: m.name,
              date: k
            };
          }
        });
      } else {
        // 已经是新格式
        newAll[k] = all[k];
      }
    });
    this.setMeetingContents(newAll);
  },

  // 初始化区域
  initModules() {
    var ver = localStorage.getItem(this.KEY_VERSION);
    if (ver === '7') return;

    localStorage.removeItem('bqhl_lines');

    var existingModules = this.getModules();

    if (!existingModules || existingModules.length === 0) {
      this.setModules(this.DEFAULT_MODULES);
    } else {
      var updated = existingModules.map(function(m) {
        var newName = m.name;
        if (/^G/i.test(newName) && !newName.startsWith('装车区-')) {
          newName = '装车区-' + newName;
        }
        return { id: m.id, name: newName };
      });
      this.setModules(updated);
    }

    var staff = this.getStaff();
    if (staff.length > 0) {
      var cleaned = staff.map(function(s) {
        return { id: s.id, name: s.name, empId: s.empId, moduleId: s.moduleId, shift: s.shift };
      });
      this.setStaff(cleaned);
    }

    // 迁移旧版会议数据
    this._migrateMeetingData();

    localStorage.setItem(this.KEY_VERSION, '7');
  },

  init() {
    this.initModules();
  }
};

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
