import { useEffect, useState } from 'react'

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const actualizarCoincidencia = () => setMatches(mediaQuery.matches)

    actualizarCoincidencia()
    mediaQuery.addEventListener('change', actualizarCoincidencia)
    return () =>
      mediaQuery.removeEventListener('change', actualizarCoincidencia)
  }, [query])

  return matches
}

export default useMediaQuery
