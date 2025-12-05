import React, { useState } from 'react'
import { supabase } from '../services/supabase'
import './Auth.css'

function Cadastro({ onCadastroSuccess, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    whatsapp: '',
    senha: '',
    confirmarSenha: ''
  })
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  // Função para formatar número de WhatsApp
  const formatarNumeroWhatsApp = (numero) => {
    // Remover todos os caracteres não numéricos
    let numeroLimpo = numero.replace(/\D/g, '')

    // Se começar com 0, remover
    if (numeroLimpo.startsWith('0')) {
      numeroLimpo = numeroLimpo.substring(1)
    }

    // Se não começar com 55 (código do Brasil), adicionar
    if (!numeroLimpo.startsWith('55')) {
      numeroLimpo = '55' + numeroLimpo
    }

    console.log('📱 Número formatado:', numero, '->', numeroLimpo)
    return numeroLimpo
  }

  const enviarMensagemBoasVindas = async (userId, nome, whatsapp) => {
    try {
      console.log('📨 Solicitando envio de mensagem de boas-vindas ao backend...')

      const response = await fetch('http://localhost:3001/api/send-welcome', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          nome,
          whatsapp
        })
      })

      const data = await response.json()

      if (response.ok) {
        console.log('✅ Solicitação de boas-vindas enviada com sucesso!')
      } else {
        console.error('⚠️ Erro ao solicitar boas-vindas:', data.error || data.message)
      }
    } catch (error) {
      console.error('❌ Erro ao conectar com o backend:', error)
      // Não lançar erro para não bloquear o cadastro
    }
  }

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

    // Validações
    if (formData.senha !== formData.confirmarSenha) {
      setErro('As senhas não coincidem')
      setLoading(false)
      return
    }

    if (formData.senha.length < 6) {
      setErro('A senha deve ter no mínimo 6 caracteres')
      setLoading(false)
      return
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.senha,
        options: {
          data: {
            nome: formData.nome,
            whatsapp: formData.whatsapp
          }
        }
      })

      if (error) {
        setErro(error.message === 'User already registered'
          ? 'Este email já está cadastrado'
          : error.message)
      } else {
        // Criar perfil manualmente na tabela user_profiles
        try {
          // Calcular data de validade (7 dias de trial gratuito)
          const expirationDate = new Date()
          expirationDate.setDate(expirationDate.getDate() + 7)

          const { error: profileError } = await supabase
            .from('user_profiles')
            .insert({
              id: data.user.id,
              email: formData.email,
              nome: formData.nome,
              whatsapp: formData.whatsapp,
              role: 'user',
              status: 'active',
              expiration_date: expirationDate.toISOString().split('T')[0] // Formato YYYY-MM-DD
            })

          if (profileError) {
            console.error('Erro ao criar perfil:', profileError)
            // Continuar mesmo se falhar, pois o usuário foi criado
          }
        } catch (profileErr) {
          console.error('Erro ao criar perfil:', profileErr)
          // Continuar mesmo se falhar
        }

        // Enviar mensagem de boas-vindas se configurado (não bloqueia cadastro)
        enviarMensagemBoasVindas(data.user.id, formData.nome, formData.whatsapp)
          .catch(welcomeError => {
            console.error('⚠️ Erro ao enviar mensagem de boas-vindas (não crítico):', welcomeError)
          })

        const user = {
          id: data.user.id,
          email: data.user.email,
          nome: formData.nome
        }
        onCadastroSuccess(user)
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
        <h2>Criar Conta</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nome</label>
            <input
              type="text"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              placeholder="Seu nome completo"
              required
            />
          </div>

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
            <label>WhatsApp</label>
            <input
              type="tel"
              name="whatsapp"
              value={formData.whatsapp}
              onChange={handleChange}
              placeholder="(11) 99999-9999"
              required
            />
            <small style={{ color: '#666', fontSize: '12px', marginTop: '4px', display: 'block' }}>
              Digite apenas o DDD e número. O código do país (+55) será adicionado automaticamente.
            </small>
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

          <div className="form-group">
            <label>Confirmar Senha</label>
            <input
              type="password"
              name="confirmarSenha"
              value={formData.confirmarSenha}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          {erro && <div className="error-message">{erro}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar Conta'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Já tem uma conta?</p>
          <button onClick={onSwitchToLogin} className="btn-link">
            Faça login aqui
          </button>
        </div>
      </div>
    </div>
  )
}

export default Cadastro
