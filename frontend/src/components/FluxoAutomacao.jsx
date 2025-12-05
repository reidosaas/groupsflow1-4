import { useState, useCallback } from 'react'
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from 'reactflow'
import 'reactflow/dist/style.css'
import './FluxoAutomacao.css'

const initialNodes = [
  {
    id: '1',
    type: 'input',
    data: { label: '🚀 Início do Fluxo' },
    position: { x: 250, y: 50 },
  },
]

const initialEdges = []

const nodeTypes = {
  // Tipos customizados serão adicionados aqui
}

function FluxoAutomacao() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [showMenu, setShowMenu] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({
      ...params,
      animated: true,
      style: { stroke: '#667eea', strokeWidth: 2 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#667eea',
      },
    }, eds)),
    [setEdges]
  )

  const onPaneClick = useCallback((event) => {
    setShowMenu(false)
  }, [])

  const onPaneContextMenu = useCallback((event) => {
    event.preventDefault()
    setMenuPosition({ x: event.clientX, y: event.clientY })
    setShowMenu(true)
  }, [])

  const addNode = useCallback((type) => {
    const newNode = {
      id: `${nodes.length + 1}`,
      type: type === 'start' ? 'input' : type === 'end' ? 'output' : 'default',
      data: { 
        label: getNodeLabel(type),
        type: type,
      },
      position: { 
        x: Math.random() * 400 + 100, 
        y: Math.random() * 400 + 100 
      },
    }
    setNodes((nds) => nds.concat(newNode))
    setShowMenu(false)
  }, [nodes, setNodes])

  const getNodeLabel = (type) => {
    const labels = {
      start: '🚀 Início',
      message: '💬 Enviar Mensagem',
      image: '🖼️ Enviar Imagem',
      delay: '⏰ Aguardar',
      condition: '🔀 Condição',
      group: '👥 Selecionar Grupos',
      mention: '📢 Mencionar Todos',
      schedule: '📅 Agendar',
      end: '🏁 Fim',
    }
    return labels[type] || '📦 Ação'
  }

  const saveFlow = () => {
    const flow = {
      nodes,
      edges,
    }
    localStorage.setItem('automation-flow', JSON.stringify(flow))
    alert('✅ Fluxo salvo com sucesso!')
  }

  const loadFlow = () => {
    const saved = localStorage.getItem('automation-flow')
    if (saved) {
      const flow = JSON.parse(saved)
      setNodes(flow.nodes || [])
      setEdges(flow.edges || [])
      alert('✅ Fluxo carregado!')
    } else {
      alert('❌ Nenhum fluxo salvo encontrado')
    }
  }

  const clearFlow = () => {
    if (confirm('Limpar todo o fluxo?')) {
      setNodes(initialNodes)
      setEdges(initialEdges)
    }
  }

  return (
    <div className="fluxo-automacao">
      <div className="fluxo-header">
        <h2>🔄 Fluxo de Automação</h2>
        <div className="fluxo-actions">
          <button className="btn-secondary" onClick={loadFlow}>
            📂 Carregar
          </button>
          <button className="btn-secondary" onClick={saveFlow}>
            💾 Salvar
          </button>
          <button className="btn-secondary" onClick={clearFlow}>
            🗑️ Limpar
          </button>
          <button className="btn-primary" onClick={() => alert('Executar fluxo em desenvolvimento')}>
            ▶️ Executar
          </button>
        </div>
      </div>

      <div className="fluxo-container">
        <div className="fluxo-sidebar">
          <h3>📦 Componentes</h3>
          <div className="component-list">
            <div className="component-item" onClick={() => addNode('start')}>
              <span className="component-icon">🚀</span>
              <span className="component-name">Início</span>
            </div>
            <div className="component-item" onClick={() => addNode('group')}>
              <span className="component-icon">👥</span>
              <span className="component-name">Selecionar Grupos</span>
            </div>
            <div className="component-item" onClick={() => addNode('message')}>
              <span className="component-icon">💬</span>
              <span className="component-name">Enviar Mensagem</span>
            </div>
            <div className="component-item" onClick={() => addNode('image')}>
              <span className="component-icon">🖼️</span>
              <span className="component-name">Enviar Imagem</span>
            </div>
            <div className="component-item" onClick={() => addNode('mention')}>
              <span className="component-icon">📢</span>
              <span className="component-name">Mencionar Todos</span>
            </div>
            <div className="component-item" onClick={() => addNode('delay')}>
              <span className="component-icon">⏰</span>
              <span className="component-name">Aguardar</span>
            </div>
            <div className="component-item" onClick={() => addNode('schedule')}>
              <span className="component-icon">📅</span>
              <span className="component-name">Agendar</span>
            </div>
            <div className="component-item" onClick={() => addNode('condition')}>
              <span className="component-icon">🔀</span>
              <span className="component-name">Condição</span>
            </div>
            <div className="component-item" onClick={() => addNode('end')}>
              <span className="component-icon">🏁</span>
              <span className="component-name">Fim</span>
            </div>
          </div>
        </div>

        <div className="fluxo-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onPaneClick={onPaneClick}
            onPaneContextMenu={onPaneContextMenu}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls />
            <MiniMap />
            <Background variant="dots" gap={12} size={1} />
          </ReactFlow>

          {showMenu && (
            <div 
              className="context-menu"
              style={{ 
                left: menuPosition.x, 
                top: menuPosition.y 
              }}
            >
              <div className="context-menu-item" onClick={() => addNode('message')}>
                💬 Adicionar Mensagem
              </div>
              <div className="context-menu-item" onClick={() => addNode('image')}>
                🖼️ Adicionar Imagem
              </div>
              <div className="context-menu-item" onClick={() => addNode('delay')}>
                ⏰ Adicionar Delay
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="fluxo-info">
        <p>
          💡 <strong>Dica:</strong> Clique nos componentes da esquerda para adicionar ao fluxo. 
          Arraste para conectar os blocos. Clique com botão direito para menu rápido.
        </p>
      </div>
    </div>
  )
}

export default FluxoAutomacao
