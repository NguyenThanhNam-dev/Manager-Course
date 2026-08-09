CREATE DATABASE IF NOT EXISTS ManagerCourse;
USE ManagerCourse;

CREATE TABLE users(
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    fullname VARCHAR(255) NOT NULL, 
    username VARCHAR(250) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    gender ENUM('male', 'female') NOT NULL,
    number_phone VARCHAR(20) NOT NULL,
    `role` ENUM('student', 'staff', 'admin') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE course (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(250) NOT NULL,
    price INT NOT NULL,
    max_student INT NOT NULL,
    current_student INT,
    full_student BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE class (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    class_index INT NOT NULL,
    course_id INT NOT NULL,
    class_code VARCHAR(255) NOT NULL UNIQUE,
    -- class_code là dựa vào name course + lớp học thứ mấy + sáng hay chiều hay tối (M,A,E)
    -- ví dụ trong 1 course có 10 lớp thì lớp thứ 5 là JAVA-05-M
    max_student INT NOT NULL,
    current_student INT NOT NULL,
    `day` ENUM('3-5-7', '2-4-7') NOT NULL,
    shift ENUM('morning', 'afternoon', 'evening') NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES course(id) ON DELETE CASCADE
);

CREATE TABLE class_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_id INT NOT NULL,
    session_number INT NOT NULL,     -- Buổi số 1, 2, 3...
    session_date DATE NOT NULL,      -- Ngày diễn ra buổi học 
    shift ENUM('morning', 'afternoon', 'evening') NOT NULL,
    status ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED', 'MAKEUP') DEFAULT 'SCHEDULED', 
    -- SCHEDULED : Dự kiến học
    -- COMPLETED : Đã dạy xong
    -- CANCELLED : Cho nghỉ (Hủy buổi)
    -- MAKEUP    : Buổi học bù
    cancel_reason VARCHAR(255) NULL, -- Lý do nghỉ (vd: "Nghỉ Lễ 2/9", "Giáo viên bệnh")
    FOREIGN KEY (class_id) REFERENCES class(id) ON DELETE CASCADE
);

CREATE TABLE student_status(
    id INT NOT NULL,
    class_sessions_id INT NOT NULL,
    student_id INT NOT NULL,
    fullname VARCHAR(255),
    `absent` BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (class_sessions_id) REFERENCES class_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
); 

CREATE TABLE student_classes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    class_code VARCHAR(255) NOT NULL,
    fullname VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (class_code) REFERENCES class(class_code) ON DELETE CASCADE
);

CREATE TABLE otp (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE, 
    otp_code VARCHAR(6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (email) REFERENCES users(email) ON DELETE CASCADE
);