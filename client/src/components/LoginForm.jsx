import React, { useState } from 'react'

export default function LoginForm({onSuccess}){
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [msg,setMsg]=useState(null)
  const submit = async e=>{
    e.preventDefault()
    setMsg(null)
    try{
      const res = await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password}), credentials: 'include'})
      if(!res.ok){
        const t = await res.text()
        setMsg(t)
        return
      }
      const data = await res.json()
      const token = data.token
      if (token) {
        // store with Bearer prefix
        localStorage.setItem('token', `Bearer ${token}`)
      }
      setMsg('تم تسجيل الدخول')
      if(onSuccess) onSuccess(token)
    }catch(err){
      setMsg('خطأ في الاتصال')
    }
  }
  return (
    <form onSubmit={submit} className="card auth-card">
      <h3>تسجيل دخول</h3>
      <label>البريد الإلكتروني</label>
      <input value={email} onChange={e=>setEmail(e.target.value)} required />
      <label>كلمة المرور</label>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
      <div style={{display:'flex',gap:8,marginTop:12}}>
        <button className="btn primary">دخول</button>
      </div>
      {msg && <p style={{marginTop:12,color:'#ffdcdc'}}>{msg}</p>}
    </form>
  )
}
