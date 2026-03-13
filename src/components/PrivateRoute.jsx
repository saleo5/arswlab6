import { Navigate } from 'react-router-dom'

// Componente guardia: si no hay token JWT en localStorage, redirige a /login
// Úsalo envolviendo cualquier <Route> que requiera autenticación:
//   <Route path="/ruta-protegida" element={<PrivateRoute><MiPagina /></PrivateRoute>} />
export default function PrivateRoute({ children }) {
  const token = localStorage.getItem('token')

  if (!token) {
    // replace evita que el usuario pueda volver atrás con el botón del navegador
    return <Navigate to="/login" replace />
  }

  return children
}
