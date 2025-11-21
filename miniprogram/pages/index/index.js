// pages/index/index.js
const api = require('../../utils/api');

Page({
  data: {
    currentDate: '',
    leaveList: [],
    totalStudents: 0,
    attendanceRate: 100,
    dailyStats: [],
    weeklyStats: [],
    monthlyStats: []
  },

  onLoad() {
    this.updateCurrentDate();
    this.loadData();
  },

  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onShow() {
    this.loadData();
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

  async loadData() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      // 获取学生总数
      const students = await api.getStudents();
      
      // 获取所有请假记录
      const allRecords = await api.getLeaveRecords();
      
      // 筛选今日请假记录（考虑请假天数）
      const today = api.getTodayString();
      const todayDate = new Date(today);
      
      const todayRecords = allRecords.filter(record => {
        const recordDate = record.date.split('T')[0];
        const startDate = new Date(recordDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + (record.days || 1) - 1);
        
        return todayDate >= startDate && todayDate <= endDate;
      });
      
      // 处理今日请假记录
      const leaveList = todayRecords.map(item => ({
        ...item,
        returnDate: api.calculateReturnDate(item.date, item.days || 1)
      }));
      
      // 计算出勤率
      const attendanceRate = students.length > 0 
        ? Math.round((students.length - leaveList.length) / students.length * 100)
        : 100;
      
      // 计算每日统计
      const dailyStats = this.calculateDailyStats(allRecords);
      
      // 计算每周统计
      const weeklyStats = this.calculateWeeklyStats(allRecords);
      
      // 计算每月统计
      const monthlyStats = this.calculateMonthlyStats(allRecords);
      
      this.setData({
        leaveList,
        totalStudents: students.length,
        attendanceRate,
        dailyStats,
        weeklyStats,
        monthlyStats
      });
      
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      console.error('加载数据失败:', error);
    }
  },

  // 计算最近7天的统计
  calculateDailyStats(allRecords) {
    const stats = [];
    const maxCount = 10; // 用于计算百分比
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const queryDate = new Date(dateStr);
      
      // 统计该日期的请假人数（考虑请假天数）
      const count = allRecords.filter(record => {
        const recordDate = record.date.split('T')[0];
        const startDate = new Date(recordDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + (record.days || 1) - 1);
        
        return queryDate >= startDate && queryDate <= endDate;
      }).length;
      
      // 日期标签
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const weekDay = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
      
      stats.push({
        date: dateStr,
        dateLabel: `${month}/${day} 周${weekDay}`,
        count: count,
        percentage: Math.min((count / maxCount) * 100, 100)
      });
    }
    
    return stats;
  },

  // 获取某个日期所在周的周一
  getMonday(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // 如果是周日，往前推6天
    return new Date(d.setDate(diff));
  },

  // 获取某个日期所在周的周日
  getSunday(date) {
    const monday = this.getMonday(date);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return sunday;
  },

  // 计算最近4周的统计（按周一到周日）
  calculateWeeklyStats(allRecords) {
    const stats = [];
    let maxCount = 1;
    
    // 先计算所有周的数据
    const tempStats = [];
    const today = new Date();
    
    for (let i = 3; i >= 0; i--) {
      // 计算i周前的某一天
      const someDay = new Date(today);
      someDay.setDate(today.getDate() - i * 7);
      
      // 获取该周的周一和周日
      const monday = this.getMonday(someDay);
      const sunday = this.getSunday(someDay);
      
      // 格式化日期
      const startStr = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
      const endStr = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
      
      // 统计该周的请假人数（考虑请假天数，使用Set去重）
      const counted = new Set();
      allRecords.forEach(record => {
        const recordDate = record.date.split('T')[0];
        const startDate = new Date(recordDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + (record.days || 1) - 1);
        
        const weekStart = new Date(startStr);
        const weekEnd = new Date(endStr);
        
        // 如果请假期间与该周有交集
        if (startDate <= weekEnd && endDate >= weekStart) {
          counted.add(record.id);
        }
      });
      const count = counted.size;
      
      if (count > maxCount) maxCount = count;
      
      // 判断是否是本周
      const thisMonday = this.getMonday(today);
      const isThisWeek = monday.getTime() === thisMonday.getTime();
      
      // 周标签
      const weekLabel = isThisWeek ? '本周' : `${i}周前`;
      const dateLabel = `${monday.getMonth() + 1}/${monday.getDate()}-${sunday.getMonth() + 1}/${sunday.getDate()}`;
      
      tempStats.push({
        weekLabel: weekLabel,
        dateLabel: dateLabel,
        count: count
      });
    }
    
    // 计算百分比
    tempStats.forEach(item => {
      stats.push({
        ...item,
        percentage: maxCount > 0 ? (item.count / maxCount) * 100 : 0
      });
    });
    
    return stats;
  },

  // 计算最近6个月的统计
  calculateMonthlyStats(allRecords) {
    const stats = [];
    let maxCount = 1; // 先找出最大值
    
    // 先计算所有月份的数据
    const tempStats = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      // 统计该月的请假人数（考虑请假天数，使用Set去重）
      const monthStart = new Date(monthStr + '-01');
      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);
      monthEnd.setDate(0);
      
      const counted = new Set();
      allRecords.forEach(record => {
        const recordDate = record.date.split('T')[0];
        const startDate = new Date(recordDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + (record.days || 1) - 1);
        
        // 如果请假期间与该月有交集
        if (startDate <= monthEnd && endDate >= monthStart) {
          counted.add(record.id);
        }
      });
      const count = counted.size;
      
      if (count > maxCount) maxCount = count;
      
      tempStats.push({
        month: monthStr,
        monthLabel: `${date.getMonth() + 1}月`,
        count: count
      });
    }
    
    // 计算百分比
    tempStats.forEach(item => {
      stats.push({
        ...item,
        percentage: maxCount > 0 ? (item.count / maxCount) * 100 : 0
      });
    });
    
    return stats;
  }
});
