// pages/query/query.js
const api = require('../../utils/api');

Page({
  data: {
    queryDate: '',
    today: '',
    leaveList: []
  },

  onLoad() {
    const today = api.getTodayString();
    this.setData({
      queryDate: today,
      today: today
    });
    this.loadData();
  },

  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onDateChange(e) {
    this.setData({
      queryDate: e.detail.value
    });
    this.loadData();
  },

  async loadData() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      const allRecords = await api.getLeaveRecords();
      
      // 筛选指定日期的记录（考虑请假天数）
      const queryDate = new Date(this.data.queryDate);
      
      const leaveList = allRecords
        .filter(item => {
          const recordDate = item.date.split('T')[0];
          const startDate = new Date(recordDate);
          const endDate = new Date(startDate);
          endDate.setDate(endDate.getDate() + (item.days || 1) - 1);
          
          return queryDate >= startDate && queryDate <= endDate;
        })
        .map(item => ({
          ...item,
          returnDate: api.calculateReturnDate(item.date, item.days || 1)
        }));
      
      this.setData({ leaveList });
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      console.error('加载数据失败:', error);
    }
  }
});
