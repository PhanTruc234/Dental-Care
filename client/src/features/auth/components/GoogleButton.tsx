import { GoogleLogin } from '@react-oauth/google'
import { useGoogleAuth } from '../hooks/useGoogleAuth'
export function GoogleButton() {
  const google = useGoogleAuth()
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
  if (!clientId) return null

  return (
    <GoogleLogin
      onSuccess={(res) => {
        if (res.credential) google.mutate(res.credential)
      }}
      onError={() => { }}
      text="signin_with"
      shape="rectangular"
    />
  )
}
