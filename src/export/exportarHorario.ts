async function prepararCaptura(
  nodo: HTMLElement,
  toPng: (
    nodo: HTMLElement,
    opciones: {
      width: number
      height: number
      cacheBust: boolean
      pixelRatio: number
      backgroundColor: string
    },
  ) => Promise<string>,
): Promise<string> {
  await document.fonts.ready

  const backgroundColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-blanco')
    .trim()
  const width = nodo.offsetWidth
  const height = nodo.scrollHeight
  const pixelRatio = Math.max(
    2,
    Math.min(3, Math.sqrt(12_000_000 / (width * height))),
  )
  const opciones = {
    width,
    height,
    cacheBust: true,
    pixelRatio,
    backgroundColor,
  }

  await toPng(nodo, opciones)
  return toPng(nodo, opciones)
}

function descargarArchivo(contenido: string, nombreArchivo: string): void {
  const enlace = document.createElement('a')
  enlace.href = contenido
  enlace.download = nombreArchivo
  document.body.append(enlace)
  enlace.click()
  enlace.remove()
}

export async function exportarPNG(
  nodo: HTMLElement,
  nombreArchivo: string,
): Promise<void> {
  const { toPng } = await import('html-to-image')
  const imagen = await prepararCaptura(nodo, toPng)

  descargarArchivo(imagen, nombreArchivo)
}

export async function exportarPDF(
  nodo: HTMLElement,
  nombreArchivo: string,
): Promise<void> {
  const [{ toPng }, { jsPDF }] = await Promise.all([
    import('html-to-image'),
    import('jspdf'),
  ])
  const imagen = await prepararCaptura(nodo, toPng)
  const documento = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })
  const margen = 10
  const anchoDisponible = documento.internal.pageSize.getWidth() - margen * 2
  const altoDisponible = documento.internal.pageSize.getHeight() - margen * 2
  const escala = Math.min(
    anchoDisponible / nodo.offsetWidth,
    altoDisponible / nodo.scrollHeight,
  )
  const anchoImagen = nodo.offsetWidth * escala
  const altoImagen = nodo.scrollHeight * escala

  documento.addImage(
    imagen,
    'PNG',
    (documento.internal.pageSize.getWidth() - anchoImagen) / 2,
    (documento.internal.pageSize.getHeight() - altoImagen) / 2,
    anchoImagen,
    altoImagen,
  )
  documento.save(nombreArchivo)
}
