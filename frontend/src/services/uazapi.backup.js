import axios from 'axios'

class UazapiService {
  constructor() {
    this.baseURL = null
    this.token = null
    this.client = null
  }

  configure(baseURL, token) {
    this.baseURL = baseURL
    this.token = token
    
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
        'token': this.token
      }
    })
  }

  async testConnection() {
    // Testar diferentes formas de enviar o token
    const attempts = [
      // Tentativa 1: Token no header 'token'
      { 
        headers: { 'token': this.token },
        url: '/instance/status',
        description: 'Header: token'
      },
      // Tentativa 2: Token no header 'apikey'
      { 
        headers: { 'apikey': this.token },
        url: '/instance/status',
        description: 'Header: apikey'
      },
      // Tentativa 3: Token no header 'Authorization'
      { 
        headers: { 'Authorization': `Bearer ${this.token}` },
        url: '/instance/status',
        description: 'Header: Authorization Bearer'
      },
      // Tentativa 4: Token como query parameter
      { 
        headers: {},
        url: `/instance/status?token=${this.token}`,
        description: 'Query: token'
      },
      // Tentativa 5: Token na URL
      { 
        headers: {},
        url: `/${this.token}/instance/status`,
        description: 'URL: /{token}/instance/status'
      }
    ]

    for (const attempt of attempts) {
      try {
        console.log(`🔍 Tentando: ${attempt.description}`)
        const response = await axios.get(this.baseURL + attempt.url, {
          headers: {
            'Content-Type': 'application/json',
            ...attempt.headers
          }
        })
        console.log('✅ Sucesso!', attempt.description, response.data)
        
        // Atualizar o client com a configuração que funcionou
        this.client = axios.create({
          baseURL: this.baseURL,
          headers: {
            'Content-Type': 'application/json',
            ...attempt.headers
          }
        })
        
        return {
          success: true,
          data: response.data
        }
      } catch (error) {
        console.log(`❌ Falhou: ${attempt.description}`, error.response?.data?.message || error.message)
        continue
      }
    }

    return {
      success: false,
      error: 'Não foi possível conectar. Verifique suas credenciais.'
    }
  }

  async getQRCode() {
    try {
      // Buscar o status que contém o QR code
      const response = await this.client.get('/instance/status')
      
      // O QR code pode vir em diferentes formatos
      const qrcode = response.data.qrcode || 
                     response.data.qr || 
                     response.data.base64 ||
                     response.data.qrCode
      
      return {
        success: true,
        data: {
          qrcode: qrcode,
          status: response.data.status
        }
      }
    } catch (error) {
      console.error('Erro ao buscar QR Code:', error.response?.data || error.message)
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async getInstanceInfo() {
    try {
      const response = await this.client.get('/instance/status')
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async sendMessage(phone, message) {
    try {
      const response = await this.client.post('/message/text', {
        phone: phone,
        message: message
      })
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async getChats() {
    try {
      const response = await this.client.get('/chat/list')
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async reconnect(phone = null) {
    try {
      const payload = phone ? { phone } : {}
      const response = await this.client.post('/instance/connect', payload)
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async disconnect() {
    try {
      const response = await this.client.post('/instance/disconnect')
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async updateInstanceName(name) {
    try {
      const response = await this.client.post('/instance/updateInstanceName', {
        name: name
      })
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async getGroups() {
    try {
      // Tentar sem o parâmetro noparticipants primeiro
      const response = await this.client.get('/group/list')
      
      console.log('📋 Resposta COMPLETA da API:', JSON.stringify(response.data, null, 2))
      
      // A resposta pode vir em diferentes formatos
      let grupos = response.data
      
      // Se vier dentro de uma propriedade 'data' ou 'groups'
      if (response.data.data) grupos = response.data.data
      if (response.data.groups) grupos = response.data.groups
      
      // Garantir que é um array
      if (!Array.isArray(grupos)) {
        console.error('Resposta não é um array:', grupos)
        return {
          success: false,
          error: 'Formato de resposta inválido'
        }
      }
      
      console.log('📊 Total de grupos encontrados:', grupos.length)
      console.log('📝 Tipo do primeiro elemento:', typeof grupos[0])
      
      const gruposFormatados = grupos.map((g, index) => {
        if (index === 0) {
          console.log('🔍 Testando acesso às propriedades:')
          console.log('  g["GroupID"]:', g["GroupID"])
          console.log('  g["Name"]:', g["Name"])
        }
        
        const grupoFormatado = {
          id: g["GroupID"] || g["groupID"] || g.GroupID || g.groupID || g.id || g.jid || g.groupId || g._serialized,
          name: g["Name"] || g["name"] || g.Name || g.name || g.subject || g.groupName || g.pushname || 'Grupo sem nome',
          participants: Array.isArray(g["Participants"]) ? g["Participants"].length : (Array.isArray(g.Participants) ? g.Participants.length : (Array.isArray(g.participants) ? g.participants.length : (g.participantsCount || g.size || 0))),
          unreadCount: g["UnreadCount"] || g.UnreadCount || g.unreadCount || g.UnreadMessages || g.unreadMessages || 0,
          messageCount: g["MessageCount"] || g.MessageCount || g.messageCount || g.MessagesCount || g.messagesCount || 0
        }
        
        if (index === 0) {
          console.log('✅ Grupo formatado:', grupoFormatado)
        }
        
        return grupoFormatado
      })
      
      return {
        success: true,
        data: gruposFormatados
      }
    } catch (error) {
      console.error('Erro ao buscar grupos:', error)
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async getGroupInfo(groupJid) {
    try {
      const response = await this.client.post('/group/info', {
        groupjid: groupJid,
        getInviteLink: false
      })
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async sendTextToGroup(groupJid, text, scheduledTime = null) {
    try {
      const payload = {
        number: groupJid,
        text: text
      }

      if (scheduledTime) {
        payload.delay = scheduledTime - Date.now()
      }

      const response = await this.client.post('/send/text', payload)
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async sendMediaToGroup(groupJid, type, file, text = '', scheduledTime = null) {
    try {
      const payload = {
        number: groupJid,
        type: type,
        file: file,
        text: text
      }

      if (scheduledTime) {
        payload.delay = scheduledTime - Date.now()
      }

      const response = await this.client.post('/send/media', payload)
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }
}

export default new UazapiService()
