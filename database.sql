-- 使用已有数据库
USE banjisql;

-- 学生表
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(50) PRIMARY KEY COMMENT '学生ID',
    name VARCHAR(50) NOT NULL COMMENT '学生姓名',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生信息表';

-- 请假记录表
CREATE TABLE IF NOT EXISTS leave_records (
    id VARCHAR(50) PRIMARY KEY COMMENT '记录ID',
    date DATE NOT NULL COMMENT '请假日期',
    student_id VARCHAR(50) NOT NULL COMMENT '学生ID',
    student_name VARCHAR(50) NOT NULL COMMENT '学生姓名',
    reason VARCHAR(200) DEFAULT '' COMMENT '请假原因',
    days INT DEFAULT 1 COMMENT '请假天数',
    return_date DATE COMMENT '应返校日期',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_date (date),
    INDEX idx_student_id (student_id),
    INDEX idx_student_name (student_name),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='请假记录表';

-- 插入示例数据（可选）
-- INSERT INTO students (id, name) VALUES 
-- ('S001', '张三'),
-- ('S002', '李四'),
-- ('S003', '王五');
