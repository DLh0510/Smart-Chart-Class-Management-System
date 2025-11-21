const express = require('express');
const cors = require('cors');
const multer = require('multer');
const XLSX = require('xlsx');
const mysql = require('mysql2/promise');
const config = require('./config');

const app = express();
const PORT = config.server.port;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 文件上传配置
const upload = multer({ dest: 'uploads/' });

// MySQL数据库连接池配置
const pool = mysql.createPool(config.database);

// 测试数据库连接并设置时区
pool.getConnection()
    .then(async connection => {
        // 设置连接时区为东八区
        await connection.query("SET time_zone = '+08:00'");
        console.log('✅ MySQL数据库连接成功！');
        console.log('⏰ 时区已设置为东八区（+08:00）');
        connection.release();
    })
    .catch(err => {
        console.error('❌ MySQL数据库连接失败:', err.message);
        console.log('请确保：');
        console.log('1. MySQL服务已启动');
        console.log('2. 数据库配置正确（用户名、密码）');
        console.log('3. 已创建数据库和表（运行 database.sql）');
    });

// 在每次获取连接时设置时区
pool.on('connection', function (connection) {
    connection.query("SET time_zone = '+08:00'");
});

// API路由

// 获取所有学生
app.get('/api/students', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('查询学生失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 添加学生
app.post('/api/students', async (req, res) => {
    try {
        const { name } = req.body;
        const id = `S${Date.now()}`;
        
        await pool.query(
            'INSERT INTO students (id, name) VALUES (?, ?)',
            [id, name.trim()]
        );
        
        res.json({ success: true, data: { id, name: name.trim() } });
    } catch (error) {
        console.error('添加学生失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 删除学生
app.delete('/api/students/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM students WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (error) {
        console.error('删除学生失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 批量导入学生（Excel）
app.post('/api/students/import', upload.single('file'), async (req, res) => {
    try {
        const workbook = XLSX.readFile(req.file.path);
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        
        let importCount = 0;
        const connection = await pool.getConnection();
        
        try {
            await connection.beginTransaction();
            
            for (let i = 1; i < jsonData.length; i++) {
                if (jsonData[i][0] || jsonData[i][1]) {
                    const id = `S${Date.now()}_${i}`;
                    const name = jsonData[i][1] || jsonData[i][0];
                    
                    await connection.query(
                        'INSERT INTO students (id, name) VALUES (?, ?)',
                        [id, name]
                    );
                    importCount++;
                }
            }
            
            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
        
        // 删除上传的临时文件
        const fs = require('fs');
        fs.unlinkSync(req.file.path);
        
        const [students] = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
        res.json({ success: true, count: importCount, data: students });
    } catch (error) {
        console.error('导入学生失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 获取所有请假记录
app.get('/api/leave-records', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM leave_records ORDER BY date DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('查询请假记录失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 添加请假记录
app.post('/api/leave-records', async (req, res) => {
    try {
        const { date, studentId, studentName, reason, days } = req.body;
        const id = `L${Date.now()}`;
        
        console.log('=== 添加请假记录 ===');
        console.log('接收到的日期:', date);
        console.log('学生:', studentName);
        
        // 确保日期格式正确（YYYY-MM-DD）
        const leaveDate = date.split('T')[0];
        console.log('处理后的日期:', leaveDate);
        
        // 计算返校日期
        const leaveDateObj = new Date(leaveDate + 'T00:00:00');
        const returnDateObj = new Date(leaveDateObj);
        returnDateObj.setDate(returnDateObj.getDate() + (days || 1));
        const returnDateStr = returnDateObj.toISOString().split('T')[0];
        console.log('返校日期:', returnDateStr);
        
        await pool.query(
            'INSERT INTO leave_records (id, date, student_id, student_name, reason, days, return_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id, leaveDate, studentId, studentName, reason, days || 1, returnDateStr]
        );
        
        const newRecord = {
            id,
            date: leaveDate,
            studentId,
            studentName,
            reason,
            days: days || 1,
            return_date: returnDateStr
        };
        
        res.json({ success: true, data: newRecord });
    } catch (error) {
        console.error('添加请假记录失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 删除请假记录
app.delete('/api/leave-records/:date/:studentId', async (req, res) => {
    try {
        const { date, studentId } = req.params;
        await pool.query(
            'DELETE FROM leave_records WHERE date = ? AND student_id = ?',
            [date, studentId]
        );
        res.json({ success: true });
    } catch (error) {
        console.error('删除请假记录失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 获取今日请假记录
app.get('/api/leave-records/today', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const [rows] = await pool.query(
            'SELECT * FROM leave_records WHERE DATE(date) = ?',
            [today]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('查询今日请假记录失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 统计接口 - 按日期范围统计
app.get('/api/statistics/daily', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const [rows] = await pool.query(
            'SELECT date, COUNT(*) as count FROM leave_records WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date',
            [startDate, endDate]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('统计失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 统计接口 - 按月统计
app.get('/api/statistics/monthly', async (req, res) => {
    try {
        const { startMonth, endMonth } = req.query;
        const [rows] = await pool.query(
            'SELECT DATE_FORMAT(date, "%Y-%m") as month, COUNT(*) as count FROM leave_records WHERE date BETWEEN ? AND ? GROUP BY month ORDER BY month',
            [startMonth, endMonth]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('统计失败:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`\n🚀 服务器启动成功！`);
    console.log(`📍 访问地址: http://localhost:${PORT}`);
    console.log(`💾 数据库: MySQL (class_management)\n`);
});
