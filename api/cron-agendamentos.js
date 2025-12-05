import { enviarMensagensAgendadas } from './_lib/enviar-mensagens.js'

export default async function handler(req, res) {
    // Verificar se é uma requisição de cron da Vercel
    const authHeader = req.headers.authorization
    const cronSecret = process.env.CRON_SECRET

    // Se CRON_SECRET estiver configurado, validar
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        console.log('❌ Acesso não autorizado ao cron job')
        return res.status(401).json({ error: 'Não autorizado' })
    }

    console.log('\n⏰ Executando cron job de agendamentos...')

    try {
        await enviarMensagensAgendadas()
        res.json({
            success: true,
            message: 'Agendamentos processados',
            timestamp: new Date().toISOString()
        })
    } catch (error) {
        console.error('❌ Erro ao processar agendamentos:', error)
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        })
    }
}
