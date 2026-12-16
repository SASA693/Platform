export async function apiFetch(path, options = {}){
  let token = localStorage.getItem('token')
  const headers = options.headers ? {...options.headers} : {}
  if(token) headers['Authorization'] = token

  let res = await fetch(path, {...options, headers})

  // if access token expired, attempt refresh using HttpOnly cookie
  if(res.status === 401){
    try{
      const refresh = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' })
      if(refresh.ok){
        const d = await refresh.json()
        if(d.token){
          // store as Bearer token for subsequent requests
          localStorage.setItem('token', `Bearer ${d.token}`)
          token = `Bearer ${d.token}`
          headers['Authorization'] = token
          res = await fetch(path, {...options, headers})
        }
      } else {
        // refresh failed: clear stored token
        localStorage.removeItem('token')
        throw new Error('Unauthorized')
      }
    }catch(err){
      throw err
    }
  }

  if(!res.ok){
    const text = await res.text().catch(()=>null)
    const err = new Error(text || 'Network error')
    err.status = res.status
    throw err
  }

  const ct = res.headers.get('content-type') || ''
  if(ct.includes('application/json')) return res.json()
  return null
}
