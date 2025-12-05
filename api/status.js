export default async function handler(req, res) {
    // Configurar CORS
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

    if (req.method === 'OPTIONS') {
        return res.status(200).end()
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Método não permitido' })
    }

    res.json({
        status: 'online',
        timestamp: new Date().toISOString(),
        services: {
            agendamentos: 'ativo',
            boasVindas: 'ativo',
            despedida: 'ativo'
        },
        environment: {
            hasSupabaseUrl: !!process.env.SUPABASE_URL,
            hasSupabaseKey: !!process.env.SUPABASE_KEY,
            hasUazapiUrl: !!process.env.UAZAPI_URL,
            hasUazapiToken: !!process.env.UAZAPI_TOKEN
        }
    })
}
