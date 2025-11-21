// utils/api.js - API请求封装
const app = getApp();

// 通用请求方法
function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${app.globalData.apiBase}${url}`,
      method: method,
      data: data,
      header: {
        'content-type': 'application/json'
      },
      success(res) {
        if (res.data.success) {
          resolve(res.data.data);
        } else {
          wx.showToast({
            title: res.data.message || '请求失败',
            icon: 'none'
          });
          reject(res.data);
        }
      },
      fail(err) {
        wx.showToast({
          title: '网络请求失败',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
}

// 获取所有学生
function getStudents() {
  return request('/students');
}

// 添加学生
function addStudent(name) {
  return request('/students', 'POST', { name });
}

// 删除学生
function deleteStudent(id) {
  return request(`/students/${id}`, 'DELETE');
}

// 获取所有请假记录
function getLeaveRecords() {
  return request('/leave-records');
}

// 获取今日请假记录
function getTodayLeaveRecords() {
  return request('/leave-records/today');
}

// 添加请假记录
function addLeaveRecord(data) {
  return request('/leave-records', 'POST', data);
}

// 删除请假记录
function deleteLeaveRecord(date, studentId) {
  return request(`/leave-records/${date}/${studentId}`, 'DELETE');
}

// 工具函数
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekDay = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
  return `${year}年${month}月${day}日 星期${weekDay}`;
}

function calculateReturnDate(startDate, days) {
  const date = new Date(startDate);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

module.exports = {
  getStudents,
  addStudent,
  deleteStudent,
  getLeaveRecords,
  getTodayLeaveRecords,
  addLeaveRecord,
  deleteLeaveRecord,
  getTodayString,
  formatDate,
  calculateReturnDate
};
