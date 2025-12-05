import { useState, useEffect } from 'react'
import './AgendarMensagem.css'

function AgendarMensagem({ grupo, onClose, onAgendar }) {
  const [formData, setFormData] = useState({
    mensagem: '',
    data: '',
    hora: '',
    tipo: 'texto',
    grupoSelecionado: grupo?.id || '',
    imagemUrl: ''
  })
  const [grupos, setGrupos] = useState([])
  const [loadingGrupos, setLoadingGrupos] = useState(true)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    carregarGrupos()
  }, [])

  const carregarGrupos = async () => {
    try {
      const baseURL = localStorage.getItem('uazapi_url')
      const token = localStorage.getItem('uazapi_token')

      if (!baseURL || !token) {
        setLoadingGrupos(false)
        return
      }

      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default
      uazapiService.configure(baseURL, token)
      
      const result = await uazapiService.getGroups()
      
      if (result.success) {
        setGrupos(result.data)
        // Se veio um grupo pré-selecionado, usar seu ID
        if (grupo?.id) {
          setFormData(prev => ({ ...prev, grupoSelecionado: grupo.id }))
        }
      }
    } catch (error) {
      console.error('Erro ao carregar grupos:', error)
    } finally {
      setLoadingGrupos(false)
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
    if (!formData.mensagem.trim()) {
      setErro('Digite uma mensagem')
      setLoading(false)
      return
    }

    if (!formData.data || !formData.hora) {
      setErro('Selecione data e hora')
      setLoading(false)
      return
    }

    // Verificar se a data/hora é futura (com margem de 1 minuto)
    const agendamento = new Date(`${formData.data}T${formData.hora}`)
    const agora = new Date()
    const umMinutoAtras = new Date(agora.getTime() - 60000) // 1 minuto atrás
    
    if (agendamento <= umMinutoAtras) {
      setErro('A data/hora deve ser futura (pelo menos 1 minuto à frente)')
      setLoading(false)
      return
    }

    try {
      const grupoId = formData.grupoSelecionado
      
      if (!grupoId) {
        setErro('Selecione um grupo')
        setLoading(false)
        return
      }

      const grupoSelecionado = grupos.find(g => g.id === grupoId)
      
      console.log('🔍 Grupo selecionado:', grupoSelecionado)
      console.log('🔍 ID do grupo:', grupoId)

      // Salvar no Supabase
      const { supabase } = await import('../services/supabase')
      const { data: session } = await supabase.auth.getSession()
      
      // Salvar o objeto grupo completo como JSON para debug
      console.log('📦 Objeto grupo completo:', JSON.stringify(grupo, null, 2))
      
      const agendamentoData = {
        user_id: session.session.user.id,
        grupo_id: grupoId,
        grupo_nome: grupoSelecionado?.name || 'Grupo sem nome',
        mensagem: formData.mensagem,
        data_hora: agendamento.toISOString(),
        tipo: formData.tipo,
        imagem_url: formData.imagemUrl || null,
        status: 'pendente'
      }

      console.log('Dados do agendamento:', agendamentoData)

      const { data, error } = await supabase
        .from('agendamentos')
        .insert([agendamentoData])
        .select()

      if (error) throw error

      console.log('Agendamento salvo:', data)
      onAgendar(data[0])
      onClose()
    } catch (error) {
      console.error('Erro ao agendar:', error)
      setErro('Erro ao agendar mensagem: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content agendar-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📅 Agendar Mensagem</h2>
          <button onClick={onClose} className="btn-close">✕</button>
        </div>
        
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Selecione o Grupo</label>
              {loadingGrupos ? (
                <p>Carregando grupos...</p>
              ) : (
                <select
                  name="grupoSelecionado"
                  value={formData.grupoSelecionado}
                  onChange={handleChange}
                  required
                >
                  <option value="">Selecione um grupo</option>
                  {grupos.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.participants} membros)
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group">
              <label>Tipo de Mensagem</label>
              <select
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
              >
                <option value="texto">📝 Apenas Texto</option>
                <option value="imagem">🖼️ Imagem com Texto</option>
              </select>
            </div>

            {formData.tipo === 'imagem' && (
              <div className="form-group">
                <label>URL da Imagem</label>
                <input
                  type="url"
                  name="imagemUrl"
                  value={formData.imagemUrl}
                  onChange={handleChange}
                  placeholder="https://exemplo.com/imagem.jpg"
                  required={formData.tipo === 'imagem'}
                />
                <small>Cole a URL pública da imagem (Supabase Storage, Imgur, etc)</small>
              </div>
            )}

            <div className="form-group">
              <label>{formData.tipo === 'imagem' ? 'Legenda da Imagem' : 'Mensagem'}</label>
              <textarea
                name="mensagem"
                value={formData.mensagem}
                onChange={handleChange}
                placeholder={formData.tipo === 'imagem' ? 'Digite a legenda da imagem...' : 'Digite sua mensagem aqui...'}
                rows="5"
                required
              />
              <span className="char-count">{formData.mensagem.length} caracteres</span>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Data</label>
                <input
                  type="date"
                  name="data"
                  value={formData.data}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Hora</label>
                <input
                  type="time"
                  name="hora"
                  value={formData.hora}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {erro && <div className="error-message">{erro}</div>}

            <div className="modal-actions">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancelar
              </button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Agendando...' : '📅 Agendar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AgendarMensagem
