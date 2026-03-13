// Datos de prueba en memoria — espejo exacto de InMemoryBlueprintPersistence.java del backend
const MOCK_DATA = [
  {
    author: 'john',
    name: 'house',
    points: [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ],
  },
  {
    author: 'john',
    name: 'garage',
    points: [
      { x: 5, y: 5 },
      { x: 15, y: 5 },
      { x: 15, y: 15 },
    ],
  },
  {
    author: 'jane',
    name: 'garden',
    points: [
      { x: 2, y: 2 },
      { x: 3, y: 4 },
      { x: 6, y: 7 },
    ],
  },
]

// Simula retardo de red para que se comporte igual que la API real
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

const apimock = {
  // Retorna todos los blueprints
  async getAll() {
    await delay()
    return [...MOCK_DATA]
  },

  // Retorna los blueprints de un autor específico
  async getByAuthor(author) {
    await delay()
    return MOCK_DATA.filter((bp) => bp.author === author)
  },

  // Retorna un blueprint específico por autor y nombre
  async getByAuthorAndName(author, name) {
    await delay()
    const bp = MOCK_DATA.find((bp) => bp.author === author && bp.name === name)
    if (!bp) throw new Error(`Blueprint ${author}/${name} no encontrado`)
    return { ...bp }
  },

  // Crea un nuevo blueprint (solo en memoria, se pierde al recargar)
  async create(blueprint) {
    await delay()
    const newBp = { ...blueprint }
    MOCK_DATA.push(newBp)
    return newBp
  },

  // Reemplaza los puntos de un blueprint existente
  async update(author, name, points) {
    await delay()
    const bp = MOCK_DATA.find((bp) => bp.author === author && bp.name === name)
    if (!bp) throw new Error(`Blueprint ${author}/${name} no encontrado`)
    bp.points = points
    return { ...bp }
  },

  // Elimina un blueprint del array en memoria
  async remove(author, name) {
    await delay()
    const idx = MOCK_DATA.findIndex((bp) => bp.author === author && bp.name === name)
    if (idx === -1) throw new Error(`Blueprint ${author}/${name} no encontrado`)
    MOCK_DATA.splice(idx, 1)
  },
}

export default apimock
