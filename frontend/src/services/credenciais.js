import { supabase } from './supabase'

export async function salvarCredenciais(uazapiUrl, uazapiToken) {
  try {
    const { data: session } = await supabase.auth.getSession()
    
    if (!session?.session?.user?.id) {
      throw new Error('Usuário não autenticado')
    }

    const userId = session.session.user.id

    // Tentar atualizar primeiro
    const { data: existingList } = await supabase
      .from('credenciais_uazapi')
      .select('id')
      .eq('user_id', userId)
      .limit(1)

    if (existingList && existingList.length > 0) {
      // Atualizar
      const { error } = await supabase
        .from('credenciais_uazapi')
        .update({
          uazapi_url: uazapiUrl,
          uazapi_token: uazapiToken,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)

      if (error) throw error
    } else {
      // Inserir
      const { error } = await supabase
        .from('credenciais_uazapi')
        .insert({
          user_id: userId,
          uazapi_url: uazapiUrl,
          uazapi_token: uazapiToken
        })

      if (error) throw error
    }

    console.log('✅ Credenciais salvas no Supabase')
    return { success: true }
  } catch (error) {
    console.error('❌ Erro ao salvar credenciais:', error)
    return { success: false, error: error.message }
  }
}

export async function buscarCredenciais() {
  try {
    const { data: session } = await supabase.auth.getSession()
    
    if (!session?.session?.user?.id) {
      return { success: false, error: 'Usuário não autenticado' }
    }

    const { data, error } = await supabase
      .from('credenciais_uazapi')
      .select('*')
      .eq('user_id', session.session.user.id)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = not found
      throw error
    }

    return { success: true, data }
  } catch (error) {
    console.error('❌ Erro ao buscar credenciais:', error)
    return { success: false, error: error.message }
  }
}
