// En Vitest v3, importamos los matchers manualmente para evitar el error
// "expect is not defined" que ocurre cuando jest-dom intenta llamar expect.extend() al cargar
import { expect } from 'vitest'
import * as matchers from '@testing-library/jest-dom/matchers'
expect.extend(matchers)

// ---- Canvas mock para jsdom ----
// Nota: jsdom SÍ define getContext pero retorna null, por eso siempre sobreescribimos
HTMLCanvasElement.prototype.getContext = () => {
    const noop = () => {}
    return {
      canvas: {},
      fillRect: noop,
      clearRect: noop,
      beginPath: noop,
      moveTo: noop,
      lineTo: noop,
      stroke: noop,
      arc: noop,
      fill: noop,
      strokeRect: noop,
      closePath: noop,
      save: noop,
      restore: noop,
      setTransform: noop,
      translate: noop,
      scale: noop,
      rotate: noop,
      transform: noop,
      drawImage: noop,
      fillText: noop,
      measureText: () => ({ width: 0 }),
      putImageData: noop,
      createLinearGradient: () => ({ addColorStop: noop }),
      createPattern: () => ({}),
      createRadialGradient: () => ({ addColorStop: noop }),
      getImageData: () => ({}),
      getLineDash: () => [],
      setLineDash: noop,
    }
}
