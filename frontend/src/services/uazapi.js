import axios from 'axios'
import { supabase } from './supabase'

class UazapiService {
  // Busca credenciais do usuário logado no banco
  async getCredentials() {
    try {
      const { data: session } = await supabase.auth.getSession()
      
      if (!session?.session?.user?.id) {
        throw new Error('Usuário não autenticado')
      }

      const { data, error } = await supabase
        .from('credenciais_uazapi')
        .select('*')
        .eq('user_id', session.session.user.id)
        .single()

      if (error || !data) {
        throw new Error('Credenciais não configuradas')
      }

      return {
        baseURL: data.uazapi_url,
        token: data.uazapi_token
      }
    } catch (error) {
      console.error('Erro ao buscar credenciais:', error)
      throw error
    }
  }

  // Cria um cliente axios com as credenciais do usuário logado
  async getClient() {
    const credentials = await this.getCredentials()
    
    return axios.create({
      baseURL: credentials.baseURL,
      headers: {
        'Content-Type': 'application/json',
        'token': credentials.token
      }
    })
  }

  async testConnection() {
    try {
      const credentials = await this.getCredentials()
      
      // Testar diferentes formas de enviar o token
      const attempts = [
        // Tentativa 1: Token no header 'token'
        { 
          headers: { 'token': credentials.token },
          url: '/instance/status',
          description: 'Header: token'
        },
        // Tentativa 2: Token no header 'apikey'
        { 
          headers: { 'apikey': credentials.token },
          url: '/instance/status',
          description: 'Header: apikey'
        },
        // Tentativa 3: Token no header 'Authorization'
        { 
          headers: { 'Authorization': `Bearer ${credentials.token}` },
          url: '/instance/status',
          description: 'Header: Authorization Bearer'
        },
        // Tentativa 4: Token como query parameter
        { 
          headers: {},
          url: `/instance/status?token=${credentials.token}`,
          description: 'Query: token'
        },
        // Tentativa 5: Token na URL
        { 
          headers: {},
          url: `/${credentials.token}/instance/status`,
          description: 'URL: /{token}/instance/status'
        }
      ]

      for (const attempt of attempts) {
        try {
          console.log(`🔍 Tentando: ${attempt.description}`)
          const response = await axios.get(credentials.baseURL + attempt.url, {
            headers: {
              'Content-Type': 'application/json',
              ...attempt.headers
            }
          })
          console.log('✅ Sucesso!', attempt.description, response.data)
          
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
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  }

  async getQRCode() {
    try {
      const client = await this.getClient()
      const response = await client.get('/instance/status')
      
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
      const client = await this.getClient()
      const response = await client.get('/instance/status')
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
      const client = await this.getClient()
      const response = await client.post('/message/text', {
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
      const client = await this.getClient()
      const response = await client.get('/chat/list')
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
      const client = await this.getClient()
      const payload = phone ? { phone } : {}
      const response = await client.post('/instance/connect', payload)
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
      const client = await this.getClient()
      const response = await client.post('/instance/disconnect')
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
      const client = await this.getClient()
      const response = await client.post('/instance/updateInstanceName', {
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
      const client = await this.getClient()
      // Tentar sem o parâmetro noparticipants primeiro
      const response = await client.get('/group/list')
      
      console.log('📋 Resposta COMPLETA da API:', response.data)
      console.log('📋 Tipo da resposta:', typeof response.data)
      console.log('📋 É array?', Array.isArray(response.data))
      
      // A resposta pode vir em diferentes formatos
      let grupos = response.data
      
      // Se vier dentro de uma propriedade 'data' ou 'groups'
      if (response.data.data) {
        console.log('📋 Usando response.data.data')
        grupos = response.data.data
      }
      if (response.data.groups) {
        console.log('📋 Usando response.data.groups')
        grupos = response.data.groups
      }
      
      console.log('📋 Grupos após extração:', grupos)
      console.log('📋 Tipo de grupos:', typeof grupos)
      console.log('📋 É array?', Array.isArray(grupos))
      
      // Se não for array, converter para array
      if (!Array.isArray(grupos)) {
        console.log('⚠️ Resposta não é array, convertendo...')
        
        if (typeof grupos === 'object' && grupos !== null) {
          // Sempre tratar como um único grupo se não for array
          console.log('📋 Convertendo objeto único para array')
          grupos = [grupos]
        } else {
          console.error('❌ Formato de resposta inválido:', grupos)
          return {
            success: false,
            error: 'Formato de resposta inválido'
          }
        }
      }
      
      console.log('📋 Grupos finais:', grupos)
      console.log('📋 Total de grupos:', grupos.length)
      
      console.log('📊 Total de grupos encontrados:', grupos.length)
      console.log('📝 Tipo do primeiro elemento:', typeof grupos[0])
      
      const gruposFormatados = grupos.map((g, index) => {
        // Se g for uma string, fazer parse
        let grupo = g
        if (typeof g === 'string') {
          console.log('⚠️ Grupo é string, fazendo parse...')
          try {
            grupo = JSON.parse(g)
          } catch (e) {
            console.error('❌ Erro ao fazer parse:', e)
          }
        }
        
        if (index === 0) {
          console.log('🔍 Objeto completo grupo:', grupo)
          console.log('🔍 Tipo:', typeof grupo)
          console.log('🔍 É array?', Array.isArray(grupo))
          console.log('🔍 Chaves disponíveis:', Object.keys(grupo))
          console.log('🔍 Valor de grupo.ID:', grupo.ID)
          console.log('🔍 Valor de grupo["ID"]:', grupo["ID"])
          console.log('🔍 Valor de grupo.GroupID:', grupo.GroupID)
          console.log('🔍 Valor de grupo["GroupID"]:', grupo["GroupID"])
          
          // Testar todos os campos possíveis
          console.log('🔍 Testando campos:')
          console.log('  - grupo.ID:', grupo.ID)
          console.log('  - grupo.GroupID:', grupo.GroupID)
          console.log('  - grupo.id:', grupo.id)
          console.log('  - grupo.jid:', grupo.jid)
          
          // Testar acesso direto às chaves
          const chaves = Object.keys(grupo)
          console.log('🔍 Testando acesso por chaves:')
          chaves.forEach(chave => {
            console.log(`  - grupo["${chave}"]:`, grupo[chave])
          })
        }
        
        // Tentar pegar o ID de várias formas possíveis
        let id = grupo.ID || grupo.GroupID || grupo.groupID || grupo.id || grupo.jid || grupo.groupId || grupo._serialized
        
        // Se ainda não tiver ID, tentar pegar pela primeira chave que contenha "ID"
        if (!id || id === '') {
          const chaves = Object.keys(grupo)
          const chaveID = chaves.find(k => k.toLowerCase().includes('id'))
          if (chaveID) {
            console.log('🔍 Encontrou chave com ID:', chaveID, '=', grupo[chaveID])
            id = grupo[chaveID]
          }
        }
        
        // Se o ID estiver vazio, tentar outras propriedades
        if (!id || id === '') {
          id = grupo.remoteJid || grupo.remote || grupo.chatId || grupo.chat_id
        }
        
        // Log para debug
        if (index === 0) {
          console.log('🔍 ID final capturado:', id)
          console.log('🔍 Tipo do ID final:', typeof id)
        }
        
        const grupoFormatado = {
          id: id || 'ID não disponível',
          name: grupo.Name || grupo.name || grupo.subject || grupo.groupName || grupo.pushname || 'Grupo sem nome',
          participants: Array.isArray(grupo.Participants) ? grupo.Participants.length : (Array.isArray(grupo.participants) ? grupo.participants.length : 0),
          unreadCount: grupo.UnreadCount || grupo.unreadCount || 0,
          messageCount: grupo.MessageCount || grupo.messageCount || 0,
          rawData: grupo // Guardar dados brutos para debug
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
      const client = await this.getClient()
      let response
      
      try {
        // Tentativa 1: GET com query parameter
        response = await client.get(`/group/info?groupjid=${groupJid}`)
      } catch (err1) {
        console.log('❌ Tentativa 1 falhou (GET /group/info?groupjid=...)')
        
        try {
          // Tentativa 2: GET com path parameter
          response = await client.get(`/group/${groupJid}`)
        } catch (err2) {
          console.log('❌ Tentativa 2 falhou (GET /group/{id})')
          
          try {
            // Tentativa 3: POST com body
            response = await client.post('/group/info', {
              groupjid: groupJid,
              getInviteLink: false
            })
          } catch (err3) {
            console.log('❌ Tentativa 3 falhou (POST /group/info)')
            throw err3
          }
        }
      }
      
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('❌ Erro ao buscar info do grupo:', error)
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async sendTextToGroup(groupJid, text, scheduledTime = null, mentionAll = false) {
    try {
      const client = await this.getClient()
      
      console.log('🔍 sendTextToGroup chamado com:')
      console.log('  - groupJid:', groupJid)
      console.log('  - text:', text)
      console.log('  - mentionAll:', mentionAll)
      
      // FORMATO QUE FUNCIONA: mentions: "all" no payload
      const payload = {
        number: groupJid,
        text: text
      }
      
      if (mentionAll && groupJid.includes('@g.us')) {
        payload.mentions = "all"
        console.log('📢 Adicionando mentions: "all" para mencionar todos')
      }

      if (scheduledTime) {
        payload.delay = scheduledTime - Date.now()
      }

      console.log('📤 Endpoint: POST /send/text')
      console.log('📤 Payload completo:', JSON.stringify(payload, null, 2))

      const response = await client.post('/send/text', payload)
      
      console.log('✅ Status da resposta:', response.status)
      console.log('✅ Dados da resposta:', JSON.stringify(response.data, null, 2))
      
      return {
        success: true,
        data: response.data
      }
      
    } catch (error) {
      console.error('❌ Erro completo:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      })
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async sendMediaToGroup(groupJid, type, file, text = '', scheduledTime = null, mentionAll = false) {
    try {
      const client = await this.getClient()
      
      console.log('🖼️ sendMediaToGroup chamado com:')
      console.log('  - groupJid:', groupJid)
      console.log('  - type:', type)
      console.log('  - file:', file)
      console.log('  - text:', text)
      console.log('  - mentionAll:', mentionAll)

      // Payload original que funcionava
      const payload = {
        number: groupJid,
        type: type,
        file: file
      }

      // Adicionar texto/legenda se fornecido
      if (text) {
        payload.text = text
      }

      // Adicionar menção se solicitado
      if (mentionAll && groupJid.includes('@g.us')) {
        payload.mentions = "all"
        console.log('📢 Adicionando mentions: "all"')
      }

      // Adicionar delay se fornecido
      if (scheduledTime) {
        payload.delay = scheduledTime - Date.now()
      }

      console.log('📤 Endpoint: POST /send/media')
      console.log('📤 Payload completo:', JSON.stringify(payload, null, 2))

      const response = await client.post('/send/media', payload)
      
      console.log('✅ Status da resposta:', response.status)
      console.log('✅ Dados da resposta:', JSON.stringify(response.data, null, 2))

      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('❌ Erro ao enviar mídia:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        fullError: error
      })
      
      // Tentar extrair mensagem de erro mais detalhada
      let errorMessage = error.message
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error
        } else {
          errorMessage = JSON.stringify(error.response.data)
        }
      }
      
      return {
        success: false,
        error: errorMessage,
        details: error.response?.data
      }
    }
  }

  async sendTextToGroupWithMentionEveryone(groupJid, text) {
    try {
      const client = await this.getClient()
      console.log('📢 Tentando endpoint /send/mention-everyone')
      
      // Tentar endpoint específico para menção
      const endpoints = [
        '/send/mention-everyone',
        '/send/mentionAll',
        '/send/mention',
        '/message/mentionAll',
        '/group/mention'
      ]

      for (const endpoint of endpoints) {
        try {
          console.log(`🔍 Testando: ${endpoint}`)
          
          const payload = {
            number: groupJid,
            text: text
          }

          const response = await client.post(endpoint, payload)
          
          console.log(`✅ Endpoint ${endpoint} funcionou!`)
          console.log('✅ Resposta:', response.data)
          
          return {
            success: true,
            data: response.data,
            endpoint: endpoint
          }
        } catch (err) {
          console.log(`❌ ${endpoint} não disponível`)
          continue
        }
      }

      // Se nenhum endpoint específico funcionar, tentar com o texto modificado
      console.log('📢 Tentando adicionar @everyone no texto')
      const textWithMention = `@everyone\n\n${text}`
      
      const response = await client.post('/send/text', {
        number: groupJid,
        text: textWithMention
      })

      return {
        success: true,
        data: response.data,
        note: 'Usando @everyone no texto'
      }

    } catch (error) {
      console.error('❌ Erro ao enviar com menção:', error)
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async getGroupParticipants(groupJid) {
    try {
      const client = await this.getClient()
      console.log('👥 Buscando participantes do grupo...')
      
      const response = await client.get(`/group/participants?groupjid=${groupJid}`)
      
      console.log('✅ Participantes:', response.data)
      
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('❌ Erro ao buscar participantes:', error)
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

  async sendTextWithMentions(groupJid, text, participantNumbers = []) {
    try {
      const client = await this.getClient()
      console.log('📢 Enviando com menções específicas')
      
      const payload = {
        number: groupJid,
        text: text,
        mentions: participantNumbers // Array de números: ['5511999999999@c.us', ...]
      }

      console.log('📤 Payload:', JSON.stringify(payload, null, 2))

      const response = await client.post('/send/text', payload)
      
      console.log('✅ Mensagem enviada com menções!')
      console.log('✅ Resposta:', response.data)
      
      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('❌ Erro ao enviar com menções:', error)
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }

}

export default new UazapiService()
