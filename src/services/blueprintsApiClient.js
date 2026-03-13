import api from './apiClient.js'

// El backend usa /api/v1/blueprints — VITE_API_BASE_URL apunta a /api
// por eso los paths aquí empiezan con /v1/blueprints
const BASE = '/api/v1/blueprints'

// El backend envuelve todo en ApiResponse { code, message, data }
// por eso desempaquetamos .data antes de retornar

// Mismo interfaz que apimock.js pero consume la API REST real
const blueprintsApiClient = {
  async getAll() {
    const { data } = await api.get(BASE)
    return data.data   // desempaquetar ApiResponse
  },

  async getByAuthor(author) {
    const { data } = await api.get(`${BASE}/${encodeURIComponent(author)}`)
    return data.data   // desempaquetar ApiResponse
  },

  async getByAuthorAndName(author, name) {
    const { data } = await api.get(
      `${BASE}/${encodeURIComponent(author)}/${encodeURIComponent(name)}`,
    )
    return data.data   // desempaquetar ApiResponse
  },

  async create(blueprint) {
    const { data } = await api.post(BASE, blueprint)
    return data.data   // desempaquetar ApiResponse
  },

  // PUT /v1/blueprints/{author}/{name} — reemplaza los puntos del blueprint
  async update(author, name, points) {
    const { data } = await api.put(
      `${BASE}/${encodeURIComponent(author)}/${encodeURIComponent(name)}`,
      { author, name, points },
    )
    return data.data   // desempaquetar ApiResponse
  },

  // DELETE /v1/blueprints/{author}/{name} — elimina el blueprint
  async remove(author, name) {
    await api.delete(`${BASE}/${encodeURIComponent(author)}/${encodeURIComponent(name)}`)
  },
}

export default blueprintsApiClient
