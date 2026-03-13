import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchAuthors,
  fetchByAuthor,
  fetchBlueprint,
  createBlueprint,
  updateBlueprint,
  deleteBlueprint,
} from '../features/blueprints/blueprintsSlice.js'
import BlueprintCanvas from '../components/BlueprintCanvas.jsx'
import BlueprintForm from '../components/BlueprintForm.jsx'
import { selectTop5Blueprints } from '../features/blueprints/selectors.js'

export default function BlueprintsPage() {
  const dispatch = useDispatch()
  const { byAuthor, current, status, error, authorStatus, authorError } = useSelector((s) => s.blueprints)
  // Selector memoizado: solo recalcula cuando byAuthor cambia
  const top5 = useSelector(selectTop5Blueprints)
  // Verificamos si el usuario está autenticado para mostrar u ocultar el formulario
  const isAuthenticated = !!localStorage.getItem('token')
  const [authorInput, setAuthorInput] = useState('')
  const [selectedAuthor, setSelectedAuthor] = useState('')
  const items = byAuthor[selectedAuthor] || []

  useEffect(() => {
    dispatch(fetchAuthors())
  }, [dispatch])

  const totalPoints = useMemo(
    () => items.reduce((acc, bp) => acc + (bp.points?.length || 0), 0),
    [items],
  )

  const getBlueprints = () => {
    if (!authorInput) return
    setSelectedAuthor(authorInput)
    dispatch(fetchByAuthor(authorInput))
  }

  const openBlueprint = (bp) => {
    dispatch(fetchBlueprint({ author: bp.author, name: bp.name }))
  }

  const handleCreate = (blueprint) => {
    dispatch(createBlueprint(blueprint))
  }

  // Elimina el blueprint y limpia la selección si era el activo
  const handleDelete = (bp) => {
    if (!window.confirm(`¿Eliminar "${bp.name}" de ${bp.author}?`)) return
    dispatch(deleteBlueprint({ author: bp.author, name: bp.name }))
  }

  // Actualiza los puntos del blueprint actualmente abierto en el canvas
  // El usuario edita los puntos en el BlueprintForm y los envía como "update"
  const handleUpdate = ({ author, name, points }) => {
    dispatch(updateBlueprint({ author, name, points }))
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: '1.1fr 1.4fr', gap: 24 }}>
      <section className="grid" style={{ gap: 16 }}>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Blueprints</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <input
              className="input"
              placeholder="Author"
              value={authorInput}
              onChange={(e) => setAuthorInput(e.target.value)}
            />
            <button className="btn primary" onClick={getBlueprints}>
              Get blueprints
            </button>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>
            {selectedAuthor ? `${selectedAuthor}'s blueprints:` : 'Results'}
          </h3>
          {/* Error al cargar autores (carga inicial) */}
          {status === 'failed' && (
            <div style={{ background: '#7f1d1d', borderRadius: 8, padding: '10px 14px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ flex: 1 }}>Error al cargar autores: {error}</span>
              <button className="btn" onClick={() => dispatch(fetchAuthors())}>Reintentar</button>
            </div>
          )}
          {/* Error al buscar blueprints de un autor */}
          {authorStatus === 'failed' && (
            <div style={{ background: '#7f1d1d', borderRadius: 8, padding: '10px 14px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ flex: 1 }}>No se encontraron blueprints para "{selectedAuthor}": {authorError}</span>
              <button className="btn" onClick={() => dispatch(fetchByAuthor(selectedAuthor))}>Reintentar</button>
            </div>
          )}
          {authorStatus === 'loading' && <p>Buscando blueprints...</p>}
          {status === 'loading' && <p>Cargando...</p>}
          {!items.length && authorStatus !== 'loading' && authorStatus !== 'failed' && status !== 'loading' && <p>Sin resultados.</p>}
          {!!items.length && (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '8px',
                        borderBottom: '1px solid #334155',
                      }}
                    >
                      Blueprint name
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '8px',
                        borderBottom: '1px solid #334155',
                      }}
                    >
                      Number of points
                    </th>
                    {/* Columna extra de acciones solo aparece si el usuario está autenticado */}
                    {isAuthenticated && <th style={{ padding: '8px', borderBottom: '1px solid #334155' }}>Acciones</th>}
                    <th style={{ padding: '8px', borderBottom: '1px solid #334155' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((bp) => (
                    <tr key={bp.name}>
                      <td style={{ padding: '8px', borderBottom: '1px solid #1f2937' }}>
                        {bp.name}
                      </td>
                      <td
                        style={{
                          padding: '8px',
                          textAlign: 'right',
                          borderBottom: '1px solid #1f2937',
                        }}
                      >
                        {bp.points?.length || 0}
                      </td>
                      {/* Botón Delete — solo visible si hay token */}
                      {isAuthenticated && (
                        <td style={{ padding: '8px', borderBottom: '1px solid #1f2937' }}>
                          <button
                            className="btn"
                            style={{ color: '#f87171' }}
                            onClick={() => handleDelete(bp)}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                      <td style={{ padding: '8px', borderBottom: '1px solid #1f2937' }}>
                        <button className="btn" onClick={() => openBlueprint(bp)}>
                          Open
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p style={{ marginTop: 12, fontWeight: 700 }}>Total user points: {totalPoints}</p>
        </div>
      </section>

      <section className="grid" style={{ gap: 16 }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Current blueprint: {current?.name || '—'}</h3>
          <BlueprintCanvas points={current?.points || []} />
        </div>
        {/* Top-5: selector memoizado, solo se recalcula cuando byAuthor cambia */}
        {top5.length > 0 && (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Top 5 blueprints por puntos</h3>
            <ol style={{ margin: 0, paddingLeft: 20 }}>
              {top5.map((bp) => (
                <li key={`${bp.author}-${bp.name}`} style={{ padding: '4px 0', color: '#cbd5e1' }}>
                  <strong>{bp.author}</strong> / {bp.name}
                  <span style={{ float: 'right', color: '#fbbf24' }}>{bp.points?.length || 0} pts</span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {/* Si hay un blueprint abierto: formulario de edición (PUT) */}
        {isAuthenticated && current && (
          <BlueprintForm
            key={`edit-${current.author}-${current.name}`}
            initialAuthor={current.author}
            initialName={current.name}
            initialPoints={JSON.stringify(current.points)}
            submitLabel="Actualizar blueprint"
            onSubmit={handleUpdate}
          />
        )}
        {/* Si no hay ninguno abierto: formulario de creación (POST) */}
        {isAuthenticated && !current && <BlueprintForm onSubmit={handleCreate} />}
        {!isAuthenticated && (
          <p style={{ color: '#94a3b8', textAlign: 'center' }}>
            Inicia sesión para crear o editar blueprints.
          </p>
        )}
      </section>
    </div>
  )
}
