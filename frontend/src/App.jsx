import { useState, useEffect } from 'react'
import { supabase } from './services/supabase'
import Login from './components/Login'
import Cadastro from './components/Cadastro'
import Dashboard from './components/Dashboard'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [authView, setAuthView] = useState('login')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Verificar sessão do Supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email,
          nome: session.user.user_metadata?.nome || session.user.email.split('@')[0]
        })
      }
      setLoading(false)
    })

    // Escutar mudanças na autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email,
          nome: session.user.user_metadata?.nome || session.user.email.split('@')[0]
        })
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLoginSuccess = (userData) => {
    setUser(userData)
  }

  const handleCadastroSuccess = (userData) => {
    setUser(userData)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  if (loading) {
    return (
      <div className="app loading-screen">
        <div className="loading-spinner">Carregando...</div>
      </div>
    )
  }

  // Se não estiver logado, mostra login/cadastro
  if (!user) {
    return (
      <div className="app">
        {authView === 'login' ? (
          <Login 
            onLoginSuccess={handleLoginSuccess}
            onSwitchToCadastro={() => setAuthView('cadastro')}
          />
        ) : (
          <Cadastro 
            onCadastroSuccess={handleCadastroSuccess}
            onSwitchToLogin={() => setAuthView('login')}
          />
        )}
      </div>
    )
  }

  // Se estiver logado, mostra o dashboard
  return <Dashboard user={user} onLogout={handleLogout} />
}

export default App
