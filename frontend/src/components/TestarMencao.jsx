import { useState } from 'react'
import './TestarMencao.css'

function TestarMencao() {
  const [grupoId, setGrupoId] = useState('')
  const [mensagem, setMensagem] = useState('🧪 TESTE DE MENÇÃO\n\nEsta mensagem deve mencionar todos!')
  const [loading, setLoading] = useState(false)
  const [resultados, setResultados] = useState([])

  const addResultado = (tipo, metodo, sucesso, detalhes) => {
    setResultados(prev => [...prev, {
      timestamp: new Date().toLocaleTimeString(),
      tipo,
      metodo,
      sucesso,
      detalhes
    }])
  }

  const testarTodosFormatos = async () => {
    if (!grupoId || !mensagem) {
      alert('Preencha o ID do grupo e a mensagem')
      return
    }

    setLoading(true)
    setResultados([])

    const baseURL = localStorage.getItem('uazapi_url')
    const token = localStorage.getItem('uazapi_token')

    if (!baseURL || !token) {
      alert('Configure a conexão Uazapi nas configurações')
      setLoading(false)
      return
    }

    const uazapiModule = await import('../services/uazapi.js')
    const uazapiService = uazapiModule.default
    uazapiService.configure(baseURL, token)

    // Teste 1: mentions: "all"
    addResultado('info', 'Teste 1', null, 'Testando mentions: "all"')
    try {
      const response = await fetch(`${baseURL}/send/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({
          number: grupoId,
          text: `🧪 TESTE 1 - mentions: "all"\n\n${mensagem}`,
          mentions: "all"
        })
      })
      const data = await response.json()
      addResultado('success', 'TESTE 1: mentions: "all"', response.ok, JSON.stringify(data, null, 2))
    } catch (error) {
      addResultado('error', 'TESTE 1: mentions: "all"', false, error.message)
    }

    await new Promise(r => setTimeout(r, 2000))

    // Teste 2: mentionAll: true
    addResultado('info', 'Teste 2', null, 'Testando mentionAll: true')
    try {
      const response = await fetch(`${baseURL}/send/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({
          number: grupoId,
          text: `🧪 TESTE 2 - mentionAll: true\n\n${mensagem}`,
          mentionAll: true
        })
      })
      const data = await response.json()
      addResultado('success', 'TESTE 2: mentionAll: true', response.ok, JSON.stringify(data, null, 2))
    } catch (error) {
      addResultado('error', 'TESTE 2: mentionAll: true', false, error.message)
    }

    await new Promise(r => setTimeout(r, 2000))

    // Teste 3: mention_all: true
    addResultado('info', 'Teste 3', null, 'Testando mention_all: true')
    try {
      const response = await fetch(`${baseURL}/send/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({
          number: grupoId,
          text: `🧪 TESTE 3 - mention_all: true\n\n${mensagem}`,
          mention_all: true
        })
      })
      const data = await response.json()
      addResultado('success', 'TESTE 3: mention_all: true', response.ok, JSON.stringify(data, null, 2))
    } catch (error) {
      addResultado('error', 'TESTE 3: mention_all: true', false, error.message)
    }

    await new Promise(r => setTimeout(r, 2000))

    // Teste 4: mentions: []
    addResultado('info', 'Teste 4', null, 'Testando mentions: []')
    try {
      const response = await fetch(`${baseURL}/send/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({
          number: grupoId,
          text: `🧪 TESTE 4 - mentions: []\n\n${mensagem}`,
          mentions: []
        })
      })
      const data = await response.json()
      addResultado('success', 'TESTE 4: mentions: []', response.ok, JSON.stringify(data, null, 2))
    } catch (error) {
      addResultado('error', 'TESTE 4: mentions: []', false, error.message)
    }

    await new Promise(r => setTimeout(r, 2000))

    // Teste 5: @everyone no texto
    addResultado('info', 'Teste 5', null, 'Testando @everyone no texto')
    try {
      const response = await fetch(`${baseURL}/send/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({
          number: grupoId,
          text: `🧪 TESTE 5 - @everyone no texto\n\n@everyone\n\n${mensagem}`
        })
      })
      const data = await response.json()
      addResultado('success', 'TESTE 5: @everyone no texto', response.ok, JSON.stringify(data, null, 2))
    } catch (error) {
      addResultado('error', 'TESTE 5: @everyone no texto', false, error.message)
    }

    await new Promise(r => setTimeout(r, 2000))

    // Teste 6: @todos no texto
    addResultado('info', 'Teste 6', null, 'Testando @todos no texto')
    try {
      const response = await fetch(`${baseURL}/send/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({
          number: grupoId,
          text: `🧪 TESTE 6 - @todos no texto\n\n@todos\n\n${mensagem}`
        })
      })
      const data = await response.json()
      addResultado('success', 'TESTE 6: @todos no texto', response.ok, JSON.stringify(data, null, 2))
    } catch (error) {
      addResultado('error', 'TESTE 6: @todos no texto', false, error.message)
    }

    await new Promise(r => setTimeout(r, 2000))

    // Teste 7: @all no texto
    addResultado('info', 'Teste 7', null, 'Testando @all no texto')
    try {
      const response = await fetch(`${baseURL}/send/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({
          number: grupoId,
          text: `🧪 TESTE 7 - @all no texto\n\n@all\n\n${mensagem}`
        })
      })
      const data = await response.json()
      addResultado('success', 'TESTE 7: @all no texto', response.ok, JSON.stringify(data, null, 2))
    } catch (error) {
      addResultado('error', 'TESTE 7: @all no texto', false, error.message)
    }

    setLoading(false)
    alert('✅ Testes concluídos!\n\n📱 Verifique no WhatsApp qual mensagem mencionou todos.\n\nCada mensagem tem um identificador:\n🧪 TESTE 1, TESTE 2, TESTE 3, etc.')
  }

  return (
    <div className="testar-mencao-view">
      <div className="info-box">
        <strong>🧪 Teste de Menção</strong>
        <p>Esta ferramenta testa diferentes formatos de payload para descobrir qual funciona com sua API Uazapi.</p>
      </div>

      <div className="form-section">
        <div className="form-group">
          <label>ID do Grupo</label>
          <input
            type="text"
            value={grupoId}
            onChange={(e) => setGrupoId(e.target.value)}
            placeholder="120363012345678901@g.us"
          />
        </div>

        <div className="form-group">
          <label>Mensagem de Teste</label>
          <textarea
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            rows={4}
          />
        </div>

        <button
          className="btn-primary"
          onClick={testarTodosFormatos}
          disabled={loading}
        >
          {loading ? '⏳ Testando...' : '🧪 Testar Todos os Formatos'}
        </button>
      </div>

      {resultados.length > 0 && (
        <div className="resultados-section">
          <h3>📋 Resultados dos Testes</h3>
          <div className="resultados-list">
            {resultados.map((resultado, index) => (
              <div key={index} className={`resultado-item ${resultado.tipo}`}>
                <div className="resultado-header">
                  <span className="resultado-time">{resultado.timestamp}</span>
                  <span className="resultado-metodo">{resultado.metodo}</span>
                  {resultado.sucesso !== null && (
                    <span className={`resultado-status ${resultado.sucesso ? 'success' : 'error'}`}>
                      {resultado.sucesso ? '✅' : '❌'}
                    </span>
                  )}
                </div>
                <pre className="resultado-detalhes">{resultado.detalhes}</pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default TestarMencao
