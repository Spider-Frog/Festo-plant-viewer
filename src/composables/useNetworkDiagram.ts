import { computed, ref } from 'vue'
import type { NetworkDiagramData, NetworkNode, StationGroup } from '@/types/network'

const DATA_URL = '/network_diagram.json'

const STATION_LABELS: Record<string, string> = {
  core: 'Core (172.21.0.x)',
  station_1: 'Station 1',
  station_2: 'Station 2',
  station_3: 'Station 3',
  station_4: 'Station 4',
  station_5: 'Station 5',
  station_6: 'Station 6',
}

const STATION_COLORS = {
  core: '#2563eb',
  station_1: '#059669',
  station_2: '#d97706',
  station_3: '#7c3aed',
  station_4: '#db2777',
  station_5: '#0891b2',
  station_6: '#dc2626',
  other: '#64748b',
} as const satisfies Record<string, string>

const DEFAULT_STATION_COLOR = STATION_COLORS.other

export function getStationKeyForInventoryId(
  stations: Record<string, StationGroup>,
  inventoryId: number | null,
): string {
  if (inventoryId == null) return 'other'
  for (const [key, group] of Object.entries(stations)) {
    if (group.inventory_ids.includes(inventoryId)) return key
    if (group.switch_inventory_ids?.includes(inventoryId)) return key
  }
  return 'other'
}

export function useNetworkDiagram() {
  const data = ref<NetworkDiagramData | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)
  const selectedNodeId = ref<string | null>(null)
  const searchQuery = ref('')
  const hiddenStations = ref<Set<string>>(new Set())
  const showPortLabels = ref(true)
  const physicsEnabled = ref(true)

  const isReady = computed(() => data.value != null)

  const loadedData = computed(() => data.value)

  async function load() {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(DATA_URL)
      if (!response.ok) {
        throw new Error(`Failed to load network diagram (${response.status} ${response.statusText})`)
      }
      data.value = (await response.json()) as NetworkDiagramData
    } catch (err) {
      data.value = null
      error.value = err instanceof Error ? err.message : 'Failed to load network diagram'
    } finally {
      loading.value = false
    }
  }

  void load()

  const inventoryToStation = computed(() => {
    const map = new Map<number, string>()
    if (!data.value) return map
    for (const [key, group] of Object.entries(data.value.stations)) {
      for (const id of group.inventory_ids) map.set(id, key)
      for (const id of group.switch_inventory_ids ?? []) map.set(id, key)
    }
    return map
  })

  const stationOptions = computed(() => {
    if (!data.value) return []
    return Object.keys(data.value.stations).map((key) => ({
      key,
      label: STATION_LABELS[key] ?? key,
      color: STATION_COLORS[key as keyof typeof STATION_COLORS] ?? DEFAULT_STATION_COLOR,
    }))
  })

  const nodeByDiagramId = computed(() => {
    const map = new Map<string, NetworkNode>()
    if (!data.value) return map
    for (const node of data.value.nodes) map.set(node.diagram_id, node)
    return map
  })

  const selectedNode = computed(() => {
    if (!selectedNodeId.value) return null
    return nodeByDiagramId.value.get(selectedNodeId.value) ?? null
  })

  const selectedStationKey = computed(() => {
    const node = selectedNode.value
    if (!node?.inventory_id) return 'other'
    return inventoryToStation.value.get(node.inventory_id) ?? 'other'
  })

  const visibleNodes = computed(() => {
    if (!data.value) return []
    const q = searchQuery.value.trim().toLowerCase()
    return data.value.nodes.filter((node) => {
      const station = getStationKeyForInventoryId(data.value!.stations, node.inventory_id)
      if (hiddenStations.value.has(station)) return false
      if (!q) return true
      const haystack = [
        node.name,
        node.diagram_label,
        node.ip_address,
        node.mac_address,
        String(node.inventory_id),
        node.function,
        ...(node.protocols ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  })

  const visibleDiagramIds = computed(() => new Set(visibleNodes.value.map((n) => n.diagram_id)))

  const visibleLinks = computed(() => {
    if (!data.value) return []
    return data.value.links.filter(
      (link) =>
        visibleDiagramIds.value.has(link.source.diagram_id) &&
        visibleDiagramIds.value.has(link.target.diagram_id),
    )
  })

  const connectionsForSelected = computed(() => {
    const id = selectedNodeId.value
    if (!id || !data.value) return []
    return data.value.links
      .filter((l) => l.source.diagram_id === id || l.target.diagram_id === id)
      .map((l) => {
        const isSource = l.source.diagram_id === id
        const peer = isSource ? l.target : l.source
        return {
          direction: isSource ? 'out' : 'in',
          peerName: peer.name,
          peerIp: peer.ip_address,
          inventoryId: peer.inventory_id,
          port: l.switch_port,
        }
      })
  })

  function toggleStation(key: string) {
    const next = new Set(hiddenStations.value)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    hiddenStations.value = next
  }

  function selectNode(diagramId: string | null) {
    selectedNodeId.value = diagramId
  }

  function stationColor(key: string): string {
    return STATION_COLORS[key as keyof typeof STATION_COLORS] ?? DEFAULT_STATION_COLOR
  }

  function stationLabel(key: string) {
    return STATION_LABELS[key] ?? key
  }

  function getStationKey(id: number | null) {
    if (!data.value) return 'other'
    return getStationKeyForInventoryId(data.value.stations, id)
  }

  return {
    data,
    loadedData,
    loading,
    error,
    isReady,
    load,
    selectedNodeId,
    selectedNode,
    selectedStationKey,
    searchQuery,
    hiddenStations,
    showPortLabels,
    physicsEnabled,
    stationOptions,
    visibleNodes,
    visibleLinks,
    connectionsForSelected,
    inventoryToStation,
    toggleStation,
    selectNode,
    stationColor,
    stationLabel,
    getStationKeyForInventoryId: getStationKey,
  }
}

export type NetworkDiagramContext = ReturnType<typeof useNetworkDiagram>
