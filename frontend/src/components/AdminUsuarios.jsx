import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import './AdminUsuarios.css'

function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState('all') // all, active, suspended
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [novoUsuario, setNovoUsuario] = useState({
    nome: '',
    email: '',
    whatsapp: '',
    senha: '',
    role: 'user'
  })
  const [criando, setCriando] = useState(false)
  const [criandoInstancia, setCriandoInstancia] = useState(false)
  const [instanciaData, setInstanciaData] = useState({
    instanceName: '',
    uazapiUrl: '',
    uazapiToken: ''
  })
  const [instanciaSalva, setInstanciaSalva] = useState(false)

  useEffect(() => {
    loadUsuarios()
    loadStats()
  }, [])

  const loadUsuarios = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setUsuarios(data || [])
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
      alert('Erro ao carregar usuários: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const { data, error } = await supabase
        .from('user_statistics')
        .select('*')
        .single()

      if (error) throw error
      setStats(data)
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error)
    }
  }

  const suspenderUsuario = async (userId, nome) => {
    const motivo = prompt(`Digite o motivo da suspensão de ${nome}:`)
    if (!motivo) return

    try {
      const { error } = await supabase.rpc('suspend_user', {
        target_user_id: userId,
        reason: motivo
      })

      if (error) throw error

      alert(`Usuário ${nome} suspenso com sucesso!`)
      loadUsuarios()
      loadStats()
    } catch (error) {
      console.error('Erro ao suspender usuário:', error)
      alert('Erro ao suspender usuário: ' + error.message)
    }
  }

  const reativarUsuario = async (userId, nome) => {
    if (!confirm(`Deseja reativar o usuário ${nome}?`)) return

    try {
      const { error } = await supabase.rpc('activate_user', {
        target_user_id: userId
      })

      if (error) throw error

      alert(`Usuário ${nome} reativado com sucesso!`)
      loadUsuarios()
      loadStats()
    } catch (error) {
      console.error('Erro ao reativar usuário:', error)
      alert('Erro ao reativar usuário: ' + error.message)
    }
  }

  const tornarAdmin = async (userId, nome) => {
    if (!confirm(`Deseja tornar ${nome} um administrador?`)) return

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ role: 'admin' })
        .eq('id', userId)

      if (error) throw error

      alert(`${nome} agora é administrador!`)
      loadUsuarios()
    } catch (error) {
      console.error('Erro ao tornar admin:', error)
      alert('Erro: ' + error.message)
    }
  }

  const removerAdmin = async (userId, nome) => {
    if (!confirm(`Deseja remover ${nome} como administrador?`)) return

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ role: 'user' })
        .eq('id', userId)

      if (error) throw error

      alert(`${nome} agora é usuário comum!`)
      loadUsuarios()
    } catch (error) {
      console.error('Erro ao remover admin:', error)
      alert('Erro: ' + error.message)
    }
  }

  const alterarValidade = async (userId, nome, currentExpiration) => {
    const novaData = prompt(
      `Alterar data de validade de ${nome}\n\nData atual: ${currentExpiration || 'Não definida'}\n\nDigite a nova data (AAAA-MM-DD):`,
      currentExpiration || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    )

    if (!novaData) return

    // Validar formato da data
    if (!/^\d{4}-\d{2}-\d{2}$/.test(novaData)) {
      alert('Formato de data inválido! Use AAAA-MM-DD (ex: 2025-12-31)')
      return
    }

    try {
      const { error } = await supabase.rpc('extend_user_expiration', {
        target_user_id: userId,
        new_expiration_date: novaData
      })

      if (error) throw error

      alert(`Data de validade de ${nome} alterada para ${novaData}!`)
      loadUsuarios()
    } catch (error) {
      console.error('Erro ao alterar validade:', error)
      alert('Erro ao alterar validade: ' + error.message)
    }
  }

  const resetarSenha = async (userId, nome, email) => {
    const novaSenha = prompt(
      `Resetar senha de ${nome}\n\nDigite a nova senha (mínimo 6 caracteres):`,
      ''
    )

    if (!novaSenha) return

    if (novaSenha.length < 6) {
      alert('A senha deve ter no mínimo 6 caracteres!')
      return
    }

    if (!confirm(`Confirma resetar a senha de ${nome}?`)) return

    try {
      // Usar Admin API do Supabase para atualizar senha
      const { error } = await supabase.auth.admin.updateUserById(
        userId,
        { password: novaSenha }
      )

      if (error) throw error

      alert(`Senha de ${nome} resetada com sucesso!\n\nNova senha: ${novaSenha}\n\n⚠️ Anote esta senha e envie para o usuário.`)
    } catch (error) {
      console.error('Erro ao resetar senha:', error)
      alert('Erro ao resetar senha: ' + error.message + '\n\n⚠️ Certifique-se de estar usando a Service Role Key do Supabase.')
    }
  }

  const criarUsuario = async () => {
    if (!novoUsuario.nome || !novoUsuario.email || !novoUsuario.senha || !novoUsuario.whatsapp) {
      alert('Preencha todos os campos!')
      return
    }

    if (novoUsuario.senha.length < 6) {
      alert('A senha deve ter no mínimo 6 caracteres!')
      return
    }

    setCriando(true)
    try {
      // Verificar se o email já existe
      const { data: existingUser } = await supabase
        .from('user_profiles')
        .select('email')
        .eq('email', novoUsuario.email)
        .single()

      if (existingUser) {
        alert(`O email ${novoUsuario.email} já está cadastrado!\n\nPor favor, use outro email ou delete o usuário existente primeiro.`)
        setCriando(false)
        return
      }

      // Usar função RPC para criar usuário
      const { data, error } = await supabase.rpc('create_user_by_admin', {
        user_email: novoUsuario.email,
        user_password: novoUsuario.senha,
        user_nome: novoUsuario.nome,
        user_whatsapp: novoUsuario.whatsapp,
        user_role: novoUsuario.role
      })

      if (error) throw error

      alert(`Usuário ${novoUsuario.nome} criado com sucesso!`)
      setShowCreateModal(false)
      setNovoUsuario({ nome: '', email: '', whatsapp: '', senha: '', role: 'user' })
      loadUsuarios()
      loadStats()
    } catch (error) {
      console.error('Erro ao criar usuário:', error)
      
      // Mensagem de erro mais clara
      let errorMsg = error.message
      if (errorMsg.includes('Email já cadastrado') || errorMsg.includes('violação de unicidade')) {
        errorMsg = `O email ${novoUsuario.email} já existe no sistema!\n\nSoluções:\n1. Use outro email\n2. Delete o usuário existente no Supabase SQL Editor:\n   DELETE FROM auth.users WHERE email = '${novoUsuario.email}';\n   DELETE FROM user_profiles WHERE email = '${novoUsuario.email}';`
      }
      
      alert('Erro ao criar usuário:\n\n' + errorMsg)
    } finally {
      setCriando(false)
    }
  }

  const criarInstancia = async (userId) => {
    if (!instanciaData.instanceName || !instanciaData.uazapiUrl || !instanciaData.uazapiToken) {
      alert('Preencha todos os campos da instância!')
      return
    }

    setCriandoInstancia(true)
    setInstanciaSalva(false)
    
    try {
      // Verificar se já existe credencial para este usuário
      const { data: existing } = await supabase
        .from('credenciais_uazapi')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (existing) {
        // Atualizar credenciais existentes
        const { error } = await supabase
          .from('credenciais_uazapi')
          .update({
            uazapi_url: instanciaData.uazapiUrl,
            uazapi_token: instanciaData.uazapiToken,
            instance_name: instanciaData.instanceName,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', userId)

        if (error) throw error
      } else {
        // Inserir nova credencial
        const { error } = await supabase
          .from('credenciais_uazapi')
          .insert({
            user_id: userId,
            uazapi_url: instanciaData.uazapiUrl,
            uazapi_token: instanciaData.uazapiToken,
            instance_name: instanciaData.instanceName
          })

        if (error) throw error
      }

      // Marcar como salva e manter modal aberto
      setInstanciaSalva(true)
      
    } catch (error) {
      console.error('Erro ao criar instância:', error)
      alert('Erro ao criar instância:\n\n' + error.message)
    } finally {
      setCriandoInstancia(false)
    }
  }

  const fecharModalInstancia = () => {
    setInstanciaData({ instanceName: '', uazapiUrl: '', uazapiToken: '' })
    setInstanciaSalva(false)
  }

  const usuariosFiltrados = usuarios.filter(user => {
    const matchFiltro = filtro === 'all' || user.status === filtro
    const matchSearch = user.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       (user.whatsapp && user.whatsapp.toLowerCase().includes(searchTerm.toLowerCase()))
    return matchFiltro && matchSearch
  })

  if (loading) {
    return (
      <div className="admin-usuarios">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando usuários...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-usuarios">
      <div className="admin-header">
        <h2>👥 Gerenciamento de Usuários</h2>
        <div className="header-actions">
          <button className="btn-create" onClick={() => setShowCreateModal(true)}>
            ➕ Criar Novo Usuário
          </button>
          <button className="btn-refresh" onClick={loadUsuarios}>
            🔄 Atualizar
          </button>
        </div>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h4>Usuários Ativos</h4>
              <p className="stat-value">{stats.usuarios_ativos}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🚫</div>
            <div className="stat-content">
              <h4>Usuários Suspensos</h4>
              <p className="stat-value">{stats.usuarios_suspensos}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">👑</div>
            <div className="stat-content">
              <h4>Administradores</h4>
              <p className="stat-value">{stats.total_admins}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-content">
              <h4>Novos (30 dias)</h4>
              <p className="stat-value">{stats.novos_ultimos_30_dias}</p>
            </div>
          </div>
        </div>
      )}

      <div className="filters-bar">
        <div className="filter-buttons">
          <button
            className={filtro === 'all' ? 'active' : ''}
            onClick={() => setFiltro('all')}
          >
            Todos ({usuarios.length})
          </button>
          <button
            className={filtro === 'active' ? 'active' : ''}
            onClick={() => setFiltro('active')}
          >
            Ativos ({usuarios.filter(u => u.status === 'active').length})
          </button>
          <button
            className={filtro === 'suspended' ? 'active' : ''}
            onClick={() => setFiltro('suspended')}
          >
            Suspensos ({usuarios.filter(u => u.status === 'suspended').length})
          </button>
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="🔍 Buscar por nome ou email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="usuarios-table">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>WhatsApp</th>
              <th>Papel</th>
              <th>Status</th>
              <th>Validade</th>
              <th>Cadastro</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.map((user) => (
              <tr key={user.id} className={user.status === 'suspended' ? 'suspended' : ''}>
                <td>
                  <strong>{user.nome}</strong>
                  {user.role === 'admin' && <span className="badge-admin">👑 Admin</span>}
                </td>
                <td>{user.email}</td>
                <td>
                  <span className="whatsapp-number">
                    {user.whatsapp || '-'}
                  </span>
                </td>
                <td>
                  <span className={`badge-role ${user.role}`}>
                    {user.role === 'admin' ? 'Administrador' : 'Usuário'}
                  </span>
                </td>
                <td>
                  <span className={`badge-status ${user.status}`}>
                    {user.status === 'active' ? '✅ Ativo' : '🚫 Suspenso'}
                  </span>
                  {user.status === 'suspended' && user.suspended_reason && (
                    <div className="suspended-info">
                      <small>Motivo: {user.suspended_reason}</small>
                    </div>
                  )}
                </td>
                <td>
                  {user.expiration_date ? (
                    <div className="expiration-info">
                      <span className={`badge-expiration ${
                        new Date(user.expiration_date) < new Date() ? 'expired' :
                        new Date(user.expiration_date) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) ? 'expiring-soon' :
                        'active'
                      }`}>
                        {new Date(user.expiration_date).toLocaleDateString('pt-BR')}
                      </span>
                      {new Date(user.expiration_date) < new Date() && (
                        <small className="expired-text">⚠️ Vencido</small>
                      )}
                      {new Date(user.expiration_date) >= new Date() && 
                       new Date(user.expiration_date) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && (
                        <small className="expiring-text">⏰ Vence em breve</small>
                      )}
                    </div>
                  ) : (
                    <span className="no-expiration">Sem validade</span>
                  )}
                </td>
                <td>
                  {new Date(user.created_at).toLocaleDateString('pt-BR')}
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn-action btn-instance"
                      onClick={() => {
                        setInstanciaData({ 
                          instanceName: `${user.nome} - WhatsApp`, 
                          uazapiUrl: '', 
                          uazapiToken: '',
                          userId: user.id,
                          userName: user.nome
                        })
                      }}
                      title="Criar instância WhatsApp"
                    >
                      📱 Instância
                    </button>

                    <button
                      className="btn-action btn-expiration"
                      onClick={() => alterarValidade(user.id, user.nome, user.expiration_date)}
                      title="Alterar data de validade"
                    >
                      📅 Validade
                    </button>

                    <button
                      className="btn-action btn-reset-password"
                      onClick={() => resetarSenha(user.id, user.nome, user.email)}
                      title="Resetar senha do usuário"
                    >
                      🔑 Senha
                    </button>

                    {user.status === 'active' ? (
                      <button
                        className="btn-action btn-suspend"
                        onClick={() => suspenderUsuario(user.id, user.nome)}
                        title="Suspender usuário"
                      >
                        🚫 Suspender
                      </button>
                    ) : (
                      <button
                        className="btn-action btn-activate"
                        onClick={() => reativarUsuario(user.id, user.nome)}
                        title="Reativar usuário"
                      >
                        ✅ Reativar
                      </button>
                    )}

                    {user.role === 'user' ? (
                      <button
                        className="btn-action btn-make-admin"
                        onClick={() => tornarAdmin(user.id, user.nome)}
                        title="Tornar administrador"
                      >
                        👑 Tornar Admin
                      </button>
                    ) : (
                      <button
                        className="btn-action btn-remove-admin"
                        onClick={() => removerAdmin(user.id, user.nome)}
                        title="Remover como administrador"
                      >
                        👤 Remover Admin
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {usuariosFiltrados.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <p>Nenhum usuário encontrado</p>
          </div>
        )}
      </div>

      {/* Modal de Criar Usuário */}
      {showCreateModal && (
        <>
          <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}></div>
          <div className="modal-wrapper">
            <div className="modal-box">
              <div className="modal-header">
                <h2>➕ Criar Novo Usuário</h2>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-close">✕</button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); criarUsuario(); }} className="modal-body">
                <div className="form-group">
                  <label htmlFor="nome">Nome Completo</label>
                  <input
                    id="nome"
                    type="text"
                    value={novoUsuario.nome}
                    onChange={(e) => setNovoUsuario({ ...novoUsuario, nome: e.target.value })}
                    placeholder="Nome do usuário"
                    autoComplete="off"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    value={novoUsuario.email}
                    onChange={(e) => setNovoUsuario({ ...novoUsuario, email: e.target.value })}
                    placeholder="email@exemplo.com"
                    autoComplete="off"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="whatsapp">WhatsApp</label>
                  <input
                    id="whatsapp"
                    type="tel"
                    value={novoUsuario.whatsapp}
                    onChange={(e) => setNovoUsuario({ ...novoUsuario, whatsapp: e.target.value })}
                    placeholder="(11) 99999-9999"
                    autoComplete="off"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="senha">Senha</label>
                  <input
                    id="senha"
                    type="password"
                    value={novoUsuario.senha}
                    onChange={(e) => setNovoUsuario({ ...novoUsuario, senha: e.target.value })}
                    placeholder="Mínimo 6 caracteres"
                    autoComplete="new-password"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="role">Tipo de Usuário</label>
                  <select
                    id="role"
                    value={novoUsuario.role}
                    onChange={(e) => setNovoUsuario({ ...novoUsuario, role: e.target.value })}
                  >
                    <option value="user">Usuário</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn-create-submit"
                  disabled={criando}
                >
                  {criando ? '⏳ Criando...' : '✅ Criar Usuário'}
                </button>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Modal de Criar Instância */}
      {instanciaData.userId && (
        <>
          <div className="modal-backdrop" onClick={fecharModalInstancia}></div>
          <div className="modal-wrapper">
            <div className="modal-box">
              <div className="modal-header">
                <h2>📱 Criar Instância WhatsApp</h2>
                <button 
                  type="button" 
                  onClick={fecharModalInstancia} 
                  className="btn-close"
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <div className="info-box" style={{ marginBottom: '20px', padding: '15px', background: '#e3f2fd', borderRadius: '8px', border: '1px solid #2196f3' }}>
                  <p style={{ margin: 0, color: '#1976d2' }}>
                    <strong>👤 Usuário:</strong> {instanciaData.userName}
                  </p>
                </div>

                {instanciaSalva && (
                  <div className="info-box" style={{ marginBottom: '20px', padding: '20px', background: '#d4edda', borderRadius: '8px', border: '2px solid #28a745', animation: 'fadeIn 0.3s' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '32px' }}>✅</span>
                      <div>
                        <p style={{ margin: 0, color: '#155724', fontWeight: 'bold', fontSize: '16px' }}>
                          Instância salva com sucesso!
                        </p>
                        <p style={{ margin: '5px 0 0 0', color: '#155724', fontSize: '14px' }}>
                          <strong>Nome:</strong> {instanciaData.instanceName}
                        </p>
                        <p style={{ margin: '5px 0 0 0', color: '#155724', fontSize: '13px' }}>
                          O usuário já pode conectar seu WhatsApp através do menu "📱 Conectar WhatsApp".
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="instanceName">Nome da Instância</label>
                  <input
                    id="instanceName"
                    type="text"
                    value={instanciaData.instanceName}
                    onChange={(e) => setInstanciaData({ ...instanciaData, instanceName: e.target.value })}
                    placeholder="Ex: João Silva - WhatsApp"
                    autoComplete="off"
                    disabled={instanciaSalva}
                  />
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    Nome identificador da instância
                  </small>
                </div>

                <div className="form-group">
                  <label htmlFor="uazapiUrl">URL da API Uazapi</label>
                  <input
                    id="uazapiUrl"
                    type="url"
                    value={instanciaData.uazapiUrl}
                    onChange={(e) => setInstanciaData({ ...instanciaData, uazapiUrl: e.target.value })}
                    placeholder="https://topconversa.uazapi.com"
                    autoComplete="off"
                    disabled={instanciaSalva}
                  />
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    URL base da API Uazapi
                  </small>
                </div>

                <div className="form-group">
                  <label htmlFor="uazapiToken">Token da Instância</label>
                  <input
                    id="uazapiToken"
                    type="text"
                    value={instanciaData.uazapiToken}
                    onChange={(e) => setInstanciaData({ ...instanciaData, uazapiToken: e.target.value })}
                    placeholder="seu-token-aqui"
                    autoComplete="off"
                    disabled={instanciaSalva}
                  />
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    Token de autenticação da instância
                  </small>
                </div>

                {!instanciaSalva && (
                  <div className="info-box" style={{ marginTop: '20px', padding: '15px', background: '#fff3cd', borderRadius: '8px', border: '1px solid #ffc107' }}>
                    <p style={{ margin: 0, color: '#856404', fontSize: '13px' }}>
                      <strong>⚠️ Importante:</strong> Após criar a instância, o usuário poderá conectar seu WhatsApp através do menu "📱 Conectar WhatsApp".
                    </p>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  {!instanciaSalva ? (
                    <button
                      type="button"
                      className="btn-create-submit"
                      onClick={() => criarInstancia(instanciaData.userId)}
                      disabled={criandoInstancia}
                      style={{ flex: 1 }}
                    >
                      {criandoInstancia ? '⏳ Salvando...' : '📱 Salvar Instância'}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn-create-submit"
                        onClick={() => setInstanciaSalva(false)}
                        style={{ flex: 1, background: '#6c757d' }}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        type="button"
                        className="btn-create-submit"
                        onClick={fecharModalInstancia}
                        style={{ flex: 1 }}
                      >
                        ✅ Concluir
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default AdminUsuarios
