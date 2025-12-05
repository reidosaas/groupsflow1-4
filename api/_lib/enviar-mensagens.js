import axios from 'axios'
import { getSupabaseClient } from './supabase.js'

export async function enviarBoasVindas(grupoId, membroNumero, membroNome) {
    console.log(`👋 Novo membro detectado: ${membroNome} (${membroNumero}) no grupo ${grupoId}`)

    const supabase = getSupabaseClient()

    try {
        // Buscar configuração de boas-vindas para este grupo
        const { data: configs, error } = await supabase
            .from('boas_vindas')
            .select('*')
            .eq('grupo_id', grupoId)
            .eq('tipo', 'entrada')
            .eq('ativo', true)

        if (error) throw error

        if (!configs || configs.length === 0) {
            console.log('ℹ️ Nenhuma configuração de boas-vindas ativa para este grupo')
            return
        }

        console.log(`📝 Encontradas ${configs.length} configuração(ões) de boas-vindas`)

        for (const config of configs) {
            try {
                // Substituir {nome} pelo nome do membro
                let mensagem = config.mensagem.replace(/{nome}/g, membroNome || 'Novo membro')

                // Buscar configurações Uazapi do usuário
                const baseURL = process.env.UAZAPI_URL
                const token = process.env.UAZAPI_TOKEN

                if (!baseURL || !token) {
                    console.error('❌ Configurações Uazapi não encontradas')
                    continue
                }

                // Enviar mensagem privada para o novo membro
                console.log(`📤 Enviando boas-vindas para ${membroNumero}`)

                const response = await axios.post(
                    `${baseURL}/send/text`,
                    {
                        number: membroNumero,
                        text: mensagem
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            'token': token
                        }
                    }
                )

                console.log('✅ Mensagem de boas-vindas enviada com sucesso!')
                console.log('Resposta:', response.data)

            } catch (error) {
                console.error('❌ Erro ao enviar boas-vindas:', error.message)
            }
        }

    } catch (error) {
        console.error('❌ Erro ao processar boas-vindas:', error)
    }
}

export async function enviarDespedida(grupoId, membroNumero, membroNome) {
    console.log(`👋 Membro saiu: ${membroNome} (${membroNumero}) do grupo ${grupoId}`)

    const supabase = getSupabaseClient()

    try {
        // Buscar configuração de despedida para este grupo
        const { data: configs, error } = await supabase
            .from('boas_vindas')
            .select('*')
            .eq('grupo_id', grupoId)
            .eq('tipo', 'saida')
            .eq('ativo', true)

        if (error) throw error

        if (!configs || configs.length === 0) {
            console.log('ℹ️ Nenhuma configuração de despedida ativa para este grupo')
            return
        }

        console.log(`📝 Encontradas ${configs.length} configuração(ões) de despedida`)

        for (const config of configs) {
            try {
                // Substituir {nome} pelo nome do membro
                let mensagem = config.mensagem.replace(/{nome}/g, membroNome || 'Membro')

                // Buscar configurações Uazapi do usuário
                const baseURL = process.env.UAZAPI_URL
                const token = process.env.UAZAPI_TOKEN

                if (!baseURL || !token) {
                    console.error('❌ Configurações Uazapi não encontradas')
                    continue
                }

                // Enviar mensagem privada para o membro que saiu
                console.log(`📤 Enviando despedida para ${membroNumero}`)

                const response = await axios.post(
                    `${baseURL}/send/text`,
                    {
                        number: membroNumero,
                        text: mensagem
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            'token': token
                        }
                    }
                )

                console.log('✅ Mensagem de despedida enviada com sucesso!')
                console.log('Resposta:', response.data)

            } catch (error) {
                console.error('❌ Erro ao enviar despedida:', error.message)
            }
        }

    } catch (error) {
        console.error('❌ Erro ao processar despedida:', error)
    }
}

export async function enviarMensagensAgendadas() {
    console.log('🔍 Verificando agendamentos pendentes...')

    const supabase = getSupabaseClient()

    try {
        // Buscar agendamentos pendentes que já passaram da hora
        const { data: agendamentos, error } = await supabase
            .from('agendamentos')
            .select('*')
            .eq('status', 'pendente')
            .lte('data_hora', new Date().toISOString())

        if (error) throw error

        if (!agendamentos || agendamentos.length === 0) {
            console.log('✅ Nenhum agendamento pendente')
            return
        }

        console.log(`📤 Encontrados ${agendamentos.length} agendamento(s) para enviar`)

        for (const agendamento of agendamentos) {
            try {
                console.log(`Enviando para: ${agendamento.grupo_nome}`)

                // Buscar credenciais Uazapi do usuário
                let baseURL, token

                const { data: credenciais, error: credError } = await supabase
                    .from('credenciais_uazapi')
                    .select('*')
                    .eq('user_id', agendamento.user_id)
                    .single()

                if (credError || !credenciais) {
                    // Fallback: usar credenciais do .env
                    console.log('⚠️  Usando credenciais do .env como fallback')
                    baseURL = process.env.UAZAPI_URL
                    token = process.env.UAZAPI_TOKEN
                } else {
                    baseURL = credenciais.uazapi_url
                    token = credenciais.uazapi_token
                }

                if (!baseURL || !token) {
                    throw new Error('Configurações Uazapi não encontradas')
                }

                // Enviar mensagem via Uazapi para grupo com menção
                console.log(`Enviando para grupo: ${agendamento.grupo_id}`)
                console.log(`Tipo: ${agendamento.tipo}`)

                let response

                // Verificar o tipo de mensagem
                if (agendamento.tipo === 'imagem' && agendamento.imagem_url) {
                    // Enviar imagem com legenda e menção
                    console.log('🖼️ Enviando imagem com legenda')

                    const payload = {
                        number: agendamento.grupo_id,
                        type: 'image',
                        file: agendamento.imagem_url
                    }

                    // Adicionar texto/legenda e menção se for grupo
                    if (agendamento.grupo_id.includes('@g.us')) {
                        payload.text = agendamento.mensagem
                        payload.mentions = "all"
                        console.log('📢 Adicionando texto e mentions: "all"')
                    } else if (agendamento.mensagem) {
                        payload.text = agendamento.mensagem
                    }

                    console.log('📤 Payload imagem:', JSON.stringify(payload, null, 2))

                    response = await axios.post(
                        `${baseURL}/send/media`,
                        payload,
                        {
                            headers: {
                                'Content-Type': 'application/json',
                                'token': token
                            }
                        }
                    )
                } else if (agendamento.tipo === 'audio' && agendamento.audio_url) {
                    // Enviar áudio com descrição e menção
                    console.log('🎵 Enviando áudio com descrição')

                    const payload = {
                        number: agendamento.grupo_id,
                        type: 'audio',
                        file: agendamento.audio_url
                    }

                    // Adicionar texto/descrição e menção se for grupo
                    if (agendamento.grupo_id.includes('@g.us')) {
                        payload.text = agendamento.mensagem
                        payload.mentions = "all"
                        console.log('📢 Adicionando texto e mentions: "all"')
                    } else if (agendamento.mensagem) {
                        payload.text = agendamento.mensagem
                    }

                    console.log('📤 Payload áudio:', JSON.stringify(payload, null, 2))

                    response = await axios.post(
                        `${baseURL}/send/media`,
                        payload,
                        {
                            headers: {
                                'Content-Type': 'application/json',
                                'token': token
                            }
                        }
                    )
                } else if (agendamento.tipo === 'video' && agendamento.video_url) {
                    // Enviar vídeo com legenda e menção
                    console.log('🎬 Enviando vídeo com legenda')

                    const payload = {
                        number: agendamento.grupo_id,
                        type: 'video',
                        file: agendamento.video_url
                    }

                    // Adicionar texto/legenda e menção se for grupo
                    if (agendamento.grupo_id.includes('@g.us')) {
                        payload.text = agendamento.mensagem
                        payload.mentions = "all"
                        console.log('📢 Adicionando texto e mentions: "all"')
                    } else if (agendamento.mensagem) {
                        payload.text = agendamento.mensagem
                    }

                    console.log('📤 Payload vídeo:', JSON.stringify(payload, null, 2))

                    response = await axios.post(
                        `${baseURL}/send/media`,
                        payload,
                        {
                            headers: {
                                'Content-Type': 'application/json',
                                'token': token
                            }
                        }
                    )
                } else {
                    // Enviar apenas texto
                    console.log('📝 Enviando texto')

                    const payload = {
                        number: agendamento.grupo_id,
                        text: agendamento.mensagem
                    }

                    // Adicionar menção se for grupo
                    if (agendamento.grupo_id.includes('@g.us')) {
                        payload.mentions = "all"
                        console.log('📢 Adicionando mentions: "all"')
                    }

                    console.log('📤 Payload texto:', JSON.stringify(payload, null, 2))

                    response = await axios.post(
                        `${baseURL}/send/text`,
                        payload,
                        {
                            headers: {
                                'Content-Type': 'application/json',
                                'token': token
                            }
                        }
                    )
                }

                console.log('Resposta da API:', response.data)

                // Atualizar status para enviado
                await supabase
                    .from('agendamentos')
                    .update({
                        status: 'enviado',
                        enviado_at: new Date().toISOString()
                    })
                    .eq('id', agendamento.id)

                console.log(`✅ Mensagem enviada para ${agendamento.grupo_nome}`)

            } catch (error) {
                console.error(`❌ Erro ao enviar para ${agendamento.grupo_nome}:`, error.message)

                // Atualizar status para erro
                await supabase
                    .from('agendamentos')
                    .update({
                        status: 'erro',
                        erro: error.message
                    })
                    .eq('id', agendamento.id)
            }
        }

    } catch (error) {
        console.error('❌ Erro ao processar agendamentos:', error)
        throw error
    }
}
