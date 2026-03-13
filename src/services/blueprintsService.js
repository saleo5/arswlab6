import apimock from './apimock.js'
import blueprintsApiClient from './blueprintsApiClient.js'

// Cambia entre mock y API real con una sola variable en .env:
//   VITE_USE_MOCK=true  → usa datos en memoria (no necesita backend)
//   VITE_USE_MOCK=false → llama al API REST real
const useMock = import.meta.env.VITE_USE_MOCK === 'true'

const blueprintsService = useMock ? apimock : blueprintsApiClient

export default blueprintsService
