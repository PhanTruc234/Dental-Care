import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { Toaster } from 'sonner'
import './index.css'
import { queryClient } from '@/lib/queryClient'
import AppRouter from '@/routes/AppRouter'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

const app = (
  <QueryClientProvider client={queryClient}>
    <AppRouter />
    <Toaster richColors position="top-right" />
    <ReactQueryDevtools
      initialIsOpen={false}
      buttonPosition="bottom-right"
    />
  </QueryClientProvider>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {googleClientId ? <GoogleOAuthProvider clientId={googleClientId}>{app}</GoogleOAuthProvider> : app}
  </StrictMode>,
)
