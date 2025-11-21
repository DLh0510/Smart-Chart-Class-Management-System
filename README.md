# 智慧图表班级管理系统

一个专为班主任和班委设计的请假管理工具，支持Excel导入、实时统计和可视化图表展示。

## 功能特点

✅ **双端访问模式**
- 🔐 **班主任管理端** (admin.html) - 完整的管理功能，密码保护
- 👁️ **班委查看端** (view.html) - 只读查看，无需登录

✅ **班级名单管理**
- 支持Excel文件导入（.xlsx, .xls, .csv）
- 手动添加/删除学生
- 数据持久化存储到MySQL数据库

✅ **请假登记**
- 每日请假快速登记
- 记录请假原因和请假天数
- 自动计算返校日期
- 支持按日期查询历史记录

✅ **智能展示**
- 实时显示指定日期请假人员
- 按日期查询请假记录
- 本周请假汇总
- 实时更新统计数据

✅ **可视化图表**
- 📈 每日请假趋势图（最近7天）
- 📊 每月请假统计图（最近6个月）
- 动态更新，一目了然

✅ **完整的前后端架构**
- Node.js + Express 后端服务器
- MySQL 数据库存储
- RESTful API 接口
- 响应式设计，支持移动端

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置数据库
复制配置文件模板并填入你的数据库信息：
```bash
cp config.example.js config.js
```

编辑 `config.js` 文件，填入你的MySQL数据库配置：
```javascript
module.exports = {
    database: {
        host: 'your-database-host',
        user: 'your-database-user',
        password: 'your-database-password',
        database: 'your-database-name',
        // ... 其他配置
    }
};
```

### 3. 初始化数据库
在MySQL中执行 `database.sql` 文件创建数据表：
```bash
mysql -u your-user -p your-database < database.sql
```

### 4. 启动服务器
```bash
npm start
```

或使用开发模式（自动重启）：
```bash
npm run dev
```

### 5. 访问系统
- **班主任管理端**：`http://localhost:3000/admin.html` （默认密码：admin123）
- **班委查看端**：`http://localhost:3000/view.html`
- **旧版入口**：`http://localhost:3000/index.html`

## 使用方法

### 班主任管理端使用

1. **登录系统**
   - 访问 `http://localhost:3000/admin.html`
   - 输入管理密码（默认：admin123）
   - 可在 `admin.html` 中修改密码

2. **导入班级名单**
   
   **方式一：Excel导入**
   - 点击"📥 下载Excel模板"下载模板
   - 填写学生信息（支持学号和姓名）
   - 点击"📁 导入Excel名单"上传文件
   
   **方式二：手动添加**
   - 点击"✏️ 手动添加学生"
   - 输入学生姓名
   - 点击确认添加

3. **登记请假**
   - 在"今日请假登记"区域勾选请假学生
   - 输入请假原因（如：病假、事假等）
   - 输入请假天数
   - 系统自动保存并计算返校日期

4. **查询请假记录**
   - 选择日期查询历史请假记录
   - 点击"今天"按钮快速返回当日
   - 查看每日/每月统计图表

### 班委查看端使用

1. **访问系统**
   - 访问 `http://localhost:3000/view.html`
   - 无需登录，直接查看

2. **查看功能**
   - 查看今日或指定日期的请假人员
   - 查看本周请假汇总
   - 查看每日/每月统计图表
   - 所有数据只读，不可修改

## 数据存储

所有数据存储在MySQL数据库中：

### 数据表结构

**students 表（学生信息）**
```sql
- id: 学生ID（主键）
- name: 学生姓名
- created_at: 创建时间
- updated_at: 更新时间
```

**leave_records 表（请假记录）**
```sql
- id: 记录ID（主键）
- date: 请假日期
- student_id: 学生ID
- student_name: 学生姓名
- reason: 请假原因
- days: 请假天数
- return_date: 应返校日期
- created_at: 创建时间
- updated_at: 更新时间
```

## Excel文件格式说明

支持以下格式：
- 第一行为表头（可选）
- 第一列：学号（可选）
- 第二列：姓名（必填）

示例：
```
学号    姓名
S001    张三
S002    李四
S003    王五
```

或简化版：
```
张三
李四
王五
```

## 技术栈

**后端**
- Node.js
- Express.js
- MySQL2（数据库连接）
- Multer（文件上传）
- SheetJS（Excel处理）

**前端**
- 原生 JavaScript
- Chart.js（图表可视化）
- 响应式设计（支持PC和移动端）

**数据存储**
- MySQL 数据库
- 支持时区配置（东八区）

## API 接口

### 学生管理
- `GET /api/students` - 获取所有学生
- `POST /api/students` - 添加学生
- `DELETE /api/students/:id` - 删除学生
- `POST /api/students/import` - 批量导入学生（Excel）

### 请假记录
- `GET /api/leave-records` - 获取所有请假记录
- `GET /api/leave-records/today` - 获取今日请假记录
- `POST /api/leave-records` - 添加请假记录
- `DELETE /api/leave-records/:date/:studentId` - 删除请假记录

### 统计接口
- `GET /api/statistics/daily?startDate=&endDate=` - 按日期范围统计
- `GET /api/statistics/monthly?startMonth=&endMonth=` - 按月统计

## 项目结构

```
class-management-system/
├── server.js              # 后端服务器（主文件）
├── config.js              # 数据库配置（不提交到Git）
├── config.example.js      # 配置文件模板
├── database.sql           # 数据库建表SQL
├── package.json           # 项目配置
├── README.md             # 项目说明
├── README-MySQL.md       # MySQL相关文档
├── README-配置说明.md     # 配置说明文档
├── 部署说明.md           # 部署文档
├── public/               # 前端文件
│   ├── admin.html        # 班主任管理端
│   ├── view.html         # 班委查看端
│   ├── index.html        # 旧版入口
│   ├── style.css         # 样式文件
│   ├── app-client.js     # 管理端逻辑
│   ├── view-client.js    # 查看端逻辑
│   └── libs/             # 第三方库
│       ├── chart.min.js  # Chart.js
│       └── xlsx.full.min.js # SheetJS
├── miniprogram/          # 微信小程序（可选）
├── data/                 # 数据备份目录
└── uploads/              # 临时上传文件
```

## 安全配置

### 修改管理密码
编辑 `public/admin.html` 文件，找到以下代码：
```javascript
const ADMIN_PASSWORD = 'admin123'; // 修改为你的密码
```

### 数据库安全
- `config.js` 已添加到 `.gitignore`，不会被提交到Git
- 请勿在代码中硬编码数据库密码
- 生产环境建议使用环境变量管理敏感信息

## 注意事项

1. 首次使用需要配置数据库连接信息
2. 数据持久化存储在MySQL，服务器重启不会丢失
3. 建议定期备份数据库
4. 生产环境建议：
   - 使用 PM2 或 Docker 部署
   - 配置 HTTPS
   - 使用更安全的身份验证方式
   - 定期更新依赖包

## 微信小程序

项目包含微信小程序版本（`miniprogram/` 目录），可以：
- 在手机上方便地查看请假信息
- 与Web端共享同一个后端API
- 详见 `miniprogram/README.md`

## 常见问题

**Q: 数据库连接失败？**
A: 检查 `config.js` 中的数据库配置是否正确，确保MySQL服务已启动。

**Q: 如何修改管理密码？**
A: 编辑 `public/admin.html` 文件中的 `ADMIN_PASSWORD` 变量。

**Q: 如何备份数据？**
A: 使用 `mysqldump` 命令备份数据库，或通过MySQL管理工具导出数据。

**Q: 支持多个班级吗？**
A: 当前版本为单班级设计，如需多班级支持，需要修改数据库结构。

---

💡 **提示**：这是一个完整的前后端系统，数据永久保存在MySQL数据库中！

## 开源协议

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
