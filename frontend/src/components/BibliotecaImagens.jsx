import { useState, useEffect } from 'react'
import './BibliotecaImagens.css'

function BibliotecaImagens({ onSelectImage, showSelector = false, tipoFiltro = 'todos' }) {
  const [imagens, setImagens] = useState([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [tipoArquivo, setTipoArquivo] = useState('imagem')
  const [formData, setFormData] = useState({
    nome: '',
    descricao: ''
  })

  useEffect(() => {
    loadImagens()
  }, [])

  const loadImagens = async () => {
    setLoading(true)
    try {
      const { supabase } = await import('../services/supabase')
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      const { data, error } = await supabase
        .from('imagens_biblioteca')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      setImagens(data || [])
    } catch (error) {
      console.error('Erro ao carregar imagens:', error)
      alert('Erro ao carregar imagens: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Detectar tipo de arquivo
    let tipo = 'outro'
    if (file.type.startsWith('image/')) {
      tipo = 'imagem'
    } else if (file.type.startsWith('audio/')) {
      tipo = 'audio'
    } else if (file.type.startsWith('video/')) {
      tipo = 'video'
    }

    setTipoArquivo(tipo)

    // Validar tipo
    const tiposPermitidos = ['image/', 'audio/', 'video/']
    const tipoValido = tiposPermitidos.some(t => file.type.startsWith(t))
    
    if (!tipoValido) {
      alert('Por favor, selecione apenas imagens, áudios ou vídeos')
      return
    }

    // Validar tamanho (máx 16MB para WhatsApp)
    if (file.size > 16 * 1024 * 1024) {
      alert('Arquivo muito grande! Máximo 16MB')
      return
    }

    setSelectedFile(file)
    
    // Gerar preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewUrl(reader.result)
    }
    reader.readAsDataURL(file)

    // Sugerir nome
    if (!formData.nome) {
      setFormData(prev => ({
        ...prev,
        nome: file.name.replace(/\.[^/.]+$/, '')
      }))
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Selecione uma imagem primeiro')
      return
    }

    if (!formData.nome.trim()) {
      alert('Digite um nome para a imagem')
      return
    }

    setUploading(true)

    try {
      const { supabase } = await import('../services/supabase')
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        alert('Você precisa estar autenticado')
        return
      }

      // Gerar nome único para o arquivo
      const fileExt = selectedFile.name.split('.').pop()
      const fileName = `${user.id}/${Date.now()}.${fileExt}`

      // Upload para o Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('mensagens-imagens')
        .upload(fileName, selectedFile, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) throw uploadError

      // Obter URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('mensagens-imagens')
        .getPublicUrl(fileName)

      // Obter dimensões apenas para imagens
      let largura = null
      let altura = null
      
      if (tipoArquivo === 'imagem') {
        const img = new Image()
        img.src = previewUrl
        await new Promise(resolve => {
          img.onload = resolve
        })
        largura = img.width
        altura = img.height
      }

      // Salvar no banco de dados
      // Tentar com tipo_arquivo primeiro
      let { data: dbData, error: dbError } = await supabase
        .from('imagens_biblioteca')
        .insert({
          user_id: user.id,
          nome: formData.nome,
          descricao: formData.descricao,
          url: publicUrl,
          storage_path: fileName,
          tipo: selectedFile.type,
          tipo_arquivo: tipoArquivo,
          tamanho: selectedFile.size,
          largura: largura,
          altura: altura
        })
        .select()
        .single()

      // Se der erro de coluna não existir, tentar sem tipo_arquivo
      if (dbError && dbError.message.includes('tipo_arquivo')) {
        console.log('⚠️ Coluna tipo_arquivo não existe, execute o SQL: frontend/supabase_add_tipo_biblioteca.sql')
        const result = await supabase
          .from('imagens_biblioteca')
          .insert({
            user_id: user.id,
            nome: formData.nome,
            descricao: formData.descricao,
            url: publicUrl,
            storage_path: fileName,
            tipo: selectedFile.type,
            tamanho: selectedFile.size,
            largura: largura,
            altura: altura
          })
          .select()
          .single()
        
        dbData = result.data
        dbError = result.error
      }

      if (dbError) throw dbError

      const tipoNome = tipoArquivo === 'imagem' ? 'Imagem' : tipoArquivo === 'audio' ? 'Áudio' : 'Vídeo'
      alert(`✅ ${tipoNome} enviado com sucesso!`)
      
      // Limpar formulário
      setSelectedFile(null)
      setPreviewUrl(null)
      setFormData({ nome: '', descricao: '' })
      document.getElementById('fileInput').value = ''
      
      // Recarregar lista
      loadImagens()

    } catch (error) {
      console.error('Erro ao fazer upload:', error)
      alert('Erro ao fazer upload: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (imagem) => {
    if (!confirm(`Deletar "${imagem.nome}"?`)) return

    try {
      const { supabase } = await import('../services/supabase')

      // Deletar do Storage
      const { error: storageError } = await supabase.storage
        .from('mensagens-imagens')
        .remove([imagem.storage_path])

      if (storageError) throw storageError

      // Deletar do banco
      const { error: dbError } = await supabase
        .from('imagens_biblioteca')
        .delete()
        .eq('id', imagem.id)

      if (dbError) throw dbError

      alert('✅ Imagem deletada!')
      loadImagens()

    } catch (error) {
      console.error('Erro ao deletar:', error)
      alert('Erro ao deletar: ' + error.message)
    }
  }

  const handleSelect = (imagem) => {
    if (onSelectImage) {
      onSelectImage(imagem)
    }
  }

  if (showSelector) {
    return (
      <div className="image-selector">
        <h3>Selecione uma Imagem</h3>
        {loading ? (
          <div className="loading">Carregando...</div>
        ) : (
          <div className="images-grid-selector">
            {imagens.map(img => (
              <div 
                key={img.id} 
                className="image-card-selector"
                onClick={() => handleSelect(img)}
              >
                <img src={img.url} alt={img.nome} />
                <div className="image-name">{img.nome}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="biblioteca-imagens">
      <div className="upload-section">
        <h2>📤 Enviar Arquivo (Imagem, Áudio ou Vídeo)</h2>
        
        <div className="info-box" style={{
          background: '#fff3cd',
          border: '1px solid #ffc107',
          borderRadius: '8px',
          padding: '12px 16px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#856404'
        }}>
          <span style={{fontSize: '24px'}}>⚠️</span>
          <div style={{color: '#856404'}}>
            <strong>Importante:</strong> Para envio via WhatsApp, use apenas imagens em formato <strong>JPG/JPEG</strong>. 
            Outros formatos (PNG, WEBP, etc) podem causar erro no envio.
          </div>
        </div>
        
        <div className="upload-form">
          <div className="file-input-wrapper">
            <input
              type="file"
              id="fileInput"
              accept="image/*,audio/*,video/*"
              onChange={handleFileSelect}
              className="file-input"
            />
            <label htmlFor="fileInput" className="file-input-label">
              📁 Escolher Arquivo
            </label>
          </div>

          {selectedFile && (
            <div className="preview-section">
              {tipoArquivo === 'imagem' && previewUrl && (
                <img src={previewUrl} alt="Preview" className="preview-image" />
              )}
              {tipoArquivo === 'audio' && (
                <div className="file-preview-icon">
                  <div style={{fontSize: '80px'}}>🎵</div>
                  <p>{selectedFile.name}</p>
                  <p>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              )}
              {tipoArquivo === 'video' && (
                <div className="file-preview-icon">
                  <div style={{fontSize: '80px'}}>🎬</div>
                  <p>{selectedFile.name}</p>
                  <p>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              )}
              
              <div className="form-fields">
                <div className="form-group">
                  <label>Nome do Arquivo *</label>
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData({...formData, nome: e.target.value})}
                    placeholder={`Ex: ${tipoArquivo === 'imagem' ? 'Banner Promoção' : tipoArquivo === 'audio' ? 'Áudio Anúncio' : 'Vídeo Tutorial'}`}
                  />
                </div>

                <div className="form-group">
                  <label>Descrição (opcional)</label>
                  <textarea
                    value={formData.descricao}
                    onChange={(e) => setFormData({...formData, descricao: e.target.value})}
                    placeholder={`Ex: ${tipoArquivo === 'imagem' ? 'Banner para promoção' : tipoArquivo === 'audio' ? 'Áudio de anúncio' : 'Vídeo explicativo'}`}
                    rows={3}
                  />
                </div>

                <button
                  className="btn-upload"
                  onClick={handleUpload}
                  disabled={uploading}
                >
                  {uploading ? '⏳ Enviando...' : `📤 Enviar ${tipoArquivo === 'imagem' ? 'Imagem' : tipoArquivo === 'audio' ? 'Áudio' : 'Vídeo'}`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="images-section">
        <div className="section-header">
          <h2>🖼️ Minhas Imagens ({imagens.length})</h2>
          <button className="btn-refresh" onClick={loadImagens}>
            🔄 Atualizar
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            <span className="loading-icon">⏳</span>
            <p>Carregando imagens...</p>
          </div>
        ) : imagens.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🖼️</span>
            <h3>Nenhuma imagem ainda</h3>
            <p>Envie sua primeira imagem usando o formulário acima</p>
          </div>
        ) : (
          <div className="images-grid">
            {imagens.map(img => (
              <div key={img.id} className="image-card">
                <div className="image-preview">
                  <img src={img.url} alt={img.nome} />
                </div>
                <div className="image-info">
                  <h4>{img.nome}</h4>
                  {img.descricao && <p className="image-desc">{img.descricao}</p>}
                  <div className="image-meta">
                    <span>📏 {img.largura}x{img.altura}</span>
                    <span>💾 {(img.tamanho / 1024).toFixed(1)}KB</span>
                  </div>
                  <div className="image-actions">
                    <button
                      className="btn-copy"
                      onClick={() => {
                        navigator.clipboard.writeText(img.url)
                        alert('✅ URL copiada!')
                      }}
                    >
                      📋 Copiar URL
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(img)}
                    >
                      🗑️ Deletar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default BibliotecaImagens
