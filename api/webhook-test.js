import { enviarBoasVindas } from './_lib/enviar-mensagens.js'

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

    console.log('\n🧪 Teste de webhook')
    console.log('Dados:', req.body)

    const { grupoId, membroNumero, membroNome } = req.body

    if (!grupoId || !membroNumero) {
        return res.status(400).json({
            success: false,
            error: 'grupoId e membroNumero são obrigatórios'
        })
    }

    try {
        await enviarBoasVindas(grupoId, membroNumero, membroNome || 'Teste')
        res.json({ success: true, message: 'Teste executado' })
    } catch (error) {
        console.error('❌ Erro no teste:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}
