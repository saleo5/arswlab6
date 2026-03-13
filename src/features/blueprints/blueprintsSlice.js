import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import blueprintsService from '../../services/blueprintsService.js'

export const fetchAuthors = createAsyncThunk('blueprints/fetchAuthors', async () => {
  const data = await blueprintsService.getAll()
  // Deriva la lista de autores únicos a partir de todos los blueprints
  const authors = [...new Set(data.map((bp) => bp.author))]
  return authors
})

export const fetchByAuthor = createAsyncThunk('blueprints/fetchByAuthor', async (author) => {
  const data = await blueprintsService.getByAuthor(author)
  return { author, items: data }
})

export const fetchBlueprint = createAsyncThunk(
  'blueprints/fetchBlueprint',
  async ({ author, name }) => {
    const data = await blueprintsService.getByAuthorAndName(author, name)
    return data
  },
)

export const createBlueprint = createAsyncThunk('blueprints/createBlueprint', async (payload) => {
  const data = await blueprintsService.create(payload)
  return data
})

// payload: { author, name, points }
export const updateBlueprint = createAsyncThunk(
  'blueprints/updateBlueprint',
  async ({ author, name, points }) => {
    await blueprintsService.update(author, name, points)
    // Usamos los datos enviados como fuente de verdad, ya que el backend
    // puede retornar 204 No Content o un formato sin ApiResponse wrapper
    return { author, name, points }
  },
)

// payload: { author, name }
export const deleteBlueprint = createAsyncThunk(
  'blueprints/deleteBlueprint',
  async ({ author, name }) => {
    await blueprintsService.remove(author, name)
    return { author, name } // retornamos los ids para que el reducer sepa qué borrar
  },
)

const slice = createSlice({
  name: 'blueprints',
  initialState: {
    authors: [],
    byAuthor: {},
    current: null,
    // Estado de la carga inicial de autores
    status: 'idle',
    error: null,
    // Estado independiente para la búsqueda por autor
    authorStatus: 'idle',  // 'idle' | 'loading' | 'succeeded' | 'failed'
    authorError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuthors.pending, (s) => {
        s.status = 'loading'
      })
      .addCase(fetchAuthors.fulfilled, (s, a) => {
        s.status = 'succeeded'
        s.authors = a.payload
      })
      .addCase(fetchAuthors.rejected, (s, a) => {
        s.status = 'failed'
        s.error = a.error.message
      })
      .addCase(fetchByAuthor.pending, (s) => {
        s.authorStatus = 'loading'
        s.authorError = null
      })
      .addCase(fetchByAuthor.fulfilled, (s, a) => {
        s.authorStatus = 'succeeded'
        s.byAuthor[a.payload.author] = a.payload.items
      })
      .addCase(fetchByAuthor.rejected, (s, a) => {
        s.authorStatus = 'failed'
        s.authorError = a.error.message
      })
      .addCase(fetchBlueprint.fulfilled, (s, a) => {
        s.current = a.payload
      })
      .addCase(createBlueprint.fulfilled, (s, a) => {
        const bp = a.payload
        if (s.byAuthor[bp.author]) s.byAuthor[bp.author].push(bp)
      })
      .addCase(updateBlueprint.fulfilled, (s, a) => {
        const updated = a.payload
        const list = s.byAuthor[updated.author]
        if (list) {
          // Reemplazamos el blueprint en la lista del autor
          const idx = list.findIndex((bp) => bp.name === updated.name)
          if (idx !== -1) list[idx] = updated
        }
        // Si era el blueprint activo en el canvas, lo actualizamos también
        if (s.current?.author === updated.author && s.current?.name === updated.name) {
          s.current = updated
        }
      })
      .addCase(deleteBlueprint.fulfilled, (s, a) => {
        const { author, name } = a.payload
        if (s.byAuthor[author]) {
          // Filtramos el blueprint eliminado de la lista
          s.byAuthor[author] = s.byAuthor[author].filter((bp) => bp.name !== name)
        }
        // Si era el activo, limpiamos el canvas
        if (s.current?.author === author && s.current?.name === name) {
          s.current = null
        }
      })
  },
})

export default slice.reducer
