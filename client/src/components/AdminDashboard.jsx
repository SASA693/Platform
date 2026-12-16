
import React, { useState } from 'react'
import CurriculumManager from './CurriculumManager'

export default function AdminDashboard() {
  const [adminKey, setAdminKey] = useState('')
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [connected, setConnected] = useState(false)

  const headers = {
    'x-admin-key': adminKey
  }

  async function loadStudents() {
    if (!adminKey.trim()) {
      setError('اكتب مفتاح الأدمن أولاً')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/pending-students', { headers })
      if (!res.ok) throw new Error(await res.text())

      const data = await res.json()
      setStudents(data)
      setConnected(true)
    } catch (err) {
      setConnected(false)
      setError('فشل الاتصال: تأكد من Admin Key')
    } finally {
      setLoading(false)
    }
  }

  async function approveStudent(id) {
    if (!window.confirm('هل أنت متأكد من الموافقة على هذا الطالب؟')) return

    try {
      const res = await fetch(`/api/admin/approve/${id}`, {
        method: 'POST',
        headers
      })

      if (!res.ok) throw new Error(await res.text())

      alert('تم تفعيل حساب الطالب بنجاح')
      await loadStudents()
    } catch (err) {
      alert('حدث خطأ أثناء تفعيل الحساب')
    }
  }

  async function viewDocument(id) {
    try {
      const res = await fetch(`/api/admin/document/${id}`, { headers })
      if (!res.ok) throw new Error()

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noopener'
      link.click()

      setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch {
      alert('تعذر فتح وثيقة الطالب')
    }
  }

  return (
    <div className="admin-dashboard" dir="rtl">
      <h1>لوحة تحكم الأدمن</h1>
      <p>إدارة طلبات تسجيل الطلاب</p>

      <div className="admin-key-box">
        <label>Admin Key</label>
        <input
          type="password"
          value={adminKey}
          onChange={e => setAdminKey(e.target.value)}
          placeholder="أدخل مفتاح الأدمن"
        />
        <button className="btn primary" onClick={loadStudents}>
          دخول وعرض الطلبات
        </button>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {connected && (
        <section className="admin-list">
          <div className="admin-list-header">
            <h2>طلبات الانتظار</h2>
            <button className="btn outline" onClick={loadStudents}>
              تحديث
            </button>
          </div>

          {loading ? (
            <p>جاري التحميل...</p>
          ) : students.length === 0 ? (
            <p>لا توجد طلبات انتظار حاليًا.</p>
          ) : (
            students.map(student => (
              <div className="student-card" key={student.student_id}>
                <h3>{student.student_name}</h3>
                <p>البريد: {student.email}</p>
                <p>الصف: {student.grade}</p>
                <p>الهاتف: {student.phone || 'غير متوفر'}</p>
                <p>هاتف ولي الأمر: {student.parent_phone || 'غير متوفر'}</p>

                <div className="student-actions">
                  <button
                    className="btn outline"
                    onClick={() => viewDocument(student.student_id)}
                  >
                    عرض الوثيقة
                  </button>

                  <button
                    className="btn primary"
                    onClick={() => approveStudent(student.student_id)}
                  >
                    الموافقة على الطالب
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {connected && <CurriculumManager adminKey={adminKey} />}
    </div>
  )
}
