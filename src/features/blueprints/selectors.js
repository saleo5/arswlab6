import { createSelector } from '@reduxjs/toolkit'

// Selector base: extrae byAuthor del estado global
// Es el "input" del selector derivado
const selectByAuthor = (state) => state.blueprints.byAuthor

// Selector memoizado: deriva el top-5 de blueprints por número de puntos
// Solo se recalcula cuando byAuthor cambia — si no cambió, devuelve el cache
export const selectTop5Blueprints = createSelector(
  [selectByAuthor],
  (byAuthor) => {
    // Aplanamos todos los blueprints de todos los autores en un solo array
    const all = Object.values(byAuthor).flat()

    // Ordenamos de mayor a menor cantidad de puntos y tomamos los primeros 5
    return all
      .slice() // copiamos para no mutar el original
      .sort((a, b) => (b.points?.length || 0) - (a.points?.length || 0))
      .slice(0, 5)
  },
)
