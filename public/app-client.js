// API基础URL（使用相对路径，避免跨域问题）
const API_BASE = '/api';

// 数据存储
let students = [];
let leaveRecords = [];

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    updateCurrentDate();
    setupEventListeners();
});

// 更新当前日期显示
function updateCurrentDate() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${['日','一','二','三','四','五','六'][now.getDay()]}`;
    document.getElementById('currentDate').textContent = dateStr;
}

// 设置事件监听
function setupEventListeners() {
    document.getElementById('downloadTemplateBtn').addEventListener('click', downloadTemplate);
    document.getElementById('fileInput').addEventListener('change', handleFileUpload);
    document.getElementById('manualAddBtn').addEventListener('click', manualAddStudent);
}

// 下载Excel模板
function downloadTemplate() {
    // 创建模板数据
    const templateData = [
        ['学号', '姓名'],
        ['S001', '张三'],
        ['S002', '李四'],
        ['S003', '王五'],
        ['S004', '赵六'],
        ['S005', '孙七']
    ];
    
    // 创建工作簿
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(templateData);
    
    // 设置列宽
    ws['!cols'] = [
        { wch: 10 },
        { wch: 15 }
    ];
    
    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws, '班级名单');
    
    // 生成文件并下载
    XLSX.writeFile(wb, '班级名单模板.xlsx');
}

// 从服务器加载数据
async function loadData() {
    try {
        const [studentsRes, recordsRes] = await Promise.all([
            fetch(`${API_BASE}/students`),
            fetch(`${API_BASE}/leave-records`)
        ]);
        
        const studentsData = await studentsRes.json();
        const recordsData = await recordsRes.json();
        
        if (studentsData.success) {
            students = studentsData.data;
        }
        if (recordsData.success) {
            leaveRecords = recordsData.data;
        }
        
        renderStudentList();
        renderLeaveForm();
        renderTodayLeave();
        updateCharts();
    } catch (error) {
        console.error('加载数据失败:', error);
        alert('无法连接到服务器，请确保服务器已启动！');
    }
}

// 处理Excel文件上传
async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(`${API_BASE}/students/import`, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(`成功导入 ${result.count} 名学生！`);
            await loadData();
        } else {
            alert('导入失败：' + result.message);
        }
    } catch (error) {
        console.error('上传失败:', error);
        alert('上传失败，请检查网络连接！');
    }
    
    e.target.value = '';
}

// 手动添加学生
async function manualAddStudent() {
    const name = prompt('请输入学生姓名：');
    if (name && name.trim()) {
        try {
            const response = await fetch(`${API_BASE}/students`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: name.trim() })
            });
            
            const result = await response.json();
            
            if (result.success) {
                await loadData();
            } else {
                alert('添加失败：' + result.message);
            }
        } catch (error) {
            console.error('添加失败:', error);
            alert('添加失败，请检查网络连接！');
        }
    }
}

// 渲染学生列表
function renderStudentList() {
    const container = document.getElementById('studentList');
    if (students.length === 0) {
        container.innerHTML = '<p class="empty-state">暂无学生，请导入名单或手动添加</p>';
        return;
    }
    
    container.innerHTML = students.map((student, index) => `
        <div class="student-item">
            <span>${student.name} (${student.id})</span>
            <button class="delete-btn" onclick="deleteStudent('${student.id}')">删除</button>
        </div>
    `).join('');
}

// 删除学生
async function deleteStudent(id) {
    const student = students.find(s => s.id === id);
    if (confirm(`确定要删除 ${student.name} 吗？`)) {
        try {
            const response = await fetch(`${API_BASE}/students/${id}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                await loadData();
            } else {
                alert('删除失败：' + result.message);
            }
        } catch (error) {
            console.error('删除失败:', error);
            alert('删除失败，请检查网络连接！');
        }
    }
}

// 渲染请假表单
function renderLeaveForm() {
    const container = document.getElementById('leaveForm');
    if (students.length === 0) {
        container.innerHTML = '<p class="empty-state">请先添加学生</p>';
        return;
    }
    
    const today = getTodayString();
    const todayDate = new Date(today);
    
    container.innerHTML = students.map(student => {
        // 检查学生今天是否在请假期间内
        const isChecked = leaveRecords.some(r => {
            const recordDate = r.date.split('T')[0];
            const startDate = new Date(recordDate);
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + (r.days || 1) - 1);
            
            return r.studentId === student.id && todayDate >= startDate && todayDate <= endDate;
        });
        return `
            <div class="form-group">
                <input type="checkbox" 
                       id="leave_${student.id}" 
                       ${isChecked ? 'checked' : ''}
                       onchange="toggleLeave('${student.id}', '${student.name}', this.checked)">
                <label for="leave_${student.id}">${student.name}</label>
            </div>
        `;
    }).join('');
}

// 切换请假状态
async function toggleLeave(studentId, studentName, isLeave) {
    const today = getTodayString();
    
    if (isLeave) {
        // 创建自定义对话框
        const reason = prompt(`请输入 ${studentName} 的请假原因：`, '病假');
        if (reason === null) {
            document.getElementById(`leave_${studentId}`).checked = false;
            return;
        }
        
        const days = prompt(`请输入请假天数：`, '1');
        if (days === null) {
            document.getElementById(`leave_${studentId}`).checked = false;
            return;
        }
        
        const daysNum = parseInt(days);
        if (isNaN(daysNum) || daysNum < 1) {
            alert('请输入有效的天数（大于0的整数）');
            document.getElementById(`leave_${studentId}`).checked = false;
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE}/leave-records`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    date: today,
                    studentId: studentId,
                    studentName: studentName,
                    reason: reason || '未填写',
                    days: daysNum
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                await loadData();
            } else {
                alert('保存失败：' + result.message);
                document.getElementById(`leave_${studentId}`).checked = false;
            }
        } catch (error) {
            console.error('保存失败:', error);
            alert('保存失败，请检查网络连接！');
            document.getElementById(`leave_${studentId}`).checked = false;
        }
    } else {
        try {
            const response = await fetch(`${API_BASE}/leave-records/${today}/${studentId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                await loadData();
            } else {
                alert('删除失败：' + result.message);
            }
        } catch (error) {
            console.error('删除失败:', error);
            alert('删除失败，请检查网络连接！');
        }
    }
}

// 当前查询的日期
let currentQueryDate = getTodayString();

// 渲染今日请假列表
function renderTodayLeave() {
    const container = document.getElementById('todayLeaveList');
    
    const todayLeaves = leaveRecords.filter(r => {
        // 处理数据库返回的日期格式（可能是ISO格式或字符串）
        const recordDate = typeof r.date === 'string' ? r.date.split('T')[0] : r.date;
        const startDate = new Date(recordDate);
        const queryDate = new Date(currentQueryDate);
        
        // 计算请假结束日期（不包含返校当天）
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + (r.days || 1) - 1);
        
        // 判断查询日期是否在请假期间内
        return queryDate >= startDate && queryDate <= endDate;
    });
    
    if (todayLeaves.length === 0) {
        container.innerHTML = '<p class="empty-state">✅ 今日无人请假</p>';
        return;
    }
    
    container.innerHTML = todayLeaves.map(leave => {
        const returnDate = calculateReturnDate(leave.date, leave.days || 1);
        const studentName = leave.studentName || leave.student_name;
        return `
            <div class="leave-item">
                <div class="name">${studentName}</div>
                <div class="reason">原因：${leave.reason}</div>
                <div class="days">请假天数：${leave.days || 1} 天</div>
                <div class="return-date">应返校时间：${returnDate}</div>
            </div>
        `;
    }).join('');
}

// 计算返校日期
function calculateReturnDate(startDate, days) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + days);
    
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDay = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
    
    return `${year}年${month}月${day}日 星期${weekDay}`;
}

// 更新图表
function updateCharts() {
    updateDailyChart();
    updateMonthlyChart();
}

// 更新每日图表
function updateDailyChart() {
    const ctx = document.getElementById('dailyChart').getContext('2d');
    
    const last7Days = getLast7Days();
    const dailyData = last7Days.map(date => {
        const queryDate = new Date(date);
        return leaveRecords.filter(r => {
            const recordDate = r.date.split('T')[0];
            const startDate = new Date(recordDate);
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + (r.days || 1) - 1);
            
            return queryDate >= startDate && queryDate <= endDate;
        }).length;
    });
    
    if (window.dailyChart && typeof window.dailyChart.destroy === 'function') {
        window.dailyChart.destroy();
    }
    
    window.dailyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days.map(d => d.substring(5)),
            datasets: [{
                label: '请假人数',
                data: dailyData,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// 更新每月图表
function updateMonthlyChart() {
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    
    const last6Months = getLast6Months();
    const monthlyData = last6Months.map(month => {
        // 统计该月内所有请假记录（考虑跨天）
        const monthStart = new Date(month + '-01');
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        monthEnd.setDate(0); // 月末
        
        // 使用Set去重，避免同一个请假记录被重复计算
        const counted = new Set();
        
        leaveRecords.forEach(r => {
            const recordDate = r.date.split('T')[0];
            const startDate = new Date(recordDate);
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + (r.days || 1) - 1);
            
            // 如果请假期间与该月有交集，则计入
            if (startDate <= monthEnd && endDate >= monthStart) {
                counted.add(r.id);
            }
        });
        
        return counted.size;
    });
    
    if (window.monthlyChart && typeof window.monthlyChart.destroy === 'function') {
        window.monthlyChart.destroy();
    }
    
    window.monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: last6Months.map(m => m.substring(5) + '月'),
            datasets: [{
                label: '请假总人次',
                data: monthlyData,
                backgroundColor: '#764ba2',
                borderColor: '#764ba2',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// 工具函数
function getTodayString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
    }
    return days;
}

function getLast6Months() {
    const months = [];
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
    }
    return months;
}


// 按日期查询
function queryByDate() {
    const dateInput = document.getElementById('queryDate');
    if (dateInput.value) {
        currentQueryDate = dateInput.value;
        renderTodayLeave();
    }
}

// 重置到今天
function resetToToday() {
    currentQueryDate = getTodayString();
    const dateInput = document.getElementById('queryDate');
    if (dateInput) {
        dateInput.value = currentQueryDate;
    }
    renderTodayLeave();
}

// 初始化日期选择器
function initDateSelector() {
    const dateInput = document.getElementById('queryDate');
    if (dateInput) {
        dateInput.value = getTodayString();
        dateInput.max = getTodayString(); // 不能选择未来日期
        
        // 支持回车查询
        dateInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                queryByDate();
            }
        });
    }
}

// 在页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initDateSelector, 100);
});
