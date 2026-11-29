const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

//para obtener las rutas GET de backend
export async function apiGet(path){ 
    const res = await fetch(`${BASE}${path}`); 
    if(!res.ok) throw new Error('Error GET '+path); 
    return res.json(); 
} 

//Para obtener las rutas de POST de backend
export async function apiPost(path, body){ 
    const res = await fetch(`${BASE}${path}`, {
        method: 'POST', 
        headers: {'Content-Type':'application/json' },
        body: JSON.stringify(body) 
    }); 
    
    if(!res.ok) throw new Error('Error POST '+ path); 
    return res.json(); 
}

//Para obtener las rutas de PATH de backend
export async function apiPatch(path, body = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if(!res.ok) throw new Error('Error POST '+ path); 
    return res.json();
}

//Para obtener las rutas de DELETE de backend
export async function apiDelete(path, body = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method: "DELETE",
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if(!res.ok) throw new Error('Error POST '+ path); 
    return res.json();
}