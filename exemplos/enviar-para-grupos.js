/**
 * 📱 Exemplos de Envio de Mensagens para Grupos WhatsApp
 * 
 * Este arquivo contém exemplos práticos de como usar o serviço uazapi
 * para enviar mensagens para grupos do WhatsApp.
 */

import uazapiService from '../frontend/src/services/uazapi.js'

// ========================================
// CONFIGURAÇÃO INICIAL
// ========================================

const UAZAPI_URL = 'https://topconversa.uazapi.com'
const UAZAPI_TOKEN = 'seu-token-aqui'

// Configurar o serviço
uazapiService.configure(UAZAPI_URL, UAZAPI_TOKEN)

// ========================================
// EXEMPLO 1: Listar Todos os Grupos
// ========================================

async function listarGrupos() {
  console.log('📋 Listando grupos...')
  
  const result = await uazapiService.getGroups()
  
  if (result.success) {
    console.log(`✅ ${result.data.length} grupos encontrados:`)
    
    result.data.forEach((grupo, index) => {
      console.log(`\n${index + 1}. ${grupo.name}`)
      console.log(`   ID: ${grupo.id}`)
      console.log(`   Membros: ${grupo.participants}`)
      console.log(`   Mensagens: ${grupo.messageCount}`)
    })
    
    return result.data
  } else {
    console.error('❌ Erro ao listar grupos:', result.error)
    return []
  }
}

// ========================================
// EXEMPLO 2: Enviar Mensagem Simples
// ========================================

async function enviarMensagemSimples() {
  const grupoId = '120363012345678901@g.us'
  const mensagem = 'Olá grupo! Esta é uma mensagem de teste.'
  
  console.log('📤 Enviando mensagem...')
  
  const result = await uazapiService.sendTextToGroup(grupoId, mensagem)
  
  if (result.success) {
    console.log('✅ Mensagem enviada com sucesso!')
    console.log('Resposta:', result.data)
  } else {
    console.error('❌ Erro ao enviar:', result.error)
  }
}

// ========================================
// EXEMPLO 3: Enviar com Menção a Todos
// ========================================

async function enviarComMencaoTodos() {
  const grupoId = '120363012345678901@g.us'
  const mensagem = '🔔 ATENÇÃO TODOS!\n\nReunião importante às 15h.'
  
  console.log('📢 Enviando mensagem com menção a todos...')
  
  const result = await uazapiService.sendTextToGroup(
    grupoId,
    mensagem,
    null,    // scheduledTime
    true     // mentionAll = true
  )
  
  if (result.success) {
    console.log('✅ Mensagem enviada com menção a todos!')
  } else {
    console.error('❌ Erro ao enviar:', result.error)
  }
}

// ========================================
// EXEMPLO 4: Enviar para Múltiplos Grupos
// ========================================

async function enviarParaMultiplosGrupos() {
  const grupos = [
    '120363012345678901@g.us',
    '120363098765432109@g.us',
    '120363055555555555@g.us'
  ]
  
  const mensagem = 'Mensagem importante para todos os grupos!'
  
  console.log(`📤 Enviando para ${grupos.length} grupos...`)
  
  let sucessos = 0
  let erros = 0
  
  for (const grupoId of grupos) {
    try {
      const result = await uazapiService.sendTextToGroup(grupoId, mensagem)
      
      if (result.success) {
        console.log(`✅ Enviado para ${grupoId}`)
        sucessos++
      } else {
        console.error(`❌ Erro em ${grupoId}:`, result.error)
        erros++
      }
      
      // Aguardar 1 segundo entre envios para evitar rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000))
      
    } catch (error) {
      console.error(`❌ Exceção em ${grupoId}:`, error.message)
      erros++
    }
  }
  
  console.log(`\n📊 Resultado:`)
  console.log(`   ✅ Sucessos: ${sucessos}`)
  console.log(`   ❌ Erros: ${erros}`)
}

// ========================================
// EXEMPLO 5: Enviar Imagem
// ========================================

async function enviarImagem() {
  const grupoId = '120363012345678901@g.us'
  const imagemUrl = 'https://exemplo.com/imagem.jpg'
  const legenda = 'Confira esta imagem!'
  
  console.log('🖼️ Enviando imagem...')
  
  const result = await uazapiService.sendMediaToGroup(
    grupoId,
    'image',      // Tipo: image, video, document
    imagemUrl,
    legenda
  )
  
  if (result.success) {
    console.log('✅ Imagem enviada com sucesso!')
  } else {
    console.error('❌ Erro ao enviar imagem:', result.error)
  }
}

// ========================================
// EXEMPLO 6: Enviar Vídeo
// ========================================

async function enviarVideo() {
  const grupoId = '120363012345678901@g.us'
  const videoUrl = 'https://exemplo.com/video.mp4'
  const legenda = 'Assista este vídeo!'
  
  console.log('🎥 Enviando vídeo...')
  
  const result = await uazapiService.sendMediaToGroup(
    grupoId,
    'video',
    videoUrl,
    legenda
  )
  
  if (result.success) {
    console.log('✅ Vídeo enviado com sucesso!')
  } else {
    console.error('❌ Erro ao enviar vídeo:', result.error)
  }
}

// ========================================
// EXEMPLO 7: Agendar Mensagem
// ========================================

async function agendarMensagem() {
  const grupoId = '120363012345678901@g.us'
  const mensagem = 'Esta mensagem foi agendada!'
  
  // Agendar para daqui a 1 hora
  const scheduledTime = Date.now() + (60 * 60 * 1000)
  
  console.log('📅 Agendando mensagem...')
  console.log(`   Data/Hora: ${new Date(scheduledTime).toLocaleString('pt-BR')}`)
  
  const result = await uazapiService.sendTextToGroup(
    grupoId,
    mensagem,
    scheduledTime
  )
  
  if (result.success) {
    console.log('✅ Mensagem agendada com sucesso!')
  } else {
    console.error('❌ Erro ao agendar:', result.error)
  }
}

// ========================================
// EXEMPLO 8: Enviar Apenas para Grupos Ativos
// ========================================

async function enviarParaGruposAtivos() {
  console.log('📋 Buscando grupos ativos...')
  
  const result = await uazapiService.getGroups()
  
  if (!result.success) {
    console.error('❌ Erro ao buscar grupos:', result.error)
    return
  }
  
  // Filtrar apenas grupos com mais de 10 membros
  const gruposAtivos = result.data.filter(g => g.participants > 10)
  
  console.log(`✅ ${gruposAtivos.length} grupos ativos encontrados`)
  
  const mensagem = 'Mensagem para grupos ativos!'
  
  for (const grupo of gruposAtivos) {
    console.log(`📤 Enviando para: ${grupo.name}`)
    
    const envio = await uazapiService.sendTextToGroup(grupo.id, mensagem)
    
    if (envio.success) {
      console.log(`   ✅ Enviado`)
    } else {
      console.log(`   ❌ Erro: ${envio.error}`)
    }
    
    // Aguardar 2 segundos entre envios
    await new Promise(resolve => setTimeout(resolve, 2000))
  }
}

// ========================================
// EXEMPLO 9: Enviar com Tratamento de Erros
// ========================================

async function enviarComTratamentoErros() {
  const grupoId = '120363012345678901@g.us'
  const mensagem = 'Mensagem com tratamento de erros'
  
  const maxTentativas = 3
  let tentativa = 0
  let sucesso = false
  
  while (tentativa < maxTentativas && !sucesso) {
    tentativa++
    console.log(`📤 Tentativa ${tentativa}/${maxTentativas}...`)
    
    try {
      const result = await uazapiService.sendTextToGroup(grupoId, mensagem)
      
      if (result.success) {
        console.log('✅ Mensagem enviada com sucesso!')
        sucesso = true
      } else {
        console.error(`❌ Erro na tentativa ${tentativa}:`, result.error)
        
        if (tentativa < maxTentativas) {
          console.log('⏳ Aguardando 5 segundos antes de tentar novamente...')
          await new Promise(resolve => setTimeout(resolve, 5000))
        }
      }
    } catch (error) {
      console.error(`❌ Exceção na tentativa ${tentativa}:`, error.message)
      
      if (tentativa < maxTentativas) {
        await new Promise(resolve => setTimeout(resolve, 5000))
      }
    }
  }
  
  if (!sucesso) {
    console.error('❌ Falha após todas as tentativas')
  }
}

// ========================================
// EXEMPLO 10: Obter Informações de um Grupo
// ========================================

async function obterInfoGrupo() {
  const grupoId = '120363012345678901@g.us'
  
  console.log('🔍 Buscando informações do grupo...')
  
  const result = await uazapiService.getGroupInfo(grupoId)
  
  if (result.success) {
    console.log('✅ Informações do grupo:')
    console.log(JSON.stringify(result.data, null, 2))
  } else {
    console.error('❌ Erro ao buscar informações:', result.error)
  }
}

// ========================================
// EXECUTAR EXEMPLOS
// ========================================

async function main() {
  console.log('🚀 Iniciando exemplos de envio para grupos...\n')
  
  try {
    // Descomente o exemplo que deseja executar:
    
    // await listarGrupos()
    // await enviarMensagemSimples()
    // await enviarComMencaoTodos()
    // await enviarParaMultiplosGrupos()
    // await enviarImagem()
    // await enviarVideo()
    // await agendarMensagem()
    // await enviarParaGruposAtivos()
    // await enviarComTratamentoErros()
    // await obterInfoGrupo()
    
    console.log('\n✅ Exemplos concluídos!')
    
  } catch (error) {
    console.error('\n❌ Erro ao executar exemplos:', error)
  }
}

// Executar se for chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}

// Exportar funções para uso em outros arquivos
export {
  listarGrupos,
  enviarMensagemSimples,
  enviarComMencaoTodos,
  enviarParaMultiplosGrupos,
  enviarImagem,
  enviarVideo,
  agendarMensagem,
  enviarParaGruposAtivos,
  enviarComTratamentoErros,
  obterInfoGrupo
}
