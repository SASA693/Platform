-- T-SQL (SQL Server). Run the whole file once in SSMS (F5).
IF DB_ID(N'physics_platform') IS NULL
    CREATE DATABASE physics_platform;
GO
USE physics_platform;
GO

CREATE TABLE students (
    student_id     INT IDENTITY(1,1) PRIMARY KEY,
    student_name   NVARCHAR(100) NOT NULL,
    email          NVARCHAR(100) NOT NULL UNIQUE,
    password       VARCHAR(255)  NOT NULL,
    grade          NVARCHAR(20)  NOT NULL CHECK (grade IN (N'اولى ثانوي', N'تانية ثانوي', N'تالتة ثانوي')),
    phone          VARCHAR(20),
    parent_phone   VARCHAR(20),
    account_status VARCHAR(10)   NOT NULL DEFAULT 'PENDING'
                   CHECK (account_status IN ('PENDING','APPROVED','REJECTED')),
    created_at     DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE teachers (
    teacher_id   INT PRIMARY KEY,
    teacher_name NVARCHAR(100) NOT NULL,
    email        NVARCHAR(100) NOT NULL UNIQUE,
    phone        VARCHAR(20),
    password     VARCHAR(255)  NOT NULL,
    created_at   DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE student_teacher (
    id         INT IDENTITY(1,1) PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    teacher_id INT NOT NULL REFERENCES teachers(teacher_id) ON DELETE CASCADE,
    UNIQUE (student_id, teacher_id)
);

CREATE TABLE grades (
    grade_id   INT IDENTITY(1,1) PRIMARY KEY,
    grade_name NVARCHAR(20) NOT NULL UNIQUE CHECK (grade_name IN (N'اولى ثانوي', N'تانية ثانوي', N'تالتة ثانوي'))
);

CREATE TABLE courses (
    course_id    INT IDENTITY(1,1) PRIMARY KEY,
    grade_id     INT NOT NULL REFERENCES grades(grade_id) ON DELETE CASCADE,
    teacher_id   INT NOT NULL REFERENCES teachers(teacher_id) ON DELETE CASCADE,
    course_name  NVARCHAR(100) NOT NULL,
    term         NVARCHAR(20) NOT NULL CHECK (term IN (N'الترم الاول', N'الترم الثاني', N'سنوي')),
    month_number INT,
    created_at   DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE lectures (
    lecture_id    INT IDENTITY(1,1) PRIMARY KEY,
    course_id     INT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
    lecture_title NVARCHAR(150) NOT NULL,
    video_url     NVARCHAR(MAX) NOT NULL,
    created_at    DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE assignments (
    assignment_id    INT IDENTITY(1,1) PRIMARY KEY,
    lecture_id       INT NOT NULL REFERENCES lectures(lecture_id) ON DELETE CASCADE,
    assignment_title NVARCHAR(150),
    description      NVARCHAR(MAX),
    deadline         DATE
);

CREATE TABLE exams (
    exam_id     INT IDENTITY(1,1) PRIMARY KEY,
    lecture_id  INT NOT NULL REFERENCES lectures(lecture_id) ON DELETE CASCADE,
    exam_title  NVARCHAR(150),
    total_marks INT
);

CREATE TABLE student_documents (
    id            INT IDENTITY(1,1) PRIMARY KEY,
    student_id    INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    document_type VARCHAR(20) NOT NULL CHECK (document_type IN ('national_id','birth_certificate')),
    file_path     NVARCHAR(255) NOT NULL,
    uploaded_at   DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

INSERT INTO teachers (teacher_id, teacher_name, email, phone, password)
VALUES (1, N'Mohamed Alexandrani', N'mahmed9419@gmail.com', '01283481945',
        '$2b$10$5almFHKyS55S8xhYYYGe3.tBZdIXOchZF.rbLtmPD4B2PXkmHdG8G');  -- bcrypt hash, not plain text

INSERT INTO grades (grade_name) VALUES (N'اولى ثانوي'), (N'تانية ثانوي'), (N'تالتة ثانوي');

-- sample course for testing (delete later)
INSERT INTO courses (grade_id, teacher_id, course_name, term, month_number)
VALUES (1, 1, N'فيزياء - كورس تجريبي', N'الترم الاول', 1);
GO

-- login used by the Node.js server (same password as in .env)
IF SUSER_ID(N'eduportal_user') IS NULL
    CREATE LOGIN eduportal_user WITH PASSWORD = 'ChangeMe_123!';
GO
CREATE USER eduportal_user FOR LOGIN eduportal_user;
ALTER ROLE db_datareader ADD MEMBER eduportal_user;
ALTER ROLE db_datawriter ADD MEMBER eduportal_user;
GO
