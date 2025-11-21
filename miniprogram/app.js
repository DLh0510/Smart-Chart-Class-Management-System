// app.js
App({
  globalData: {
    // 修改为你的服务器地址
    apiBase: 'https://banjiapiweixin.3g7.cn/api',
    // 或本地测试：'http://localhost:3000/api'
    isAdmin: false
  },

  onLaunch() {
    // 检查是否已登录
    const isAdmin = wx.getStorageSync('isAdmin');
    if (isAdmin) {
      this.globalData.isAdmin = true;
    }
  }
})
