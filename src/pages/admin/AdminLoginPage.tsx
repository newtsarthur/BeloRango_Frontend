import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Mock authentication - in real app, this would call an API
    await new Promise(r => setTimeout(r, 500))

    if (password === 'belorango123') {
      localStorage.setItem('belorango:admin:token', 'mock-admin-token-' + Date.now())
      navigate('/admin/pedidos')
    } else {
      setError('Senha incorreta')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-surface p-8 shadow-lg">
        <div className="text-center mb-8">
          <h1 className="font-title text-3xl text-brand-orange">Belo Rango</h1>
          <p className="text-text/60 mt-2">Painel Administrativo</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-text mb-2">
              Senha de acesso
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-surface rounded-lg bg-white focus-visible-ring text-lg"
              placeholder="Digite a senha"
              autoComplete="current-password"
              disabled={loading}
              required
            />
            <p className="text-xs text-text/50 mt-1 text-center">
              Senha de teste: <code className="bg-surface px-1 rounded">belorango123</code>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-orange text-white py-3 rounded-xl font-medium text-lg focus-visible-ring disabled:opacity-50 active:scale-[0.98]"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Entrando...
              </span>
            ) : (
              'Entrar'
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-text/50">
            <a href="/" className="text-brand-orange hover:underline" target="_blank" rel="noopener">
              ← Voltar para a loja
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}