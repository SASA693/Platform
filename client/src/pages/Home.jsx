import React from 'react'

export default function Home({onNavigate}){
  return (
    <>
      <h1>منصة تعليمية عصرية</h1>
      <p>الوصول للكورسات، المحاضرات، والواجبات بسهولة وسرعة.</p>
      <div className="actions">
        <button className="btn primary" onClick={()=>onNavigate('/courses')}>عرض الكورسات</button>
        <button className="btn outline" onClick={()=>onNavigate('/register')}>تسجيل طالب</button>
      </div>
    </>
  )
}
