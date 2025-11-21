# 班级请假管理小程序

## 功能特点

### 📱 三个主要页面

1. **今日请假** - 查看今天的请假情况
   - 显示今日请假人员列表
   - 显示班级人数和出勤率
   - 支持下拉刷新

2. **历史查询** - 查询任意日期的请假记录
   - 日期选择器
   - 显示指定日期的请假人员
   - 支持下拉刷新

3. **管理后台** - 班主任管理功能
   - 密码登录（默认：admin123）
   - 添加学生
   - 数据统计
   - 退出登录

## 开发步骤

### 1. 安装微信开发者工具

下载地址：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

### 2. 导入项目

1. 打开微信开发者工具
2. 选择"导入项目"
3. 选择 `miniprogram` 文件夹
4. 填写AppID（测试可以选择"测试号"）
5. 点击"导入"

### 3. 配置服务器地址

编辑 `miniprogram/app.js`，修改API地址：

```javascript
globalData: {
  apiBase: 'https://your-domain.com/api',
  // 本地测试：'http://localhost:3000/api'
}
```

### 4. 配置服务器域名

在微信公众平台配置：
- 登录 https://mp.weixin.qq.com
- 开发 → 开发管理 → 开发设置 → 服务器域名
- 添加 request合法域名：`https://your-domain.com`

**注意：** 小程序要求必须使用HTTPS！

### 5. 本地调试

开发阶段可以：
1. 点击右上角"详情"
2. 勾选"不校验合法域名"
3. 使用 `http://localhost:3000/api` 进行本地测试

## 文件结构

```
miniprogram/
├── pages/              # 页面
│   ├── index/         # 今日请假页面
│   ├── query/         # 历史查询页面
│   └── admin/         # 管理后台页面
├── utils/             # 工具函数
│   └── api.js         # API封装
├── images/            # 图片资源（需要添加图标）
├── app.js             # 小程序入口
├── app.json           # 小程序配置
├── app.wxss           # 全局样式
└── project.config.json # 项目配置

## 图标资源

需要在 `images/` 目录添加以下图标（可以从 iconfont 下载）：

- home.png / home-active.png
- search.png / search-active.png
- admin.png / admin-active.png

尺寸：81x81 像素

## 修改管理密码

编辑 `pages/admin/admin.js`，修改：

```javascript
const ADMIN_PASSWORD = 'admin123'; // 改成你的密码
```

## 部署到生产环境

1. **部署后端服务器**
   - 确保服务器使用HTTPS
   - 配置域名和SSL证书

2. **修改API地址**
   - 编辑 `app.js` 中的 `apiBase`

3. **配置服务器域名**
   - 在微信公众平台添加域名白名单

4. **上传代码**
   - 在微信开发者工具中点击"上传"
   - 填写版本号和备注
   - 提交审核

5. **发布小程序**
   - 审核通过后在公众平台发布

## 注意事项

1. 小程序必须使用HTTPS协议
2. 服务器域名需要备案（国内）
3. 需要在微信公众平台配置域名白名单
4. 管理密码建议使用后端验证
5. 完整的管理功能建议在电脑端使用

## 扩展功能

可以添加的功能：
- 消息推送（请假提醒）
- 数据导出
- 图表统计
- 家长查看
- 请假审批流程

---

💡 **提示**：这是一个基础版本，主要用于查看请假情况。完整的管理功能建议在电脑端使用！
