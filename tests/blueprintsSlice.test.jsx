import { describe, it, expect } from 'vitest'
import reducer, {
  fetchAuthors,
  fetchByAuthor,
  fetchBlueprint,
  createBlueprint,
  updateBlueprint,
  deleteBlueprint,
} from '../src/features/blueprints/blueprintsSlice.js'

// El reducer es una función pura: dado un estado y una acción, retorna el nuevo estado.
// Podemos testear cada caso directamente sin necesidad de levantar el store ni la red.

describe('blueprints slice', () => {
  it('estado inicial correcto', () => {
    const state = reducer(undefined, { type: '@@INIT' })
    expect(state.authors).toEqual([])
    expect(state.byAuthor).toEqual({})
    expect(state.current).toBeNull()
    expect(state.status).toBe('idle')
  })

  it('fetchAuthors.pending → status loading', () => {
    const state = reducer(undefined, { type: fetchAuthors.pending.type })
    expect(state.status).toBe('loading')
  })

  it('fetchAuthors.fulfilled → guarda autores y status succeeded', () => {
    const state = reducer(undefined, {
      type: fetchAuthors.fulfilled.type,
      payload: ['johnconnor', 'saraconnor'],
    })
    expect(state.status).toBe('succeeded')
    expect(state.authors).toEqual(['johnconnor', 'saraconnor'])
  })

  it('fetchAuthors.rejected → status failed y guarda el mensaje de error', () => {
    const state = reducer(undefined, {
      type: fetchAuthors.rejected.type,
      error: { message: 'Network Error' },
    })
    expect(state.status).toBe('failed')
    expect(state.error).toBe('Network Error')
  })

  it('fetchByAuthor.fulfilled → guarda blueprints del autor', () => {
    const items = [{ author: 'johnconnor', name: 'house', points: [] }]
    const state = reducer(undefined, {
      type: fetchByAuthor.fulfilled.type,
      payload: { author: 'johnconnor', items },
    })
    expect(state.byAuthor['johnconnor']).toEqual(items)
  })

  it('fetchBlueprint.fulfilled → guarda el blueprint actual', () => {
    const bp = { author: 'johnconnor', name: 'house', points: [{ x: 10, y: 10 }] }
    const state = reducer(undefined, {
      type: fetchBlueprint.fulfilled.type,
      payload: bp,
    })
    expect(state.current).toEqual(bp)
  })

  it('createBlueprint.fulfilled → agrega el blueprint a la lista del autor si ya existe', () => {
    const existingItems = [{ author: 'john', name: 'house', points: [] }]
    const initial = reducer(undefined, {
      type: fetchByAuthor.fulfilled.type,
      payload: { author: 'john', items: existingItems },
    })
    const newBp = { author: 'john', name: 'car', points: [] }
    const final = reducer(initial, {
      type: createBlueprint.fulfilled.type,
      payload: newBp,
    })
    expect(final.byAuthor['john']).toHaveLength(2)
    expect(final.byAuthor['john'][1]).toEqual(newBp)
  })

  // ---- updateBlueprint ----

  it('updateBlueprint.fulfilled → reemplaza los puntos en byAuthor', () => {
    // Arrancamos con john/house cargado
    const initial = reducer(undefined, {
      type: fetchByAuthor.fulfilled.type,
      payload: { author: 'john', items: [{ author: 'john', name: 'house', points: [{ x: 0, y: 0 }] }] },
    })
    const updatedBp = { author: 'john', name: 'house', points: [{ x: 5, y: 5 }, { x: 10, y: 10 }] }
    const final = reducer(initial, {
      type: updateBlueprint.fulfilled.type,
      payload: updatedBp,
    })
    // Los puntos deben haberse reemplazado en la lista
    expect(final.byAuthor['john'][0].points).toEqual([{ x: 5, y: 5 }, { x: 10, y: 10 }])
  })

  it('updateBlueprint.fulfilled → también actualiza current si es el blueprint activo', () => {
    // Simulamos que john/house está abierto en el canvas
    const withCurrent = reducer(undefined, {
      type: fetchBlueprint.fulfilled.type,
      payload: { author: 'john', name: 'house', points: [{ x: 0, y: 0 }] },
    })
    const updatedBp = { author: 'john', name: 'house', points: [{ x: 99, y: 99 }] }
    const final = reducer(withCurrent, {
      type: updateBlueprint.fulfilled.type,
      payload: updatedBp,
    })
    // current debe reflejar los nuevos puntos
    expect(final.current.points).toEqual([{ x: 99, y: 99 }])
  })

  it('updateBlueprint.fulfilled → NO toca current si es un blueprint diferente', () => {
    // current es john/garage, actualizamos john/house
    const withCurrent = reducer(undefined, {
      type: fetchBlueprint.fulfilled.type,
      payload: { author: 'john', name: 'garage', points: [{ x: 1, y: 1 }] },
    })
    const updatedBp = { author: 'john', name: 'house', points: [{ x: 99, y: 99 }] }
    const final = reducer(withCurrent, {
      type: updateBlueprint.fulfilled.type,
      payload: updatedBp,
    })
    // current no debe cambiar
    expect(final.current.name).toBe('garage')
    expect(final.current.points).toEqual([{ x: 1, y: 1 }])
  })

  // ---- deleteBlueprint ----

  it('deleteBlueprint.fulfilled → elimina el blueprint de byAuthor', () => {
    const items = [
      { author: 'john', name: 'house', points: [] },
      { author: 'john', name: 'garage', points: [] },
    ]
    const initial = reducer(undefined, {
      type: fetchByAuthor.fulfilled.type,
      payload: { author: 'john', items },
    })
    const final = reducer(initial, {
      type: deleteBlueprint.fulfilled.type,
      payload: { author: 'john', name: 'house' },
    })
    // Solo debe quedar garage
    expect(final.byAuthor['john']).toHaveLength(1)
    expect(final.byAuthor['john'][0].name).toBe('garage')
  })

  it('deleteBlueprint.fulfilled → limpia current si era el blueprint eliminado', () => {
    // Cargamos john/house como current
    const withCurrent = reducer(undefined, {
      type: fetchBlueprint.fulfilled.type,
      payload: { author: 'john', name: 'house', points: [] },
    })
    const final = reducer(withCurrent, {
      type: deleteBlueprint.fulfilled.type,
      payload: { author: 'john', name: 'house' },
    })
    // current debe quedar en null
    expect(final.current).toBeNull()
  })

  it('deleteBlueprint.fulfilled → NO limpia current si se elimina otro blueprint', () => {
    // current es john/garage, eliminamos john/house
    const withCurrent = reducer(undefined, {
      type: fetchBlueprint.fulfilled.type,
      payload: { author: 'john', name: 'garage', points: [] },
    })
    const final = reducer(withCurrent, {
      type: deleteBlueprint.fulfilled.type,
      payload: { author: 'john', name: 'house' },
    })
    // current debe seguir siendo garage
    expect(final.current.name).toBe('garage')
  })

  // ---- fetchByAuthor loading/error ----

  it('fetchByAuthor.pending → authorStatus loading', () => {
    const state = reducer(undefined, { type: fetchByAuthor.pending.type })
    expect(state.authorStatus).toBe('loading')
    expect(state.authorError).toBeNull()
  })

  it('fetchByAuthor.rejected → authorStatus failed con mensaje', () => {
    const state = reducer(undefined, {
      type: fetchByAuthor.rejected.type,
      error: { message: 'Not found' },
    })
    expect(state.authorStatus).toBe('failed')
    expect(state.authorError).toBe('Not found')
  })
})
