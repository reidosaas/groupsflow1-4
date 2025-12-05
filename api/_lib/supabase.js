import { createClient } from '@supabase/supabase-js'

let supabaseClient = null

export function getSupabaseClient() {
    if (supabaseClient) {
        return supabaseClient
    }

    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY

    if (!supabaseUrl || !supabaseKey) {
        throw new Error('Variáveis de ambiente do Supabase não configuradas')
    }

    supabaseClient = createClient(supabaseUrl, supabaseKey)
    return supabaseClient
}
