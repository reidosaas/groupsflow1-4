import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import uazapiService from '../services/uazapi'
import './ConectarInstancia.css'

function ConectarInstancia() {
  const [credenciais, setCredenciais] = useState(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)
  const [qrCode, setQrCode] = useState(null)
  const [loadingQR, setLoadingQR] = useState(false)
  const [statusInstancia, setStatusInstancia] = useState(null)

  useEffect(() => {
    loadCredenciais()
  }, [])

  const loadCredenciais = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        setErro('Você precisa estar autenticado')
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('credenciais_uazapi')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          setErro('Nenhuma instância configurada. Entre em contato com o administrador.')
        } else {
          setErro('Erro ao carregar: ' + error.message)
        }
      } else {
        setCredenciais(data)
      }
    } catch (error) {
      setErro('Erro: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const gerarQRCode = async () => {
    if (!credenciais) {
      alert('Nenhuma instância configurada!')
      return
    }

    setLoadingQR(true)
    setQrCode(null)
    setStatusInstancia(null)
    setErro(null)

    try {
      console.log('📱 Gerando QR Code...')
      const result = await uazapiService.getQRCode()
      
      console.log('📊 Resultado:', result)
      
      if (result.success) {
        if (result.data.qrcode) {
          setQrCode(result.data.qrcode)
          setStatusInstancia(result.data)
        } else if (result.data.status === 'connected') {
          alert('✅ WhatsApp já está conectado!')
          setStatusInstancia(result.data)
        } else {
          setErro('QR Code não disponível. Tente novamente em alguns segundos.')
        }
      } else {
        setErro(result.error || 'Erro ao gerar QR Code')
      }
    } catch (error) {
      console.error('❌ Erro:', error)
      setErro('Erro ao gerar QR Code: ' + error.message)
    } finally {
      setLoadingQR(false)
    }
  }

  const desconectar = async () => {
    if (!confirm('Deseja desconectar o WhatsApp?')) return

    try {
      const result = await uazapiService.disconnect()
      
      if (result.success) {
        alert('✅ WhatsApp desconectado com sucesso!')
        setQrCode(null)
        setStatusInstancia(null)
      } else {
        alert('Erro ao desconectar: ' + result.error)
      }
    } catch (error) {
      alert('Erro ao desconectar: ' + error.message)
    }
  }

  if (loading) {
    return (
      <div className="conectar-instancia">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando...</p>
        </div>
      </div>
    )
  }

  if (erro && !credenciais) {
    return (
      <div className="conectar-instancia">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h3>Instância não configurada</h3>
          <p>{erro}</p>
          <div style={{ marginTop: '20px', padding: '15px', background: '#fff3cd', borderRadius: '8px', border: '1px solid #ffc107' }}>
            <p style={{ margin: 0, color: '#856404', fontSize: '14px' }}>
              <strong>💡 O que fazer:</strong><br/>
              Entre em contato com o administrador do sistema para que ele configure sua instância WhatsApp.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="conectar-instancia">
      <div className="instancia-header">
        <h2>📱 Conectar WhatsApp</h2>
        <button className="btn-refresh" onClick={loadCredenciais}>
          🔄 Atualizar
        </button>
      </div>

      {credenciais && (
        <div className="instancia-info">
          <div className="info-card">
            <div className="info-icon">📱</div>
            <div className="info-content">
              <h3>Sua Instância</h3>
              <p><strong>Nome:</strong> {credenciais.instance_name || 'Sem nome'}</p>
              <p><strong>Criada em:</strong> {new Date(credenciais.created_at).toLocaleDateString('pt-BR')}</p>
            </div>
          </div>

          {statusInstancia && (
            <div className="info-card">
              <div className="info-icon">
                {statusInstancia.status === 'connected' ? '✅' : '🔴'}
              </div>
              <div className="info-content">
                <h3>Status da Conexão</h3>
                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`status-badge ${statusInstancia.status === 'connected' ? 'connected' : 'disconnected'}`}>
                    {statusInstancia.status || 'Desconhecido'}
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {erro && (
        <div className="error-box">
          <span className="error-icon">⚠️</span>
          <p>{erro}</p>
        </div>
      )}

      {qrCode ? (
        <div className="qrcode-container">
          <h3>📱 Escaneie o QR Code</h3>
          <div className="qrcode-wrapper">
            <img 
              src={qrCode.startsWith('data:') ? qrCode : `data:image/png;base64,${qrCode}`}
              alt="QR Code WhatsApp" 
              className="qrcode-image"
            />
          </div>
          
          <div className="info-box instructions">
            <h4>📱 Como conectar:</h4>
            <ol>
              <li>Abra o <strong>WhatsApp</strong> no seu celular</li>
              <li>Toque em <strong>Mais opções (⋮)</strong> ou <strong>Configurações</strong></li>
              <li>Toque em <strong>Aparelhos conectados</strong></li>
              <li>Toque em <strong>Conectar um aparelho</strong></li>
              <li>Aponte o celular para esta tela para escanear o código</li>
            </ol>
          </div>

          <div className="action-buttons">
            <button 
              className="btn-primary" 
              onClick={gerarQRCode}
              disabled={loadingQR}
            >
              {loadingQR ? '⏳ Atualizando...' : '🔄 Atualizar QR Code'}
            </button>
            <button 
              className="btn-secondary" 
              onClick={desconectar}
            >
              🚫 Desconectar
            </button>
          </div>
        </div>
      ) : (
        <div className="connect-section">
          <div style={{ padding: '20px', background: '#e3f2fd', borderRadius: '8px', border: '1px solid #2196f3', marginBottom: '20px' }}>
            <p style={{ margin: 0, fontSize: '14px', color: '#1976d2' }}>
              <strong>📱 Conecte seu WhatsApp</strong><br/>
              Clique no botão abaixo para gerar o QR Code e conectar seu WhatsApp a esta instância.
            </p>
          </div>

          <button 
            className="btn-primary btn-large" 
            onClick={gerarQRCode}
            disabled={loadingQR}
          >
            {loadingQR ? '⏳ Gerando QR Code...' : '📱 Gerar QR Code'}
          </button>

          {statusInstancia && statusInstancia.status === 'connected' && (
            <div className="success-box">
              <span className="success-icon">✅</span>
              <p><strong>WhatsApp Conectado!</strong></p>
              <p>Sua instância está ativa e funcionando.</p>
              <button 
                className="btn-secondary" 
                onClick={desconectar}
                style={{ marginTop: '15px' }}
              >
                🚫 Desconectar
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ConectarInstancia
