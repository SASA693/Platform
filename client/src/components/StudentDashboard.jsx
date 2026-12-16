import React, { useEffect, useMemo, useState } from 'react'
import { apiFetch } from '../api'

const labels = {
  academic_year: 'السنة الدراسية',
  term: 'الترم',
  part: 'الجزء',
  unit: 'الوحدة',
  chapter: 'الفصل',
  lesson: 'الدرس'
}

function CurriculumNode({ node, progressByNode, onComplete, savingNode }) {
  const progress = progressByNode[node.node_id]
  const completed = progress?.status === 'COMPLETED'

  return (
    <li className={`curriculum-item curriculum-${node.node_type}`}>
      <div className="curriculum-item-heading">
        <div>
          <span className="curriculum-type">{labels[node.node_type] || node.node_type}</span>
          <strong>{node.title}</strong>
          {node.description && <p>{node.description}</p>}
        </div>
        {node.node_type === 'lesson' && (
          <div className="lesson-progress">
            {completed ? (
              <span className="completed-label">تم إكمال الدرس</span>
            ) : (
              <button className="btn outline" type="button" disabled={savingNode === node.node_id} onClick={() => onComplete(node, progress)}>
                {savingNode === node.node_id ? 'جاري الحفظ...' : 'تحديد كمكتمل'}
              </button>
            )}
          </div>
        )}
      </div>

      {node.node_type === 'lesson' && progress && (
        <small className="lesson-progress-detail">
          وقت المشاهدة المسجل: {Math.floor((progress.watched_seconds || 0) / 60)} دقيقة
        </small>
      )}

      {node.children?.length > 0 && (
        <ul className="curriculum-children">
          {node.children.map(child => (
            <CurriculumNode
              key={child.node_id}
              node={child}
              progressByNode={progressByNode}
              onComplete={onComplete}
              savingNode={savingNode}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function StudentDashboard() {
  const [courses, setCourses] = useState(null)
  const [curriculum, setCurriculum] = useState(null)
  const [progress, setProgress] = useState([])
  const [err, setErr] = useState(null)
  const [savingNode, setSavingNode] = useState(null)

  useEffect(() => {
    let mounted = true
    Promise.all([
      apiFetch('/api/student/courses'),
      apiFetch('/api/student/curriculum'),
      apiFetch('/api/student/progress')
    ])
      .then(([courseData, curriculumData, progressData]) => {
        if (!mounted) return
        setCourses(courseData)
        setCurriculum(curriculumData)
        setProgress(progressData)
      })
      .catch(error => {
        if (mounted) setErr(error.message || 'حدث خطأ أثناء تحميل بيانات الطالب')
      })

    return () => { mounted = false }
  }, [])

  const progressByNode = useMemo(
    () => Object.fromEntries(progress.map(item => [item.curriculum_node_id, item])),
    [progress]
  )

  async function markComplete(node, currentProgress) {
    setSavingNode(node.node_id)
    setErr(null)
    try {
      const saved = await apiFetch(`/api/student/progress/${node.node_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          watched_seconds: currentProgress?.watched_seconds || 0,
          last_position_seconds: currentProgress?.last_position_seconds || 0,
          completed: true
        })
      })
      setProgress(previous => [
        ...previous.filter(item => item.curriculum_node_id !== node.node_id),
        saved
      ])
    } catch (error) {
      setErr(error.message || 'تعذر حفظ تقدم الدرس')
    } finally {
      setSavingNode(null)
    }
  }

  if (err && courses === null) return <div><h3>خطأ</h3><p>{err}</p></div>
  if (courses === null || curriculum === null) return <div>جاري تحميل بيانات الطالب...</div>

  return (
    <div className="student-learning-dashboard" dir="rtl">
      {err && <p className="curriculum-message">{err}</p>}

      <section className="student-courses-section">
        <h3>الكورسات المسجلة</h3>
        {courses.length === 0 ? (
          <p>لا توجد كورسات مسجلة حاليًا.</p>
        ) : (
          <ul className="student-course-list">
            {courses.map(course => (
              <li key={course.course_id}>{course.course_name}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="student-curriculum-section">
        <h3>المنهج الدراسي</h3>
        {curriculum.length === 0 ? (
          <p>لم يتم نشر محتوى المنهج للصف الخاص بك حتى الآن.</p>
        ) : (
          <ul className="curriculum-tree">
            {curriculum.map(node => (
              <CurriculumNode
                key={node.node_id}
                node={node}
                progressByNode={progressByNode}
                onComplete={markComplete}
                savingNode={savingNode}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
