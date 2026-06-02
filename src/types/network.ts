export interface NetworkNode {
  diagram_id: string
  inventory_id: number | null
  name: string
  type: 'device' | 'switch'
  diagram_label: string
  function?: string
  protocols?: string[]
  mac_address?: string | null
  ip_address?: string | null
}

export interface LinkEndpoint {
  diagram_id: string
  inventory_id: number | null
  name: string
  type: 'device' | 'switch'
  ip_address?: string | null
}

export interface NetworkLink {
  source: LinkEndpoint
  target: LinkEndpoint
  switch_port: string | null
}

export interface StationGroup {
  subnet: string
  inventory_ids: number[]
  switch_inventory_ids?: number[]
}

export interface NetworkDiagramData {
  metadata: {
    source_diagram: string
    source_inventory: string
    format: string
    description: string
    notes: string[]
  }
  stations: Record<string, StationGroup>
  nodes: NetworkNode[]
  links: NetworkLink[]
}
