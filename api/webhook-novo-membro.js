import { enviarBoasVindas, enviarDespedida } from './_lib/enviar-mensagens.js'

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

    console.log('\n🔔 Webhook recebido: novo membro')
    console.log('Dados:', JSON.stringify(req.body, null, 2))

    try {
        const { groupId, memberNumber, memberName, event } = req.body

        // Verificar se é evento de novo membro (entrada)
        if (event === 'group.participant.add' || event === 'group-participants-update') {
            await enviarBoasVindas(groupId, memberNumber, memberName)
            res.json({ success: true, message: 'Boas-vindas processadas' })
        }
        // Verificar se é evento de membro saindo (saída)
        else if (event === 'group.participant.remove' || event === 'group-participants-remove') {
            await enviarDespedida(groupId, memberNumber, memberName)
            res.json({ success: true, message: 'Despedida processada' })
        }
        else {
            res.json({ success: true, message: 'Evento ignorado' })
        }

    } catch (error) {
        console.error('❌ Erro no webhook:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}
