# 配置说明

## 数据库配置

本项目使用配置文件来管理数据库连接信息，避免敏感信息泄露。

### 首次使用配置步骤：

1. **复制配置文件模板**
   ```bash
   cp config.example.js config.js
   ```

2. **编辑 config.js 文件**
   
   打开 `config.js` 文件，填入你的实际数据库信息：
   
   ```javascript
   module.exports = {
       database: {
           host: 'your-database-host',      // 你的数据库主机地址
           user: 'your-database-user',      // 你的数据库用户名
           password: 'your-database-password', // 你的数据库密码
           database: 'your-database-name',  // 你的数据库名称
           waitForConnections: true,
           connectionLimit: 10,
           queueLimit: 0,
           charset: 'utf8mb4',
           timezone: '+08:00'
       },
       server: {
           port: 3000  // 服务器端口，可根据需要修改
       }
   };
   ```

3. **启动服务器**
   ```bash
   npm start
   ```

## 安全说明

- ✅ `config.js` 已添加到 `.gitignore`，不会被提交到Git仓库
- ✅ `config.example.js` 是配置模板，可以安全提交
- ⚠️ 请勿将 `config.js` 提交到代码仓库
- ⚠️ 请勿在代码中硬编码数据库密码

## 文件说明

- `config.example.js` - 配置文件模板（可提交）
- `config.js` - 实际配置文件（不可提交，包含敏感信息）
- `server.js` - 服务器主文件，从 config.js 读取配置

## 团队协作

当其他开发者克隆项目后：
1. 复制 `config.example.js` 为 `config.js`
2. 填入自己的数据库配置信息
3. 启动项目

每个开发者的 `config.js` 都是独立的，不会相互影响。
