// 数据库配置示例文件
// 复制此文件为 config.js 并填入你的实际数据库信息

module.exports = {
    database: {
        host: 'your-database-host',      // 数据库主机地址
        user: 'your-database-user',      // 数据库用户名
        password: 'your-database-password', // 数据库密码
        database: 'your-database-name',  // 数据库名称
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        charset: 'utf8mb4',
        timezone: '+08:00'  // 中国时区（东八区）
    },
    server: {
        port: 3000  // 服务器端口
    }
};
