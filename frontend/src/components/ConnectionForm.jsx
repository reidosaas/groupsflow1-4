import React, { useState } from 'react'
import uazapiService from '../services/uazapi'
import './ConnectionForm.css'

function ConnectionForm({ onConnectionSuccess }) {
  const [formData, setFormData] = useState({
    baseURL: '',
    token: ''
  })
  const [loading, setLoading] = useState(false)
  const [reconnecting, setReconnecting] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [newName, setNewName] = useState('')
  const [status, setStatus] = useState(null)
  const [instanceInfo, setInstanceInfo] = useState(null)
  const [qrCode, setQrCode] = useState(null)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleReconnect = async () => {
    setReconnecting(true)
    setQrCode(null)
    
    try {
      // Chamar endpoint de reconexão
      const result = await uazapiService.reconnect()
      
      if (result.success) {
        setStatus({
          type: 'success',
          message: 'Reconexão iniciada! Escaneie o QR Code.'
        })
        
        // Buscar QR Code
        const qrResult = await uazapiService.getQRCode()
        if (qrResult.success && qrResult.data && qrResult.data.qrcode) {
          setQrCode(qrResult.data.qrcode)
        }
        
        // Atualizar status
        setTimeout(() => handleConnect({ preventDefault: () => {} }), 2000)
      } else {
        setStatus({
          type: 'error',
          message: `Erro ao reconectar: ${result.error}`
        })
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: `Erro ao reconectar: ${error.message}`
      })
    } finally {
      setReconnecting(false)
    }
  }

  const handleDisconnect = async () => {
    if (!window.confirm('Tem certeza que deseja desconectar? Será necessário escanear o QR Code novamente.')) {
      return
    }

    setDisconnecting(true)
    
    try {
      const result = await uazapiService.disconnect()
      
      if (result.success) {
        setStatus({
          type: 'success',
          message: 'Desconectado com sucesso!'
        })
        
        // Atualizar status
        setTimeout(() => handleConnect({ preventDefault: () => {} }), 1000)
      } else {
        setStatus({
          type: 'error',
          message: `Erro ao desconectar: ${result.error}`
        })
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: `Erro ao desconectar: ${error.message}`
      })
    } finally {
      setDisconnecting(false)
    }
  }

  const handleUpdateName = async () => {
    if (!newName.trim()) {
      setStatus({
        type: 'error',
        message: 'Digite um nome válido'
      })
      return
    }

    try {
      const result = await uazapiService.updateInstanceName(newName)
      
      if (result.success) {
        setStatus({
          type: 'success',
          message: 'Nome atualizado com sucesso!'
        })
        
        setInstanceInfo({
          ...instanceInfo,
          name: newName
        })
        
        setEditingName(false)
        setNewName('')
      } else {
        setStatus({
          type: 'error',
          message: `Erro ao atualizar nome: ${result.error}`
        })
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: `Erro ao atualizar nome: ${error.message}`
      })
    }
  }

  const handleConnect = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)
    setQrCode(null)
    setInstanceInfo(null)

    try {
      // Configurar o serviço
      uazapiService.configure(formData.baseURL, formData.token)

      // Testar conexão e buscar status
      const result = await uazapiService.testConnection()
      
      if (result.success) {
        const statusData = result.data
        
        setStatus({
          type: 'success',
          message: 'Conexão estabelecida com sucesso!'
        })

        // Log completo dos dados para debug
        console.log('📊 Dados completos da instância:', statusData)
        
        // Interpretar o status corretamente
        const isConnected = statusData.status === 'connected'
        const isConnecting = statusData.status === 'connecting'
        const isDisconnected = statusData.status === 'disconnected'

        // Notificar sucesso da conexão
        if (onConnectionSuccess && isConnected) {
          onConnectionSuccess()
        }
        
        // Armazenar informações da instância
        setInstanceInfo({
          status: statusData.status,
          name: statusData.name || statusData.instanceName || 'Sem nome',
          number: statusData.number || statusData.phone || statusData.phoneNumber,
          connected: isConnected,
          connecting: isConnecting,
          disconnected: isDisconnected
        })

        // Se não estiver conectado, buscar QR Code
        if (statusData.status !== 'connected' && !statusData.connected) {
          // Verificar se já tem QR code na resposta
          const qr = statusData.qrcode || statusData.qr || statusData.base64 || statusData.qrCode
          
          if (qr) {
            setQrCode(qr)
          } else {
            // Tentar buscar novamente
            const qrResult = await uazapiService.getQRCode()
            if (qrResult.success && qrResult.data && qrResult.data.qrcode) {
              setQrCode(qrResult.data.qrcode)
            }
          }
        }
      } else {
        setStatus({
          type: 'error',
          message: `Erro ao conectar: ${result.error}`
        })
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: `Erro inesperado: ${error.message}`
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="connection-container">
      <div className="connection-card">
        <div className="card-header">
          <h1>🚀 Multi Atendimento</h1>
          <p>Conecte sua instância Uazapi</p>
        </div>

        <form onSubmit={handleConnect} className="connection-form">
          <div className="form-group">
            <label htmlFor="baseURL">Server URL</label>
            <input
              type="text"
              id="baseURL"
              name="baseURL"
              value={formData.baseURL}
              onChange={handleChange}
              placeholder="https://topconversa.uazapi.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="token">Instance Token</label>
            <input
              type="text"
              id="token"
              name="token"
              value={formData.token}
              onChange={handleChange}
              placeholder="cbb9b248-8c0b-4dd9-9ee8-10b236bbcf2f"
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn-connect"
            disabled={loading}
          >
            {loading ? 'Conectando...' : 'Conectar'}
          </button>
        </form>

        {status && (
          <div className={`status-message ${status.type}`}>
            {status.message}
          </div>
        )}

        {instanceInfo && (
          <div className="instance-info">
            <h3>📱 Informações da Instância</h3>
            
            <div className="info-item">
              <span className="info-label">Nome:</span>
              {!editingName ? (
                <div className="name-display">
                  <span className="info-value">{instanceInfo.name}</span>
                  <button 
                    onClick={() => {
                      setEditingName(true)
                      setNewName(instanceInfo.name)
                    }}
                    className="btn-edit-name"
                    title="Editar nome"
                  >
                    ✏️
                  </button>
                </div>
              ) : (
                <div className="name-edit">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Nome da instância"
                    className="input-name"
                  />
                  <button onClick={handleUpdateName} className="btn-save-name">✓</button>
                  <button onClick={() => setEditingName(false)} className="btn-cancel-name">✕</button>
                </div>
              )}
            </div>
            
            <div className="info-item">
              <span className="info-label">Status:</span>
              <span className={`info-value status-${instanceInfo.status}`}>
                {instanceInfo.connected && '✅ Conectado'}
                {instanceInfo.connecting && '🔄 Conectando...'}
                {instanceInfo.disconnected && '⚠️ Desconectado'}
              </span>
            </div>
            {instanceInfo.number && (
              <div className="info-item">
                <span className="info-label">Número:</span>
                <span className="info-value">{instanceInfo.number}</span>
              </div>
            )}
            
            <div className="action-buttons">
              {instanceInfo.disconnected && (
                <button 
                  onClick={handleReconnect}
                  className="btn-reconnect"
                  disabled={reconnecting}
                >
                  {reconnecting ? 'Reconectando...' : '🔄 Reconectar'}
                </button>
              )}
              
              {instanceInfo.connected && (
                <button 
                  onClick={handleDisconnect}
                  className="btn-disconnect"
                  disabled={disconnecting}
                >
                  {disconnecting ? 'Desconectando...' : '🔌 Desconectar'}
                </button>
              )}
            </div>
          </div>
        )}

        {qrCode && (
          <div className="qrcode-container">
            <h3>Escaneie o QR Code</h3>
            <img src={qrCode} alt="QR Code WhatsApp" />
            <p>Abra o WhatsApp no seu celular e escaneie este código</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ConnectionForm
