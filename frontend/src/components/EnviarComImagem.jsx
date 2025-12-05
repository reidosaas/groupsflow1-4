import { useState } from 'react'
import BibliotecaImagens from './BibliotecaImagens'
import './EnviarComImagem.css'

function EnviarComImagem() {
  const [grupos, setGrupos] = useState([])
  const [gruposSelecionados, setGruposSelecionados] = useState([])
  const [imagemSelecionada, setImagemSelecionada] = useState(null)
  const [legenda, setLegenda] = useState('')
  const [mencionarTodos, setMencionarTodos] = useState(false)
  const [loading, setLoading] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [showImageSelector, setShowImageSelector] = useState(false)

  const loadGroups = async () => {
    const baseURL = localStorage.getItem('uazapi_url')
    const token = localStorage.getItem('uazapi_token')

    if (!baseURL || !token) {
      alert('Configure a conexão Uazapi nas configurações')
      return
    }

    setLoading(true)

    try {
      console.log('🔍 Buscando grupos...')
      console.log('📍 URL:', `${baseURL}/group/list`)

      const response = await fetch(`${baseURL}/group/list`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        }
      })

      if (!response.ok) {
        throw new Error(`Erro HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('📥 Resposta completa da API:', JSON.stringify(data, null, 2))

      // Processar resposta - tentar diferentes formatos
      let grupos = []

      if (Array.isArray(data)) {
        grupos = data
        console.log('✅ Formato: Array direto')
      } else if (data.data && Array.isArray(data.data)) {
        grupos = data.data
        console.log('✅ Formato: data.data')
      } else if (data.groups && Array.isArray(data.groups)) {
        grupos = data.groups
        console.log('✅ Formato: data.groups')
      } else if (data.result && Array.isArray(data.result)) {
        grupos = data.result
        console.log('✅ Formato: data.result')
      } else {
        console.warn('⚠️ Formato desconhecido, tentando converter objeto único')
        grupos = [data]
      }

      console.log('📋 Total de grupos encontrados:', grupos.length)
      console.log('📊 Primeiro grupo (exemplo):', grupos[0])

      // Formatar grupos - tentar múltiplos campos para ID
      const gruposFormatados = grupos.map((g, index) => {
        // Tentar diferentes campos para o ID
        const possibleIds = [
          g.id,
          g.ID,
          g.jid,
          g.GroupID,
          g.groupId,
          g.group_id,
          g.chatId,
          g.chat_id,
          g.remoteJid,
          g.remote_jid
        ]

        const id = possibleIds.find(id => id && typeof id === 'string') || ''

        // Log detalhado para debug
        if (!id) {
          console.error(`❌ Grupo ${index} sem ID válido:`, g)
          console.log('Campos disponíveis:', Object.keys(g))
        } else {
          console.log(`✅ Grupo ${index}: ID="${id}" Nome="${g.Name || g.name || g.subject}"`)
        }

        return {
          id: id,
          name: g.Name || g.name || g.subject || g.title || 'Grupo sem nome',
          participants: Array.isArray(g.Participants) ? g.Participants.length :
            Array.isArray(g.participants) ? g.participants.length :
              (g.participantsCount || g.participants_count || 0)
        }
      })

      // Filtrar grupos sem ID
      const gruposValidos = gruposFormatados.filter(g => g.id)
      const gruposInvalidos = gruposFormatados.filter(g => !g.id)

      if (gruposInvalidos.length > 0) {
        console.warn(`⚠️ ${gruposInvalidos.length} grupo(s) sem ID foram ignorados`)
      }

      setGrupos(gruposValidos)
      console.log(`✅ ${gruposValidos.length} grupos carregados com sucesso`)

      if (gruposValidos.length === 0) {
        alert('⚠️ Nenhum grupo com ID válido foi encontrado. Verifique o console (F12) para mais detalhes.')
      }
    } catch (err) {
      console.error('❌ Erro ao buscar grupos:', err)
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

  const handleSelectImage = (imagem) => {
    setImagemSelecionada(imagem)
    setShowImageSelector(false)
  }

  const enviarImagens = async () => {
    if (!imagemSelecionada) {
      alert('Selecione uma imagem')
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

    console.log('🔑 Credenciais carregadas:')
    console.log('  - Base URL:', baseURL)
    console.log('  - Token:', token ? `${token.substring(0, 10)}...` : 'não encontrado')

    if (!baseURL || !token) {
      alert('Configure as credenciais UAZapi primeiro!')
      setEnviando(false)
      return
    }

    try {
      let sucessos = 0
      let erros = 0

      for (const grupoId of gruposSelecionados) {
        try {
          console.log('\n📤 ========== ENVIANDO ==========')
          console.log('Grupo ID:', grupoId)
          console.log('Imagem URL:', imagemSelecionada.url)
          console.log('Legenda:', legenda || '(sem legenda)')
          console.log('Mencionar todos:', mencionarTodos)

          // Montar payload - EXATAMENTE como no backend que funciona
          const payload = {
            number: grupoId,
            type: 'image',
            file: imagemSelecionada.url
          }

          // Adicionar texto/legenda e menção se for grupo (igual ao backend)
          if (grupoId.includes('@g.us')) {
            if (legenda) {
              payload.text = legenda
            }
            if (mencionarTodos) {
              payload.mentions = "all"
              console.log('📢 Adicionando mentions: "all"')
            }
          } else if (legenda) {
            payload.text = legenda
          }

          console.log('📦 Payload final:', JSON.stringify(payload, null, 2))

          // Enviar usando endpoint /send/media
          const response = await fetch(`${baseURL}/send/media`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'token': token
            },
            body: JSON.stringify(payload)
          })

          const result = await response.json()
          console.log('📥 Resposta:', result)

          if (response.ok) {
            sucessos++
            console.log('✅ Sucesso!')
          } else {
            erros++
            console.error('❌ Erro:', result)
          }

          // Aguardar 2 segundos entre envios
          await new Promise(resolve => setTimeout(resolve, 2000))
        } catch (err) {
          erros++
          console.error('❌ Exceção:', err)
        }
      }

      alert(`Envio concluído!\n✅ Sucessos: ${sucessos}\n❌ Erros: ${erros}`)

      if (sucessos > 0) {
        setImagemSelecionada(null)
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
        <div className="view-actions">
          <button className="btn-primary" onClick={loadGroups}>🔍 Buscar Grupos</button>
        </div>
        <div className="empty-state">
          <span className="empty-icon">🖼️</span>
          <h3>Enviar Imagens para Grupos</h3>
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
                  {grupo.id && <small style={{ color: '#666', fontSize: '11px' }}>🆔 {grupo.id}</small>}
                  {!grupo.id && <small style={{ color: '#f44336' }}>⚠️ Sem ID</small>}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="imagem-form">
          <h3>Imagem e Legenda</h3>

          {imagemSelecionada ? (
            <div className="imagem-selecionada">
              <img src={imagemSelecionada.url} alt={imagemSelecionada.nome} />
              <div className="imagem-info">
                <strong>{imagemSelecionada.nome}</strong>
                <button
                  className="btn-change"
                  onClick={() => setShowImageSelector(true)}
                >
                  🔄 Trocar Imagem
                </button>
              </div>
            </div>
          ) : (
            <button
              className="btn-select-image"
              onClick={() => setShowImageSelector(true)}
            >
              🖼️ Selecionar Imagem
            </button>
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
            disabled={enviando || gruposSelecionados.length === 0 || !imagemSelecionada}
          >
            {enviando ? '⏳ Enviando...' : `📤 Enviar para ${gruposSelecionados.length} grupo(s)`}
          </button>
        </div>
      </div>

      {showImageSelector && (
        <div className="modal-overlay" onClick={() => setShowImageSelector(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Selecione uma Imagem</h2>
              <button onClick={() => setShowImageSelector(false)} className="btn-close">✕</button>
            </div>
            <div className="modal-body">
              <BibliotecaImagens
                onSelectImage={handleSelectImage}
                showSelector={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EnviarComImagem
