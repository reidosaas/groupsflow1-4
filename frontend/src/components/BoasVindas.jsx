import { useState, useEffect } from 'react'
import './BoasVindas.css'

function BoasVindas({ user }) {
    const [configuracoes, setConfiguracoes] = useState([])
    const [grupos, setGrupos] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editando, setEditando] = useState(null)
    const [formData, setFormData] = useState({
        grupo_id: '',
        grupo_nome: '',
        tipo: 'entrada',
        mensagem: '',
        ativo: true
    })

    useEffect(() => {
        loadConfiguracoes()
        loadGrupos()
    }, [])

    const loadConfiguracoes = async () => {
        try {
            const { supabase } = await import('../services/supabase')

            const { data, error } = await supabase
                .from('boas_vindas')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            if (error) throw error

            setConfiguracoes(data || [])
        } catch (error) {
            console.error('Erro ao carregar configurações:', error)
            alert('Erro ao carregar configurações: ' + error.message)
        } finally {
            setLoading(false)
        }
    }

    const loadGrupos = async () => {
        try {
            const uazapiModule = await import('../services/uazapi.js')
            const uazapiService = uazapiModule.default

            const result = await uazapiService.getGroups()

            if (result.success) {
                setGrupos(result.data || [])
                console.log('✅ Grupos carregados:', result.data)
            } else {
                console.error('❌ Erro ao carregar grupos:', result.error)
            }
        } catch (error) {
            console.error('❌ Erro ao carregar grupos:', error)
        }
    }

    const handleGrupoChange = (e) => {
        const grupoId = e.target.value
        const grupo = grupos.find(g => g.id === grupoId)

        setFormData({
            ...formData,
            grupo_id: grupoId,
            grupo_nome: grupo?.name || ''
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!formData.grupo_id || !formData.mensagem.trim()) {
            alert('Preencha todos os campos obrigatórios')
            return
        }

        try {
            const { supabase } = await import('../services/supabase')

            if (editando) {
                // Atualizar
                const { error } = await supabase
                    .from('boas_vindas')
                    .update({
                        mensagem: formData.mensagem,
                        ativo: formData.ativo
                    })
                    .eq('id', editando.id)

                if (error) throw error

                alert('Configuração atualizada com sucesso!')
            } else {
                // Criar
                const { error } = await supabase
                    .from('boas_vindas')
                    .insert({
                        user_id: user.id,
                        grupo_id: formData.grupo_id,
                        grupo_nome: formData.grupo_nome,
                        tipo: formData.tipo,
                        mensagem: formData.mensagem,
                        ativo: formData.ativo
                    })

                if (error) throw error

                alert('Configuração criada com sucesso!')
            }

            // Resetar formulário
            setFormData({
                grupo_id: '',
                grupo_nome: '',
                tipo: 'entrada',
                mensagem: '',
                ativo: true
            })
            setEditando(null)
            setShowForm(false)
            loadConfiguracoes()

        } catch (error) {
            console.error('Erro ao salvar:', error)
            alert('Erro ao salvar: ' + error.message)
        }
    }

    const handleEdit = (config) => {
        setEditando(config)
        setFormData({
            grupo_id: config.grupo_id,
            grupo_nome: config.grupo_nome,
            tipo: config.tipo,
            mensagem: config.mensagem,
            ativo: config.ativo
        })
        setShowForm(true)
    }

    const handleDelete = async (id) => {
        if (!confirm('Deseja realmente excluir esta configuração?')) return

        try {
            const { supabase } = await import('../services/supabase')

            const { error } = await supabase
                .from('boas_vindas')
                .delete()
                .eq('id', id)

            if (error) throw error

            alert('Configuração excluída!')
            loadConfiguracoes()
        } catch (error) {
            alert('Erro ao excluir: ' + error.message)
        }
    }

    const toggleAtivo = async (config) => {
        try {
            const { supabase } = await import('../services/supabase')

            const { error } = await supabase
                .from('boas_vindas')
                .update({ ativo: !config.ativo })
                .eq('id', config.id)

            if (error) throw error

            loadConfiguracoes()
        } catch (error) {
            alert('Erro ao atualizar status: ' + error.message)
        }
    }

    const cancelForm = () => {
        setShowForm(false)
        setEditando(null)
        setFormData({
            grupo_id: '',
            grupo_nome: '',
            tipo: 'entrada',
            mensagem: '',
            ativo: true
        })
    }

    if (loading) {
        return (
            <div className="boas-vindas-view">
                <div className="loading-state">
                    <span className="loading-icon">⏳</span>
                    <p>Carregando...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="boas-vindas-view">
            <div className="view-header">
                <h2>👋 Mensagens de Boas-Vindas e Despedida</h2>
                <button
                    className="btn-primary"
                    onClick={() => setShowForm(true)}
                >
                    ➕ Nova Configuração
                </button>
            </div>

            {showForm && (
                <div className="modal-overlay" onClick={cancelForm}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editando ? 'Editar Configuração' : 'Nova Configuração'}</h3>
                            <button onClick={cancelForm} className="btn-close">✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="boas-vindas-form">
                            {!editando && (
                                <>
                                    <div className="form-group">
                                        <label>Grupo *</label>
                                        <select
                                            value={formData.grupo_id}
                                            onChange={handleGrupoChange}
                                            required
                                        >
                                            <option value="">Selecione um grupo</option>
                                            {grupos.map(grupo => (
                                                <option key={grupo.id} value={grupo.id}>
                                                    {grupo.name} ({grupo.participants} membros)
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Tipo *</label>
                                        <div className="tipo-selector">
                                            <label className="tipo-option">
                                                <input
                                                    type="radio"
                                                    name="tipo"
                                                    value="entrada"
                                                    checked={formData.tipo === 'entrada'}
                                                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                                />
                                                <span>👋 Entrada (quando alguém entra)</span>
                                            </label>
                                            <label className="tipo-option">
                                                <input
                                                    type="radio"
                                                    name="tipo"
                                                    value="saida"
                                                    checked={formData.tipo === 'saida'}
                                                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                                />
                                                <span>🚪 Saída (quando alguém sai)</span>
                                            </label>
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="form-group">
                                <label>Mensagem *</label>
                                <textarea
                                    value={formData.mensagem}
                                    onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                                    placeholder="Digite a mensagem... Use {nome} para incluir o nome do membro"
                                    rows={6}
                                    required
                                />
                                <small>💡 Dica: Use {'{nome}'} para personalizar com o nome do membro</small>
                            </div>

                            <div className="form-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={formData.ativo}
                                        onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                                    />
                                    <span>✅ Ativo</span>
                                </label>
                            </div>

                            <div className="form-actions">
                                <button type="button" onClick={cancelForm} className="btn-secondary">
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-primary">
                                    {editando ? 'Atualizar' : 'Criar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {configuracoes.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">👋</span>
                    <h3>Nenhuma configuração</h3>
                    <p>Crie sua primeira mensagem de boas-vindas ou despedida</p>
                </div>
            ) : (
                <div className="configuracoes-list">
                    {configuracoes.map(config => (
                        <div key={config.id} className={`config-card ${!config.ativo ? 'inativo' : ''}`}>
                            <div className="config-header">
                                <div>
                                    <h3>{config.grupo_nome}</h3>
                                    <div className="config-badges">
                                        <span className={`badge tipo-${config.tipo}`}>
                                            {config.tipo === 'entrada' ? '👋 Entrada' : '🚪 Saída'}
                                        </span>
                                        <span className={`badge status-${config.ativo ? 'ativo' : 'inativo'}`}>
                                            {config.ativo ? '✅ Ativo' : '⏸️ Inativo'}
                                        </span>
                                    </div>
                                </div>
                                <div className="config-actions">
                                    <button
                                        onClick={() => toggleAtivo(config)}
                                        className="btn-icon"
                                        title={config.ativo ? 'Desativar' : 'Ativar'}
                                    >
                                        {config.ativo ? '⏸️' : '▶️'}
                                    </button>
                                    <button
                                        onClick={() => handleEdit(config)}
                                        className="btn-icon"
                                        title="Editar"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => handleDelete(config.id)}
                                        className="btn-icon btn-danger"
                                        title="Excluir"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>

                            <div className="config-body">
                                <p className="mensagem">{config.mensagem}</p>
                            </div>

                            <div className="config-footer">
                                <small>
                                    Criado em {new Date(config.created_at).toLocaleString('pt-BR')}
                                </small>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="info-box">
                <h4>ℹ️ Como funciona</h4>
                <ul>
                    <li><strong>Entrada:</strong> Mensagem enviada no privado quando alguém entra no grupo</li>
                    <li><strong>Saída:</strong> Mensagem enviada no privado quando alguém sai do grupo</li>
                    <li><strong>Variável {'{nome}'}:</strong> Será substituída pelo nome do membro</li>
                    <li><strong>Webhook:</strong> Certifique-se de que o webhook está configurado na Uazapi</li>
                </ul>
            </div>
        </div>
    )
}

export default BoasVindas
