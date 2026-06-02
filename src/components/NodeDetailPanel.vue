<script setup lang="ts">
import { computed } from 'vue'
import type { NetworkDiagramContext } from '@/composables/useNetworkDiagram'

const props = defineProps<{
  diagram: NetworkDiagramContext
}>()

const notes = computed(() => props.diagram.loadedData.value?.metadata.notes ?? [])
</script>

<template>
  <aside class="panel">
    <template v-if="diagram.selectedNode.value">
      <header class="panel-header">
        <span
          class="station-dot"
          :style="{ background: diagram.stationColor(diagram.selectedStationKey.value) }"
        />
        <div>
          <h2>{{ diagram.selectedNode.value.name }}</h2>
          <p v-if="diagram.selectedNode.value.inventory_id != null" class="meta">
            Inventory #{{ diagram.selectedNode.value.inventory_id }}
            · {{ diagram.stationLabel(diagram.selectedStationKey.value) }}
          </p>
        </div>
      </header>

      <dl class="details">
        <div v-if="diagram.selectedNode.value.type">
          <dt>Type</dt>
          <dd>{{ diagram.selectedNode.value.type }}</dd>
        </div>
        <div v-if="diagram.selectedNode.value.ip_address">
          <dt>IP address</dt>
          <dd>
            <code>{{ diagram.selectedNode.value.ip_address }}</code>
          </dd>
        </div>
        <div v-if="diagram.selectedNode.value.mac_address">
          <dt>MAC address</dt>
          <dd>
            <code>{{ diagram.selectedNode.value.mac_address }}</code>
          </dd>
        </div>
        <div v-if="diagram.selectedNode.value.function">
          <dt>Function</dt>
          <dd>{{ diagram.selectedNode.value.function }}</dd>
        </div>
      </dl>

      <section v-if="diagram.selectedNode.value.protocols?.length" class="section">
        <h3>Protocols</h3>
        <ul class="tags">
          <li v-for="proto in diagram.selectedNode.value.protocols" :key="proto">
            {{ proto }}
          </li>
        </ul>
      </section>

      <section v-if="diagram.connectionsForSelected.value.length" class="section">
        <h3>Connections ({{ diagram.connectionsForSelected.value.length }})</h3>
        <ul class="connections">
          <li v-for="(conn, i) in diagram.connectionsForSelected.value" :key="i">
            <span class="dir" :data-dir="conn.direction">{{
              conn.direction === 'out' ? '→' : '←'
            }}</span>
            <span class="peer">{{ conn.peerName }}</span>
            <span v-if="conn.peerIp" class="ip">{{ conn.peerIp }}</span>
            <span v-if="conn.port" class="port">{{ conn.port }}</span>
          </li>
        </ul>
      </section>
    </template>

    <template v-else>
      <div class="empty">
        <h2>Select a node</h2>
        <p>Click a device or switch in the graph to view inventory details and connections.</p>
        <p class="hint">Double-click the graph background to fit the view.</p>
      </div>
    </template>

    <section v-if="notes.length" class="section notes">
      <h3>Data notes</h3>
      <ul>
        <li v-for="(note, i) in notes" :key="i">{{ note }}</li>
      </ul>
    </section>
  </aside>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
  height: 100%;
  padding: 1.25rem;
  background: #1e293b;
  border-left: 1px solid #334155;
}

.panel-header {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
}

.station-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-top: 0.35rem;
  flex-shrink: 0;
}

.panel-header h2 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #f1f5f9;
}

.meta {
  margin: 0.25rem 0 0;
  font-size: 0.8rem;
  color: #94a3b8;
}

.details {
  margin: 0;
  display: grid;
  gap: 0.65rem;
}

.details div {
  display: grid;
  gap: 0.15rem;
}

dt {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

dd {
  margin: 0;
  font-size: 0.875rem;
  color: #e2e8f0;
  line-height: 1.45;
}

code {
  font-size: 0.8rem;
  background: #0f172a;
  padding: 0.15rem 0.4rem;
  border-radius: 4px;
}

.section h3 {
  margin: 0 0 0.5rem;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

.tags {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.tags li {
  font-size: 0.7rem;
  padding: 0.2rem 0.45rem;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 4px;
  color: #cbd5e1;
}

.connections {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.connections li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  padding: 0.4rem 0.5rem;
  background: #0f172a;
  border-radius: 4px;
}

.dir {
  color: #38bdf8;
  font-weight: 600;
}

.peer {
  color: #f1f5f9;
}

.ip {
  color: #94a3b8;
  font-family: ui-monospace, monospace;
  font-size: 0.75rem;
}

.port {
  margin-left: auto;
  font-size: 0.7rem;
  padding: 0.1rem 0.35rem;
  background: #334155;
  border-radius: 3px;
  color: #e2e8f0;
}

.empty h2 {
  margin: 0 0 0.5rem;
  font-size: 1rem;
  color: #f1f5f9;
}

.empty p {
  margin: 0 0 0.5rem;
  font-size: 0.875rem;
  color: #94a3b8;
  line-height: 1.5;
}

.hint {
  font-size: 0.8rem !important;
  color: #64748b !important;
}

.notes ul {
  margin: 0;
  padding-left: 1.1rem;
  font-size: 0.75rem;
  color: #94a3b8;
  line-height: 1.45;
}

.notes li + li {
  margin-top: 0.35rem;
}
</style>
