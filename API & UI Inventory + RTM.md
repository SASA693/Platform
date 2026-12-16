# API & UI Inventory + RTM
## منصة محمد الإسكندراني – V1

**Version:** 1.0 – Draft  
**Repository:** SASA693/EduPortal  
**Branch:** feature/curriculum-progress  
**Reviewed Commit:** 612c2ee46aeda646b51083ed267833937a0addbd

---

# 1. Backend API Inventory

## 1.1 Authentication APIs

Base Path: `/api/auth`

| Method | Endpoint | Purpose | Current Status |
|---|---|---|---|
| POST | `/register` | تسجيل طالب جديد ورفع وثيقة | Partial |
| POST | `/login` | تسجيل الدخول | Partial |
| POST | `/refresh` | تجديد Access Token | Partial |
| POST | `/logout` | تسجيل الخروج | Partial |

### Missing APIs

- Email verification.
- Resend verification email.
- Registration status.
- Rejected registration resubmission.
- Change password.
- Forgot password request.
- Recovery review.
- Email update.
- Phone update.
- Student profile update.
- Change requests.

## 1.2 Admin APIs

Base Path: `/api/admin`

| Method | Endpoint | Purpose | Current Status |
|---|---|---|---|
| GET | `/pending-students` | عرض الطلاب المنتظرين | Exists |
| GET | `/document/:id` | عرض وثيقة الطالب | Partial |
| POST | `/approve/:id` | الموافقة على الطالب | Partial |
| GET | `/curriculum/:gradeId` | عرض منهج الصف | Exists |
| POST | `/curriculum/nodes` | إنشاء عنصر منهج | Exists |
| PATCH | `/curriculum/nodes/:nodeId` | تعديل ونشر عنصر منهج | Partial |

### Missing APIs

- Reject registration.
- Registration review history.
- Payment requests.
- Payment approval/rejection.
- Subscription management.
- Student search.
- Student administrative profile.
- Suspend/reactivate account.
- Change request review.
- Recovery request review.
- System settings.
- Admin dashboard statistics.
- Login attempts.
- Audit logs.
- Exam reopen.
- Teacher account management.

## 1.3 Student APIs

Base Path: `/api/student`

| Method | Endpoint | Purpose | Current Status |
|---|---|---|---|
| GET | `/courses` | كورسات الطالب | Partial |
| GET | `/subjects` | مواد الطالب | Partial |
| GET | `/curriculum` | المنهج المنشور | Partial |
| GET | `/progress` | تقدم الطالب | Partial |
| PUT | `/progress/:nodeId` | حفظ تقدم الدرس | Conflicts with requirements |
| GET | `/lectures/:courseId` | محاضرات الكورس | Partial |
| GET | `/assignments/:lectureId` | واجبات المحاضرة | Partial |
| GET | `/exams/:lectureId` | امتحانات المحاضرة | Partial |

### Missing APIs

- Student profile.
- Subscription status.
- Payment history.
- Create payment request.
- Upload payment proof.
- Assignment submission.
- Exam start.
- Exam answer submission.
- Exam final submission.
- View approved results.
- Attendance summary.
- Teacher notes.
- Student change requests.
- Student activity history.

## 1.4 Courses APIs

Base Path: `/api/courses`

| Method | Endpoint | Purpose | Current Status |
|---|---|---|---|
| POST | `/add-course` | إنشاء كورس | Partial |
| GET | `/:grade` | عرض كورسات صف | Exists |
| POST | `/add-lecture` | إضافة محاضرة | Partial |
| GET | `/lectures/:courseId` | عرض محاضرات | Exists |
| POST | `/add-assignment` | إضافة واجب | Partial |
| GET | `/assignments/:lectureId` | عرض الواجبات | Exists |
| POST | `/add-exam` | إضافة امتحان | Partial |
| GET | `/exams/:lectureId` | عرض الامتحانات | Exists |

### Important Notes

- هذه المسارات تستخدم Admin Key في العمليات الإدارية.
- لا يوجد فصل واضح بين صلاحيات المدرس والإدارة.
- لا توجد APIs كاملة لإنشاء الأسئلة والاختيارات وإدارة التصحيح.
- بعض عمليات القراءة محمية بمفتاح الإدارة رغم أنها قد تكون وظائف مدرسية.
- لا يوجد تحقق واضح من الاشتراك الفعال قبل إتاحة محتوى الطالب.

---

# 2. Frontend UI Inventory

## 2.1 Public Pages

| Page | File | Existing Features | Missing Features |
|---|---|---|---|
| Home | `pages/Home.jsx` | صفحة رئيسية وروابط تنقل | محتوى المنصة النهائي |
| Login | `components/LoginForm.jsx` | بريد وكلمة مرور | Forgot Password وحالات الحساب |
| Register | `components/RegisterForm.jsx` | بيانات الطالب والوثيقة | اختيار نوع الوثيقة والتحقق من البريد |

## 2.2 Student Pages

| Page | File | Existing Features | Missing Features |
|---|---|---|---|
| Student Dashboard | `components/StudentDashboard.jsx` | المواد والمنهج والتقدم | الاشتراك والمدفوعات والأنشطة والنتائج |
| Dashboard Wrapper | `pages/DashboardPage.jsx` | عرض لوحة الطالب | تنظيم أقسام الطالب |
| Protected Route | `components/ProtectedRoute.jsx` | فحص وجود Token | التحقق من حالة الحساب والاشتراك والصلاحية |

### Student UI Gaps

- لا توجد صفحة حالة الحساب.
- لا توجد صفحة اشتراك.
- لا توجد صفحة دفع وإثبات تحويل.
- لا توجد صفحة تسليم واجب.
- لا توجد واجهة أداء امتحان.
- لا توجد صفحة نتائج معتمدة.
- لا توجد واجهة حضور وتقارير.
- لا توجد صفحة ملاحظات المدرس.
- لا توجد واجهة طلبات تغيير البيانات.
- لا توجد واجهة استعادة الحساب.

## 2.3 Admin Pages

| Page | File | Existing Features | Missing Features |
|---|---|---|---|
| Admin Dashboard | `components/AdminDashboard.jsx` | قائمة الطلاب المنتظرين والموافقة وعرض الوثيقة | الرفض والبحث والدفع والاشتراكات والتقارير |
| Curriculum Manager | `components/CurriculumManager.jsx` | إضافة عناصر المنهج ونشرها | الأرشفة والموارد والجدولة والواجبات والامتحانات |

### Admin UI Gaps

يحتاج Admin Dashboard إلى أقسام مستقلة:

1. Overview.
2. Student Registrations.
3. Student Management.
4. Identity Documents.
5. Payment Requests.
6. Subscriptions.
7. Student Requests.
8. Password Recovery.
9. System Settings.
10. Login Attempts.
11. Audit Logs.

## 2.4 Teacher UI

**الحالة الحالية:** لا توجد واجهة مدرس مستقلة واضحة.

المطلوب إنشاء Teacher Dashboard تشمل:

- إدارة المنهج.
- إدارة المحاضرات والموارد.
- إدارة الواجبات والامتحانات.
- مراجعة التسليمات.
- تصحيح واعتماد النتائج.
- متابعة الطلاب.
- الحضور والتقدم.
- ملاحظات الطلاب.
- الجدول الأسبوعي.
- تقارير Excel/PDF.

يجب نقل الوظائف الأكاديمية من الإدارة إلى المدرس مع الاحتفاظ بسلطات Admin الإدارية.

---

# 3. Frontend and Backend Integration Findings

## 3.1 Student Dashboard Variable Mismatch

**File:** `client/src/components/StudentDashboard.jsx`

الواجهة تحمل بيانات المواد في `subjects`، لكنها تستخدم `courses.map`.

هذا خطأ برمجي يجب إصلاحه قبل اختبار لوحة الطالب.

كذلك فإن بيانات `/subjects` تحتوي على `subject_id` و`subject_name`، وليست بنية `course_id` و`course_name`.

## 3.2 Student Routes Syntax Issue

**File:** `backend/routes/student.routes.js`

تم رصد تسلسل حرفي `\n` بين تعريف مساري `/courses` و`/subjects` بدل فاصل سطر فعلي.

إذا كان هذا هو المحتوى الموجود في الملف، فسيسبب Syntax Error عند تحميل Router.

يجب إصلاحه والتحقق من تشغيل Backend.

## 3.3 Authentication

- Access Token مدته 15 دقيقة.
- Refresh Token مدته 7 أيام.
- Refresh Token يستخدم HttpOnly Cookie.
- Access Token محفوظ في Local Storage.
- لا يوجد Refresh Token Rotation أو آلية إبطال موثقة.
- تسجيل الدخول لا يدعم حالات الحساب الجديدة.

## 3.4 Authorization

- ProtectedRoute يفحص وجود Token فقط.
- لا يتحقق من صلاحيات Role.
- Admin Dashboard غير محمية بمسار مصادقة مستقل.
- API الخاص بالإدارة يعتمد على Admin Key.
- Student API يعتمد على JWT دون Subscription Guard ظاهر.

## 3.5 Content Management

- إدارة المنهج موجودة جزئيًا.
- إضافة الكورسات والمحاضرات والواجبات والامتحانات موجودة في Backend.
- لا توجد واجهة مكتملة لرفع ملفات PDF والموارد التعليمية.
- لا توجد إدارة محتوى متكاملة مرتبطة بجدول نشر.

---

# 4. Requirements Traceability Matrix – RTM

| Requirement Group | Database | API | UI | Overall |
|---|---|---|---|---|
| Authentication | Partial | Partial | Partial | Partial |
| Email Verification | Missing | Missing | Missing | Missing |
| Registration Review | Partial | Partial | Partial | Partial |
| Account States | Redesign | Redesign | Missing | Missing |
| Identity Documents | Redesign | Partial | Partial | Partial |
| Payment Requests | Missing | Missing | Missing | Missing |
| Subscriptions | Missing | Missing | Missing | Missing |
| Curriculum | Exists | Partial | Partial | Partial |
| Lesson Resources | Missing | Missing | Missing | Missing |
| Assignments | Partial | Partial | Missing | Partial |
| Exams | Partial | Partial | Missing | Partial |
| Grading | Partial | Missing | Missing | Missing |
| Result Approval | Missing | Missing | Missing | Missing |
| Attendance | Missing | Missing | Missing | Missing |
| Student Progress | Partial | Partial | Partial | Partial |
| Teacher Dashboard | Missing | Missing | Missing | Missing |
| Admin Dashboard | Partial | Partial | Partial | Partial |
| Change Requests | Missing | Missing | Missing | Missing |
| Password Recovery | Missing | Missing | Missing | Missing |
| Audit Logs | Missing | Missing | Missing | Missing |
| Reports | Missing | Missing | Missing | Missing |
| Security/RBAC | Redesign | Redesign | Redesign | Redesign |

---

# 5. Repository-Level Findings

تمت مراجعة شجرة الملفات للفرع الحالي.

## 5.1 Repository Structure

- Backend Controllers and Routes.
- Middleware.
- Database Migration.
- React Components and Pages.
- API Helper.
- Vite Configuration.
- CSS.
- Package Manifests.

## 5.2 Repository Hygiene

ظهرت ملفات `node_modules` داخل Git Repository، كما ظهر ملف `backend/.env` ضمن الملفات المتتبعة.

هذه مشكلة مهمة:

- لا ينبغي حفظ `node_modules` في Git.
- لا ينبغي نشر ملف `.env`.
- يجب الاحتفاظ بـ `.env.example` دون أسرار.
- يجب مراجعة الأسرار التي ربما نُشرت وتدوير كلمات المرور والمفاتيح إذا كانت حقيقية.
- إزالة ملف `.env` من النسخة الحالية وحدها لا تكفي إذا كانت أسراره موجودة في Git History.

لم يتم فتح أو عرض محتويات ملف `.env` في هذا التقرير.

---

# 6. UI Design Preservation

الواجهة الحالية تستخدم:

- Dark Theme.
- درجات Navy وSlate.
- Purple Accent.
- Cyan Gradient.
- Rounded Cards.
- RTL Arabic Layout.

التوصية:

**الحفاظ على الهوية البصرية الحالية.**

التطوير سيكون بإضافة صفحات ومكونات جديدة بنفس Design System، وليس إعادة تصميم المنصة.

---

# 7. Consolidated Defect List

| ID | Defect | Severity | Required Action |
|---|---|---|---|
| DEF-001 | Student Dashboard uses wrong array | High | Fix subjects rendering |
| DEF-002 | Student route literal escape sequence | Critical | Fix syntax and verify startup |
| DEF-003 | No subscription guard | Critical | Add server-side authorization |
| DEF-004 | Admin Key instead of RBAC | Critical | Implement Admin authentication |
| DEF-005 | Watch-time tracking | Medium | Replace with activity-based progress |
| DEF-006 | No email verification | High | Add verification workflow |
| DEF-007 | Approval and subscription mixed | Critical | Separate state machines |
| DEF-008 | No payment workflow | Critical | Implement payment module |
| DEF-009 | No result approval | High | Add grading approval workflow |
| DEF-010 | No exam reopen history | High | Add reopen audit |
| DEF-011 | No teacher dashboard | High | Build teacher interface |
| DEF-012 | `.env` tracked by Git | Critical | Rotate secrets and clean repository |
| DEF-013 | `node_modules` tracked by Git | Medium | Add ignore rules and remove tracked dependencies |

---

# 8. Updated Implementation Priority

| Priority | Work |
|---|---|
| P0 | Protect credentials and repository |
| P0 | Fix backend syntax and startup |
| P0 | Fix student dashboard rendering |
| P1 | Authentication and RBAC |
| P1 | Account states and registration workflow |
| P1 | Subscription authorization |
| P1 | Payment and subscription modules |
| P2 | Curriculum and content |
| P2 | Assignments and exams |
| P2 | Grading and result approval |
| P3 | Attendance and progress |
| P3 | Teacher Dashboard |
| P3 | Admin Dashboard |
| P4 | Reports, audit, recovery and final testing |

---

# 9. Review Scope and Limitations

هذه المراجعة تغطي الملفات الأساسية التي تم جلبها من الفرع المحدد، وليست تدقيقًا شاملًا لكل سطر في المشروع.

لم يتم تشغيل المشروع أو تنفيذ اختبارات Build أو Integration Tests في هذه المرحلة.

كما أن بعض وظائف قاعدة البيانات لا يمكن إثبات سلوكها الكامل من Schema وحده.

لذلك تظل الحالات التي لم يتم التحقق منها عمليًا مصنفة على أنها Partial أو Not Verified، وليست مضمونة العمل.

---

# 10. Conclusion

أصبح لدينا الآن:

1. Gap Analysis.
2. Database Schema Review.
3. API Inventory.
4. UI Inventory.
5. Requirements Traceability Matrix.
6. Technical Defect List.
7. Implementation Priority.

**القرار المقترح:** الاستمرار في المشروع الحالي مع Refactoring منظم، وليس إعادة البناء من الصفر.

**Document Status: DRAFT – Pending Final Architecture, ERD and Migration Approval.**
