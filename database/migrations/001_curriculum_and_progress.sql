/*
  EduPortal - Curriculum & Student Progress Migration
  Target: Microsoft SQL Server
  Branch: feature/curriculum-progress

  Run this script once against the existing physics_platform database in SSMS.
  It is additive: existing tables and records are preserved.
*/

USE physics_platform;
GO

SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF OBJECT_ID(N'dbo.schema_migrations', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.schema_migrations (
        migration_id NVARCHAR(150) NOT NULL PRIMARY KEY,
        applied_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
    );
END;

IF NOT EXISTS (
    SELECT 1
    FROM dbo.schema_migrations
    WHERE migration_id = N'001_curriculum_and_progress'
)
BEGIN
    /* One subject per grade for the current single-teacher platform. */
    IF OBJECT_ID(N'dbo.subjects', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.subjects (
            subject_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            grade_id INT NOT NULL,
            subject_code VARCHAR(40) NOT NULL UNIQUE,
            subject_name NVARCHAR(120) NOT NULL,
            created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
            CONSTRAINT UQ_subjects_grade UNIQUE (grade_id),
            CONSTRAINT UQ_subjects_id_grade UNIQUE (subject_id, grade_id),
            CONSTRAINT FK_subjects_grade
                FOREIGN KEY (grade_id) REFERENCES dbo.grades(grade_id)
        );
    END;

    IF NOT EXISTS (SELECT 1 FROM dbo.subjects WHERE subject_code = 'INTEGRATED_SCIENCE')
    BEGIN
        INSERT INTO dbo.subjects (grade_id, subject_code, subject_name)
        SELECT grade_id, 'INTEGRATED_SCIENCE', N'العلوم المتكاملة'
        FROM dbo.grades
        WHERE grade_name = N'اولى ثانوي';
    END;

    IF NOT EXISTS (SELECT 1 FROM dbo.subjects WHERE subject_code = 'PHYSICS_G2')
    BEGIN
        INSERT INTO dbo.subjects (grade_id, subject_code, subject_name)
        SELECT grade_id, 'PHYSICS_G2', N'الفيزياء'
        FROM dbo.grades
        WHERE grade_name = N'تانية ثانوي';
    END;

    IF NOT EXISTS (SELECT 1 FROM dbo.subjects WHERE subject_code = 'PHYSICS_G3')
    BEGIN
        INSERT INTO dbo.subjects (grade_id, subject_code, subject_name)
        SELECT grade_id, 'PHYSICS_G3', N'الفيزياء'
        FROM dbo.grades
        WHERE grade_name = N'تالتة ثانوي';
    END;

    /* Connect existing courses to their grade subject without deleting old data. */
    IF COL_LENGTH(N'dbo.courses', N'subject_id') IS NULL
        ALTER TABLE dbo.courses ADD subject_id INT NULL;

    /*
      Run statements that reference the newly-added column through dynamic SQL.
      SQL Server can compile the whole batch before the ALTER TABLE takes effect.
    */
    EXEC sys.sp_executesql N'
        UPDATE c
        SET c.subject_id = s.subject_id
        FROM dbo.courses AS c
        INNER JOIN dbo.subjects AS s ON s.grade_id = c.grade_id
        WHERE c.subject_id IS NULL;';

    EXEC sys.sp_executesql N'
        IF EXISTS (SELECT 1 FROM dbo.courses WHERE subject_id IS NULL)
            THROW 51001, ''Some courses could not be mapped to a subject. Check grades and subjects.'', 1;';

    IF EXISTS (
        SELECT 1
        FROM sys.columns
        WHERE object_id = OBJECT_ID(N'dbo.courses')
          AND name = N'subject_id'
          AND is_nullable = 1
    )
        EXEC(N'ALTER TABLE dbo.courses ALTER COLUMN subject_id INT NOT NULL;');

    IF NOT EXISTS (
        SELECT 1 FROM sys.foreign_keys
        WHERE name = N'FK_courses_subject_grade'
    )
    BEGIN
        EXEC(N'
            ALTER TABLE dbo.courses
            ADD CONSTRAINT FK_courses_subject_grade
            FOREIGN KEY (subject_id, grade_id)
            REFERENCES dbo.subjects(subject_id, grade_id);');
    END;

    IF NOT EXISTS (
        SELECT 1 FROM sys.indexes
        WHERE object_id = OBJECT_ID(N'dbo.courses')
          AND name = N'IX_courses_subject_id'
    )
        EXEC(N'CREATE INDEX IX_courses_subject_id ON dbo.courses(subject_id);')

    /*
      Flexible curriculum tree:
      First secondary: term > unit > lesson
      Second secondary: academic_year > part > chapter > lesson
      Third secondary: academic_year > unit > chapter [> lesson when defined]
    */
    IF OBJECT_ID(N'dbo.curriculum_nodes', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.curriculum_nodes (
            node_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            subject_id INT NOT NULL,
            grade_id INT NOT NULL,
            parent_node_id INT NULL,
            node_type VARCHAR(24) NOT NULL,
            title NVARCHAR(200) NOT NULL,
            description NVARCHAR(MAX) NULL,
            sort_order INT NOT NULL DEFAULT 0,
            is_published BIT NOT NULL DEFAULT 0,
            created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
            updated_at DATETIME2 NULL,
            CONSTRAINT CK_curriculum_nodes_type CHECK (
                node_type IN ('academic_year', 'term', 'part', 'unit', 'chapter', 'lesson')
            ),
            CONSTRAINT UQ_curriculum_nodes_id_subject_grade
                UNIQUE (node_id, subject_id, grade_id),
            CONSTRAINT FK_curriculum_nodes_subject_grade
                FOREIGN KEY (subject_id, grade_id)
                REFERENCES dbo.subjects(subject_id, grade_id),
            CONSTRAINT FK_curriculum_nodes_parent
                FOREIGN KEY (parent_node_id, subject_id, grade_id)
                REFERENCES dbo.curriculum_nodes(node_id, subject_id, grade_id)
        );

        CREATE INDEX IX_curriculum_nodes_parent_order
            ON dbo.curriculum_nodes(subject_id, parent_node_id, sort_order);

        CREATE INDEX IX_curriculum_nodes_grade_type
            ON dbo.curriculum_nodes(grade_id, node_type, is_published);
    END;

    /* Existing lectures remain valid; a lecture can optionally be linked to a lesson node. */
    IF COL_LENGTH(N'dbo.lectures', N'curriculum_node_id') IS NULL
        ALTER TABLE dbo.lectures ADD curriculum_node_id INT NULL;

    IF NOT EXISTS (
        SELECT 1 FROM sys.foreign_keys
        WHERE name = N'FK_lectures_curriculum_node'
    )
    BEGIN
        ALTER TABLE dbo.lectures
        ADD CONSTRAINT FK_lectures_curriculum_node
        FOREIGN KEY (curriculum_node_id)
        REFERENCES dbo.curriculum_nodes(node_id);
    END;

    CREATE INDEX IX_lectures_curriculum_node
        ON dbo.lectures(curriculum_node_id);

    /* Lesson progress and video resume position per student. */
    IF OBJECT_ID(N'dbo.student_lesson_progress', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.student_lesson_progress (
            progress_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            student_id INT NOT NULL,
            curriculum_node_id INT NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
            watched_seconds INT NOT NULL DEFAULT 0,
            last_position_seconds INT NOT NULL DEFAULT 0,
            started_at DATETIME2 NULL,
            completed_at DATETIME2 NULL,
            last_accessed_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
            updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
            CONSTRAINT UQ_student_lesson_progress
                UNIQUE (student_id, curriculum_node_id),
            CONSTRAINT CK_student_lesson_progress_status
                CHECK (status IN ('IN_PROGRESS', 'COMPLETED')),
            CONSTRAINT CK_student_lesson_progress_time
                CHECK (watched_seconds >= 0 AND last_position_seconds >= 0),
            CONSTRAINT FK_student_lesson_progress_student
                FOREIGN KEY (student_id) REFERENCES dbo.students(student_id) ON DELETE CASCADE,
            CONSTRAINT FK_student_lesson_progress_node
                FOREIGN KEY (curriculum_node_id) REFERENCES dbo.curriculum_nodes(node_id) ON DELETE CASCADE
        );

        CREATE INDEX IX_student_lesson_progress_student_status
            ON dbo.student_lesson_progress(student_id, status);
    END;

    /* Student homework submissions; multiple submissions are allowed. */
    IF OBJECT_ID(N'dbo.assignment_submissions', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.assignment_submissions (
            submission_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            assignment_id INT NOT NULL,
            student_id INT NOT NULL,
            submission_text NVARCHAR(MAX) NULL,
            file_path NVARCHAR(500) NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED',
            score DECIMAL(8,2) NULL,
            feedback NVARCHAR(MAX) NULL,
            submitted_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
            reviewed_at DATETIME2 NULL,
            CONSTRAINT CK_assignment_submissions_status
                CHECK (status IN ('SUBMITTED', 'REVIEWED', 'RETURNED')),
            CONSTRAINT CK_assignment_submissions_score
                CHECK (score IS NULL OR score >= 0),
            CONSTRAINT FK_assignment_submissions_assignment
                FOREIGN KEY (assignment_id) REFERENCES dbo.assignments(assignment_id),
            CONSTRAINT FK_assignment_submissions_student
                FOREIGN KEY (student_id) REFERENCES dbo.students(student_id) ON DELETE CASCADE
        );

        CREATE INDEX IX_assignment_submissions_assignment_student
            ON dbo.assignment_submissions(assignment_id, student_id, submitted_at DESC);
    END;

    /* Exam question bank. Correct answers must only be returned by protected teacher APIs. */
    IF OBJECT_ID(N'dbo.exam_questions', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.exam_questions (
            question_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            exam_id INT NOT NULL,
            question_text NVARCHAR(MAX) NOT NULL,
            question_type VARCHAR(20) NOT NULL,
            marks DECIMAL(8,2) NOT NULL DEFAULT 1,
            sort_order INT NOT NULL DEFAULT 0,
            explanation NVARCHAR(MAX) NULL,
            is_active BIT NOT NULL DEFAULT 1,
            created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
            CONSTRAINT CK_exam_questions_type
                CHECK (question_type IN ('MCQ', 'TRUE_FALSE', 'SHORT_ANSWER')),
            CONSTRAINT CK_exam_questions_marks CHECK (marks > 0),
            CONSTRAINT FK_exam_questions_exam
                FOREIGN KEY (exam_id) REFERENCES dbo.exams(exam_id)
        );

        CREATE INDEX IX_exam_questions_exam_order
            ON dbo.exam_questions(exam_id, sort_order);
    END;

    IF OBJECT_ID(N'dbo.exam_choices', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.exam_choices (
            choice_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            question_id INT NOT NULL,
            choice_text NVARCHAR(1000) NOT NULL,
            is_correct BIT NOT NULL DEFAULT 0,
            sort_order INT NOT NULL DEFAULT 0,
            CONSTRAINT FK_exam_choices_question
                FOREIGN KEY (question_id) REFERENCES dbo.exam_questions(question_id)
        );

        CREATE INDEX IX_exam_choices_question_order
            ON dbo.exam_choices(question_id, sort_order);
    END;

    /* A student may have more than one attempt, depending on exam policy. */
    IF OBJECT_ID(N'dbo.exam_attempts', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.exam_attempts (
            attempt_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            exam_id INT NOT NULL,
            student_id INT NOT NULL,
            attempt_number INT NOT NULL DEFAULT 1,
            status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
            started_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
            submitted_at DATETIME2 NULL,
            score DECIMAL(8,2) NULL,
            max_score DECIMAL(8,2) NULL,
            CONSTRAINT CK_exam_attempts_status
                CHECK (status IN ('IN_PROGRESS', 'SUBMITTED', 'GRADED')),
            CONSTRAINT CK_exam_attempts_number CHECK (attempt_number > 0),
            CONSTRAINT FK_exam_attempts_exam
                FOREIGN KEY (exam_id) REFERENCES dbo.exams(exam_id),
            CONSTRAINT FK_exam_attempts_student
                FOREIGN KEY (student_id) REFERENCES dbo.students(student_id) ON DELETE CASCADE
        );

        CREATE INDEX IX_exam_attempts_student_exam
            ON dbo.exam_attempts(student_id, exam_id, started_at DESC);
    END;

    IF OBJECT_ID(N'dbo.exam_answers', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.exam_answers (
            answer_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
            attempt_id INT NOT NULL,
            question_id INT NOT NULL,
            selected_choice_id INT NULL,
            answer_text NVARCHAR(MAX) NULL,
            is_correct BIT NULL,
            awarded_marks DECIMAL(8,2) NULL,
            answered_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
            CONSTRAINT UQ_exam_answers_attempt_question
                UNIQUE (attempt_id, question_id),
            CONSTRAINT FK_exam_answers_attempt
                FOREIGN KEY (attempt_id) REFERENCES dbo.exam_attempts(attempt_id) ON DELETE CASCADE,
            CONSTRAINT FK_exam_answers_question
                FOREIGN KEY (question_id) REFERENCES dbo.exam_questions(question_id),
            CONSTRAINT FK_exam_answers_choice
                FOREIGN KEY (selected_choice_id) REFERENCES dbo.exam_choices(choice_id)
        );
    END;

    INSERT INTO dbo.schema_migrations (migration_id)
    VALUES (N'001_curriculum_and_progress');
END;

COMMIT TRANSACTION;
GO

PRINT N'تم تجهيز هيكل المواد والمناهج ومتابعة الطالب والواجبات والامتحانات بنجاح.';
