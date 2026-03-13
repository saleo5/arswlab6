import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import PrivateRoute from '../src/components/PrivateRoute.jsx'

// Usamos MemoryRouter para simular navegación sin necesitar un navegador real.
// Con initialEntries controlamos la URL de inicio.

describe('PrivateRoute', () => {
  afterEach(() => {
    // Limpiamos el DOM entre tests para que no se mezclen los renders
    cleanup()
    localStorage.clear()
  })

  it('redirige a /login si no hay token', () => {
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <PrivateRoute>
                <p>Contenido secreto</p>
              </PrivateRoute>
            }
          />
          <Route path="/login" element={<p>Página de login</p>} />
        </Routes>
      </MemoryRouter>,
    )
    // Debe mostrar login, no el contenido protegido
    expect(screen.getByText('Página de login')).toBeInTheDocument()
    expect(screen.queryByText('Contenido secreto')).not.toBeInTheDocument()
  })

  it('muestra el contenido si hay token en localStorage', () => {
    localStorage.setItem('token', 'fake-jwt-token')
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <PrivateRoute>
                <p>Contenido secreto</p>
              </PrivateRoute>
            }
          />
          <Route path="/login" element={<p>Página de login</p>} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByText('Contenido secreto')).toBeInTheDocument()
    expect(screen.queryByText('Página de login')).not.toBeInTheDocument()
  })
})
