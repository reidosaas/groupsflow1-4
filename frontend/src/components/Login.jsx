import React, { useState } from 'react'
import { supabase } from '../services/supabase'
import './Auth.css'

function Login({ onLoginSuccess, onSwitchToCadastro }) {
  const [formData, setFormData] = useState({
    email: '',
    senha: ''
  })
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setErro('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErro('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.senha
      })

      if (error) {
        setErro(error.message === 'Invalid login credentials' 
          ? 'Email ou senha incorretos' 
          : error.message)
      } else {
        const user = {
          id: data.user.id,
          email: data.user.email,
          nome: data.user.user_metadata?.nome || data.user.email.split('@')[0]
        }
        onLoginSuccess(user)
      }
    } catch (error) {
      setErro('Erro ao conectar com o servidor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="seu@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Senha</label>
            <input
              type="password"
              name="senha"
              value={formData.senha}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          {erro && <div className="error-message">{erro}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Não tem uma conta?</p>
          <button onClick={onSwitchToCadastro} className="btn-link">
            Cadastre-se aqui
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login
