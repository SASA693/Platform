import React, { useState } from 'react'

export default function RegisterForm(){
  const [form,setForm]=useState({student_name:'',email:'',password:'',grade:'',phone:'',parent_phone:''})
  const [file,setFile]=useState(null)
  const [msg,setMsg]=useState(null)

  const onChange = e=> setForm({...form,[e.target.name]:e.target.value})

  const submit = async e=>{
    e.preventDefault()
    setMsg(null)
    try{
      const fd = new FormData()
      Object.keys(form).forEach(k=>fd.append(k,form[k]))
      if(file) fd.append('document', file)
      const res = await fetch('/api/auth/register',{method:'POST',body:fd})
      if(!res.ok){
        const t = await res.text()
        setMsg(t)
        return
      }
      const data = await res.json()
      setMsg(data.message || 'تم التسجيل')
    }catch(err){
      setMsg('خطأ في الاتصال')
    }
  }

  return (
    <form onSubmit={submit} className="card auth-card">
      <h3>تسجيل طالب</h3>
      <input name="student_name" placeholder="اسم الطالب" value={form.student_name} onChange={onChange} required />
      <input name="email" placeholder="البريد الإلكتروني" value={form.email} onChange={onChange} required />
      <input name="password" type="password" placeholder="كلمة المرور" value={form.password} onChange={onChange} required />
      <select name="grade" value={form.grade} onChange={onChange} required>
        <option value="">اختر الصف</option>
        <option>اولى ثانوي</option>
        <option>تانية ثانوي</option>
        <option>تالتة ثانوي</option>
      </select>
      <input name="phone" placeholder="هاتف الطالب" value={form.phone} onChange={onChange} />
      <input name="parent_phone" placeholder="هاتف ولي الأمر" value={form.parent_phone} onChange={onChange} />
      <label style={{marginTop:8}}>رفع وثيقة (صورة/ملف)</label>
      <input type="file" accept="image/*,.pdf" required onChange={e=>setFile(e.target.files[0])} />
      <div style={{display:'flex',gap:8,marginTop:12}}>
        <button className="btn primary">سجّل</button>
      </div>
      {msg && <p style={{marginTop:12,color:'#ffdcdc'}}>{msg}</p>}
    </form>
  )
}
