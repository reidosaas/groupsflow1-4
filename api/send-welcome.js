import { getSupabaseClient } from './_lib/supabase.js'
import axios from 'axios'

export default async function handler(req, res) {
    // Configurar CORS
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

    if (req.method === 'OPTIONS') {
        return res.status(200).end()
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método não permitido' })
    }

    console.log('📨 Recebida solicitação de envio de boas-vindas')
    const { userId, nome, whatsapp } = req.body

    if (!userId || !nome || !whatsapp) {
        return res.status(400).json({ error: 'Dados incompletos' })
    }

    try {
        const supabase = getSupabaseClient()

        // 1. Buscar configuração de boas-vindas ativa
        const { data: configs, error: configError } = await supabase
            .from('admin_welcome_config')
            .select('*')
            .eq('ativo', true)
            .limit(1)

        if (configError) throw configError

        if (!configs || configs.length === 0) {
            console.log('⚠️ Nenhuma configuração de boas-vindas ativa')
            return res.json({ message: 'Nenhuma configuração ativa' })
        }

        const config = configs[0]

        // 2. Buscar credenciais do admin
        const { data: credenciais, error: credError } = await supabase
            .from('credenciais_uazapi')
            .select('*')
            .eq('user_id', config.admin_id)
            .single()

        if (credError || !credenciais) {
            console.log('⚠️ Credenciais do admin não encontradas')
            return res.status(404).json({ error: 'Credenciais não encontradas' })
        }

        // 3. Preparar mensagem
        const mensagem = config.mensagem_boas_vindas.replace('{nome}', nome)

        // Formatar número (garantir apenas números)
        let numero = whatsapp.replace(/\D/g, '')
        // Se não tiver DDI (55), adicionar (assumindo BR)
        if (numero.length <= 11 && !numero.startsWith('55')) {
            numero = '55' + numero
        }

        console.log(`📤 Enviando para ${numero} usando credenciais de ${config.admin_id}`)

        // 4. Enviar mensagem via Uazapi
        const response = await axios.post(
            `${credenciais.uazapi_url}/send/text`,
            {
                number: numero,
                text: mensagem
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'token': credenciais.uazapi_token
                }
            }
        )

        console.log('✅ Mensagem enviada com sucesso!')
        res.json({ success: true, data: response.data })

    } catch (error) {
        console.error('❌ Erro ao enviar boas-vindas:', error.message)
        res.status(500).json({ error: error.message })
    }
}
