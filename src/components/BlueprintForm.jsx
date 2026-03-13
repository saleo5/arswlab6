import { useState } from 'react'

// Props:
//   onSubmit(blueprint)     — callback con { author, name, points }
//   initialAuthor           — precarga el campo autor (modo edición)
//   initialName             — precarga el campo nombre (modo edición)
//   initialPoints           — precarga los puntos en JSON (modo edición)
//   submitLabel             — texto del botón (default: "Guardar")
export default function BlueprintForm({
  onSubmit,
  initialAuthor = '',
  initialName = '',
  initialPoints = '[{"x":10,"y":10},{"x":40,"y":60}]',
  submitLabel = 'Guardar',
}) {
  const [author, setAuthor] = useState(initialAuthor)
  const [name, setName] = useState(initialName)
  const [pointsJSON, setPointsJSON] = useState(initialPoints)

  // En modo edición, autor y nombre son de solo lectura (la identidad del blueprint no cambia)
  const isEditMode = !!initialAuthor && !!initialName

  const handle = (e) => {
    e.preventDefault()
    try {
      const points = JSON.parse(pointsJSON)
      onSubmit({ author, name, points })
    } catch (e) {
      alert('JSON de puntos inválido')
    }
  }

  return (
    <form onSubmit={handle} className="card">
      <h3 style={{ marginTop: 0 }}>{isEditMode ? `Editar: ${name}` : 'Crear Blueprint'}</h3>
      <div className="grid cols-2">
        <div>
          <label htmlFor="bp-author">Autor</label>
          <input
            id="bp-author"
            className="input"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="juan.perez"
            readOnly={isEditMode}
            style={isEditMode ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
          />
        </div>
        <div>
          <label htmlFor="bp-name">Nombre</label>
          <input
            id="bp-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="mi-dibujo"
            readOnly={isEditMode}
            style={isEditMode ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
          />
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <label htmlFor="bp-points">Puntos (JSON)</label>
        <textarea
          id="bp-points"
          className="input"
          rows="5"
          value={pointsJSON}
          onChange={(e) => setPointsJSON(e.target.value)}
        />
      </div>
      <div style={{ marginTop: 12 }}>
        <button className="btn primary">{submitLabel}</button>
      </div>
    </form>
  )
}
