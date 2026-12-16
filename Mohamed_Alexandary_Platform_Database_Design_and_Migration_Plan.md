# منصة محمد الإسكندراني --- ملخص التحليل والتصميم وخطة تعديل قاعدة البيانات

**تاريخ إعداد الوثيقة:** 16 ديسمبر 2026\
**الحالة:** Analysis & Design --- جاهز للانتقال إلى تجهيز ومراجعة
Database Migrations\
**تنبيه:** هذه الوثيقة توثق التصميم والخطة فقط. لم يتم تنفيذ أي تعديل
جديد على قاعدة البيانات ضمن هذه المرحلة.

------------------------------------------------------------------------

## 1. هدف الوثيقة

هذه الوثيقة هي نقطة استكمال العمل في المحادثات القادمة. تحتوي على
القرارات المعتمدة مبدئيًا، تصميم قاعدة البيانات المقترح، الفجوات بين
التصميم والقاعدة الحالية، وخطة الترحيل التدريجي.

يجب الرجوع إليها قبل طلب معلومات سبق حسمها، وعدم إعادة شرح المتطلبات من
البداية.

## 2. معلومات المشروع الحالية

-   اسم المشروع: منصة محمد الإسكندراني التعليمية.
-   مجال المنصة: تعليم الفيزياء.
-   نطاق V1: مادة الفيزياء، مدرس واحد، Admin واحد، وسعة مستهدفة 500
    طالب.
-   Backend: Node.js + Express.
-   Frontend: React + Vite.
-   Database: Microsoft SQL Server.
-   قاعدة البيانات الحالية: `physics_platform`.
-   Repository: `SASA693/EduPortal`.
-   الفرع الذي تمت مراجعته: `feature/curriculum-progress`.
-   آخر SHA معروف أثناء المراجعة:
    `612c2ee46aeda646b51083ed267833937a0addbd` (يجب التحقق من SHA الحالي
    قبل أي تعديل).
-   Migration `001_curriculum_and_progress` مطبقة بالفعل؛ لا تعِد
    تنفيذها.
-   توجد واجهة وتصميم حاليان معتمدان؛ لا تعِد تصميمهما.
-   المستخدم يريد اتباع SDLC، والتحليل والتصميم أولًا، ثم التنفيذ المنظم.
-   لا تنفذ أي تعديل على GitHub أو قاعدة البيانات دون موافقة صريحة.
-   لا تحذف البيانات التاريخية ولا تعِد إنشاء قاعدة البيانات.

## 3. منهج العمل

المراحل: 1. Planning & Feasibility 2. Requirements Analysis 3. System
Analysis & Modeling 4. System Design 5. Implementation 6. Testing 7.
Deployment 8. Maintenance

المراحل التحليلية والتصميمية الأساسية تم إعدادها مبدئيًا. الخطوة التالية
هي التحقق من التصميم مقابل الملفات والمخطط الفعليين، ثم تجهيز Migrations
للمراجعة قبل التنفيذ.

## 4. قرارات System Architecture التي وافق عليها المستخدم مبدئيًا

1.  **Modular Monolith:** Backend واحد مقسم إلى Modules مستقلة.
2.  **`curriculum_nodes`:** المصدر الأساسي لشجرة المنهج.
3.  **Unified Users:** حساب مركزي مع جداول Profile متخصصة.
4.  **Separate Lessons & Resources:** فصل بيانات الدرس عن ملفات PDF
    وروابط الفيديو.
5.  **Schedule Templates & Sessions:** فصل قواعد الجدول المتكرر عن
    المحاضرات الفعلية.
6.  **Attendance Evidence:** تسجيل الحضور مع الأدلة التي احتسبته.
7.  **Explicit Result Relations:** ربط النتائج بمصادرها باستخدام Foreign
    Keys فعلية.
8.  **Preserve Existing Data:** الحفاظ على البيانات الحالية والتاريخية،
    وعدم إعادة بناء قاعدة البيانات من الصفر.

هذه موافقة مبدئية على الاتجاه المعماري، وليست موافقة على تشغيل SQL أو
تطبيق Migrations.

## 5. System Architecture المقترحة

### Frontend

React + Vite، ويشمل: - Student Portal - Teacher Dashboard - Admin
Dashboard

### Backend

Node.js + Express، وفق Modular Monolith، مع: - Authentication &
Authorization - Validation - Business Rules - REST API

### Backend Modules

-   Auth & Accounts
-   Identity Verification
-   Student Management
-   Subscription & Payments
-   Curriculum Management
-   Content Management
-   Schedule Management
-   Assignments
-   Exams
-   Grading
-   Attendance & Progress
-   Teacher Management
-   Admin Management
-   Audit & Security
-   Reports

### Infrastructure

-   SQL Server
-   Protected File Storage
-   External Video Hosting
-   Email Provider
-   Logging & Backup

## 6. تصميم قاعدة البيانات المقترح --- Final ERD Logical Draft

> هذا تصميم منطقي مبدئي. يجب التحقق من أسماء الأعمدة وأنواعها والقيود
> النهائية مقابل قاعدة البيانات الفعلية قبل كتابة أو تشغيل أي Migration.

### 6.1 Accounts & Identity

  ------------------------------------------------------------------------------
  Table                          أهم الحقول المقترحة     الغرض
  ------------------------------ ----------------------- -----------------------
  `users`                        user_id PK, email,      الحساب المركزي
                                 password_hash, role,    
                                 account_status,         
                                 email_verified_at       

  `students`                     student_id PK, user_id  ملف الطالب، مع الحفاظ
                                 FK, student_name,       على اسم الجدول الحالي
                                 grade_id FK, phone,     
                                 parent_phone            

  `teachers`                     teacher_id PK, user_id  ملف المدرس، مع الحفاظ
                                 FK, teacher_name, phone على اسم الجدول الحالي

  `admin_profiles`               admin_id PK, user_id    ملف Admin
                                 FK, display_name        

  `student_documents`            document_id PK,         وثائق إثبات الهوية
                                 student_id FK,          
                                 document_type,          
                                 file_path,              
                                 review_status           

  `registration_reviews`         review_id PK,           سجل قرارات التسجيل
                                 student_id FK, admin_id 
                                 FK, decision, reason,   
                                 created_at              

  `email_verifications`          verification_id PK,     التحقق من البريد
                                 user_id FK, expires_at, 
                                 verified_at             

  `password_recovery_requests`   request_id PK,          استعادة الحساب
                                 student_id FK,          
                                 document_id FK, status, 
                                 reviewed_by             

  `student_change_requests`      request_id PK,          طلبات تغيير بيانات
                                 student_id FK,          الطالب
                                 field_name, old_value,  
                                 new_value, status       
  ------------------------------------------------------------------------------

ملاحظات: - User واحد لكل Student Profile أو Teacher Profile أو Admin
Profile في V1. - يفضل فرض UNIQUE على `user_id` في جداول Profiles. - لا
تُفقد IDs الطلاب والمدرسين الحالية أثناء الربط. - الطالب يرفع نوع وثيقة
إثبات يختاره؛ لا يُفترض نوع واحد ثابت. - قبول الحساب منفصل عن قبول
الدفع. - الطالب يستطيع تعديل الهاتف والبريد مباشرة، والبريد الجديد يحتاج
تحققًا. - تغيير الصف أو رقم ولي الأمر أو وثيقة الهوية يتم بطلب Change
Request. - استعادة كلمة المرور تتطلب طلبًا ومراجعة وثيقة الإثبات، ثم
إجراء آمن لإرسال بيانات دخول مؤقتة وفرض تغيير كلمة المرور عند أول دخول.

### 6.2 Payments & Subscriptions

  -------------------------------------------------------------------------
  Table                     أهم الحقول المقترحة     الغرض
  ------------------------- ----------------------- -----------------------
  `subscription_settings`   setting_id PK, price,   إعدادات الاشتراك
                            vodafone_number,        الحالية
                            accepting_requests      

  `payment_requests`        payment_id PK,          طلبات الدفع
                            student_id FK,          
                            amount_snapshot,        
                            phone_snapshot,         
                            proof_file, status      

  `payment_reviews`         review_id PK,           سجل مراجعة الدفع
                            payment_id FK, admin_id 
                            FK, decision, reason,   
                            created_at              

  `subscriptions`           subscription_id PK,     فترات الاشتراك
                            student_id FK,          
                            payment_id FK,          
                            start_date, end_date,   
                            status                  

  `subscription_events`     event_id PK,            تاريخ الاشتراك
                            subscription_id FK,     
                            event_type, old_values, 
                            new_values              
  -------------------------------------------------------------------------

القواعد: - الدفع يدوي عبر Vodafone Cash. - الطالب يرى قيمة الاشتراك ورقم
التحويل، ثم يرفع إثبات الدفع. - طلب الدفع Pending واحد فقط لكل طالب في
الوقت نفسه. - الطلب المرفوض يبقى محفوظًا، ويمكن للطالب تقديم طلب جديد. -
السعر ورقم التحويل يُحفظان Snapshot داخل الطلب وقت إنشائه. - الاشتراك شهر
من تاريخ الموافقة. - إذا تمت الموافقة قبل انتهاء اشتراك حالي، يبدأ
التجديد من نهاية الاشتراك الحالي. - إذا انتهى الاشتراك قبل الموافقة،
يبدأ من تاريخ الموافقة. - لا يوجد تجديد تلقائي. - انتهاء الاشتراك يمنع
المحتوى ولا يحذف الحساب أو النتائج أو التاريخ. - تغيير إعدادات الدفع لا
يؤثر على الطلبات القديمة أو الاشتراكات النشطة.

### 6.3 Curriculum & Content

  -----------------------------------------------------------------------
  Table                   أهم الحقول المقترحة     الغرض
  ----------------------- ----------------------- -----------------------
  `grades`                grade_id PK, grade_name الصفوف الدراسية

  `subjects`              subject_id PK, grade_id المواد
                          FK, subject_code,       
                          subject_name            

  `curriculum_nodes`      node_id PK, subject_id  شجرة المنهج
                          FK, grade_id FK,        
                          parent_node_id FK,      
                          node_type, title,       
                          sort_order, status      

  `lessons`               lesson_id PK,           تفاصيل الدرس
                          curriculum_node_id FK   
                          UNIQUE, description,    
                          publish_at, status      

  `lesson_resources`      resource_id PK,         ملفات PDF وروابط
                          lesson_id FK,           الفيديو
                          resource_type,          
                          file_path,              
                          external_url, title     

  `assignments`           assignment_id PK,       الواجب
                          lesson_id FK, title,    
                          description, deadline,  
                          allow_late_submission   

  `exams`                 exam_id PK, lesson_id   الامتحان
                          FK, exam_title,         
                          total_marks, deadline,  
                          allow_late_submission   
  -----------------------------------------------------------------------

القواعد: - `curriculum_nodes` هو مصدر شجرة المنهج. - `lessons` يحتوي
تفاصيل الدرس. - `lesson_resources` يفصل ملفات PDF عن روابط الفيديو
الخارجية. - الفيديو مستضاف خارجيًا، ولا تُخزن ملفات الفيديو في SQL
Server. - كل Lesson يحتاج Assignment قبل النشر. - Exam اختياري. - المدرس
يستطيع إنشاء وتعديل وإخفاء وأرشفة وإعادة نشر عناصر المنهج. - إذا كان
العنصر مرتبطًا بسجلات طلابية، يمنع حذفه نهائيًا ويستخدم HIDDEN/ARCHIVED. -
إعادة النشر تعيد استخدام نفس السجل والملفات والواجبات والامتحانات ولا
تصفر تقدم الطلاب.

### 6.4 Schedule

  -----------------------------------------------------------------------
  Table                   أهم الحقول المقترحة     الغرض
  ----------------------- ----------------------- -----------------------
  `schedule_templates`    template_id PK,         قواعد الجدول الأسبوعي
                          day_of_week,            المتكرر
                          start_time, duration,   
                          lesson_id FK, is_active 

  `scheduled_sessions`    session_id PK,          المحاضرات الفعلية
                          template_id FK,         
                          lesson_id FK,           
                          session_date, start_at, 
                          end_at, status          
  -----------------------------------------------------------------------

القواعد: - تعديل Template يؤثر على المواعيد المستقبلية فقط. - المحاضرات
السابقة تحتفظ بتاريخها. - لا توجد خاصية إلغاء محاضرة في V1؛ المدرس يوفر
تسجيلًا بديلًا.

### 6.5 Assignments & Exams

  --------------------------------------------------------------------------
  Table                      أهم الحقول المقترحة     الغرض
  -------------------------- ----------------------- -----------------------
  `assignment_submissions`   submission_id PK,       تسليم الواجب
                             assignment_id FK,       
                             student_id FK,          
                             submission_text,        
                             file_path,              
                             submitted_at, is_late,  
                             status                  

  `exam_questions`           question_id PK, exam_id الأسئلة
                             FK, question_text,      
                             question_type, marks    

  `exam_choices`             choice_id PK,           اختيارات الأسئلة
                             question_id FK,         
                             choice_text, is_correct 

  `exam_attempts`            attempt_id PK, exam_id  محاولات الامتحان
                             FK, student_id FK,      
                             attempt_number, status, 
                             started_at,             
                             submitted_at            

  `exam_answers`             answer_id PK,           إجابات الطالب
                             attempt_id FK,          
                             question_id FK,         
                             selected_choice_id FK,  
                             answer_text,            
                             awarded_marks           

  `exam_reopen_history`      reopen_id PK,           سجل إعادة فتح الامتحان
                             attempt_id FK, admin_id 
                             FK, reason, created_at  
  --------------------------------------------------------------------------

القواعد: - Allow Late Submission إعداد لكل Assignment أو Exam. - التسليم
المتأخر المقبول يسجل `is_late = true`. - تحفظ إعدادات التأخير المطبقة
وقت التسليم. - فتح الواجب أو الامتحان لا يعد تسليمًا ولا يحسب حضورًا. -
محاولة امتحان واحدة، مع إعادة فتح إدارية فقط بعد مشكلة تقنية موثقة. - لا
تُحذف المحاولة القديمة عند إعادة الفتح. - Objective auto-grading وEssay
manual grading.

### 6.6 Grading & Attendance

  ------------------------------------------------------------------------------
  Table                       أهم الحقول المقترحة        الغرض
  --------------------------- -------------------------- -----------------------
  `results`                   result_id PK, student_id   النتيجة
                              FK,                        
                              assignment_submission_id   
                              FK nullable,               
                              exam_attempt_id FK         
                              nullable, score,           
                              max_score, status          

  `result_reviews`            review_id PK, result_id    اعتماد النتيجة
                              FK, teacher_id FK,         
                              decision, reviewed_at      

  `result_revisions`          revision_id PK, result_id  تاريخ تعديل الدرجة
                              FK, old_score, new_score,  
                              reason, changed_by         

  `student_lesson_progress`   progress_id PK, student_id تقدم الطالب
                              FK, lesson_id FK, status,  
                              completed_at               

  `attendance_records`        attendance_id PK,          الحضور
                              student_id FK, lesson_id   
                              FK, attendance_status,     
                              calculated_at              

  `attendance_evidence`       evidence_id PK,            دليل احتساب الحضور
                              attendance_id FK,          
                              submission_id FK nullable, 
                              attempt_id FK nullable     
  ------------------------------------------------------------------------------

قواعد: - النتيجة ترتبط بمصدر فعلي عبر FK. - كل Result يجب أن يرتبط بمصدر
واحد فقط: Assignment Submission أو Exam Attempt. - يجب فرض CHECK يضمن
عدم وجود المصدرين معًا أو غيابهما معًا. - اعتماد المدرس مطلوب حتى لو كان
التصحيح آليًا. - لا تظهر الدرجة للطالب قبل اعتمادها. - تعديل نتيجة معتمدة
يسجل القيمة القديمة والجديدة والسبب. - الحضور يحسب من تسليم الواجب، وإذا
كان هناك امتحان مطلوب فيلزم تسليم الاثنين. - التسليم المتأخر المقبول
يحسب حضورًا. - فتح النشاط دون تسليم لا يحسب حضورًا. - لا يوجد Watch Time
Tracking في V1.

### 6.7 Teacher Operations

  -------------------------------------------------------------------------
  Table                     أهم الحقول المقترحة     الغرض
  ------------------------- ----------------------- -----------------------
  `teacher_notes`           note_id PK, student_id  ملاحظات المدرس
                            FK, teacher_id FK,      
                            note_text, created_at,  
                            edited_at               

  `student_activity_logs`   log_id PK, student_id   سجل نشاط الطالب
                            FK, actor_id FK,        
                            action, details,        
                            created_at              
  -------------------------------------------------------------------------

القواعد: - المدرس يستطيع رؤية البيانات الأكاديمية فقط. - لا يرى وثائق
الهوية أو إثباتات الدفع أو البيانات المالية السرية. - الملاحظات مرئية
للمدرس والطالب. - التعديل متاح خلال 15 دقيقة فقط، وبعدها تصبح الملاحظة
غير قابلة للتعديل أو الحذف. - لا توجد Replies أو Chat.

### 6.8 Admin & Security

  -----------------------------------------------------------------------
  Table                   أهم الحقول المقترحة     الغرض
  ----------------------- ----------------------- -----------------------
  `admin_system_logs`     log_id PK, admin_id FK, سجل تغييرات النظام
                          action, old_values,     
                          new_values, reason,     
                          created_at              

  `login_attempts`        attempt_id PK, user_id  محاولات الدخول
                          FK, attempted_at,       
                          success, ip_address     

  `account_locks`         lock_id PK, user_id FK, سجل القفل
                          locked_at, unlocked_at, 
                          unlocked_by             

  `system_settings`       setting_id PK,          إعدادات النظام
                          setting_key,            
                          setting_value,          
                          updated_by              
  -----------------------------------------------------------------------

القواعد: - بعد 3 محاولات فاشلة متتالية يقفل الحساب حتى يرفع Admin
القفل. - نجاح الدخول يعيد عداد الفشل. - تسجيل الدخول الناجح والفاشل وآخر
دخول محفوظ. - الاحتفاظ بسجلات الدخول 90 يومًا على الأقل. - سجلات الإدارة
والمالية تحتفظ بها مدة أطول وفق سياسة Retention يتم تحديدها. - Backup
يومي خارج السيرفر الأساسي مع اختبار Restore دوري. - لا توجد شاشة Backup
للـ Admin في V1.

## 7. العلاقات والقيود المهمة

يجب أن تتضمن قاعدة البيانات والـ Backend، بحسب ما يناسب كل قاعدة:

-   UNIQUE على البريد الإلكتروني.
-   UNIQUE على `user_id` في جداول Profiles.
-   FK بين الطلاب والصفوف.
-   FK بين المنهج والمواد والصفوف.
-   FK ذاتي على `curriculum_nodes.parent_node_id`.
-   UNIQUE على `lessons.curriculum_node_id` إذا كان كل Lesson Node يمثل
    درسًا واحدًا.
-   قيد يضمن وجود Assignment قبل نشر الدرس؛ يُفرض غالبًا في Business
    Logic/Transaction لأن CHECK لا يستطيع فحص جدول آخر.
-   Filtered Unique Index لطلب الدفع Pending واحد لكل طالب.
-   قيد لمحاولة امتحان فعالة واحدة لكل طالب وامتحان.
-   CHECK لمصدر النتيجة الواحد.
-   منع حذف السجلات الأكاديمية والمالية المرتبطة بتاريخ الطلاب.
-   حماية الملفات عبر Backend authorization، لا بمجرد إخفاء الروابط في
    الواجهة.
-   التحقق من الحساب والاشتراك في كل طلب للوصول إلى المحتوى.

## 8. Database Gap Analysis --- القاعدة الحالية

المراجعة السابقة أظهرت وجود 18 جدولًا:

-   `assignment_submissions`
-   `assignments`
-   `courses`
-   `curriculum_nodes`
-   `exam_answers`
-   `exam_attempts`
-   `exam_choices`
-   `exam_questions`
-   `exams`
-   `grades`
-   `lectures`
-   `schema_migrations`
-   `student_documents`
-   `student_lesson_progress`
-   `student_teacher`
-   `students`
-   `subjects`
-   `teachers`

### التعامل مع الجداول الحالية

  -----------------------------------------------------------------------
  الجدول الحالي                       القرار المقترح
  ----------------------------------- -----------------------------------
  `students`                          الاحتفاظ وإضافة الربط مع `users`
                                      وربط الصف بـ `grade_id`

  `teachers`                          الاحتفاظ وإضافة الربط مع `users`

  `grades`                            الاحتفاظ ومراجعة البيانات

  `subjects`                          الاحتفاظ ومراجعة ارتباط الصفوف

  `courses`                           الاحتفاظ مؤقتًا وتحديد دوره
                                      الانتقالي

  `curriculum_nodes`                  اعتماده وتطويره

  `lectures`                          الاحتفاظ وترحيل علاقاته تدريجيًا إلى
                                      `lessons`

  `assignments`                       تطوير وربطه بالدرس

  `assignment_submissions`            تطوير حالات التسليم والتأخير

  `exams`                             تطوير وربطه بالدرس

  `exam_questions`                    الاحتفاظ وتطوير القيود

  `exam_choices`                      الاحتفاظ

  `exam_attempts`                     تطوير ومنع المحاولات غير المسموحة

  `exam_answers`                      الاحتفاظ وتطوير التصحيح

  `student_documents`                 تطوير أنواع الوثائق وحالات المراجعة

  `student_teacher`                   الاحتفاظ مؤقتًا ومراجعة الحاجة إليه
                                      في V1

  `student_lesson_progress`           الاحتفاظ بالتاريخ، وإيقاف الاعتماد
                                      على Watch Time

  `schema_migrations`                 الاحتفاظ وإضافة سجلات Migrations
                                      الجديدة
  -----------------------------------------------------------------------

### بيانات حالية معروفة

-   عدد الجداول: 18.
-   `schema_migrations` تحتوي Migration واحدة:
    `001_curriculum_and_progress`.
-   Migration 001 مطبقة بتاريخ `2026-12-16 20:18:44.2522476`.
-   الصفوف:
    -   grade 1: أولى ثانوي، مرتبط حاليًا بـ `INTEGRATED_SCIENCE` /
        العلوم المتكاملة.
    -   grade 2: تانية ثانوي، مرتبط بـ `PHYSICS_G2` / الفيزياء.
    -   grade 3: تالتة ثانوي، مرتبط بـ `PHYSICS_G3` / الفيزياء.
-   يوجد Course تجريبي مرتبط بالصف الأول والعلوم المتكاملة.
-   توجد 3 Curriculum Nodes للصف الأول: الترم الأول، الغلاف المائي،
    الغلاف المائي على كوكب الأرض.
-   يوجد طالب واحد ومدرس واحد.
-   بيانات الطالب الحالية `account_status = APPROVED`.
-   جدول `student_lesson_progress` يحتوي أعمدة Watch Time يجب عدم
    استخدامها في منطق V1.
-   `assignments.deadline` حاليًا DATE، ويحتاج قرار ترحيل إلى DATETIME2.
-   `lectures.video_url` حاليًا NOT NULL؛ يجب تحديد كيفية نقل الفيديوهات
    والموارد.
-   بعض العلاقات الحالية تستخدم ON DELETE CASCADE وقد تهدد التاريخ
    الأكاديمي؛ يجب مراجعتها.

## 9. نقاط Database Gap Analysis التي تتطلب معالجة قبل التنفيذ

1.  **الصف الأول والمواد:** الموجود مرتبط بالعلوم المتكاملة بينما V1
    فيزياء. يجب عمل Mapping واضح وعدم تغيير بيانات قديمة بشكل أعمى.
2.  **`students.grade`:** حقل نصي حاليًا؛ يضاف `grade_id` ويُملأ بعد
    مطابقة القيم بالصفوف.
3.  **`courses` و`lectures` مقابل `curriculum_nodes`:** يجب استخراج
    Mapping للسجلات الحالية قبل إنشاء `lessons` أو نقل العلاقات.
4.  **حذف البيانات:** مراجعة كل `ON DELETE CASCADE` المرتبط بالطلاب
    والنتائج والملفات.
5.  **المواعيد:** تحويل DATE إلى DATETIME2 مع سياسة واضحة للوقت
    الافتراضي للسجلات القديمة.
6.  **الفيديو والملفات:** تحديد تخزين الملفات الفعلي، وصلاحيات الوصول،
    وآلية نقل المسارات.
7.  **الحسابات:** ربط الحسابات الجديدة بالسجلات القديمة دون فقد IDs أو
    كلمات مرور/بيانات اعتماد قبل فهم آلية التحقق الحالية.
8.  **النتائج:** مراجعة جدول `grades` الحالي؛ فهو يمثل الصف الدراسي،
    بينما درجات الطلاب الأكاديمية ستخزن في `results`.

## 10. Migration Plan المقترحة

لا تُنفذ هذه المراحل إلا بعد فحص الـ branch والـ DB الحاليين وأخذ Backup
صالح واختبار Restore.

  -----------------------------------------------------------------------
  Migration                           النطاق
  ----------------------------------- -----------------------------------
  `002_accounts_foundation`           إنشاء `users` و`admin_profiles`
                                      وربط الطلاب والمدرسين الحاليين

  `003_identity_registration`         مراجعات التسجيل، الوثائق، التحقق من
                                      البريد، الاستعادة، طلبات التغيير

  `004_payments_subscriptions`        الإعدادات وطلبات الدفع والمراجعات
                                      والاشتراكات والأحداث

  `005_curriculum_content`            `lessons` و`lesson_resources` وربط
                                      المنهج والبيانات القديمة

  `006_schedule`                      Templates وSessions

  `007_assessment`                    تطوير الواجبات والتسليمات
                                      والامتحانات والمحاولات

  `008_grading_attendance`            النتائج والاعتماد والتعديلات
                                      والحضور والأدلة

  `009_teacher_admin_operations`      الملاحظات والتقارير والسجلات
                                      ومحاولات الدخول والقفل

  `010_constraints_cleanup`           القيود والفهارس ومراجعة العلاقات
                                      وإزالة القديم بعد إثبات عدم الحاجة
                                      إليه
  -----------------------------------------------------------------------

كل Migration يجب أن تكون: - صغيرة ومستقلة قدر الإمكان. - قابلة للتحقق
بعد التنفيذ. - آمنة على البيانات الحالية. - موثقة في
`schema_migrations`. - مصحوبة بخطة Rollback أو Recovery واضحة. - غير
معتمدة على إعادة تشغيل Migration 001.

## 11. Backup & Rollback Plan

قبل أي تغيير: 1. أخذ Backup كامل لقاعدة `physics_platform`. 2. التحقق من
وجود الملف وحجمه وسلامته. 3. تجربة Restore على قاعدة اختبار منفصلة. 4.
حفظ Row Counts لكل الجداول. 5. حفظ تقرير العلاقات والـ Foreign Keys والـ
Indexes الحالية. 6. تنفيذ Migration واحدة في كل مرة. 7. مقارنة Row
Counts والعلاقات والبيانات بعد كل Migration. 8. إيقاف التنفيذ عند أول
فشل وعدم متابعة المراحل التالية على قاعدة غير سليمة.

Rollback لا يعني حذف أي بيانات جديدة بشكل أعمى. قد تتطلب بعض التغييرات
Migration عكسية أو استعادة Backup بعد تقييم البيانات التي أضيفت بعد
النسخة الاحتياطية.

## 12. Database Validation Checklist

-   [ ] كل الطلاب الحاليين ما زالوا موجودين.
-   [ ] كل المدرسين الحاليين ما زالوا موجودين.
-   [ ] كل الحسابات مرتبطة بالسجلات الصحيحة.
-   [ ] الصفوف والمواد صحيحة.
-   [ ] المنهج الحالي محفوظ ومربوط بشكل صحيح.
-   [ ] الملفات القديمة ما زالت قابلة للوصول.
-   [ ] جميع Foreign Keys سليمة.
-   [ ] لا توجد سجلات يتيمة.
-   [ ] القيود تمنع الطلبات والمحاولات المكررة.
-   [ ] انتهاء الاشتراك يمنع المحتوى ولا يحذف بيانات الطالب.
-   [ ] أرشفة درس لا تؤثر على نتائج الطلاب السابقة.
-   [ ] لا يستطيع المدرس الوصول إلى وثائق الهوية أو إثباتات الدفع.
-   [ ] النتائج لا تظهر قبل اعتماد المدرس.
-   [ ] الحضور يحتفظ بأدلة احتسابه.
-   [ ] تم اختبار Backup Restore.

## 13. ملاحظات مراجعة GitHub السابقة

المراجعة السابقة للفرع `feature/curriculum-progress` رصدت نقاطًا تحتاج
إعادة تحقق على أحدث SHA قبل تعديل الملفات:

-   التسجيل يثبت `document_type='national_id'` بدل السماح بأنواع الوثائق
    المختلفة.
-   لا يوجد Email Verification مكتمل.
-   تسجيل الدخول كان يشترط APPROVED، ما يمنع الطالب Pending من متابعة
    حالة طلبه.
-   مسارات Admin لا تغطي الرفض والمدفوعات والطلبات والتقارير كاملة.
-   Middleware الخاص بالأدمن يعتمد `x-admin-key` بدل حساب Admin وRBAC
    مكتملين.
-   لا يظهر تحقق شامل من الاشتراك قبل كل وصول للمحتوى.
-   يوجد Watch Time Tracking مخالف لمتطلبات V1.
-   `StudentDashboard.jsx` يستخدم `courses.map` رغم أن البيانات المحملة
    كانت `subjects`؛ يجب إعادة التحقق.
-   `backend/routes/student.routes.js` ظهر فيه تسلسل حرفي `\\nrouter`
    بدل سطر جديد؛ يجب إعادة التحقق من الملف الحالي.
-   `backend/.env` ظهر ضمن الملفات المتتبعة في Git؛ إذا احتوى أسرارًا
    حقيقية يجب تدويرها وإزالتها من تاريخ Git بطريقة آمنة. لا تعرض أو
    تنسخ الأسرار.
-   `node_modules` ظهر ضمن الملفات المتتبعة؛ يجب تنظيف Git وإضافة ignore
    مناسب.
-   لم تكن هناك اختبارات Runtime/Build/Integration شاملة ضمن المراجعة
    السابقة.

هذه ملاحظات مراجعة سابقة وليست تأكيدًا أن الملفات ما زالت بنفس الحالة.
يجب فحص الفرع والـ SHA الحاليين أولًا.

## 14. ترتيب العمل التالي

1.  التحقق من أحدث Git branch وSHA وحالة الملفات.
2.  التحقق من المخطط الفعلي الحالي للـ SQL Server وبيانات الجداول والـ
    Foreign Keys والـ Indexes.
3.  استخراج Mapping بين `courses` و`lectures` و`curriculum_nodes`.
4.  حسم معالجة بيانات الصف الأول والعلوم المتكاملة.
5.  كتابة Migration 002 كملف للمراجعة فقط، دون تشغيلها.
6.  مراجعة أثرها على التطبيق الحالي وخطة الرجوع.
7.  بعد موافقة المستخدم الصريحة، أخذ Backup واختبار Restore.
8.  تنفيذ Migration 002 والتحقق من النتائج.
9.  تكرار نفس الدورة مع كل Migration.

## 15. تعليمات الاستكمال للمحادثة القادمة

-   ابدأ من هذه الوثيقة ولا تطلب من المستخدم إعادة شرح المتطلبات التي تم
    توثيقها.
-   لا تبدأ من الصفر؛ حافظ على المشروع الحالي وقاعدة البيانات الحالية.
-   لا تنفذ أي SQL أو تعديلات GitHub دون موافقة صريحة.
-   لا تعِد تنفيذ Migration 001.
-   لا تحذف بيانات تاريخية أو تعِد إنشاء قاعدة البيانات.
-   قبل تجهيز SQL، افحص أحدث نسخة من الفرع والمخطط الفعلي؛ لا تعتمد على
    SHA قديم دون تحقق.
-   المستخدم يفضّل تجميع العمل وتجنب الأسئلة المتتابعة؛ اتخذ قرارات
    افتراضية آمنة واطلب سؤالًا واحدًا فقط عند وجود قرار لا يمكن حسمه من
    البيانات.
-   المرحلة العملية التالية: **Database Pre-Migration Verification ثم
    تجهيز Migration 002 للمراجعة دون تشغيلها.**

------------------------------------------------------------------------

**نهاية الوثيقة**
