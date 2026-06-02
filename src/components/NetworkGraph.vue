<script setup lang="ts">
import { Network } from 'vis-network'
import { DataSet } from 'vis-data'
import 'vis-network/styles/vis-network.min.css'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { NetworkDiagramContext } from '@/composables/useNetworkDiagram'
import type { NetworkNode } from '@/types/network'

const props = defineProps<{
  diagram: NetworkDiagramContext
}>()

const containerRef = ref<HTMLDivElement | null>(null)
let network: Network | null = null

const graphNodes = computed(() => {
  const { diagram } = props
  return diagram.visibleNodes.value.map((node) => {
    const stationKey = diagram.getStationKeyForInventoryId(node.inventory_id)
    const color = diagram.stationColor(stationKey) ?? '#64748b'
    const inv = node.inventory_id != null ? `#${node.inventory_id}` : ''
    const ip = node.ip_address ? `\n${node.ip_address}` : ''
    return {
      id: node.diagram_id,
      label: `${inv} ${node.name}${ip}`,
      title: buildTooltip(node),
      color: {
        background: color,
        border: node.type === 'switch' ? '#0f172a' : '#1e293b',
        highlight: { background: color, border: '#f8fafc' },
      },
      shape: node.type === 'switch' ? ('diamond' as const) : ('box' as const),
      font: { color: '#f8fafc', size: 12, face: 'system-ui' },
      borderWidth: node.type === 'switch' ? 2 : 1,
    }
  })
})

const graphEdges = computed(() => {
  const { diagram } = props
  return diagram.visibleLinks.value.map((link, index) => ({
    id: `${link.source.diagram_id}-${link.target.diagram_id}-${index}`,
    from: link.source.diagram_id,
    to: link.target.diagram_id,
    arrows: { to: { enabled: true, scaleFactor: 0.55 } },
    label: diagram.showPortLabels.value && link.switch_port ? link.switch_port : undefined,
    font: { align: 'middle' as const, size: 10, color: '#94a3b8', strokeWidth: 0 },
    color: { color: '#475569', highlight: '#38bdf8' },
    smooth: { enabled: true, type: 'dynamic', roundness: 0.2 },
  }))
})

function buildTooltip(node: NetworkNode) {
  const lines = [node.name, `Type: ${node.type}`]
  if (node.ip_address) lines.push(`IP: ${node.ip_address}`)
  if (node.mac_address) lines.push(`MAC: ${node.mac_address}`)
  if (node.function) {
    lines.push(node.function.slice(0, 120) + (node.function.length > 120 ? '…' : ''))
  }
  if (node.protocols?.length) {
    lines.push(`Protocols: ${node.protocols.slice(0, 6).join(', ')}…`)
  }
  return lines.join('\n')
}

function initNetwork() {
  if (!containerRef.value) return
  network = new Network(
    containerRef.value,
    {
      nodes: new DataSet(graphNodes.value),
      edges: new DataSet(graphEdges.value),
    },
    {
      layout: { improvedLayout: true },
      physics: {
        enabled: props.diagram.physicsEnabled.value,
        stabilization: { iterations: 120 },
        barnesHut: {
          gravitationalConstant: -3200,
          springLength: 140,
          springConstant: 0.04,
        },
      },
      interaction: {
        hover: true,
        tooltipDelay: 120,
        navigationButtons: true,
        keyboard: true,
      },
      nodes: {
        shadow: { enabled: true, size: 6, x: 2, y: 2 },
      },
      edges: { width: 1.5 },
    },
  )

  network.on('click', (params) => {
    const nodeId = params.nodes[0]
    props.diagram.selectNode(typeof nodeId === 'string' ? nodeId : null)
  })

  network.on('doubleClick', () => {
    network?.fit({ animation: { duration: 400, easingFunction: 'easeInOutQuad' } })
  })
}

function updateGraph() {
  if (!network) return
  network.setData({
    nodes: new DataSet(graphNodes.value),
    edges: new DataSet(graphEdges.value),
  })
  network.setOptions({
    physics: { enabled: props.diagram.physicsEnabled.value },
  })
}

onMounted(() => {
  initNetwork()
})

watch([graphNodes, graphEdges], updateGraph, { deep: true })

watch(
  () => props.diagram.physicsEnabled.value,
  () => {
    network?.setOptions({ physics: { enabled: props.diagram.physicsEnabled.value } })
  },
)

watch(
  () => props.diagram.selectedNodeId.value,
  (id) => {
    if (!network) return
    network.selectNodes(id ? [id] : [])
    if (id) {
      network.focus(id, {
        scale: 1.1,
        animation: { duration: 350, easingFunction: 'easeInOutQuad' },
      })
    }
  },
)

onBeforeUnmount(() => {
  network?.destroy()
  network = null
})

function fitGraph() {
  network?.fit({ animation: { duration: 400, easingFunction: 'easeInOutQuad' } })
}

defineExpose({ fitGraph })
</script>

<template>
  <div ref="containerRef" class="graph" role="img" aria-label="Network topology graph" />
</template>

<style scoped>
.graph {
  width: 100%;
  height: 100%;
  min-height: 420px;
  background: #0f172a;
  border-radius: 8px;
}
</style>
