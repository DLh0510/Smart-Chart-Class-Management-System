// 班委查看页面 - 只读模式
const API_BASE = '/api';

let leaveRecords = [];
let currentQueryDate = getTodayString();

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    updateCurrentDate();
    initDateSelector();
    loadData();
    // 每30秒自动刷新数据
    setInterval(loadData, 30000);
});

// 更新当前日期显示
function updateCurrentDate() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${['日','一','二','三','四','五','六'][now.getDay()]}`;
    document.getElementById('currentDate').textContent = dateStr;
}

// 从服务器加载数据
async function loadData() {
    try {
        const response = await fetch(`${API_BASE}/leave-records`);
        const data = await response.json();
        
        if (data.success) {
            leaveRecords = data.data;
            renderTodayLeave();
            renderWeekSummary();
            updateCharts();
        }
    } catch (error) {
        console.error('加载数据失败:', error);
    }
}

// 渲染今日请假列表
function renderTodayLeave() {
    const container = document.getElementById('todayLeaveList');
    
    const todayLeaves = leaveRecords.filter(r => {
        const recordDate = typeof r.date === 'string' ? r.date.split('T')[0] : r.date;
        const startDate = new Date(recordDate);
        const queryDate = new Date(currentQueryDate);
        
        // 计算请假结束日期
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

// 渲染本周汇总
function renderWeekSummary() {
    const container = document.getElementById('weekSummary');
    const weekDates = getLast7Days();
    
    const summary = weekDates.map(date => {
        const count = leaveRecords.filter(r => {
            const recordDate = typeof r.date === 'string' ? r.date.split('T')[0] : r.date;
            return recordDate === date;
        }).length;
        
        const dateObj = new Date(date);
        const weekDay = ['日','一','二','三','四','五','六'][dateObj.getDay()];
        
        return {
            date: `${date.substring(5)} 周${weekDay}`,
            count: count
        };
    });
    
    container.innerHTML = summary.map(item => `
        <div style="display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid #eee;">
            <span>${item.date}</span>
            <span style="color: ${item.count > 0 ? '#fc8181' : '#48bb78'}; font-weight: bold;">
                ${item.count > 0 ? item.count + ' 人' : '无人请假'}
            </span>
        </div>
    `).join('');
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
        return leaveRecords.filter(r => {
            const recordDate = r.date.split('T')[0];
            return recordDate === date;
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
        return leaveRecords.filter(r => {
            const recordDate = r.date.split('T')[0];
            return recordDate.substring(0, 7) === month;
        }).length;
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
