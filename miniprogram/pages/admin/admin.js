// pages/admin/admin.js
const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    isAdmin: false,
    password: '',
    students: [],
    currentDate: '',
    todayLeaveList: []
  },

  onLoad() {
    this.updateCurrentDate();
    this.checkLogin();
  },

  onShow() {
    if (this.data.isAdmin) {
      this.loadData();
    }
  },

  updateCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const weekDay = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
    this.setData({
      currentDate: `${year}年${month}月${day}日 星期${weekDay}`
    });
  },

  checkLogin() {
    const isAdmin = wx.getStorageSync('isAdmin');
    this.setData({ isAdmin: !!isAdmin });
    if (isAdmin) {
      this.loadData();
    }
  },

  onPasswordInput(e) {
    this.setData({
      password: e.detail.value
    });
  },

  login() {
    const ADMIN_PASSWORD = 'admin123';
    
    if (this.data.password === ADMIN_PASSWORD) {
      wx.setStorageSync('isAdmin', true);
      app.globalData.isAdmin = true;
      this.setData({ isAdmin: true });
      this.loadData();
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });
    } else {
      wx.showToast({
        title: '密码错误',
        icon: 'none'
      });
      this.setData({ password: '' });
    }
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('isAdmin');
          app.globalData.isAdmin = false;
          this.setData({ 
            isAdmin: false,
            password: '',
            students: [],
            todayLeaveList: []
          });
        }
      }
    });
  },

  async loadData() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      // 获取学生列表
      const students = await api.getStudents();
      
      // 获取所有请假记录
      const allRecords = await api.getLeaveRecords();
      const today = api.getTodayString();
      const todayDate = new Date(today);
      
      // 筛选今日请假记录（考虑请假天数）
      const todayRecords = allRecords.filter(record => {
        const recordDate = record.date.split('T')[0];
        const startDate = new Date(recordDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + (record.days || 1) - 1);
        
        return todayDate >= startDate && todayDate <= endDate;
      });
      
      // 标记哪些学生已请假
      const studentsWithLeave = students.map(student => {
        const isLeave = todayRecords.some(record => 
          record.student_id === student.id
        );
        return { ...student, isLeave };
      });
      
      // 处理今日请假列表
      const todayLeaveList = todayRecords.map(item => ({
        ...item,
        returnDate: api.calculateReturnDate(item.date, item.days || 1)
      }));
      
      this.setData({
        students: studentsWithLeave,
        todayLeaveList
      });
      
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      console.error('加载数据失败:', error);
    }
  },

  addStudent() {
    wx.showModal({
      title: '添加学生',
      editable: true,
      placeholderText: '请输入学生姓名',
      success: async (res) => {
        if (res.confirm && res.content) {
          wx.showLoading({ title: '添加中...' });
          try {
            await api.addStudent(res.content);
            wx.hideLoading();
            wx.showToast({
              title: '添加成功',
              icon: 'success'
            });
            this.loadData();
          } catch (error) {
            wx.hideLoading();
            console.error('添加失败:', error);
          }
        }
      }
    });
  },

  deleteStudent(e) {
    const { id, name } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除',
      content: `确定要删除 ${name} 吗？`,
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          try {
            await api.deleteStudent(id);
            wx.hideLoading();
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
            this.loadData();
          } catch (error) {
            wx.hideLoading();
            console.error('删除失败:', error);
          }
        }
      }
    });
  },

  onLeaveChange(e) {
    const student = e.currentTarget.dataset.student;
    const isChecked = e.detail.value.length > 0;
    
    if (isChecked) {
      // 勾选 - 添加请假
      wx.showModal({
        title: `${student.name} 请假登记`,
        editable: true,
        placeholderText: '请输入请假原因（如：病假）',
        success: (res1) => {
          if (res1.confirm) {
            const reason = res1.content || '未填写';
            
            wx.showModal({
              title: '请假天数',
              editable: true,
              placeholderText: '请输入请假天数',
              success: async (res2) => {
                if (res2.confirm) {
                  const days = parseInt(res2.content) || 1;
                  
                  wx.showLoading({ title: '登记中...' });
                  try {
                    await api.addLeaveRecord({
                      date: api.getTodayString(),
                      studentId: student.id,
                      studentName: student.name,
                      reason: reason,
                      days: days
                    });
                    wx.hideLoading();
                    wx.showToast({
                      title: '登记成功',
                      icon: 'success'
                    });
                    this.loadData();
                  } catch (error) {
                    wx.hideLoading();
                    console.error('登记失败:', error);
                    this.loadData();
                  }
                } else {
                  this.loadData();
                }
              }
            });
          } else {
            this.loadData();
          }
        }
      });
    } else {
      // 取消勾选 - 删除请假
      wx.showModal({
        title: '确认取消',
        content: `确定要取消 ${student.name} 的请假吗？`,
        success: async (res) => {
          if (res.confirm) {
            wx.showLoading({ title: '取消中...' });
            try {
              await api.deleteLeaveRecord(api.getTodayString(), student.id);
              wx.hideLoading();
              wx.showToast({
                title: '已取消',
                icon: 'success'
              });
              this.loadData();
            } catch (error) {
              wx.hideLoading();
              console.error('取消失败:', error);
              this.loadData();
            }
          } else {
            this.loadData();
          }
        }
      });
    }
  }
});
