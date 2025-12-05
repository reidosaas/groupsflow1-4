import { useState } from 'react'
import './EnviarComImagem.css'

function EnviarImagemURL() {
  const [grupos, setGrupos] = useState([])
  const [gruposSelecionados, setGruposSelecionados] = useState([])
  const [imagemUrl, setImagemUrl] = useState('')
  const [legenda, setLegenda] = useState('')
  const [mencionarTodos, setMencionarTodos] = useState(false)
  const [loading, setLoading] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')

  const loadGroups = async () => {
    const baseURL = localStorage.getItem('uazapi_url')
    const token = localStorage.getItem('uazapi_token')

    if (!baseURL || !token) {
      alert('Configure a conexão Uazapi nas configurações')
      return
    }

    setLoading(true)

    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default
      uazapiService.configure(baseURL, token)
      
      const result = await uazapiService.getGroups()
      
      if (result.success) {
        setGrupos(result.data || [])
      } else {
        alert('Erro ao carregar grupos: ' + result.error)
      }
    } catch (err) {
      alert('Erro ao carregar grupos: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleGrupo = (grupoId) => {
    if (gruposSelecionados.includes(grupoId)) {
      setGruposSelecionados(gruposSelecionados.filter(id => id !== grupoId))
    } else {
      setGruposSelecionados([...gruposSelecionados, grupoId])
    }
  }

  const selecionarTodos = () => {
    if (gruposSelecionados.length === grupos.length) {
      setGruposSelecionados([])
    } else {
      setGruposSelecionados(grupos.map(g => g.id).filter(id => id))
    }
  }

  const handleUrlChange = (e) => {
    const url = e.target.value
    setImagemUrl(url)
    
    // Validar se é uma URL de imagem
    if (url && (url.match(/\.(jpeg|jpg|gif|png|webp)$/i) || url.includes('imgur') || url.includes('drive.google'))) {
      setPreviewUrl(url)
    } else {
      setPreviewUrl('')
    }
  }

  const enviarImagens = async () => {
    if (!imagemUrl.trim()) {
      alert('Digite a URL da imagem')
      return
    }

    if (gruposSelecionados.length === 0) {
      alert('Selecione pelo menos um grupo')
      return
    }

    if (!confirm(`Enviar imagem para ${gruposSelecionados.length} grupo(s)?`)) {
      return
    }

    setEnviando(true)

    const baseURL = localStorage.getItem('uazapi_url')
    const token = localStorage.getItem('uazapi_token')

    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default
      uazapiService.configure(baseURL, token)

      let sucessos = 0
      let erros = 0

      for (const grupoId of gruposSelecionados) {
        try {
          const result = await uazapiService.sendMediaToGroup(
            grupoId,
            'image',
            imagemUrl,
            legenda,
            null,
            mencionarTodos
          )
          
          if (result.success) {
            sucessos++
          } else {
            erros++
            console.error('Erro ao enviar para', grupoId, ':', result.error)
          }
          
          // Aguardar 2 segundos entre envios
          await new Promise(resolve => setTimeout(resolve, 2000))
        } catch (err) {
          erros++
          console.error('Erro ao enviar para', grupoId, ':', err)
        }
      }

      alert(`Envio concluído!\n✅ Sucessos: ${sucessos}\n❌ Erros: ${erros}`)
      
      if (sucessos > 0) {
        setImagemUrl('')
        setPreviewUrl('')
        setLegenda('')
        setGruposSelecionados([])
      }
    } catch (err) {
      alert('Erro ao enviar imagens: ' + err.message)
    } finally {
      setEnviando(false)
    }
  }

  if (grupos.length === 0 && !loading) {
    return (
      <div className="enviar-com-imagem-view">
        <div className="info-box" style={{background: '#e7f3ff', padding: '15px', borderRadius: '8px', marginBottom: '20px'}}>
          <strong>ℹ️ Envio Simplificado</strong>
          <p>Use URLs diretas de imagens hospedadas na internet (Imgur, Google Drive, etc.)</p>
        </div>
        <div className="view-actions">
          <button className="btn-primary" onClick={loadGroups}>🔍 Buscar Grupos</button>
        </div>
        <div className="empty-state">
          <span className="empty-icon">🖼️</span>
          <h3>Enviar Imagens via URL</h3>
          <p>Clique em "Buscar Grupos" para começar</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="enviar-com-imagem-view">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando grupos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="enviar-com-imagem-view">
      <div className="info-box" style={{background: '#e7f3ff', padding: '15px', borderRadius: '8px', marginBottom: '20px', borderLeft: '4px solid #2196F3'}}>
        <strong>ℹ️ Como usar:</strong>
        <p>1. Hospede sua imagem em um serviço como Imgur, Google Drive, Dropbox, etc.</p>
        <p>2. Copie a URL direta da imagem</p>
        <p>3. Cole abaixo e envie para os grupos</p>
      </div>

      <div className="view-actions">
        <button className="btn-primary" onClick={loadGroups}>🔄 Atualizar Grupos</button>
        <button className="btn-secondary" onClick={selecionarTodos}>
          {gruposSelecionados.length === grupos.length ? '❌ Desmarcar Todos' : '✅ Selecionar Todos'}
        </button>
        <span style={{ marginLeft: '10px', color: '#666' }}>
          {gruposSelecionados.length} de {grupos.length} selecionado(s)
        </span>
      </div>

      <div className="enviar-container">
        <div className="grupos-selection">
          <h3>Selecione os Grupos</h3>
          <div className="grupos-checkboxes">
            {grupos.map((grupo, index) => (
              <label key={grupo.id || index} className="grupo-checkbox">
                <input
                  type="checkbox"
                  checked={gruposSelecionados.includes(grupo.id)}
                  onChange={() => toggleGrupo(grupo.id)}
                  disabled={!grupo.id}
                />
                <span className="grupo-checkbox-label">
                  <strong>{grupo.name || 'Grupo sem nome'}</strong>
                  <small>👥 {grupo.participants || 0} membros</small>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="imagem-form">
          <h3>URL da Imagem</h3>
          
          <div className="form-group">
            <label>URL da Imagem *</label>
            <input
              type="url"
              className="url-input"
              placeholder="https://i.imgur.com/exemplo.jpg"
              value={imagemUrl}
              onChange={handleUrlChange}
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
            <small style={{color: '#666', fontSize: '12px', marginTop: '4px', display: 'block'}}>
              💡 Exemplos: Imgur, Google Drive, Dropbox, etc.
            </small>
          </div>

          {previewUrl && (
            <div className="imagem-selecionada">
              <img 
                src={previewUrl} 
                alt="Preview" 
                onError={() => {
                  setPreviewUrl('')
                  alert('Não foi possível carregar a imagem. Verifique a URL.')
                }}
              />
            </div>
          )}

          <div className="form-group">
            <label>Legenda (opcional)</label>
            <textarea
              className="legenda-textarea"
              placeholder="Digite uma legenda para a imagem..."
              value={legenda}
              onChange={(e) => setLegenda(e.target.value)}
              rows={6}
            />
          </div>

          <label className="mencionar-todos-checkbox">
            <input
              type="checkbox"
              checked={mencionarTodos}
              onChange={(e) => setMencionarTodos(e.target.checked)}
            />
            <span>
              <strong>📢 Mencionar todos os membros</strong>
              <small>Todos os membros do grupo receberão uma notificação</small>
            </span>
          </label>

          <button 
            className="btn-enviar"
            onClick={enviarImagens}
            disabled={enviando || gruposSelecionados.length === 0 || !imagemUrl.trim()}
          >
            {enviando ? '⏳ Enviando...' : `📤 Enviar para ${gruposSelecionados.length} grupo(s)`}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EnviarImagemURL
