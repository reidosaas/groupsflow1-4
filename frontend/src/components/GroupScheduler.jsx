import React, { useState, useEffect } from 'react'
import uazapiService from '../services/uazapi'
import './GroupScheduler.css'

function GroupScheduler() {
  const [groups, setGroups] = useState([])
  const [scheduledMessages, setScheduledMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  
  const [formData, setFormData] = useState({
    groupId: '',
    messageType: 'text',
    text: '',
    file: '',
    scheduledDate: '',
    scheduledTime: ''
  })

  useEffect(() => {
    loadGroups()
    loadScheduledMessages()
  }, [])

  useEffect(() => {
    // Verificar mensagens agendadas a cada 30 segundos
    const interval = setInterval(() => {
      checkAndSendScheduledMessages()
    }, 30000)
    
    // Verificar imediatamente ao carregar
    checkAndSendScheduledMessages()
    
    return () => clearInterval(interval)
  }, [scheduledMessages])

  const loadGroups = async () => {
    setLoading(true)
    try {
      const result = await uazapiService.getGroups()
      if (result.success) {
        setGroups(result.data)
      }
    } catch (error) {
      console.error('Erro ao carregar grupos:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadScheduledMessages = () => {
    const saved = localStorage.getItem('scheduledMessages')
    if (saved) {
      setScheduledMessages(JSON.parse(saved))
    }
  }

  const saveScheduledMessages = (messages) => {
    localStorage.setItem('scheduledMessages', JSON.stringify(messages))
    setScheduledMessages(messages)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const scheduledDateTime = new Date(`${formData.scheduledDate}T${formData.scheduledTime}`)
    
    if (scheduledDateTime <= new Date()) {
      alert('A data e hora devem ser futuras!')
      return
    }

    const newMessage = {
      id: Date.now(),
      ...formData,
      scheduledDateTime: scheduledDateTime.toISOString(),
      status: 'pending',
      createdAt: new Date().toISOString()
    }

    const updated = [...scheduledMessages, newMessage]
    saveScheduledMessages(updated)
    
    setShowForm(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      groupId: '',
      messageType: 'text',
      text: '',
      file: '',
      scheduledDate: '',
      scheduledTime: ''
    })
  }

  const cancelScheduled = (id) => {
    if (window.confirm('Deseja cancelar este agendamento?')) {
      const updated = scheduledMessages.filter(msg => msg.id !== id)
      saveScheduledMessages(updated)
    }
  }

  const getGroupName = (groupId) => {
    const group = groups.find(g => g.id === groupId)
    return group ? group.name : groupId
  }

  const checkAndSendScheduledMessages = async () => {
    const now = new Date()
    const messagesToSend = scheduledMessages.filter(msg => {
      const scheduledTime = new Date(msg.scheduledDateTime)
      return msg.status === 'pending' && scheduledTime <= now
    })

    if (messagesToSend.length === 0) return

    console.log(`📤 Enviando ${messagesToSend.length} mensagem(ns) agendada(s)...`)

    for (const msg of messagesToSend) {
      try {
        let result
        
        if (msg.messageType === 'text') {
          result = await uazapiService.sendTextToGroup(msg.groupId, msg.text)
        } else {
          result = await uazapiService.sendMediaToGroup(
            msg.groupId,
            msg.messageType,
            msg.file,
            msg.text
          )
        }

        if (result.success) {
          // Atualizar status para enviado
          const updated = scheduledMessages.map(m => 
            m.id === msg.id 
              ? { ...m, status: 'sent', sentAt: new Date().toISOString() }
              : m
          )
          saveScheduledMessages(updated)
          console.log(`✅ Mensagem enviada para ${getGroupName(msg.groupId)}`)
        } else {
          // Marcar como erro
          const updated = scheduledMessages.map(m => 
            m.id === msg.id 
              ? { ...m, status: 'error', error: result.error }
              : m
          )
          saveScheduledMessages(updated)
          console.error(`❌ Erro ao enviar para ${getGroupName(msg.groupId)}:`, result.error)
        }
      } catch (error) {
        console.error('Erro ao processar mensagem:', error)
      }
    }
  }

  return (
    <div className="scheduler-container">
      <div className="scheduler-header">
        <h1>📅 Agendamento de Mensagens em Grupos</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="btn-new-schedule"
        >
          {showForm ? '✕ Cancelar' : '➕ Nova Mensagem'}
        </button>
      </div>

      {showForm && (
        <div className="schedule-form-card">
          <h2>Agendar Nova Mensagem</h2>
          <form onSubmit={handleSubmit} className="schedule-form">
            <div className="form-group">
              <label>Grupo</label>
              <select
                value={formData.groupId}
                onChange={(e) => setFormData({...formData, groupId: e.target.value})}
                required
              >
                <option value="">Selecione um grupo</option>
                {groups.map(group => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Tipo de Mensagem</label>
              <select
                value={formData.messageType}
                onChange={(e) => setFormData({...formData, messageType: e.target.value})}
              >
                <option value="text">Texto</option>
                <option value="image">Imagem</option>
                <option value="video">Vídeo</option>
                <option value="document">Documento</option>
              </select>
            </div>

            <div className="form-group">
              <label>Mensagem</label>
              <textarea
                value={formData.text}
                onChange={(e) => setFormData({...formData, text: e.target.value})}
                placeholder="Digite sua mensagem..."
                rows="4"
                required
              />
            </div>

            {formData.messageType !== 'text' && (
              <div className="form-group">
                <label>URL do Arquivo</label>
                <input
                  type="url"
                  value={formData.file}
                  onChange={(e) => setFormData({...formData, file: e.target.value})}
                  placeholder="https://exemplo.com/arquivo.jpg"
                  required
                />
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label>Data</label>
                <input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({...formData, scheduledDate: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Hora</label>
                <input
                  type="time"
                  value={formData.scheduledTime}
                  onChange={(e) => setFormData({...formData, scheduledTime: e.target.value})}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-schedule">
              📅 Agendar Mensagem
            </button>
          </form>
        </div>
      )}

      <div className="scheduled-list">
        <h2>⏳ Mensagens Agendadas ({scheduledMessages.filter(m => m.status === 'pending').length})</h2>
        
        {scheduledMessages.filter(m => m.status === 'pending').length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma mensagem agendada</p>
          </div>
        ) : (
          <div className="messages-grid">
            {scheduledMessages
              .filter(m => m.status === 'pending')
              .sort((a, b) => new Date(a.scheduledDateTime) - new Date(b.scheduledDateTime))
              .map(msg => (
                <div key={msg.id} className="message-card pending">
                  <div className="message-header">
                    <span className="group-name">{getGroupName(msg.groupId)}</span>
                    <span className="message-type">{msg.messageType}</span>
                  </div>
                  
                  <div className="message-content">
                    <p>{msg.text}</p>
                  </div>
                  
                  <div className="message-schedule">
                    <span>📅 {new Date(msg.scheduledDateTime).toLocaleString('pt-BR')}</span>
                  </div>
                  
                  <button 
                    onClick={() => cancelScheduled(msg.id)}
                    className="btn-cancel"
                  >
                    🗑️ Cancelar
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>

      <div className="history-list">
        <h2>✅ Histórico de Envios ({scheduledMessages.filter(m => m.status === 'sent').length})</h2>
        
        {scheduledMessages.filter(m => m.status === 'sent').length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma mensagem enviada ainda</p>
          </div>
        ) : (
          <div className="messages-grid">
            {scheduledMessages
              .filter(m => m.status === 'sent')
              .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
              .map(msg => (
                <div key={msg.id} className="message-card sent">
                  <div className="message-header">
                    <span className="group-name">{getGroupName(msg.groupId)}</span>
                    <span className="message-type">{msg.messageType}</span>
                  </div>
                  
                  <div className="message-content">
                    <p>{msg.text}</p>
                  </div>
                  
                  <div className="message-schedule">
                    <span>✅ Enviado em: {new Date(msg.sentAt).toLocaleString('pt-BR')}</span>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default GroupScheduler
