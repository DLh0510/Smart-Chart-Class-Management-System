# MySQL版本部署指南

## 为什么使用MySQL？

### JSON文件 vs MySQL数据库

| 特性 | JSON文件 | MySQL数据库 |
|------|---------|------------|
| 并发访问 | ❌ 不安全 | ✅ 支持高并发 |
| 数据量 | ❌ 大数据慢 | ✅ 百万级数据快速查询 |
| 查询能力 | ❌ 简单查询 | ✅ 复杂SQL查询 |
| 数据安全 | ❌ 易损坏 | ✅ 事务保障 |
| 适用场景 | 个人测试 | 生产环境/小程序/APP |

## 部署步骤

### 1. 安装MySQL

**macOS:**
```bash
brew install mysql
brew services start mysql
```

**Windows:**
下载安装：https://dev.mysql.com/downloads/mysql/

**Linux:**
```bash
sudo apt-get install mysql-server
sudo systemctl start mysql
```

### 2. 创建数据库和表

```bash
# 登录MySQL
mysql -u root -p

# 执行SQL文件
source database.sql

# 或者直接导入
mysql -u root -p < database.sql
```

### 3. 配置数据库连接

编辑 `server-mysql.js` 文件，修改数据库配置：

```javascript
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'your_password',  // 修改为你的MySQL密码
    database: 'class_management',
    // ...
});
```

### 4. 安装依赖

```bash
npm install mysql2
```

### 5. 启动MySQL版本服务器

```bash
# 使用MySQL版本
node server-mysql.js

# 或修改package.json的start命令
npm start
```

## 数据库表结构

### students 表（学生信息）
```sql
id          VARCHAR(50)   主键，学生ID
name        VARCHAR(50)   学生姓名
created_at  TIMESTAMP     创建时间
updated_at  TIMESTAMP     更新时间
```

### leave_records 表（请假记录）
```sql
id            VARCHAR(50)   主键，记录ID
date          DATE          请假日期
student_id    VARCHAR(50)   学生ID（外键）
student_name  VARCHAR(50)   学生姓名
reason        VARCHAR(200)  请假原因
days          INT           请假天数
return_date   DATE          应返校日期
created_at    TIMESTAMP     创建时间
updated_at    TIMESTAMP     更新时间
```

## 微信小程序/APP开发建议

### 1. 后端API部署
- 部署到云服务器（阿里云、腾讯云等）
- 使用HTTPS（微信小程序要求）
- 配置域名和SSL证书

### 2. 数据库优化
```sql
-- 添加索引提升查询速度
CREATE INDEX idx_date ON leave_records(date);
CREATE INDEX idx_student_id ON leave_records(student_id);

-- 定期清理旧数据
DELETE FROM leave_records WHERE date < DATE_SUB(NOW(), INTERVAL 1 YEAR);
```

### 3. 安全建议
- 添加用户认证（JWT Token）
- 添加权限控制（班主任、学生、家长）
- 数据加密传输
- SQL注入防护（已使用参数化查询）

### 4. 性能优化
- 使用Redis缓存热点数据
- 数据库连接池（已配置）
- CDN加速静态资源
- 图片压缩和懒加载

## 微信小程序示例代码

```javascript
// 小程序端调用API示例
wx.request({
  url: 'https://your-domain.com/api/students',
  method: 'GET',
  success: (res) => {
    console.log('学生列表:', res.data.data);
  }
});

// 添加请假记录
wx.request({
  url: 'https://your-domain.com/api/leave-records',
  method: 'POST',
  data: {
    date: '2025-11-19',
    studentId: 'S001',
    studentName: '张三',
    reason: '病假',
    days: 3
  },
  success: (res) => {
    console.log('请假成功:', res.data);
  }
});
```

## 数据迁移

### 从JSON迁移到MySQL

```javascript
// 运行一次性迁移脚本
const fs = require('fs');
const mysql = require('mysql2/promise');

async function migrate() {
    const pool = mysql.createPool({...});
    
    // 迁移学生数据
    const students = JSON.parse(fs.readFileSync('./data/students.json'));
    for (const student of students) {
        await pool.query(
            'INSERT INTO students (id, name) VALUES (?, ?)',
            [student.id, student.name]
        );
    }
    
    // 迁移请假记录
    const records = JSON.parse(fs.readFileSync('./data/leave_records.json'));
    for (const record of records) {
        await pool.query(
            'INSERT INTO leave_records (id, date, student_id, student_name, reason, days) VALUES (?, ?, ?, ?, ?, ?)',
            [record.id, record.date, record.studentId, record.studentName, record.reason, record.days || 1]
        );
    }
    
    console.log('迁移完成！');
}

migrate();
```

## 云服务器推荐配置

**入门级（适合小班级）**
- CPU: 1核
- 内存: 2GB
- 带宽: 1Mbps
- 数据库: MySQL 5.7+
- 费用: 约100元/月

**标准级（适合学校）**
- CPU: 2核
- 内存: 4GB
- 带宽: 3Mbps
- 数据库: MySQL 8.0+
- 费用: 约300元/月

## 常见问题

**Q: 如何备份数据库？**
```bash
mysqldump -u root -p class_management > backup.sql
```

**Q: 如何恢复数据库？**
```bash
mysql -u root -p class_management < backup.sql
```

**Q: 如何查看数据库大小？**
```sql
SELECT 
    table_schema AS '数据库',
    SUM(data_length + index_length) / 1024 / 1024 AS '大小(MB)'
FROM information_schema.tables 
WHERE table_schema = 'class_management';
```

---

💡 **提示**：开发微信小程序或APP时，强烈建议使用MySQL数据库版本！
