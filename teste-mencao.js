/**
 * 🧪 Script de Teste - Menção em Grupos WhatsApp
 * 
 * Este script testa a funcionalidade de mencionar todos os membros de um grupo
 */

const axios = require('axios')

// ========================================
// CONFIGURAÇÃO
// ========================================

const CONFIG = {
  UAZAPI_URL: process.env.UAZAPI_URL || 'https://topconversa.uazapi.com',
  UAZAPI_TOKEN: process.env.UAZAPI_TOKEN || '',
  GRUPO_ID: process.env.GRUPO_ID || '' // Formato: 120363012345678901@g.us
}

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

function log(emoji, message, data = null) {
  const timestamp = new Date().toLocaleTimeString('pt-BR')
  console.log(`[${timestamp}] ${emoji} ${message}`)
  if (data) {
    console.log(JSON.stringify(data, null, 2))
  }
}

function validarConfig() {
  if (!CONFIG.UAZAPI_URL) {
    log('❌', 'UAZAPI_URL não configurada')
    return false
  }
  if (!CONFIG.UAZAPI_TOKEN) {
    log('❌', 'UAZAPI_TOKEN não configurada')
    return false
  }
  return true
}

// ========================================
// FUNÇÕES DE TESTE
// ========================================

async function listarGrupos() {
  log('📋', 'Listando grupos...')
  
  try {
    const response = await axios.get(`${CONFIG.UAZAPI_URL}/group/list`, {
      headers: {
        'Content-Type': 'application/json',
        'token': CONFIG.UAZAPI_TOKEN
      }
    })

    log('✅', 'Resposta recebida')
    
    let grupos = response.data
    if (response.data.data) grupos = response.data.data
    if (response.data.groups) grupos = response.data.groups
    if (!Array.isArray(grupos)) grupos = [grupos]

    log('📊', `Total de grupos: ${grupos.length}`)
    
    grupos.forEach((grupo, index) => {
      const id = grupo.ID || grupo.id || grupo.jid || grupo.GroupID
      const name = grupo.Name || grupo.name || grupo.subject
      const participants = grupo.Participants?.length || grupo.participants?.length || 0
      
      console.log(`\n${index + 1}. ${name}`)
      console.log(`   ID: ${id}`)
      console.log(`   Membros: ${participants}`)
    })

    return grupos

  } catch (error) {
    log('❌', 'Erro ao listar grupos', {
      status: error.response?.status,
      message: error.response?.data?.message || error.message
    })
    return []
  }
}

async function enviarMensagemSemMencao(grupoId, mensagem) {
  log('📤', 'Enviando mensagem SEM menção...')
  log('📋', `Grupo: ${grupoId}`)
  
  const payload = {
    number: grupoId,
    text: mensagem
  }

  log('📦', 'Payload:', payload)

  try {
    const response = await axios.post(`${CONFIG.UAZAPI_URL}/send/text`, payload, {
      headers: {
        'Content-Type': 'application/json',
        'token': CONFIG.UAZAPI_TOKEN
      }
    })

    log('✅', 'Mensagem enviada com sucesso!')
    log('📋', 'Resposta:', response.data)
    return true

  } catch (error) {
    log('❌', 'Erro ao enviar mensagem', {
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      data: error.response?.data
    })
    return false
  }
}

async function enviarMensagemComMencao(grupoId, mensagem) {
  log('📢', 'Enviando mensagem COM menção a todos...')
  log('📋', `Grupo: ${grupoId}`)
  
  const payload = {
    number: grupoId,
    text: mensagem,
    mentions: "all"
  }

  log('📦', 'Payload:', payload)

  try {
    const response = await axios.post(`${CONFIG.UAZAPI_URL}/send/text`, payload, {
      headers: {
        'Content-Type': 'application/json',
        'token': CONFIG.UAZAPI_TOKEN
      }
    })

    log('✅', 'Mensagem com menção enviada com sucesso!')
    log('📋', 'Resposta:', response.data)
    return true

  } catch (error) {
    log('❌', 'Erro ao enviar mensagem com menção', {
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      data: error.response?.data
    })
    return false
  }
}

async function testarDiferenca(grupoId) {
  log('🧪', 'Iniciando teste comparativo...')
  log('ℹ️', 'Este teste enviará 2 mensagens: uma sem menção e outra com menção')
  
  console.log('\n' + '='.repeat(60))
  console.log('TESTE 1: Mensagem SEM menção')
  console.log('='.repeat(60) + '\n')
  
  await enviarMensagemSemMencao(
    grupoId,
    '🧪 TESTE 1: Mensagem normal (sem menção)'
  )

  log('⏳', 'Aguardando 3 segundos...')
  await new Promise(resolve => setTimeout(resolve, 3000))

  console.log('\n' + '='.repeat(60))
  console.log('TESTE 2: Mensagem COM menção a todos')
  console.log('='.repeat(60) + '\n')
  
  await enviarMensagemComMencao(
    grupoId,
    '🧪 TESTE 2: Mensagem com menção a TODOS (@all)'
  )

  console.log('\n' + '='.repeat(60))
  log('✅', 'Teste comparativo concluído!')
  log('ℹ️', 'Verifique no WhatsApp se a segunda mensagem mencionou todos os membros')
  console.log('='.repeat(60) + '\n')
}

// ========================================
// MENU INTERATIVO
// ========================================

async function menu() {
  console.log('\n' + '='.repeat(60))
  console.log('🧪 TESTE DE MENÇÃO EM GRUPOS WHATSAPP')
  console.log('='.repeat(60))
  console.log('\nEscolha uma opção:')
  console.log('1. Listar grupos')
  console.log('2. Enviar mensagem SEM menção')
  console.log('3. Enviar mensagem COM menção')
  console.log('4. Teste comparativo (envia as 2)')
  console.log('5. Sair')
  console.log('='.repeat(60) + '\n')

  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  })

  return new Promise((resolve) => {
    readline.question('Digite o número da opção: ', (answer) => {
      readline.close()
      resolve(answer)
    })
  })
}

async function executarOpcao(opcao) {
  switch (opcao) {
    case '1':
      await listarGrupos()
      break

    case '2':
      if (!CONFIG.GRUPO_ID) {
        log('❌', 'Configure GRUPO_ID primeiro')
        break
      }
      await enviarMensagemSemMencao(
        CONFIG.GRUPO_ID,
        '🧪 Teste de mensagem SEM menção'
      )
      break

    case '3':
      if (!CONFIG.GRUPO_ID) {
        log('❌', 'Configure GRUPO_ID primeiro')
        break
      }
      await enviarMensagemComMencao(
        CONFIG.GRUPO_ID,
        '🧪 Teste de mensagem COM menção a todos'
      )
      break

    case '4':
      if (!CONFIG.GRUPO_ID) {
        log('❌', 'Configure GRUPO_ID primeiro')
        break
      }
      await testarDiferenca(CONFIG.GRUPO_ID)
      break

    case '5':
      log('👋', 'Saindo...')
      process.exit(0)
      break

    default:
      log('❌', 'Opção inválida')
  }
}

// ========================================
// EXECUÇÃO PRINCIPAL
// ========================================

async function main() {
  console.clear()
  
  log('🚀', 'Iniciando teste de menção em grupos...')
  
  // Validar configuração
  if (!validarConfig()) {
    console.log('\n⚠️  Configure as variáveis de ambiente:')
    console.log('   export UAZAPI_URL="https://topconversa.uazapi.com"')
    console.log('   export UAZAPI_TOKEN="seu-token-aqui"')
    console.log('   export GRUPO_ID="120363012345678901@g.us"')
    console.log('\nOu edite o arquivo teste-mencao.js diretamente\n')
    process.exit(1)
  }

  log('✅', 'Configuração validada')
  log('🔗', `URL: ${CONFIG.UAZAPI_URL}`)
  log('🔑', `Token: ***${CONFIG.UAZAPI_TOKEN.slice(-4)}`)
  if (CONFIG.GRUPO_ID) {
    log('👥', `Grupo: ${CONFIG.GRUPO_ID}`)
  }

  // Menu interativo
  while (true) {
    const opcao = await menu()
    await executarOpcao(opcao)
    
    if (opcao !== '5') {
      console.log('\nPressione Enter para continuar...')
      await new Promise(resolve => {
        const readline = require('readline').createInterface({
          input: process.stdin,
          output: process.stdout
        })
        readline.question('', () => {
          readline.close()
          resolve()
        })
      })
    }
  }
}

// Executar
if (require.main === module) {
  main().catch(error => {
    log('❌', 'Erro fatal:', error)
    process.exit(1)
  })
}

module.exports = {
  listarGrupos,
  enviarMensagemSemMencao,
  enviarMensagemComMencao,
  testarDiferenca
}
