import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useTheme } from './providers'
import { router } from './router'

export function App() {
  const { resolvedTheme } = useTheme()

  return (
    <>
      <RouterProvider router={router} />
      <Toaster theme={resolvedTheme} position="bottom-right" richColors closeButton />
    </>
  )
}
