import React, { useEffect, useMemo, useState } from 'react'

const gradeTypes = {
  1: ['term', 'unit', 'lesson'],
  2: ['academic_year', 'part', 'chapter', 'lesson'],
  3: ['academic_year', 'unit', 'chapter', 'lesson']
}

const parentTypes = {
  term: null,
  academic_year: null,
  unit: 'term',
  lesson: 'unit',
  part: 'academic_year',
  chapter: 'part'
}

const gradeTwoParents = {
  academic_year: null,
  part: 'academic_year',
  chapter: 'part',
  lesson: 'chapter'
}

const gradeThreeParents = {
  academic_year: null,
  unit: 'academic_year',
  chapter: 'unit',
  lesson: 'chapter'
}

const labels = {
  academic_year: 'السنة الدراسية',
  term: 'الترم',
  part: 'الجزء',
  unit: 'الوحدة',
  chapter: 'الفصل',
  lesson: 'الدرس'
}

export default function CurriculumManager({ adminKey }) {
  const [gradeId, setGradeId] = useState('1')
  const [nodes, setNodes] = useState([])
  const [nodeType, setNodeType] = useState('term')
  const [parentId, setParentId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [sortOrder, setSortOrder] = useState('0')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const types = gradeTypes[gradeId] || []
  const rules = gradeId === '3' ? gradeThreeParents : gradeId === '2' ? gradeTwoParents : parentTypes
  const requiredParent = rules[nodeType]
  const parentOptions = useMemo(
    () => requiredParent
      ? nodes.filter(node => node.node_type === requiredParent)
      : [],
    [nodes, requiredParent]
  )

  async function loadNodes() {
    setLoading(true)
    setMessage('')
    try {
      const response = await fetch(`/api/admin/curriculum/${gradeId}`, {
        headers: { 'x-admin-key': adminKey }
      })
      if (!response.ok) throw new Error(await response.text())
      setNodes(await response.json())
    } catch (error) {
      setMessage(error.message || 'تعذر تحميل المنهج')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setNodeType(gradeId === '1' ? 'term' : 'academic_year')
    setParentId('')
  }, [gradeId])

  useEffect(() => {
    if (requiredParent && !parentOptions.some(node => String(node.node_id) === parentId))
      setParentId('')
  }, [requiredParent, parentOptions, parentId])

  useEffect(() => {
    if (adminKey) loadNodes()
  }, [gradeId, adminKey])

  async function createNode(event) {
    event.preventDefault()
    setMessage('')
    if (requiredParent && !parentId) {
      setMessage('اختر العنصر الأب أولًا')
      return
    }

    try {
      const response = await fetch('/api/admin/curriculum/nodes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey
        },
        body: JSON.stringify({
          grade_id: Number(gradeId),
          parent_node_id: parentId ? Number(parentId) : null,
          node_type: nodeType,
          title,
          description,
          sort_order: Number(sortOrder),
          is_published: false
        })
      })
      if (!response.ok) throw new Error(await response.text())
      setTitle('')
      setDescription('')
      setSortOrder('0')
      setMessage('تمت إضافة العنصر كمسودة. يمكنك نشره بعد مراجعة بياناته.')
      await loadNodes()
    } catch (error) {
      setMessage(error.message || 'تعذرت إضافة العنصر')
    }
  }

  async function togglePublish(node) {
    const nextState = !node.is_published
    try {
      const response = await fetch(`/api/admin/curriculum/nodes/${node.node_id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey
        },
        body: JSON.stringify({
          title: node.title,
          description: node.description,
          sort_order: node.sort_order,
          is_published: nextState
        })
      })
      if (!response.ok) throw new Error(await response.text())
      await loadNodes()
    } catch (error) {
      setMessage(error.message || 'تعذر تحديث حالة النشر')
    }
  }

  const nodeMap = new Map(nodes.map(node => [node.node_id, node]))

  return (
    <section className="curriculum-manager" dir="rtl">
      <div className="admin-list-header">
        <div>
          <h2>إدارة المناهج</h2>
          <p>أضف عناصر المنهج بالترتيب المناسب لكل صف، ثم انشرها للطلاب.</p>
        </div>
        <select value={gradeId} onChange={event => setGradeId(event.target.value)}>
          <option value="1">أولى ثانوي — العلوم المتكاملة</option>
          <option value="2">تانية ثانوي — الفيزياء</option>
          <option value="3">تالتة ثانوي — الفيزياء</option>
        </select>
      </div>

      <form className="curriculum-form" onSubmit={createNode}>
        <label>
          نوع العنصر
          <select value={nodeType} onChange={event => setNodeType(event.target.value)}>
            {types.map(type => <option key={type} value={type}>{labels[type]}</option>)}
          </select>
        </label>

        {requiredParent && (
          <label>
            العنصر الأب
            <select value={parentId} onChange={event => setParentId(event.target.value)} required>
              <option value="">اختر العنصر الأب</option>
              {parentOptions.map(node => (
                <option key={node.node_id} value={node.node_id}>
                  {node.title} {node.is_published ? '— منشور' : '— مسودة'}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          العنوان
          <input value={title} onChange={event => setTitle(event.target.value)} maxLength={200} required />
        </label>

        <label>
          الوصف (اختياري)
          <textarea value={description} onChange={event => setDescription(event.target.value)} rows={2} />
        </label>

        <label>
          الترتيب
          <input type="number" min="0" step="1" value={sortOrder} onChange={event => setSortOrder(event.target.value)} />
        </label>

        <button className="btn primary" type="submit">إضافة كمسودة</button>
      </form>

      {message && <p className="curriculum-message">{message}</p>}

      <div className="curriculum-node-list">
        <h3>عناصر المنهج</h3>
        {loading ? <p>جاري التحميل...</p> : nodes.length === 0 ? (
          <p>لا توجد عناصر لهذا الصف حتى الآن.</p>
        ) : (
          [...nodes]
            .sort((a, b) => a.sort_order - b.sort_order || a.node_id - b.node_id)
            .map(node => {
              const parent = nodeMap.get(node.parent_node_id)
              return (
                <div className="curriculum-node-row" key={node.node_id}>
                  <div>
                    <strong>{labels[node.node_type] || node.node_type}: {node.title}</strong>
                    {parent && <small>تابع لـ: {parent.title}</small>}
                    <small>{node.is_published ? 'منشور للطلاب' : 'مسودة'}</small>
                  </div>
                  <button className="btn outline" type="button" onClick={() => togglePublish(node)}>
                    {node.is_published ? 'إلغاء النشر' : 'نشر'}
                  </button>
                </div>
              )
            })
        )}
      </div>
    </section>
  )
}
