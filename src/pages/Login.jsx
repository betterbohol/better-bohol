import { Show, SignIn, UserButton } from '@clerk/react'
import PageTitle from '../components/PageTitle.jsx'

export default function Login() {
  return (
    <>
      <meta name="robots" content="noindex" />
      <PageTitle>Login</PageTitle>
      <Show when="signed-out">
        <SignIn fallbackRedirectUrl="/" />
      </Show>
      <Show when="signed-in">
        <p className="notice">You are signed in.</p>
        <UserButton />
      </Show>
    </>
  )
}