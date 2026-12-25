import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Shield } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { authService } from '@/services/authService'
import { ApiClientError } from '@/lib/apiClient'
import {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from '@/schemas/forms'
import { Button } from '@/components/ui/Button'
import { ErrorAlert } from '@/components/common/StateFeedback'

export function LoginPage({ authorityMode = false }: { authorityMode?: boolean }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPw, setShowPw] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMsg(null)
    try {
      const user = await login(values.email, values.password)
      const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname
      if (user.role.slug === 'citizen') {
        if (authorityMode) {
          setErrorMsg('This portal is for municipal staff. Please use the Citizen Sign In page.')
          return
        }
        navigate(from || '/citizen/dashboard', { replace: true })
      } else {
        navigate(from || '/authority/dashboard', { replace: true })
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to sign in. Please try again.')
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12 bg-[#F4F7FA]">
      <div className="w-full max-w-[440px] rounded-[16px] border border-[#E7EDF2] bg-white p-6 sm:p-8 shadow-sm">
        {authorityMode && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#EAF0F6] px-3 py-1 text-xs font-semibold text-[#142B45]">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Authority Operations Portal
          </div>
        )}
        <h1 className="text-2xl font-bold text-[#142B45]">
          {authorityMode ? 'Staff Sign In' : 'Sign in to CivicFix AI'}
        </h1>
        <p className="mt-1 text-sm text-[#667085]">
          {authorityMode
            ? 'Authorized officers, field staff, and administrators only.'
            : 'Report community issues and track updates.'}
        </p>

        {errorMsg && (
          <div className="mt-4">
            <ErrorAlert message={errorMsg} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-[#142B45]">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm text-[#142B45]"
            />
            {errors.email && <p className="mt-1 text-xs text-[#D94B4B]">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-[#142B45]">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                {...register('password')}
                className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 pr-11 text-sm text-[#142B45]"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-[#667085] hover:text-[#142B45]"
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-[#D94B4B]">{errors.password.message}</p>}
          </div>

          <Button type="submit" className="w-full" isLoading={isSubmitting} loadingText="Signing in...">
            Sign in
          </Button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085]">
          <Link to="/forgot-password" className="font-medium text-[#16845B] hover:underline">
            Forgot password?
          </Link>
          {!authorityMode ? (
            <Link to="/register" className="font-medium text-[#142B45] hover:underline">
              Create citizen account
            </Link>
          ) : (
            <Link to="/login" className="font-medium text-[#142B45] hover:underline">
              Citizen Sign In
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

export function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = async (values: RegisterFormValues) => {
    setErrorMsg(null)
    try {
      await authService.register({
        full_name: values.full_name,
        email: values.email,
        password: values.password,
      })
      await login(values.email, values.password)
      navigate('/citizen/dashboard', { replace: true })
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Registration failed. Please try again.')
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12 bg-[#F4F7FA]">
      <div className="w-full max-w-[440px] rounded-[16px] border border-[#E7EDF2] bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-[#142B45]">Create Citizen Account</h1>
        <p className="mt-1 text-sm text-[#667085]">Join CivicFix AI to report and track community issues.</p>

        {errorMsg && (
          <div className="mt-4">
            <ErrorAlert message={errorMsg} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-sm font-semibold text-[#142B45]">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              {...register('full_name')}
              className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
            />
            {errors.full_name && <p className="mt-1 text-xs text-[#D94B4B]">{errors.full_name.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-semibold text-[#142B45]">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              {...register('email')}
              className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
            />
            {errors.email && <p className="mt-1 text-xs text-[#D94B4B]">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-pw" className="block text-sm font-semibold text-[#142B45]">
              Password
            </label>
            <input
              id="reg-pw"
              type="password"
              {...register('password')}
              className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
            />
            <p className="mt-1 text-xs text-[#667085]">Minimum 8 characters.</p>
            {errors.password && <p className="mt-1 text-xs text-[#D94B4B]">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-pw2" className="block text-sm font-semibold text-[#142B45]">
              Confirm password
            </label>
            <input
              id="reg-pw2"
              type="password"
              {...register('confirm_password')}
              className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
            />
            {errors.confirm_password && (
              <p className="mt-1 text-xs text-[#D94B4B]">{errors.confirm_password.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" isLoading={isSubmitting} loadingText="Creating account...">
            Create Account
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-[#667085]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#16845B] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setBusy(true)
    try {
      const res = await authService.forgotPassword(email)
      setMessage(res.message)
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Request failed.')
    } finally {
      setBusy(false)
    }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setBusy(true)
    try {
      const res = await authService.resetPassword({ token, new_password: newPassword })
      setMessage(res.message)
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Password reset failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12 bg-[#F4F7FA]">
      <div className="w-full max-w-[440px] rounded-[16px] border border-[#E7EDF2] bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#142B45]">Reset Password</h1>
          <p className="mt-1 text-sm text-[#667085]">Request a password reset or apply a reset token.</p>
        </div>

        {message && (
          <div role="status" className="rounded-[12px] border border-[#C5E4D5] bg-[#E9F4EF] p-3.5 text-sm text-[#126B49]">
            {message}
          </div>
        )}
        {errorMsg && <ErrorAlert message={errorMsg} />}

        <form onSubmit={handleRequest} className="space-y-3">
          <label htmlFor="fp-email" className="block text-sm font-semibold text-[#142B45]">
            Account email
          </label>
          <input
            id="fp-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
          />
          <Button type="submit" className="w-full" isLoading={busy}>
            Send Reset Instructions
          </Button>
        </form>

        <hr className="border-[#E7EDF2]" />

        <form onSubmit={handleReset} className="space-y-3">
          <label htmlFor="fp-token" className="block text-sm font-semibold text-[#142B45]">
            Reset token (if received)
          </label>
          <input
            id="fp-token"
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
          />
          <label htmlFor="fp-newpw" className="block text-sm font-semibold text-[#142B45]">
            New password (min 8 chars)
          </label>
          <input
            id="fp-newpw"
            type="password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
          />
          <Button type="submit" variant="secondary" className="w-full" isLoading={busy}>
            Apply New Password
          </Button>
        </form>

        <p className="text-center text-xs">
          <Link to="/login" className="font-semibold text-[#16845B] hover:underline">
            Back to Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
