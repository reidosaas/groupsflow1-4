import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import './AdminConfigBoasVindas.css'

function AdminConfigBoasVindas() {
  const [config, setConfig] = useState({
    mensagem_boas_vindas: 'Olá {nome}! 👋\n\nSeja bem-vindo(a) ao Groups Flow! 🚀\n\nSua conta foi criada com sucesso e você já pode começar a usar o sistema.\n\nQualquer dúvida, estamos à disposição!',
    ativo: true
  })
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [testando, setTestando] = useState(false)
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' })
  const [credenciaisConfigured, setCredenciaisConfigured] = useState(false)
  const [numeroTeste, setNumeroTeste] = useState('')
  const [grupos, setGrupos] = useState([])
  const [grupoSelecionado, setGrupoSelecionado] = useState('')
  const [carregandoGrupos, setCarregandoGrupos] = useState(false)

  useEffect(() => {
    carregarConfiguracoes()
  }, [])

  useEffect(() => {
    if (credenciaisConfigured) {
      buscarGrupos()
    }
  }, [credenciaisConfigured])

  const carregarConfiguracoes = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Carregar configuração de boas-vindas
      const { data: configData } = await supabase
        .from('admin_welcome_config')
        .select('*')
        .eq('admin_id', user.id)
        .single()

      if (configData) {
        setConfig({
          mensagem_boas_vindas: configData.mensagem_boas_vindas,
          ativo: configData.ativo
        })
      }

      // Verificar se credenciais estão configuradas (localStorage)
      const baseURL = localStorage.getItem('uazapi_url')
      const token = localStorage.getItem('uazapi_token')
      setCredenciaisConfigured(!!(baseURL && token))
    } catch (error) {
      console.error('Erro ao carregar configurações:', error)
    } finally {
      setLoading(false)
    }
  }

  const buscarGrupos = async () => {
    setCarregandoGrupos(true)
    try {
      const baseURL = localStorage.getItem('uazapi_url')
      const token = localStorage.getItem('uazapi_token')

      if (!baseURL || !token) {
        console.log('Credenciais não configuradas')
        return
      }

      console.log('🔍 Buscando grupos...')
      const response = await fetch(`${baseURL}/groups`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        }
      })

      if (!response.ok) {
        throw new Error('Erro ao buscar grupos')
      }

      const data = await response.json()
      console.log('📥 Grupos recebidos:', data)

      if (data && Array.isArray(data)) {
        setGrupos(data)
      }
    } catch (error) {
      console.error('Erro ao buscar grupos:', error)
      setMensagem({ tipo: 'error', texto: '❌ Erro ao buscar grupos: ' + error.message })
    } finally {
      setCarregandoGrupos(false)
    }
  }

  const salvarConfigBoasVindas = async () => {
    setSalvando(true)
    setMensagem({ tipo: '', texto: '' })

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Usuário não autenticado')

      // Verificar se já existe
      const { data: existing } = await supabase
        .from('admin_welcome_config')
        .select('id')
        .eq('admin_id', user.id)
        .single()

      if (existing) {
        // Atualizar
        const { error } = await supabase
          .from('admin_welcome_config')
          .update({
            mensagem_boas_vindas: config.mensagem_boas_vindas,
            ativo: config.ativo,
            updated_at: new Date().toISOString()
          })
          .eq('admin_id', user.id)

        if (error) throw error
      } else {
        // Inserir
        const { error } = await supabase
          .from('admin_welcome_config')
          .insert({
            admin_id: user.id,
            mensagem_boas_vindas: config.mensagem_boas_vindas,
            ativo: config.ativo
          })

        if (error) throw error
      }

      setMensagem({ tipo: 'success', texto: '✅ Configuração de boas-vindas salva com sucesso!' })
    } catch (error) {
      console.error('Erro ao salvar configuração:', error)
      setMensagem({ tipo: 'error', texto: '❌ Erro ao salvar configuração: ' + error.message })
    } finally {
      setSalvando(false)
    }
  }

  const testarEnvio = async () => {
    if (!numeroTeste && !grupoSelecionado) {
      setMensagem({ tipo: 'error', texto: '❌ Digite um número de WhatsApp ou selecione um grupo para teste' })
      return
    }

    setTestando(true)
    setMensagem({ tipo: '', texto: '' })

    try {
      // Buscar credenciais do localStorage
      const baseURL = localStorage.getItem('uazapi_url')
      const token = localStorage.getItem('uazapi_token')

      if (!baseURL || !token) {
        throw new Error('Configure as credenciais em Configurações primeiro')
      }

      const mensagemTeste = config.mensagem_boas_vindas.replace('{nome}', 'Teste')
      
      console.log('📤 Enviando mensagem de teste...')
      console.log('  - URL:', baseURL)

      let response, data

      if (grupoSelecionado) {
        // Enviar para grupo
        console.log('  - Grupo:', grupoSelecionado)
        console.log('  - Mensagem:', mensagemTeste)

        response = await fetch(`${baseURL}/send/text`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'token': token
          },
          body: JSON.stringify({
            number: grupoSelecionado,
            text: mensagemTeste
          })
        })
      } else {
        // Enviar para número individual
        console.log('  - Número:', numeroTeste)
        console.log('  - Mensagem:', mensagemTeste)

        response = await fetch(`${baseURL}/send/text`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'token': token
          },
          body: JSON.stringify({
            number: numeroTeste,
            text: mensagemTeste
          })
        })
      }

      data = await response.json()
      console.log('📥 Resposta:', data)

      if (response.ok) {
        const destino = grupoSelecionado ? 'grupo selecionado' : numeroTeste
        setMensagem({ tipo: 'success', texto: `✅ Mensagem de teste enviada com sucesso para ${destino}!` })
      } else {
        throw new Error(data.message || 'Erro ao enviar mensagem')
      }
    } catch (error) {
      console.error('Erro ao testar envio:', error)
      setMensagem({ tipo: 'error', texto: '❌ Erro ao testar: ' + error.message })
    } finally {
      setTestando(false)
    }
  }

  if (loading) {
    return (
      <div className="admin-config-boas-vindas">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando configurações...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-config-boas-vindas">
      <div className="config-header">
        <h2>⚙️ Configuração de Boas-vindas Automáticas</h2>
        <p>Configure a mensagem que será enviada automaticamente aos novos usuários via WhatsApp</p>
      </div>

      {!credenciaisConfigured && (
        <div className="mensagem-feedback error">
          ⚠️ Você precisa configurar suas credenciais UAZapi primeiro! Clique no botão "⚙️ Configurações" no menu lateral.
        </div>
      )}

      {mensagem.texto && (
        <div className={`mensagem-feedback ${mensagem.tipo}`}>
          {mensagem.texto}
        </div>
      )}

      {/* Seção de Mensagem de Boas-vindas */}
      <div className="config-section">
        <h3>💬 Mensagem de Boas-vindas</h3>
        <p className="section-description">
          Esta mensagem será enviada automaticamente via WhatsApp quando um novo usuário se cadastrar.
          Use <code>{'{nome}'}</code> para incluir o nome do usuário.
        </p>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              checked={config.ativo}
              onChange={(e) => setConfig({ ...config, ativo: e.target.checked })}
            />
            <span>Enviar mensagem automaticamente ao cadastrar novos usuários</span>
          </label>
        </div>

        <div className="form-group">
          <label>Mensagem</label>
          <textarea
            rows={8}
            placeholder="Digite a mensagem de boas-vindas..."
            value={config.mensagem_boas_vindas}
            onChange={(e) => setConfig({ ...config, mensagem_boas_vindas: e.target.value })}
          />
          <small className="hint">
            💡 Dica: Use {'{nome}'} para personalizar com o nome do usuário
          </small>
        </div>

        <div className="form-group">
          <label>Grupo para Teste</label>
          <select
            value={grupoSelecionado}
            onChange={(e) => {
              setGrupoSelecionado(e.target.value)
              if (e.target.value) setNumeroTeste('') // Limpa número se selecionar grupo
            }}
            disabled={carregandoGrupos || !credenciaisConfigured}
          >
            <option value="">Selecione um grupo</option>
            {grupos.map((grupo) => (
              <option key={grupo.id} value={grupo.id}>
                {grupo.name || grupo.subject || grupo.id}
              </option>
            ))}
          </select>
          {carregandoGrupos && <small className="hint">⏳ Carregando grupos...</small>}
          {!carregandoGrupos && grupos.length === 0 && credenciaisConfigured && (
            <small className="hint">⚠️ Nenhum grupo encontrado</small>
          )}
        </div>

        <div className="form-group">
          <label>OU Número Individual para Teste (WhatsApp)</label>
          <input
            type="tel"
            placeholder="5511999999999"
            value={numeroTeste}
            onChange={(e) => {
              setNumeroTeste(e.target.value)
              if (e.target.value) setGrupoSelecionado('') // Limpa grupo se digitar número
            }}
          />
          <small className="hint">
            Digite o número com código do país e DDD (ex: 5511999999999)
          </small>
        </div>

        <div className="button-group">
          <button 
            className="btn-primary" 
            onClick={salvarConfigBoasVindas}
            disabled={salvando}
          >
            {salvando ? '⏳ Salvando...' : '💾 Salvar Configuração'}
          </button>

          <button 
            className="btn-secondary" 
            onClick={testarEnvio}
            disabled={testando || !credenciaisConfigured || (!numeroTeste && !grupoSelecionado)}
          >
            {testando ? '⏳ Testando...' : '🧪 Testar Envio'}
          </button>

          {credenciaisConfigured && (
            <button 
              className="btn-secondary" 
              onClick={buscarGrupos}
              disabled={carregandoGrupos}
            >
              {carregandoGrupos ? '⏳ Buscando...' : '🔄 Atualizar Grupos'}
            </button>
          )}
        </div>
      </div>

      {/* Informações */}
      <div className="info-box">
        <h4>ℹ️ Como funciona:</h4>
        <ol>
          <li>Configure suas credenciais UAZapi em <strong>⚙️ Configurações</strong> (menu lateral)</li>
          <li>Personalize a mensagem de boas-vindas acima</li>
          <li>Ative o envio automático</li>
          <li>Quando um novo usuário se cadastrar com WhatsApp, ele receberá automaticamente a mensagem</li>
        </ol>
        <p><strong>⚠️ Importante:</strong> Certifique-se de que sua instância do WhatsApp está conectada e funcionando.</p>
      </div>
    </div>
  )
}

export default AdminConfigBoasVindas
