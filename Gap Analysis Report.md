# Gap Analysis Report
## منصة محمد الإسكندراني التعليمية – V1

**Document Version:** 1.0 – Draft  
**Date:** 16 December 2026  
**Repository:** `SASA693/EduPortal`  
**Branch:** `feature/curriculum-progress`  
**Database:** `physics_platform`  
**Technology Stack:** React + Vite / Node.js + Express / SQL Server

---

# 1. Executive Summary

تهدف هذه الوثيقة إلى مقارنة متطلبات الإصدار الأول V1 من منصة محمد الإسكندراني مع النظام الحالي، من حيث:

- قاعدة البيانات Database.
- الخادم Backend.
- واجهة المستخدم Frontend.
- الوظائف الحالية وسلوك النظام.
- الفجوات والتعديلات المطلوبة.

### النتيجة العامة

المشروع الحالي يحتوي على أساس قابل للتطوير، ولا توجد ضرورة لإعادة بنائه من الصفر.

لكن النظام الحالي أقرب إلى نموذج أولي يدعم تسجيل الطلاب وبعض وظائف المناهج، وليس نظامًا متكاملًا لإدارة منصة تعليمية باشتراكات ومراجعات إدارية وتتبع أكاديمي.

**التوصية:** Refactoring تدريجي مع الاحتفاظ بالبيانات والبنية السليمة، وتطوير الوحدات الناقصة وفق المتطلبات المعتمدة.

# 2. Current System Baseline

## 2.1 Database Status

قاعدة البيانات تحتوي على 18 جدولًا، وMigration واحدة مطبقة:

`001_curriculum_and_progress`

| Table | Records |
|---|---:|
| students | 1 |
| teachers | 1 |
| grades | 3 |
| subjects | 3 |
| courses | 1 |
| curriculum_nodes | 3 |
| student_documents | 1 |
| student_lesson_progress | 1 |
| student_teacher | 1 |
| schema_migrations | 1 |
| باقي الجداول | 0 |

### ملاحظات على البيانات

- الطالب الحالي حالته `APPROVED`.
- يوجد مدرس واحد.
- يوجد كورس تجريبي للصف الأول الثانوي.
- مادة الصف الأول الحالية هي العلوم المتكاملة.
- مادتا الصف الثاني والثالث هما الفيزياء.
- المنهج التجريبي يتكون من ترم ووحدة ودرس.

يجب الحفاظ على السجلات الحالية أثناء التخطيط للترحيل، وعدم افتراض أنها قابلة للحذف.

## 2.2 Existing Database Structure

الجداول الحالية تغطي:

- Students and Teachers.
- Grades and Subjects.
- Courses and Lectures.
- Curriculum Nodes.
- Assignments and Submissions.
- Exams, Questions, Choices, Attempts and Answers.
- Student Documents.
- Student Lesson Progress.
- Student-Teacher Relationships.

لكن لا يوجد حاليًا نظام قاعدة بيانات متكامل للاشتراكات والمدفوعات ومراجعات الحسابات والطلبات الإدارية وسجلات التدقيق.

# 3. Gap Analysis Matrix

**معنى الحالات:**

- EXISTS: الوظيفة موجودة بشكل أساسي.
- PARTIAL: الوظيفة موجودة جزئيًا.
- MISSING: لم تظهر في الملفات والجداول التي تمت مراجعتها.
- REDESIGN: الوظيفة موجودة لكن تصميمها الحالي لا يطابق المتطلبات.

## 3.1 Authentication & Account Management

| Requirement | Database | Backend | Frontend | Status |
|---|---|---|---|---|
| Student Registration | students | auth.controller | RegisterForm | PARTIAL |
| Password Hashing | password | bcrypt | RegisterForm | EXISTS |
| Email Verification | غير موجود | غير موجود | غير موجود | MISSING |
| Flexible Identity Documents | قيد نوعين فقط | نوع ثابت national_id | رفع ملف عام | REDESIGN |
| Account Approval | account_status | approveStudent | AdminDashboard | PARTIAL |
| Registration Rejection | لا يوجد سجل مراجعة | لا يوجد endpoint | لا يوجد زر رفض | MISSING |
| Re-submit Rejected Request | غير موجود | غير موجود | غير موجود | MISSING |
| Account Suspension | لا توجد حالة مناسبة | غير موجود | غير موجود | MISSING |
| Login Locking | لا يوجد جدول محاولات | غير موجود | غير موجود | MISSING |
| Change Password | لا يوجد workflow | غير موجود | غير موجود | MISSING |
| Forgot Password | غير موجود | غير موجود | غير موجود | MISSING |
| Email and Phone Updates | أعمدة موجودة | غير موجود | غير موجود | PARTIAL |
| Change Requests | غير موجود | غير موجود | غير موجود | MISSING |

### Findings

1. التسجيل الحالي يضيف الطالب إلى `students`.
2. الوثيقة تُضاف إلى `student_documents`.
3. Backend يضع نوع الوثيقة دائمًا `national_id` حتى لو رفع الطالب وثيقة مختلفة.
4. قاعدة البيانات تمنع أنواعًا أخرى غير `national_id` و`birth_certificate`.
5. تسجيل الدخول يشترط أن تكون الحالة `APPROVED`.
6. لا يستطيع الطالب الدخول لمعرفة حالة طلبه قبل الموافقة.
7. لا توجد آلية Email Verification.
8. لا يوجد سجل لرفض التسجيل وأسبابه وإعادة تقديم الطلب.

### Required Changes

- تطوير Account State Machine.
- إضافة Email Verification Workflow.
- إضافة Registration Review History.
- السماح بأنواع وثائق متعددة.
- دعم رفض الطلب وإعادة إرساله.
- إضافة Change Requests.
- إضافة Password Recovery Workflow.
- إضافة Login Attempts and Lockout.

يجب ترحيل حالة `APPROVED` الحالية إلى الحالة الجديدة المناسبة بعد تحديد وضع اشتراك الطالب، وليس بتحويل آلي غير مدروس.

## 3.2 Payment & Subscription Management

| Requirement | Database | Backend | Frontend | Status |
|---|---|---|---|---|
| Subscription Records | غير موجود | غير موجود | غير موجود | MISSING |
| Payment Requests | غير موجود | غير موجود | غير موجود | MISSING |
| Vodafone Cash Settings | غير موجود | غير موجود | غير موجود | MISSING |
| Payment Proof Upload | لا يوجد جدول مخصص | غير موجود | غير موجود | MISSING |
| Payment Review | غير موجود | غير موجود | غير موجود | MISSING |
| Payment Rejection Reason | غير موجود | غير موجود | غير موجود | MISSING |
| Subscription Expiration | غير موجود | غير موجود | غير موجود | MISSING |
| Renewal Logic | غير موجود | غير موجود | غير موجود | MISSING |
| Payment History | غير موجود | غير موجود | غير موجود | MISSING |
| Restrict Learning Access | لا يوجد اشتراك | لا يوجد تحقق | لا يوجد | MISSING |

### Required Changes

تصميم وحدة مستقلة تشمل:

- Payment Requests.
- Payment Reviews.
- Subscription Records.
- Subscription History.
- System Settings.
- Payment Proof Storage.

ويجب الفصل بين موافقة الحساب وموافقة الدفع.

يجب أيضًا تطبيق قواعد التجديد المعتمدة، والاحتفاظ بسعر الاشتراك ورقم التحويل كـ Snapshot وقت تقديم الطلب.

## 3.3 Curriculum & Learning Content

| Requirement | Database | Backend | Frontend | Status |
|---|---|---|---|---|
| Curriculum Hierarchy | curriculum_nodes | curriculum.controller | CurriculumManager | PARTIAL |
| Grade-specific Structure | موجود | موجود | موجود | PARTIAL |
| Curriculum Publishing | is_published | PATCH endpoint | زر نشر | PARTIAL |
| Curriculum Archiving | غير موجود | غير موجود | غير موجود | MISSING |
| Restore Archived Content | غير موجود | غير موجود | غير موجود | MISSING |
| Lesson Content | lectures | student.controller | غير مكتمل | PARTIAL |
| External Video Links | video_url | موجود جزئيًا | غير مكتمل | PARTIAL |
| PDF Upload | غير موجود في الهيكل الحالي | غير ظاهر | غير ظاهر | MISSING |
| Multiple Lesson Resources | غير موجود | غير موجود | غير موجود | MISSING |
| Scheduled Publishing | غير موجود | غير موجود | غير موجود | MISSING |
| Required Assignment per Lesson | لا يوجد قيد | غير مضمون | غير مضمون | REDESIGN |
| Optional Exam | exams | موجود جزئيًا | غير مكتمل | PARTIAL |

### Critical Finding: Curriculum Duplication

يوجد مصدران محتملان للمنهج:

1. `courses` and `lectures`.
2. `curriculum_nodes`.

كذلك فإن `lectures.curriculum_node_id` اختياري، وبالتالي يمكن إنشاء محاضرة لا ترتبط بعقدة منهج.

### Proposed Direction

اعتماد `curriculum_nodes` بوصفه الهيكل الأكاديمي الأساسي.

تُربط المحاضرات والموارد والواجبات والامتحانات بعقدة الدرس بطريقة واضحة.

يجب الاحتفاظ بالعلاقات القديمة أثناء الانتقال، وعدم حذف الكورسات أو المحاضرات الحالية قبل تحديد طريقة ترحيلها.

## 3.4 Assignments & Exams

| Requirement | Database | Backend | Frontend | Status |
|---|---|---|---|---|
| Assignment Creation | موجود | موجود جزئيًا | غير مكتمل | PARTIAL |
| Assignment Submission | موجود | موجود جزئيًا | غير مكتمل | PARTIAL |
| Multiple Submission Files | file_path واحد | غير ظاهر | غير ظاهر | REDESIGN |
| Late Submission Policy | غير موجود | غير موجود | غير موجود | MISSING |
| Submission Review | status and score | جزئي | غير مكتمل | PARTIAL |
| Result Approval | غير موجود | غير موجود | غير موجود | MISSING |
| Exam Questions | موجود | جزئي | غير مكتمل | PARTIAL |
| Objective Auto-Grading | بعض حقول التصحيح موجودة | غير مكتمل | غير مكتمل | PARTIAL |
| Essay Manual Grading | answer_text موجود | غير مكتمل | غير مكتمل | PARTIAL |
| One Attempt Rule | غير مضمون | غير مضمون | غير مضمون | REDESIGN |
| Exam Reopen History | غير موجود | غير موجود | غير موجود | MISSING |
| Exam Late Policy | غير موجود | غير موجود | غير موجود | MISSING |
| Exam Publishing Schedule | غير موجود | غير موجود | غير موجود | MISSING |

### Required Changes

- إضافة سياسة التأخير لكل نشاط.
- حفظ `is_late` ووقت التسليم وإعداد التأخير الذي كان مطبقًا وقت التسليم.
- فصل حالة التصحيح عن حالة اعتماد النتيجة.
- ضمان محاولة امتحان واحدة افتراضيًا.
- إضافة سجل إعادة فتح الامتحان.
- الاحتفاظ بالمحاولات والنتائج السابقة.
- دعم التصحيح الآلي واليدوي.
- عدم إظهار النتيجة قبل اعتماد المدرس.

## 3.5 Student Progress & Attendance

| Requirement | Database | Backend | Frontend | Status |
|---|---|---|---|---|
| Lesson Progress | student_lesson_progress | موجود | موجود | PARTIAL |
| Completed Lessons | موجود | موجود | موجود | PARTIAL |
| Watch Time Tracking | موجود | موجود | موجود | CONFLICT |
| Assignment Attendance | غير موجود | غير موجود | غير موجود | MISSING |
| Exam Attendance | غير موجود | غير موجود | غير موجود | MISSING |
| Attendance Summary | غير موجود | غير موجود | غير موجود | MISSING |
| Academic Progress Reports | محدود | محدود | محدود | PARTIAL |
| Missing Activities | غير موجود | غير موجود | غير موجود | MISSING |

### Critical Finding

المتطلبات المعتمدة لا تتطلب تتبع مدة مشاهدة الفيديو.

لكن النظام الحالي يحتوي على:

- `watched_seconds`
- `last_position_seconds`

كما أن Backend يقبلها ويحدّثها، وFrontend يعرض وقت المشاهدة المسجل.

يجب استبدال منطق التقدم بمنطق إكمال الدرس والأنشطة المطلوبة.

### Attendance Rules

- درس يحتوي على واجب فقط: تسليم الواجب يحسب حضورًا.
- درس يحتوي على واجب وامتحان: يلزم تسليم الاثنين.
- فتح النشاط دون تسليم لا يحسب حضورًا.
- التسليم المتأخر المقبول يحسب حضورًا.

## 3.6 Teacher Module

| Requirement | Database | Backend | Frontend | Status |
|---|---|---|---|---|
| Teacher Account | teachers | تسجيل منفصل غير مكتمل | غير ظاهر | PARTIAL |
| Teacher Dashboard | غير موجود | غير موجود | غير ظاهر | MISSING |
| Student Academic Profiles | بيانات متفرقة | استعلامات جزئية | غير مكتمل | PARTIAL |
| Student Progress Reports | محدود | محدود | غير مكتمل | PARTIAL |
| Assignment Review | جداول موجودة | غير مكتمل | غير مكتمل | PARTIAL |
| Exam Review | جداول موجودة | غير مكتمل | غير مكتمل | PARTIAL |
| Result Approval | غير موجود | غير موجود | غير موجود | MISSING |
| Teacher Notes | غير موجود | غير موجود | غير موجود | MISSING |
| Weekly Schedule | غير موجود | غير موجود | غير موجود | MISSING |
| Excel/PDF Reports | غير ظاهر | غير ظاهر | غير ظاهر | MISSING |

### Required Changes

إنشاء Teacher Module مستقل بصلاحيات مدرس محدودة.

يجب أن يستطيع المدرس إدارة المحتوى والأنشطة والتصحيح واعتماد النتائج ومتابعة الطلاب.

ولا يجوز له الوصول إلى وثائق الهوية أو إثباتات الدفع أو البيانات المالية والإدارية.

## 3.7 Admin Module

| Requirement | Database | Backend | Frontend | Status |
|---|---|---|---|---|
| Admin Account | غير موجود | Admin Key فقط | إدخال Admin Key | REDESIGN |
| Pending Registration List | موجود | موجود | موجود | EXISTS |
| Document Review | موجود | موجود | موجود | PARTIAL |
| Approve Registration | موجود | موجود | موجود | PARTIAL |
| Reject Registration | غير موجود | غير موجود | غير موجود | MISSING |
| Payment Management | غير موجود | غير موجود | غير موجود | MISSING |
| Student Search | غير مكتمل | غير مكتمل | غير مكتمل | MISSING |
| Student Administrative Profile | غير موجود | غير موجود | غير موجود | MISSING |
| Account Suspension | غير موجود | غير موجود | غير موجود | MISSING |
| Change Request Review | غير موجود | غير موجود | غير موجود | MISSING |
| Password Recovery Review | غير موجود | غير موجود | غير موجود | MISSING |
| System Settings | غير موجود | غير موجود | غير موجود | MISSING |
| Admin Dashboard Statistics | غير موجود | غير موجود | غير موجود | MISSING |
| Audit Logs | غير موجود | غير موجود | غير موجود | MISSING |

### Critical Finding

الـ Admin الحالي يعتمد على `x-admin-key`.

هذا لا يمثل نظام حسابات وصلاحيات مستقلًا، ولا يوفر سجلًا واضحًا لهوية الشخص الذي نفذ كل إجراء.

كما أن مسار `/admin` في الواجهة ليس محميًا بمصادقة إدارية مستقلة.

### Required Changes

- Admin Authentication.
- Role-Based Access Control.
- Admin Dashboard.
- Payment Management.
- Student Search and Profiles.
- Registration and Change