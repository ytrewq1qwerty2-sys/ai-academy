import React, { createContext, memo, useContext, useEffect, useRef, useState } from 'react'
import {
  ReactFlow,
  Background,
  Handle,
  MarkerType,
  Position,
  useNodesInitialized,
  useReactFlow,
} from '@xyflow/react'
import {
  ArrowDown,
  Bot,
  CheckCheck,
  CircleAlert,
  Cloud,
  Database,
  Flag,
  Focus,
  GitBranch,
  HardDrive,
  Image,
  Link2Off,
  Minus,
  Plus,
  Server,
  ShieldCheck,
  SquareStack,
  Webhook,
  X,
  Zap,
} from 'lucide-react'
import '@xyflow/react/dist/style.css'
import './canvas.css'
import { catalog, canLink } from './engine.js'
import { edge } from './save.js'

const Editor = createContext(null)
const icons = {
  input: Zap,
  output: Flag,
  cloud: Cloud,
  image: Image,
  disk: HardDrive,
  hybrid: GitBranch,
  repo: Database,
  hook: Webhook,
  validator: ShieldCheck,
  buffer: SquareStack,
  router: GitBranch,
  approval: CheckCheck,
}

const Block = memo(function Block({ id, data, isConnectable }) {
  const { onAdd, start, source, finish } = useContext(Editor)
  const { kind, mode, skill, tool } = data
  const item = catalog[kind]
  const agent = item.group === 'agent'
  const Icon = icons[kind] ?? (agent ? Bot : Server)
  const detail = agent
    ? [catalog[skill]?.name || 'Skill', catalog[tool]?.name || 'MCP'].join(' · ')
    : item.modes?.[mode] || Object.values(item.modes || {})[0]
  return (
    <div className={'flow-block ' + item.group}>
      {kind !== 'input' && (
        <Handle
          type="target"
          position={Position.Top}
          isConnectable={isConnectable}
          isConnectableStart={false}
          onClick={(e) => {
            e.stopPropagation()
            if (source) finish(id)
          }}
        />
      )}
      <div className="flow-caption">
        <Icon size={16} />
        {agent ? 'Агент' : kind === 'input' ? 'Старт' : kind === 'output' ? 'Финиш' : 'Сервис'}
        <CircleAlert className="flow-alert" size={16} />
      </div>
      <strong>{item.name}</strong>
      {detail && <span title={detail}>{detail}</span>}
      {kind !== 'output' && (
        <>
          {isConnectable && (
            <button
              className="flow-append nodrag nopan"
              aria-label={'Добавить после ' + item.name}
              onClick={(e) => {
                e.stopPropagation()
                onAdd(id)
              }}
            >
              <Plus size={19} />
            </button>
          )}
          <Handle
            type="source"
            position={Position.Bottom}
            isConnectable={isConnectable}
            isConnectableEnd={false}
            aria-label={'Соединить от ' + item.name}
            role="button"
            tabIndex={isConnectable ? 0 : -1}
            onKeyDown={(e) => {
              if (isConnectable && (e.key === 'Enter' || e.key === ' ')) {
                e.stopPropagation()
                e.preventDefault()
                start(id)
              }
            }}
            onClick={(e) => {
              e.stopPropagation()
              if (isConnectable) start(id)
            }}
          >
            <ArrowDown size={12} />
          </Handle>
        </>
      )}
    </div>
  )
})

const nodeTypes = { block: Block }
const fit = { padding: { x: '14%', y: 16 }, maxZoom: 1.15 }
const arrow = { type: MarkerType.ArrowClosed, width: 15, height: 15 }

function Camera({ count }) {
  const { fitView } = useReactFlow()
  const ready = useNodesInitialized()
  const last = useRef(count)
  useEffect(() => {
    if (!ready) return
    if (count !== last.current) fitView({ ...fit, duration: 230 })
    last.current = count
  }, [count, ready, fitView])
  return null
}

function Tools({ onAdd }) {
  const { fitView, zoomIn, zoomOut } = useReactFlow()
  return (
    <div className="flow-tools nodrag nopan">
      <button aria-label="Увеличить" onClick={() => zoomIn()}>
        <Plus size={19} />
      </button>
      <button aria-label="Уменьшить" onClick={() => zoomOut()}>
        <Minus size={19} />
      </button>
      <button aria-label="Показать всю схему" onClick={() => fitView({ ...fit, duration: 230 })}>
        <Focus size={19} />
      </button>
      {onAdd && (
        <button className="flow-add" aria-label="Добавить узел" onClick={onAdd}>
          <Plus size={24} />
        </button>
      )}
    </div>
  )
}

export default function Canvas({ graph, onChange, onSelect, onAdd, errors = [], activeId, running }) {
  const [source, setSource] = useState(null)
  const [edgeId, setEdgeId] = useState(null)
  const [warning, setWarning] = useState('')
  const selected = graph.edges.find((e) => e.id === edgeId)
  const name = (id) => catalog[graph.nodes.find((n) => n.id === id)?.data.kind]?.name
  const reset = () => {
    setSource(null)
    setEdgeId(null)
    setWarning('')
  }
  useEffect(() => {
    if (running || (source && !name(source))) reset()
  }, [running, source, graph.nodes])
  const start = (id) => {
    reset()
    if (source !== id) setSource(id)
  }
  const add = (id) => {
    reset()
    onAdd(id)
  }

  function link({ source, target }) {
    reset()
    if (running) return
    if (!canLink(graph, source, target)) {
      setWarning('Проверь совместимость узлов, дубли и циклы.')
      return
    }
    onChange({ ...graph, edges: [...graph.edges, edge(source, target)] })
  }

  function move(changes) {
    const positions = changes.getByType('position')
    if (!running && positions.length) {
      onChange({ ...graph, nodes: changes.applyTo(graph.nodes) })
    }
  }

  const nodes = graph.nodes.map((n) => ({
    ...n,
    width: 154,
    height: 76,
    ariaLabel: catalog[n.data.kind].name,
    className: [
      errors.some((e) => e.id === n.id) && 'fault',
      (activeId === n.id || (!running && source === n.id)) && 'live',
      !running && source && canLink(graph, source, n.id) && 'possible',
    ]
      .filter(Boolean)
      .join(' '),
  }))
  const edges = graph.edges.map((e) => {
    const live = running ? e.target === activeId : e.id === edgeId
    const color = live ? 'var(--accent)' : 'var(--muted)'
    return {
      ...e,
      type: 'default',
      interactionWidth: 32,
      animated: live && running,
      markerEnd: { ...arrow, color },
      style: { stroke: color, strokeWidth: live ? 3 : 2 },
    }
  })

  return (
    <div className="flow-canvas">
      <Editor.Provider
        value={{ onAdd: add, start, source, finish: (target) => link({ source, target }) }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={move}
          onConnect={link}
          connectOnClick={false}
          nodesDraggable={!running}
          nodesConnectable={!running}
          elementsSelectable={false}
          deleteKeyCode={null}
          zoomOnDoubleClick={false}
          nodeDragThreshold={5}
          minZoom={0.22}
          maxZoom={2}
          fitView
          fitViewOptions={fit}
          attributionPosition="bottom-left"
          onPaneClick={reset}
          onNodeClick={(_, node) => {
            if (running) return
            if (source) return link({ source, target: node.id })
            reset()
            onSelect(node.id)
          }}
          onEdgeClick={(_, edge) => {
            reset()
            if (!running) setEdgeId(edge.id)
          }}
        >
          <Background gap={20} size={1.2} color="var(--line)" />
          <Camera count={nodes.length} />
          <Tools onAdd={running ? null : () => add(null)} />
        </ReactFlow>
      </Editor.Provider>
      {!running && (selected || source || warning) && (
        <div className="flow-note" role="status">
          {selected ? (
            <button
              onClick={() => {
                onChange({ ...graph, edges: graph.edges.filter((e) => e.id !== edgeId) })
                reset()
              }}
            >
              <Link2Off size={18} />
              <span>
                Удалить связь
                <br />
                {name(selected.source)} → {name(selected.target)}
              </span>
            </button>
          ) : (
            <span>{warning || 'Коснись узла, куда передать данные'}</span>
          )}
          <button onClick={reset} aria-label="Отменить">
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
