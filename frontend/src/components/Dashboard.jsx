import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import AgendarMensagem from './AgendarMensagem'
import TestarMencao from './TestarMencao'
import BibliotecaImagens from './BibliotecaImagens'
import EnviarComImagem from './EnviarComImagem'
import EnviarImagemURL from './EnviarImagemURL'
import FluxoAutomacao from './FluxoAutomacao'
import BoasVindas from './BoasVindas'
import AdminUsuarios from './AdminUsuarios'
import AdminConfigBoasVindas from './AdminConfigBoasVindas'
import ConectarInstancia from './ConectarInstancia'
import './Dashboard.css'
import '../theme.css'

function Dashboard({ user, onLogout }) {
  const [currentView, setCurrentView] = useState(null)
  const [showSettings, setShowSettings] = useState(false)
  const [userRole, setUserRole] = useState('user')
  const [loading, setLoading] = useState(true)
  const [userExpiration, setUserExpiration] = useState(null)
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark'
  })

  useEffect(() => {
    loadUserRole()
  }, [])

  useEffect(() => {
    // Aplicar tema ao carregar
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const toggleTheme = () => {
    setDarkMode(!darkMode)
  }

  const loadUserRole = async () => {
    try {
      console.log('🔍 Carregando role do usuário...', user.id)
      
      const { data, error } = await supabase
        .from('user_profiles')
        .select('role, status, expiration_date')
        .eq('id', user.id)
        .single()

      console.log('📊 Resultado da query:', { data, error })

      if (error) {
        console.error('❌ Erro na query:', error)
        throw error
      }

      if (data) {
        console.log('✅ Role carregado:', data.role)
        setUserRole(data.role)
        setUserExpiration(data.expiration_date)
        
        // Definir view inicial baseada no role
        const initialView = data.role === 'admin' ? 'admin-usuarios' : 'dashboard'
        console.log('🎯 View inicial:', initialView)
        setCurrentView(initialView)
        
        // Se usuário está suspenso, fazer logout
        if (data.status === 'suspended') {
          alert('Sua conta foi suspensa. Entre em contato com o administrador.')
          onLogout()
          return
        }

        // Verificar se a conta expirou
        if (data.expiration_date) {
          const expirationDate = new Date(data.expiration_date)
          const now = new Date()
          
          if (expirationDate < now) {
            alert('Sua conta expirou. Entre em contato com o administrador para renovar.')
            onLogout()
            return
          }
        }
      } else {
        console.warn('⚠️ Nenhum perfil encontrado, usando role padrão: user')
        setUserRole('user')
        setCurrentView('dashboard')
      }
    } catch (error) {
      console.error('❌ Erro ao carregar role do usuário:', error)
      setUserRole('user')
      setCurrentView('dashboard')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>🚀 Groups Flow</h2>
        </div>

        <nav className="sidebar-nav">
          {userRole === 'admin' ? (
            // Menu para Administrador
            <>
              <button
                className={currentView === 'admin-usuarios' ? 'active' : ''}
                onClick={() => setCurrentView('admin-usuarios')}
              >
                <span className="icon">👥</span>
                Gerenciar Usuários
              </button>
              <button
                className={currentView === 'admin-stats' ? 'active' : ''}
                onClick={() => setCurrentView('admin-stats')}
              >
                <span className="icon">📊</span>
                Estatísticas
              </button>
              <button
                className={currentView === 'admin-config-boas-vindas' ? 'active' : ''}
                onClick={() => setCurrentView('admin-config-boas-vindas')}
              >
                <span className="icon">👋</span>
                Boas-vindas Automáticas
              </button>
            </>
          ) : (
            // Menu para Usuário
            <>
              <button
                className={currentView === 'dashboard' ? 'active' : ''}
                onClick={() => setCurrentView('dashboard')}
              >
                <span className="icon">📊</span>
                Dashboard
              </button>
              <button
                className={currentView === 'enviar-mensagens' ? 'active' : ''}
                onClick={() => setCurrentView('enviar-mensagens')}
              >
                <span className="icon">💬</span>
                Enviar Mensagem
              </button>
              <button
                className={currentView === 'agendamentos' ? 'active' : ''}
                onClick={() => setCurrentView('agendamentos')}
              >
                <span className="icon">📅</span>
                Agendamentos
              </button>
              <button
                className={currentView === 'grupos' ? 'active' : ''}
                onClick={() => setCurrentView('grupos')}
              >
                <span className="icon">👥</span>
                Ver Grupos
              </button>
              <button
                className={currentView === 'boas-vindas' ? 'active' : ''}
                onClick={() => setCurrentView('boas-vindas')}
              >
                <span className="icon">👋</span>
                Boas-vindas
              </button>
              <button
                className={currentView === 'testar-mencao' ? 'active' : ''}
                onClick={() => setCurrentView('testar-mencao')}
              >
                <span className="icon">🧪</span>
                Testar Menção
              </button>
              <button
                className={currentView === 'biblioteca-imagens' ? 'active' : ''}
                onClick={() => setCurrentView('biblioteca-imagens')}
              >
                <span className="icon">🖼️</span>
                Biblioteca de Imagens
              </button>
              <button
                className={currentView === 'fluxo-automacao' ? 'active' : ''}
                onClick={() => setCurrentView('fluxo-automacao')}
              >
                <span className="icon">🔄</span>
                Fluxo de Automação
              </button>
              <button
                className={currentView === 'conectar-instancia' ? 'active' : ''}
                onClick={() => setCurrentView('conectar-instancia')}
              >
                <span className="icon">📱</span>
                Conectar WhatsApp
              </button>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">👤</div>
            <div className="user-details">
              <span className="user-name">{user.nome}</span>
              <span className="user-email">{user.email}</span>
              {userExpiration && userRole !== 'admin' && (
                <span className="user-expiration">
                  ⏰ Vence em: {new Date(userExpiration).toLocaleDateString('pt-BR')}
                </span>
              )}
            </div>
          </div>
          <div className="footer-actions">
            <button onClick={() => setShowSettings(true)} className="btn-settings">
              ⚙️ Configurações
            </button>
            <button onClick={onLogout} className="btn-logout-sidebar">
              🚪 Sair
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="content-header">
          <h1>
            {currentView === 'dashboard' && '📊 Dashboard'}
            {currentView === 'admin-usuarios' && '👥 Gerenciar Usuários'}
            {currentView === 'admin-stats' && '📊 Estatísticas'}
            {currentView === 'admin-config-boas-vindas' && '👋 Boas-vindas Automáticas'}
            {currentView === 'grupos' && '👥 Grupos'}
            {currentView === 'extrair-ids' && '📋 Extrair IDs dos Grupos'}
            {currentView === 'agendamentos' && '📅 Agendamentos'}
            {currentView === 'testar-mencao' && '🧪 Testar Menção'}
            {currentView === 'biblioteca-imagens' && '🖼️ Biblioteca de Imagens'}
            {currentView === 'enviar-imagens' && '📸 Enviar Imagens'}
            {currentView === 'enviar-imagem-url' && '🔗 Enviar via URL'}
            {currentView === 'fluxo-automacao' && '🔄 Fluxo de Automação'}
            {currentView === 'boas-vindas' && '👋 Boas-vindas'}
            {currentView === 'enviar-mensagens' && '💬 Enviar Mensagem'}
            {currentView === 'conectar-instancia' && '📱 Conectar WhatsApp'}
          </h1>
        </header>

        <div className="content-body">
          {/* Views de Admin */}
          {currentView === 'admin-usuarios' && <AdminUsuarios />}
          {currentView === 'admin-stats' && <DashboardView onNavigate={setCurrentView} />}
          {currentView === 'admin-config-boas-vindas' && <AdminConfigBoasVindas />}
          
          {/* Views de Usuário */}
          {currentView === 'dashboard' && <DashboardView onNavigate={setCurrentView} />}
          {currentView === 'grupos' && <GruposView />}
          {currentView === 'extrair-ids' && <ExtrairIDsView />}
          {currentView === 'enviar-mensagens' && <EnviarMensagensView />}
          {currentView === 'boas-vindas' && <BoasVindas user={user} />}
          {currentView === 'agendamentos' && <AgendamentosView />}
          {currentView === 'testar-mencao' && <TestarMencao />}
          {currentView === 'biblioteca-imagens' && <BibliotecaImagens />}
          {currentView === 'enviar-imagens' && <EnviarComImagem />}
          {currentView === 'enviar-imagem-url' && <EnviarImagemURL />}
          {currentView === 'fluxo-automacao' && <FluxoAutomacao />}
          {currentView === 'conectar-instancia' && <ConectarInstancia />}
        </div>
      </main>

      {
        showSettings && (
          <SettingsModal onClose={() => setShowSettings(false)} />
        )
      }

      {/* Botão de Toggle de Tema */}
      <button 
        className="theme-toggle" 
        onClick={toggleTheme}
        title={darkMode ? 'Modo Claro' : 'Modo Escuro'}
      >
        {darkMode ? '☀️' : '🌙'}
      </button>
    </div >
  )
}

function BoasVindasView() {
  const [grupos, setGrupos] = useState([])
  const [gruposAtivos, setGruposAtivos] = useState({})
  const [mensagens, setMensagens] = useState({})
  const [loading, setLoading] = useState(false)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    loadGroups()
    loadConfiguracoes()
  }, [])

  const loadGroups = async () => {
    setLoading(true)

    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default

      const result = await uazapiService.getGroups()

      if (result.success) {
        setGrupos(result.data || [])
      } else {
        console.error('Erro ao carregar grupos:', result.error)
      }
    } catch (err) {
      console.error('Erro ao carregar grupos:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadConfiguracoes = async () => {
    try {
      const { supabase } = await import('../services/supabase')
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) return

      const { data, error } = await supabase
        .from('boas_vindas')
        .select('*')
        .eq('user_id', user.id)

      if (!error && data) {
        const ativos = {}
        const msgs = {}

        data.forEach(config => {
          ativos[config.grupo_id] = config.ativo
          msgs[config.grupo_id] = config.mensagem
        })

        setGruposAtivos(ativos)
        setMensagens(msgs)
      }
    } catch (err) {
      console.error('Erro ao carregar configurações:', err)
    }
  }

  const toggleGrupo = (grupoId) => {
    setGruposAtivos(prev => ({
      ...prev,
      [grupoId]: !prev[grupoId]
    }))
  }

  const updateMensagem = (grupoId, mensagem) => {
    setMensagens(prev => ({
      ...prev,
      [grupoId]: mensagem
    }))
  }

  const salvarConfiguracoes = async () => {
    setSalvando(true)

    try {
      const { supabase } = await import('../services/supabase')
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        alert('Você precisa estar autenticado')
        setSalvando(false)
        return
      }

      let sucessos = 0
      let erros = 0

      for (const grupo of grupos) {
        if (!grupo.id) continue

        const ativo = gruposAtivos[grupo.id] || false
        const mensagem = mensagens[grupo.id] || ''

        if (!ativo && !mensagem) continue

        try {
          // Verificar se já existe configuração
          const { data: existing } = await supabase
            .from('boas_vindas')
            .select('id')
            .eq('user_id', user.id)
            .eq('grupo_id', grupo.id)
            .single()

          if (existing) {
            // Atualizar
            const { error } = await supabase
              .from('boas_vindas')
              .update({
                grupo_nome: grupo.name,
                mensagem: mensagem,
                ativo: ativo
              })
              .eq('id', existing.id)

            if (error) {
              console.error('Erro ao atualizar:', error)
              erros++
            } else {
              sucessos++
            }
          } else {
            // Inserir
            const { error } = await supabase
              .from('boas_vindas')
              .insert({
                user_id: user.id,
                grupo_id: grupo.id,
                grupo_nome: grupo.name,
                mensagem: mensagem,
                ativo: ativo
              })

            if (error) {
              console.error('Erro ao inserir:', error)
              erros++
            } else {
              sucessos++
            }
          }
        } catch (err) {
          console.error('Erro:', err)
          erros++
        }
      }

      if (erros > 0) {
        alert(`Configurações salvas com alguns erros!\n✅ Sucessos: ${sucessos}\n❌ Erros: ${erros}\n\n⚠️ Verifique se a tabela 'boas_vindas' foi criada no Supabase.\nExecute o SQL do arquivo 'backend/supabase_boas_vindas.sql'`)
      } else {
        alert(`Configurações salvas com sucesso!\n✅ ${sucessos} configuração(ões) salva(s)`)
      }
    } catch (err) {
      console.error('Erro completo:', err)
      alert(`Erro ao salvar configurações:\n\n${err.message}\n\n⚠️ Certifique-se de que:\n1. A tabela 'boas_vindas' foi criada no Supabase\n2. Você está autenticado\n3. As políticas RLS estão configuradas`)
    } finally {
      setSalvando(false)
    }
  }

  if (loading) {
    return (
      <div className="boas-vindas-view">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando grupos...</p>
        </div>
      </div>
    )
  }

  if (grupos.length === 0) {
    return (
      <div className="boas-vindas-view">
        <div className="view-actions">
          <button className="btn-primary" onClick={loadGroups}>🔍 Buscar Grupos</button>
        </div>
        <div className="empty-state">
          <span className="empty-icon">👋</span>
          <h3>Mensagens de Boas-vindas</h3>
          <p>Clique em "Buscar Grupos" para configurar mensagens automáticas de boas-vindas</p>
        </div>
      </div>
    )
  }

  return (
    <div className="boas-vindas-view">
      <div className="view-actions">
        <button className="btn-primary" onClick={loadGroups}>🔄 Atualizar Grupos</button>
        <button className="btn-secondary" onClick={salvarConfiguracoes} disabled={salvando}>
          {salvando ? '⏳ Salvando...' : '💾 Salvar Configurações'}
        </button>
      </div>

      <div className="info-box">
        <p>
          <strong>ℹ️ Como funciona:</strong> Configure mensagens de boas-vindas para cada grupo.
          Quando um novo membro entrar no grupo, ele receberá automaticamente a mensagem configurada.
        </p>
        <p>
          <strong>⚠️ Nota:</strong> Esta funcionalidade requer que o webhook esteja configurado no backend
          para receber notificações de novos membros.
        </p>
      </div>

      <div className="grupos-boas-vindas-list">
        {grupos.map((grupo, index) => (
          <div key={grupo.id || index} className="grupo-boas-vindas-card">
            <div className="grupo-boas-vindas-header">
              <label className="grupo-toggle">
                <input
                  type="checkbox"
                  checked={gruposAtivos[grupo.id] || false}
                  onChange={() => toggleGrupo(grupo.id)}
                />
                <span className="grupo-nome">
                  <strong>{grupo.name || 'Grupo sem nome'}</strong>
                  <small>👥 {grupo.participants || 0} membros</small>
                </span>
              </label>
              <span className={`status-badge ${gruposAtivos[grupo.id] ? 'ativo' : 'inativo'}`}>
                {gruposAtivos[grupo.id] ? '✓ Ativo' : '○ Inativo'}
              </span>
            </div>

            {gruposAtivos[grupo.id] && (
              <div className="mensagem-boas-vindas-form">
                <label>
                  <strong>Mensagem de Boas-vindas</strong>
                  <textarea
                    placeholder="Digite a mensagem que será enviada aos novos membros..."
                    value={mensagens[grupo.id] || ''}
                    onChange={(e) => updateMensagem(grupo.id, e.target.value)}
                    rows={4}
                    className="mensagem-boas-vindas-textarea"
                  />
                </label>
                <small className="hint">
                  💡 Dica: Use {'{nome}'} para mencionar o nome do novo membro
                </small>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function DashboardView({ onNavigate }) {
  const [stats, setStats] = useState({
    totalGrupos: 0,
    totalMembros: 0,
    mensagensEnviadas: 0,
    agendamentos: 0,
    totalUsuarios: 0
  })
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    checkAdminAndLoadStats()
  }, [])

  const checkAdminAndLoadStats = async () => {
    try {
      // Verificar se é admin
      const { data: session } = await supabase.auth.getSession()
      if (session?.session?.user?.id) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('role')
          .eq('id', session.session.user.id)
          .single()
        
        const userIsAdmin = profile?.role === 'admin'
        setIsAdmin(userIsAdmin)
        
        if (userIsAdmin) {
          await loadGlobalStats()
        } else {
          await loadUserStats()
        }
      }
    } catch (err) {
      console.error('Erro ao carregar estatísticas:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadUserStats = async () => {
    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default

      const result = await uazapiService.getGroups()

      if (result.success) {
        const totalMembros = result.data.reduce((sum, g) => sum + (g.participants || 0), 0)
        setStats({
          totalGrupos: result.data.length,
          totalMembros: totalMembros,
          mensagensEnviadas: 0,
          agendamentos: 0,
          totalUsuarios: 1
        })
      }
    } catch (err) {
      console.error('Erro ao carregar estatísticas do usuário:', err)
    }
  }

  const loadGlobalStats = async () => {
    try {
      // Buscar total de usuários
      const { count: totalUsuarios } = await supabase
        .from('user_profiles')
        .select('*', { count: 'exact', head: true })
      
      // Buscar total de agendamentos
      const { count: totalAgendamentos } = await supabase
        .from('agendamentos')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pendente')

      setStats({
        totalGrupos: 0, // Não podemos somar grupos de APIs diferentes
        totalMembros: 0,
        mensagensEnviadas: 0,
        agendamentos: totalAgendamentos || 0,
        totalUsuarios: totalUsuarios || 0
      })
    } catch (err) {
      console.error('Erro ao carregar estatísticas globais:', err)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-view">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando estatísticas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-view">
      {isAdmin && (
        <div className="admin-banner">
          <span className="admin-icon">👑</span>
          <span>Visualização de Administrador - Estatísticas Globais do Sistema</span>
        </div>
      )}
      
      <div className="stats-grid">
        {isAdmin && (
          <div className="stat-card highlight">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h4>Total de Usuários</h4>
              <p className="stat-value">{stats.totalUsuarios}</p>
              <small>Usuários cadastrados no sistema</small>
            </div>
          </div>
        )}

        <div className="stat-card">
          <div className="stat-icon">{isAdmin ? '📊' : '👥'}</div>
          <div className="stat-content">
            <h4>{isAdmin ? 'Grupos (Sistema)' : 'Total de Grupos'}</h4>
            <p className="stat-value">{stats.totalGrupos}</p>
            {isAdmin && <small>Configure suas credenciais para ver</small>}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👤</div>
          <div className="stat-content">
            <h4>Total de Membros</h4>
            <p className="stat-value">{stats.totalMembros}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💬</div>
          <div className="stat-content">
            <h4>Mensagens Enviadas</h4>
            <p className="stat-value">{stats.mensagensEnviadas}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h4>Agendamentos Ativos</h4>
            <p className="stat-value">{stats.agendamentos}</p>
            {isAdmin && <small>Total de todos os usuários</small>}
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <h3>Ações Rápidas</h3>
        <div className="quick-actions">
          <button className="action-card" onClick={() => onNavigate('enviar-mensagens')}>
            <span className="action-icon">💬</span>
            <span className="action-title">Enviar Mensagem</span>
            <span className="action-desc">Envie para um ou mais grupos</span>
          </button>
          <button className="action-card" onClick={() => onNavigate('agendamentos')}>
            <span className="action-icon">📅</span>
            <span className="action-title">Agendar Envio</span>
            <span className="action-desc">Programe mensagens futuras</span>
          </button>
          <button className="action-card" onClick={() => onNavigate('grupos')}>
            <span className="action-icon">👥</span>
            <span className="action-title">Ver Grupos</span>
            <span className="action-desc">Gerencie seus grupos</span>
          </button>
        </div>
      </div>
    </div>
  )
}

function EnviarMensagensView() {
  const [grupos, setGrupos] = useState([])
  const [gruposSelecionados, setGruposSelecionados] = useState([])
  const [mensagem, setMensagem] = useState('')
  const [mencionarTodos, setMencionarTodos] = useState(false)
  const [agendar, setAgendar] = useState(false)
  const [dataHora, setDataHora] = useState('')
  const [loading, setLoading] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [tipoEnvio, setTipoEnvio] = useState('texto') // 'texto', 'imagem', 'audio' ou 'video'
  const [imagemSelecionada, setImagemSelecionada] = useState(null)
  const [audioSelecionado, setAudioSelecionado] = useState(null)
  const [videoSelecionado, setVideoSelecionado] = useState(null)
  const [showImageSelector, setShowImageSelector] = useState(false)
  const [showAudioSelector, setShowAudioSelector] = useState(false)
  const [showVideoSelector, setShowVideoSelector] = useState(false)
  const [audioUrl, setAudioUrl] = useState('')
  const [videoUrl, setVideoUrl] = useState('')

  const loadGroups = async () => {
    setLoading(true)
    setError(null)

    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default

      const result = await uazapiService.getGroups()

      if (result.success) {
        setGrupos(result.data || [])
      } else {
        setError(result.error || 'Erro ao carregar grupos')
      }
    } catch (err) {
      setError('Erro ao carregar grupos: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleGrupo = (grupoId) => {
    if (gruposSelecionados.includes(grupoId)) {
      setGruposSelecionados(gruposSelecionados.filter(id => id !== grupoId))
    } else {
      setGruposSelecionados([...gruposSelecionados, grupoId])
    }
  }

  const selecionarTodos = () => {
    if (gruposSelecionados.length === grupos.length) {
      setGruposSelecionados([])
    } else {
      setGruposSelecionados(grupos.map(g => g.id).filter(id => id))
    }
  }

  const salvarAgendamentos = async () => {
    setEnviando(true)

    try {
      const { supabase } = await import('../services/supabase')

      // Verificar se está autenticado
      const { data: { user } } = await supabase.auth.getUser()
      console.log('👤 Usuário autenticado:', user)

      if (!user) {
        alert('Você precisa estar autenticado para agendar mensagens')
        setEnviando(false)
        return
      }

      let sucessos = 0
      let erros = 0
      let erroDetalhes = []

      for (const grupoId of gruposSelecionados) {
        try {
          const grupo = grupos.find(g => g.id === grupoId)

          // Converter data/hora para ISO
          const dataHoraISO = new Date(dataHora).toISOString()

          console.log('📝 Tentando inserir agendamento:', {
            grupo_id: grupoId,
            grupo_nome: grupo?.name || 'Grupo sem nome',
            mensagem: mensagem.substring(0, 50) + '...',
            data_hora: dataHoraISO,
            status: 'pendente',
            user_id: user.id
          })

          // Tentar inserir com audio_url e video_url
          let { data, error } = await supabase
            .from('agendamentos')
            .insert({
              grupo_id: grupoId,
              grupo_nome: grupo?.name || 'Grupo sem nome',
              mensagem: mensagem,
              data_hora: dataHoraISO,
              tipo: tipoEnvio,
              imagem_url: imagemSelecionada?.url || null,
              audio_url: audioUrl || null,
              video_url: videoUrl || null,
              status: 'pendente',
              user_id: user.id
            })
            .select()

          // Se der erro de coluna não existir, tentar sem audio_url e video_url
          if (error && (error.message.includes('audio_url') || error.message.includes('video_url'))) {
            console.log('⚠️ Colunas audio_url/video_url não existem, execute os SQLs')
            const result = await supabase
              .from('agendamentos')
              .insert({
                grupo_id: grupoId,
                grupo_nome: grupo?.name || 'Grupo sem nome',
                mensagem: mensagem,
                data_hora: dataHoraISO,
                tipo: tipoEnvio,
                imagem_url: imagemSelecionada?.url || null,
                status: 'pendente',
                user_id: user.id
              })
              .select()

            data = result.data
            error = result.error
          }

          if (error) {
            console.error('❌ Erro ao agendar:', error)
            erroDetalhes.push(`${grupo?.name}: ${error.message}`)
            erros++
          } else {
            console.log('✅ Agendamento criado:', data)
            sucessos++
          }
        } catch (err) {
          console.error('❌ Exceção ao agendar:', err)
          erroDetalhes.push(`${grupos.find(g => g.id === grupoId)?.name}: ${err.message}`)
          erros++
        }
      }

      let mensagemResultado = `Agendamento concluído!\n✅ Sucessos: ${sucessos}\n❌ Erros: ${erros}`

      if (erroDetalhes.length > 0) {
        mensagemResultado += '\n\nDetalhes dos erros:\n' + erroDetalhes.join('\n')
      }

      alert(mensagemResultado)

      if (sucessos > 0) {
        setMensagem('')
        setGruposSelecionados([])
        setDataHora('')
        setAgendar(false)
      }
    } catch (err) {
      alert('Erro ao agendar mensagens: ' + err.message)
    } finally {
      setEnviando(false)
    }
  }

  const enviarMensagens = async () => {
    // Validações
    if (tipoEnvio === 'texto' && !mensagem.trim()) {
      alert('Digite uma mensagem')
      return
    }

    if (tipoEnvio === 'imagem' && !imagemSelecionada) {
      alert('Selecione uma imagem')
      return
    }

    if (gruposSelecionados.length === 0) {
      alert('Selecione pelo menos um grupo')
      return
    }

    // Se for agendar, validar data/hora
    if (agendar) {
      if (!dataHora) {
        alert('Selecione a data e hora para o agendamento')
        return
      }

      const dataAgendamento = new Date(dataHora)
      const agora = new Date()
      const umMinutoAtras = new Date(agora.getTime() - 60000) // 1 minuto atrás

      if (dataAgendamento <= umMinutoAtras) {
        alert('A data/hora do agendamento deve ser no futuro (pelo menos 1 minuto à frente)')
        return
      }

      // Salvar agendamentos no Supabase
      return await salvarAgendamentos()
    }

    const tipoTexto = tipoEnvio === 'texto' ? 'mensagem' : 'imagem'
    if (!confirm(`Enviar ${tipoTexto} para ${gruposSelecionados.length} grupo(s)?`)) {
      return
    }

    setEnviando(true)

    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default

      let sucessos = 0
      let erros = 0

      for (const grupoId of gruposSelecionados) {
        try {
          let result

          if (tipoEnvio === 'texto') {
            result = await uazapiService.sendTextToGroup(grupoId, mensagem, null, mencionarTodos)
          } else if (tipoEnvio === 'imagem') {
            result = await uazapiService.sendMediaToGroup(grupoId, 'image', imagemSelecionada.url, mensagem, null, mencionarTodos)
          } else if (tipoEnvio === 'audio') {
            result = await uazapiService.sendMediaToGroup(grupoId, 'audio', audioSelecionado.url, mensagem, null, mencionarTodos)
          } else if (tipoEnvio === 'video') {
            result = await uazapiService.sendMediaToGroup(grupoId, 'video', videoSelecionado.url, mensagem, null, mencionarTodos)
          }

          if (result.success) {
            sucessos++
          } else {
            erros++
            console.error('❌ Erro ao enviar para', grupoId, ':', result.error)
            console.error('📋 Detalhes do erro:', result.details)
            
            // Mostrar erro detalhado no primeiro erro
            if (erros === 1) {
              alert(`❌ Erro ao enviar:\n\n${result.error}\n\nVerifique o console para mais detalhes.`)
            }
          }
          // Aguardar 2 segundos entre envios
          await new Promise(resolve => setTimeout(resolve, 2000))
        } catch (err) {
          erros++
          console.error('❌ Exceção ao enviar para', grupoId, ':', err)
        }
      }

      if (erros === 0) {
        alert(`✅ Envio concluído com sucesso!\n\n${sucessos} mensagem(ns) enviada(s)`)
      } else {
        alert(`Envio concluído!\n✅ Sucessos: ${sucessos}\n❌ Erros: ${erros}\n\nVerifique o console para detalhes dos erros.`)
      }

      if (sucessos > 0) {
        setMensagem('')
        setImagemSelecionada(null)
        setAudioSelecionado(null)
        setAudioUrl('')
        setVideoSelecionado(null)
        setVideoUrl('')
        setGruposSelecionados([])
      }
    } catch (err) {
      alert('Erro ao enviar: ' + err.message)
    } finally {
      setEnviando(false)
    }
  }

  const handleSelectImage = (imagem) => {
    setImagemSelecionada(imagem)
    setShowImageSelector(false)
  }

  const handleSelectAudio = (audio) => {
    setAudioSelecionado(audio)
    setAudioUrl(audio.url)
    setShowAudioSelector(false)
  }

  const handleSelectVideo = (video) => {
    setVideoSelecionado(video)
    setVideoUrl(video.url)
    setShowVideoSelector(false)
  }

  if (grupos.length === 0 && !loading) {
    return (
      <div className="enviar-mensagens-view">
        <div className="view-actions">
          <button className="btn-primary" onClick={loadGroups}>🔍 Buscar Grupos</button>
        </div>
        <div className="empty-state">
          <span className="empty-icon">💬</span>
          <h3>Enviar Mensagens</h3>
          <p>Clique em "Buscar Grupos" para carregar seus grupos e enviar mensagens</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="enviar-mensagens-view">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando grupos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="enviar-mensagens-view">
      <div className="view-actions">
        <button className="btn-primary" onClick={loadGroups}>🔄 Atualizar Grupos</button>
        <button className="btn-secondary" onClick={selecionarTodos}>
          {gruposSelecionados.length === grupos.length ? '❌ Desmarcar Todos' : '✅ Selecionar Todos'}
        </button>
        <span style={{ marginLeft: '10px', color: '#666' }}>
          {gruposSelecionados.length} de {grupos.length} selecionado(s)
        </span>
      </div>

      <div className="enviar-container">
        <div className="grupos-selection">
          <h3>Selecione os Grupos</h3>
          <div className="grupos-checkboxes">
            {grupos.map((grupo, index) => (
              <label key={grupo.id || index} className="grupo-checkbox">
                <input
                  type="checkbox"
                  checked={gruposSelecionados.includes(grupo.id)}
                  onChange={() => toggleGrupo(grupo.id)}
                  disabled={!grupo.id}
                />
                <span className="grupo-checkbox-label">
                  <strong>{grupo.name || 'Grupo sem nome'}</strong>
                  <small>👥 {grupo.participants || 0} membros</small>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="mensagem-form">
          <h3>Tipo de Envio</h3>
          <div className="tipo-envio-selector">
            <label className="tipo-envio-option">
              <input
                type="radio"
                name="tipoEnvio"
                value="texto"
                checked={tipoEnvio === 'texto'}
                onChange={(e) => setTipoEnvio(e.target.value)}
              />
              <span>💬 Texto</span>
            </label>
            <label className="tipo-envio-option">
              <input
                type="radio"
                name="tipoEnvio"
                value="imagem"
                checked={tipoEnvio === 'imagem'}
                onChange={(e) => setTipoEnvio(e.target.value)}
              />
              <span>🖼️ Imagem</span>
            </label>
            <label className="tipo-envio-option">
              <input
                type="radio"
                name="tipoEnvio"
                value="audio"
                checked={tipoEnvio === 'audio'}
                onChange={(e) => setTipoEnvio(e.target.value)}
              />
              <span>🎵 Áudio</span>
            </label>
            <label className="tipo-envio-option">
              <input
                type="radio"
                name="tipoEnvio"
                value="video"
                checked={tipoEnvio === 'video'}
                onChange={(e) => setTipoEnvio(e.target.value)}
              />
              <span>🎬 Vídeo</span>
            </label>
          </div>

          {tipoEnvio === 'texto' && (
            <>
              <h3 style={{ marginTop: '20px' }}>Mensagem</h3>
              <textarea
                className="mensagem-textarea"
                placeholder="Digite sua mensagem aqui..."
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                rows={10}
              />
            </>
          )}

          {tipoEnvio === 'imagem' && (
            <>
              <h3 style={{ marginTop: '20px' }}>Imagem</h3>
              {imagemSelecionada ? (
                <div className="imagem-selecionada" style={{ marginBottom: '15px' }}>
                  <img src={imagemSelecionada.url} alt={imagemSelecionada.nome} style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', borderRadius: '8px', background: '#f0f0f0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                    <strong>{imagemSelecionada.nome}</strong>
                    <button
                      className="btn-secondary"
                      onClick={() => setShowImageSelector(true)}
                      style={{ padding: '8px 16px' }}
                    >
                      🔄 Trocar Imagem
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="btn-select-image"
                  onClick={() => setShowImageSelector(true)}
                  style={{ width: '100%', padding: '60px 20px', background: 'white', border: '2px dashed #ccc', borderRadius: '12px', fontSize: '18px', fontWeight: '600', color: '#666', cursor: 'pointer', marginBottom: '15px' }}
                >
                  🖼️ Selecionar Imagem da Biblioteca
                </button>
              )}
              <h3>Legenda (opcional)</h3>
              <textarea
                className="mensagem-textarea"
                placeholder="Digite uma legenda para a imagem..."
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                rows={6}
              />
            </>
          )}

          {tipoEnvio === 'audio' && (
            <>
              <h3 style={{ marginTop: '20px' }}>Áudio</h3>
              {audioSelecionado ? (
                <div className="arquivo-selecionado" style={{ marginBottom: '15px', padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
                  <div style={{ fontSize: '40px', textAlign: 'center' }}>🎵</div>
                  <div style={{ textAlign: 'center', marginTop: '10px' }}>
                    <strong>{audioSelecionado.nome}</strong>
                    <button
                      className="btn-secondary"
                      onClick={() => setShowAudioSelector(true)}
                      style={{ marginTop: '10px', padding: '8px 16px' }}
                    >
                      🔄 Trocar Áudio
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="btn-select-image"
                  onClick={() => setShowAudioSelector(true)}
                  style={{ width: '100%', padding: '60px 20px', background: 'white', border: '2px dashed #ccc', borderRadius: '12px', fontSize: '18px', fontWeight: '600', color: '#666', cursor: 'pointer', marginBottom: '15px' }}
                >
                  🎵 Selecionar Áudio da Biblioteca
                </button>
              )}
              <h3>Descrição (opcional)</h3>
              <textarea
                className="mensagem-textarea"
                placeholder="Digite uma descrição para o áudio..."
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                rows={6}
              />
            </>
          )}

          {tipoEnvio === 'video' && (
            <>
              <h3 style={{ marginTop: '20px' }}>Vídeo</h3>
              {videoSelecionado ? (
                <div className="arquivo-selecionado" style={{ marginBottom: '15px', padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
                  <div style={{ fontSize: '40px', textAlign: 'center' }}>🎬</div>
                  <div style={{ textAlign: 'center', marginTop: '10px' }}>
                    <strong>{videoSelecionado.nome}</strong>
                    <button
                      className="btn-secondary"
                      onClick={() => setShowVideoSelector(true)}
                      style={{ marginTop: '10px', padding: '8px 16px' }}
                    >
                      🔄 Trocar Vídeo
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="btn-select-image"
                  onClick={() => setShowVideoSelector(true)}
                  style={{ width: '100%', padding: '60px 20px', background: 'white', border: '2px dashed #ccc', borderRadius: '12px', fontSize: '18px', fontWeight: '600', color: '#666', cursor: 'pointer', marginBottom: '15px' }}
                >
                  🎬 Selecionar Vídeo da Biblioteca
                </button>
              )}
              <h3>Legenda (opcional)</h3>
              <textarea
                className="mensagem-textarea"
                placeholder="Digite uma legenda para o vídeo..."
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                rows={6}
              />
            </>
          )}

          <label className="mencionar-todos-checkbox">
            <input
              type="checkbox"
              checked={mencionarTodos}
              onChange={(e) => setMencionarTodos(e.target.checked)}
            />
            <span>
              <strong>📢 Mencionar todos os membros</strong>
              <small>Todos os membros do grupo receberão uma notificação</small>
            </span>
          </label>

          <label className="agendar-checkbox">
            <input
              type="checkbox"
              checked={agendar}
              onChange={(e) => setAgendar(e.target.checked)}
            />
            <span>
              <strong>📅 Agendar envio</strong>
              <small>Programar mensagem para ser enviada em data/hora específica</small>
            </span>
          </label>

          {agendar && (
            <div className="agendamento-fields">
              <label>
                <strong>Data e Hora do Envio</strong>
                <input
                  type="datetime-local"
                  value={dataHora}
                  onChange={(e) => setDataHora(e.target.value)}
                  className="datetime-input"
                />
              </label>
            </div>
          )}

          <button
            className="btn-enviar"
            onClick={enviarMensagens}
            disabled={enviando || gruposSelecionados.length === 0 || (tipoEnvio === 'texto' && !mensagem.trim()) || (tipoEnvio === 'imagem' && !imagemSelecionada) || (tipoEnvio === 'audio' && !audioSelecionado) || (tipoEnvio === 'video' && !videoSelecionado) || (agendar && !dataHora)}
          >
            {enviando ? '⏳ Processando...' : agendar ? `📅 Agendar para ${gruposSelecionados.length} grupo(s)` : `📤 Enviar para ${gruposSelecionados.length} grupo(s)`}
          </button>
        </div>
      </div>

      {showImageSelector && (
        <div className="modal-overlay" onClick={() => setShowImageSelector(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Selecione uma Imagem</h2>
              <button onClick={() => setShowImageSelector(false)} className="btn-close">✕</button>
            </div>
            <div className="modal-body">
              <BibliotecaImagens
                onSelectImage={handleSelectImage}
                showSelector={true}
              />
            </div>
          </div>
        </div>
      )}

      {showAudioSelector && (
        <div className="modal-overlay" onClick={() => setShowAudioSelector(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Selecione um Áudio</h2>
              <button onClick={() => setShowAudioSelector(false)} className="btn-close">✕</button>
            </div>
            <div className="modal-body">
              <BibliotecaImagens
                onSelectImage={handleSelectAudio}
                tipoFiltro="audio"
                showSelector={true}
              />
            </div>
          </div>
        </div>
      )}

      {showVideoSelector && (
        <div className="modal-overlay" onClick={() => setShowVideoSelector(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Selecione um Vídeo</h2>
              <button onClick={() => setShowVideoSelector(false)} className="btn-close">✕</button>
            </div>
            <div className="modal-body">
              <BibliotecaImagens
                onSelectImage={handleSelectVideo}
                tipoFiltro="video"
                showSelector={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ExtrairIDsView() {
  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(null)

  const loadGroups = async () => {
    setLoading(true)
    setError(null)

    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default

      const result = await uazapiService.getGroups()

      if (result.success) {
        console.log('🔍 Grupos recebidos na view:', result.data)
        if (result.data && result.data.length > 0) {
          console.log('🔍 Primeiro grupo completo:', result.data[0])
          console.log('🔍 Todas as chaves do primeiro grupo:', Object.keys(result.data[0]))
        }
        setGrupos(result.data || [])
        setError(null)
      } else {
        setError(result.error || 'Erro desconhecido')
        setGrupos([])
      }
    } catch (err) {
      console.error('Erro ao carregar grupos:', err)
      setError('Erro ao carregar grupos: ' + (err.message || 'Erro desconhecido'))
      setGrupos([])
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text, grupoId) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(grupoId)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  const copyAllIds = () => {
    const ids = grupos.map(g => g.id).filter(id => id).join('\n')
    navigator.clipboard.writeText(ids).then(() => {
      alert(`${grupos.length} IDs copiados para a área de transferência!`)
    })
  }

  const exportToCSV = () => {
    const csvContent = [
      'Nome do Grupo,ID,Membros',
      ...grupos.map(g => `"${g.name || 'Sem nome'}","${g.id || ''}",${g.participants || 0}`)
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `grupos_ids_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  if (loading) {
    return (
      <div className="extrair-ids-view">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando grupos...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="extrair-ids-view">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h3>Erro ao carregar grupos</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={loadGroups}>Tentar Novamente</button>
        </div>
      </div>
    )
  }

  if (grupos.length === 0) {
    return (
      <div className="extrair-ids-view">
        <div className="view-actions">
          <button className="btn-primary" onClick={loadGroups}>🔍 Buscar Grupos</button>
        </div>
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <h3>Extrair IDs dos Grupos</h3>
          <p>Clique em "Buscar Grupos" para carregar e extrair os IDs dos seus grupos do WhatsApp</p>
        </div>
      </div>
    )
  }

  return (
    <div className="extrair-ids-view">
      <div className="view-actions">
        <button className="btn-primary" onClick={loadGroups}>🔄 Atualizar</button>
        <button className="btn-secondary" onClick={copyAllIds}>📋 Copiar Todos</button>
        <button className="btn-secondary" onClick={exportToCSV}>💾 Exportar CSV</button>
        <span style={{ marginLeft: '10px', color: '#666' }}>
          {grupos.length} grupo(s) encontrado(s)
        </span>
      </div>

      <div className="ids-list">
        {grupos.map((grupo, index) => (
          <div key={grupo.id || index} className="id-card">
            <div className="id-info">
              <h3>{grupo.name || 'Grupo sem nome'}</h3>
              <div className="id-details">
                <span className="id-value" title={grupo.id || 'ID não disponível'}>
                  {grupo.id || 'ID não disponível'}
                </span>
                <span className="id-meta">👥 {grupo.participants || 0} membros</span>
              </div>
              <button
                className="btn-debug"
                onClick={() => {
                  console.log('🔍 Objeto completo do grupo:', grupo)
                  if (grupo.rawData) {
                    console.log('🔍 Dados brutos da API:', grupo.rawData)
                    console.log('🔍 Todas as chaves:', Object.keys(grupo.rawData))
                  }
                  alert('Dados do grupo enviados para o console (F12)')
                }}
                style={{
                  fontSize: '11px',
                  padding: '4px 8px',
                  marginTop: '8px',
                  background: '#f0f0f0',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                🔍 Ver dados completos
              </button>
            </div>
            <button
              className={`btn-copy ${copied === grupo.id ? 'copied' : ''}`}
              onClick={() => copyToClipboard(grupo.id, grupo.id)}
              disabled={!grupo.id}
            >
              {copied === grupo.id ? '✓ Copiado' : '📋 Copiar'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

function AgendamentosView() {
  const [agendamentos, setAgendamentos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAgendamentos()
  }, [])

  const loadAgendamentos = async () => {
    try {
      const { supabase } = await import('../services/supabase')

      const { data, error } = await supabase
        .from('agendamentos')
        .select('*')
        .order('data_hora', { ascending: true })

      if (error) throw error

      setAgendamentos(data || [])
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error)
    } finally {
      setLoading(false)
    }
  }

  const enviarAgora = async (agendamento) => {
    if (!confirm('Enviar esta mensagem agora?')) return

    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default

      // Enviar mensagem
      const result = await uazapiService.sendTextToGroup(
        agendamento.grupo_id,
        agendamento.mensagem
      )

      const { supabase } = await import('../services/supabase')

      if (result.success) {
        // Atualizar status para enviado
        await supabase
          .from('agendamentos')
          .update({
            status: 'enviado',
            enviado_at: new Date().toISOString()
          })
          .eq('id', agendamento.id)

        alert('Mensagem enviada com sucesso!')
        loadAgendamentos()
      } else {
        // Atualizar status para erro
        await supabase
          .from('agendamentos')
          .update({
            status: 'erro',
            erro: result.error
          })
          .eq('id', agendamento.id)

        alert('Erro ao enviar: ' + result.error)
        loadAgendamentos()
      }
    } catch (error) {
      alert('Erro ao enviar: ' + error.message)
    }
  }

  const cancelarAgendamento = async (id) => {
    if (!confirm('Deseja cancelar este agendamento?')) return

    try {
      const { supabase } = await import('../services/supabase')

      const { error } = await supabase
        .from('agendamentos')
        .delete()
        .eq('id', id)

      if (error) throw error

      setAgendamentos(agendamentos.filter(a => a.id !== id))
      alert('Agendamento cancelado!')
    } catch (error) {
      alert('Erro ao cancelar: ' + error.message)
    }
  }

  if (loading) {
    return (
      <div className="agendamentos-view">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando agendamentos...</p>
        </div>
      </div>
    )
  }

  if (agendamentos.length === 0) {
    return (
      <div className="agendamentos-view">
        <div className="empty-state">
          <span className="empty-icon">📅</span>
          <h3>Nenhum agendamento</h3>
          <p>Vá em Grupos e clique em "Agendar" para criar um agendamento</p>
        </div>
      </div>
    )
  }

  return (
    <div className="agendamentos-view">
      <div className="view-actions">
        <button className="btn-primary" onClick={loadAgendamentos}>🔄 Atualizar</button>
        <span style={{ marginLeft: '10px', color: '#666' }}>
          {agendamentos.length} agendamento(s)
        </span>
      </div>

      <div className="agendamentos-list">
        {agendamentos.map(agendamento => {
          const dataHora = new Date(agendamento.data_hora)
          const isPast = dataHora < new Date()

          return (
            <div key={agendamento.id} className={`agendamento-card ${isPast ? 'past' : ''}`}>
              <div className="agendamento-header">
                <div>
                  <h3>{agendamento.grupo_nome}</h3>
                  <span className={`status-badge ${agendamento.status}`}>
                    {agendamento.status === 'pendente' && '⏳ Pendente'}
                    {agendamento.status === 'enviado' && '✅ Enviado'}
                    {agendamento.status === 'erro' && '❌ Erro'}
                  </span>
                </div>
                <div className="agendamento-datetime">
                  <span className="date">📅 {dataHora.toLocaleDateString('pt-BR')}</span>
                  <span className="time">🕐 {dataHora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              <div className="agendamento-body">
                <p className="mensagem">{agendamento.mensagem}</p>
              </div>

              <div className="agendamento-footer">
                <span className="created-at">
                  Criado em {new Date(agendamento.created_at).toLocaleString('pt-BR')}
                </span>
                <div className="agendamento-actions">
                  {agendamento.status === 'pendente' && (
                    <button
                      className="btn-send-now"
                      onClick={() => enviarAgora(agendamento)}
                    >
                      📤 Enviar Agora
                    </button>
                  )}
                  {agendamento.status === 'pendente' && !isPast && (
                    <button
                      className="btn-cancel"
                      onClick={() => cancelarAgendamento(agendamento.id)}
                    >
                      ❌ Cancelar
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function GruposView() {
  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [grupoSelecionado, setGrupoSelecionado] = useState(null)

  useEffect(() => {
    // Atualizar automaticamente a cada 30 segundos
    const interval = setInterval(() => {
      loadGroups()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    // Atualizar automaticamente a cada 30 segundos
    const interval = setInterval(() => {
      loadGroups()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const loadGroups = async () => {
    setLoading(true)
    setError(null)

    try {
      const uazapiModule = await import('../services/uazapi.js')
      const uazapiService = uazapiModule.default

      console.log('Buscando grupos...')
      const result = await uazapiService.getGroups()
      console.log('Resultado:', result)

      if (result.success) {
        setGrupos(result.data || [])
        setError(null)
      } else {
        setError(result.error || 'Erro desconhecido')
        setGrupos([])
      }
    } catch (err) {
      console.error('Erro ao carregar grupos:', err)
      setError('Erro ao carregar grupos: ' + (err.message || 'Erro desconhecido'))
      setGrupos([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grupos-view">
        <div className="loading-state">
          <span className="loading-icon">⏳</span>
          <p>Carregando grupos...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="grupos-view">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h3>Erro ao carregar grupos</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={loadGroups}>Tentar Novamente</button>
        </div>
      </div>
    )
  }

  if (grupos.length === 0) {
    return (
      <div className="grupos-view">
        <div className="view-actions">
          <button className="btn-primary" onClick={loadGroups}>🔄 Buscar Grupos</button>
        </div>
        <div className="empty-state">
          <span className="empty-icon">👥</span>
          <h3>Grupos</h3>
          <p>Clique em "Buscar Grupos" para carregar seus grupos do WhatsApp</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grupos-view">
      <div className="view-actions">
        <button className="btn-primary" onClick={loadGroups}>🔄 Atualizar</button>
        <span style={{ marginLeft: '10px', color: '#666' }}>
          {grupos.length} grupo(s) encontrado(s)
        </span>
      </div>

      <div className="grupos-grid">
        {grupos.map((grupo, index) => (
          <div key={grupo.id || index} className="grupo-card">
            <div className="grupo-header">
              <div className="grupo-title">
                <h3>{grupo.name || 'Grupo sem nome'}</h3>
                {grupo.unreadCount > 0 && (
                  <span className="message-badge">{grupo.unreadCount}</span>
                )}
              </div>
              <span className="status-badge ativo">✓ Ativo</span>
            </div>
            <div className="grupo-info">
              <p>👥 {grupo.participants || 0} membros</p>
              <p>💬 {grupo.messageCount || 0} mensagens</p>
            </div>
            <div className="grupo-actions">
              <button
                className="btn-secondary"
                onClick={() => {
                  console.log('Grupo selecionado para agendar:', grupo)
                  setGrupoSelecionado(grupo)
                }}
              >
                📅 Agendar
              </button>
            </div>
          </div>
        ))}
      </div>

      {grupoSelecionado && (
        <AgendarMensagem
          grupo={grupoSelecionado}
          onClose={() => setGrupoSelecionado(null)}
          onAgendar={(agendamento) => {
            console.log('Mensagem agendada:', agendamento)
            alert('Mensagem agendada com sucesso!')
          }}
        />
      )}
    </div>
  )
}

export default Dashboard

function SettingsModal({ onClose }) {
  const [formData, setFormData] = useState({
    baseURL: localStorage.getItem('uazapi_url') || '',
    token: localStorage.getItem('uazapi_token') || ''
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)

    try {
      localStorage.setItem('uazapi_url', formData.baseURL)
      localStorage.setItem('uazapi_token', formData.token)

      // Salvar também no Supabase para o backend usar
      const { salvarCredenciais } = await import('../services/credenciais')
      const result = await salvarCredenciais(formData.baseURL, formData.token)

      if (result.success) {
        setMessage({ type: 'success', text: 'Configurações salvas com sucesso!' })

        setTimeout(() => {
          onClose()
          window.location.reload() // Recarregar para aplicar as novas credenciais
        }, 1500)
      } else {
        setMessage({ type: 'error', text: `Erro: ${result.error}` })
      }
    } catch (error) {
      console.error('Erro ao salvar:', error)
      setMessage({ type: 'error', text: `Erro ao salvar: ${error.message}` })
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'Preencha todos os campos de senha!' })
      return
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'A senha deve ter no mínimo 6 caracteres!' })
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'As senhas não coincidem!' })
      return
    }

    setChangingPassword(true)
    setMessage(null)

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      })

      if (error) throw error

      setMessage({ type: 'success', text: 'Senha alterada com sucesso!' })
      setPasswordData({ newPassword: '', confirmPassword: '' })

      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (error) {
      console.error('Erro ao alterar senha:', error)
      setMessage({ type: 'error', text: `Erro ao alterar senha: ${error.message}` })
    } finally {
      setChangingPassword(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content settings-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⚙️ Configurações</h2>
          <button onClick={onClose} className="btn-close">✕</button>
        </div>
        <div className="modal-body">
          <div className="settings-section">
            <h3>Conexão Uazapi</h3>
            <div className="form-group">
              <label>Server URL</label>
              <input
                type="text"
                name="baseURL"
                value={formData.baseURL}
                onChange={handleChange}
                placeholder="https://topconversa.uazapi.com"
              />
            </div>
            <div className="form-group">
              <label>Instance Token</label>
              <input
                type="text"
                name="token"
                value={formData.token}
                onChange={handleChange}
                placeholder="seu-token-aqui"
              />
            </div>

            {message && (
              <div className={`settings-message ${message.type}`}>
                {message.text}
              </div>
            )}

            <button
              className="btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar Configurações'}
            </button>
          </div>

          <div className="settings-section" style={{ marginTop: '30px', paddingTop: '30px', borderTop: '1px solid var(--border-color, #ddd)' }}>
            <h3>🔐 Alterar Senha</h3>
            <div className="form-group">
              <label>Nova Senha</label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                placeholder="Mínimo 6 caracteres"
              />
            </div>
            <div className="form-group">
              <label>Confirmar Nova Senha</label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                placeholder="Digite a senha novamente"
              />
            </div>

            <button
              className="btn-primary"
              onClick={handleChangePassword}
              disabled={changingPassword}
              style={{ background: '#E67E22' }}
            >
              {changingPassword ? 'Alterando...' : '🔑 Alterar Senha'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
