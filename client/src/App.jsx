
import React, { useState, useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'
import StudentDashboard from './components/StudentDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import DashboardPage from './pages/DashboardPage'
import AdminDashboard from './components/AdminDashboard'

export default function App(){
  const [userToken,setUserToken]=useState(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(()=>{
    const t = localStorage.getItem('token')
    if(t) setUserToken(t)
  },[])

  useEffect(() => {
    document.title = location.pathname === '/admin'
      ? 'EduPortal — واجهة الأدمن'
      : 'EduPortal — واجهة الطالب'
  }, [location.pathname])

  return (
    <div className="app">
      <header className="header">
        <div className="logo">EduPortal</div>
        <nav>
          <button className="btn ghost" onClick={()=>navigate('/')}>الرئيسية</button>
          <button className="btn" onClick={()=>navigate('/login')}>تسجيل دخول</button>
          <button className="btn" onClick={() => navigate('/admin')}>الأدمن</button>
          {userToken && <button className="btn" onClick={()=>{ fetch('/api/auth/logout',{method:'POST',credentials:'include'}); localStorage.removeItem('token'); setUserToken(null); navigate('/') }}>خروج</button>}
        </nav>
      </header>

      <main className="hero">
        <div className="hero-card">
          <Routes>
            <Route path="/" element={<Home onNavigate={p=>navigate(p)} />} />
            <Route path="/login" element={<LoginForm onSuccess={token=>{ setUserToken(token); navigate('/dashboard') }} />} />
            <Route path="/register" element={<RegisterForm/>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage/></ProtectedRoute>} />
            <Route path="/courses" element={<div><h3>قريبا</h3><p>واجهة عرض الكورسات ستظهر هنا</p></div>} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </div>
        <div className="hero-illustration" aria-hidden>
          <div className="pill" />
        </div>
      </main>

      <footer className="footer">© {new Date().getFullYear()} EduPortal</footer>
    </div>
  )
}
