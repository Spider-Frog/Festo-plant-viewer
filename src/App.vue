<script setup lang="ts">
import { ref } from 'vue'
import { useNetworkDiagram } from '@/composables/useNetworkDiagram'
import NetworkGraph from '@/components/NetworkGraph.vue'
import NodeDetailPanel from '@/components/NodeDetailPanel.vue'

const diagram = useNetworkDiagram()
const { loadedData, loading, error, load, isReady } = diagram
const graphRef = ref<InstanceType<typeof NetworkGraph> | null>(null)

function fitView() {
  graphRef.value?.fitGraph()
}
</script>

<template>
  <div class="app">
    <div v-if="loading" class="state" role="status">
      <p>Loading network diagram…</p>
    </div>

    <div v-else-if="error" class="state state-error" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="btn" @click="load()">Retry</button>
    </div>

    <template v-else-if="isReady && loadedData">
    <header class="toolbar">
      <div class="brand">
        <h1>Factory Network Diagram</h1>
        <p>{{ loadedData.metadata.description }}</p>
      </div>

      <div class="controls">
        <input
          v-model="diagram.searchQuery.value"
          type="search"
          class="search"
          placeholder="Search name, IP, MAC, protocols…"
          aria-label="Search nodes"
        />

        <label class="toggle">
          <input v-model="diagram.showPortLabels.value" type="checkbox" />
          Port labels
        </label>

        <label class="toggle">
          <input v-model="diagram.physicsEnabled.value" type="checkbox" />
          Physics
        </label>

        <button type="button" class="btn" @click="fitView">Fit view</button>
        <button type="button" class="btn btn-ghost" @click="diagram.selectNode(null)">
          Clear selection
        </button>
      </div>
    </header>

    <div class="filters">
      <span class="filters-label">Stations:</span>
      <button
        v-for="station in diagram.stationOptions.value"
        :key="station.key"
        type="button"
        class="chip"
        :class="{ 'chip-off': diagram.hiddenStations.value.has(station.key) }"
        :style="{ '--chip-color': station.color }"
        @click="diagram.toggleStation(station.key)"
      >
        <span class="chip-dot" />
        {{ station.label }}
      </button>
      <span class="stats">
        {{ diagram.visibleNodes.value.length }} nodes ·
        {{ diagram.visibleLinks.value.length }} links
      </span>
    </div>

    <main class="main">
      <section class="graph-wrap">
        <NetworkGraph ref="graphRef" :diagram="diagram" />
      </section>
      <NodeDetailPanel :diagram="diagram" />
    </main>

    <footer class="footer">
      &copy; 2026 <a href="https://github.com/Spider-Frog">SpiderFrog</a>
    </footer>
    </template>
  </div>
</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body,
#app {
  margin: 0;
  height: 100%;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    sans-serif;
  background: #0f172a;
  color: #e2e8f0;
}

#app {
  display: flex;
  flex-direction: column;
}
</style>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 100vh;
}

.state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 2rem;
  color: #94a3b8;
}

.state-error p {
  margin: 0;
  color: #fca5a5;
  text-align: center;
  max-width: 28rem;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  align-items: flex-end;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  background: #1e293b;
  border-bottom: 1px solid #334155;
}

.brand h1 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.brand p {
  margin: 0.25rem 0 0;
  font-size: 0.8rem;
  color: #94a3b8;
  max-width: 36rem;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.search {
  min-width: 220px;
  padding: 0.45rem 0.75rem;
  border: 1px solid #475569;
  border-radius: 6px;
  background: #0f172a;
  color: #f1f5f9;
  font-size: 0.875rem;
}

.search:focus {
  outline: 2px solid #38bdf8;
  outline-offset: 1px;
}

.toggle {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: #cbd5e1;
  cursor: pointer;
}

.btn {
  padding: 0.45rem 0.85rem;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: #fff;
  font-size: 0.8rem;
  cursor: pointer;
}

.btn:hover {
  background: #1d4ed8;
}

.btn-ghost {
  background: transparent;
  border: 1px solid #475569;
  color: #cbd5e1;
}

.btn-ghost:hover {
  background: #334155;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 1.25rem;
  background: #172033;
  border-bottom: 1px solid #334155;
}

.filters-label {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.65rem;
  border: 1px solid var(--chip-color, #64748b);
  border-radius: 999px;
  background: color-mix(in srgb, var(--chip-color) 18%, transparent);
  color: #e2e8f0;
  font-size: 0.75rem;
  cursor: pointer;
  transition: opacity 0.15s;
}

.chip-off {
  opacity: 0.4;
  text-decoration: line-through;
}

.chip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--chip-color);
}

.stats {
  margin-left: auto;
  font-size: 0.75rem;
  color: #64748b;
}

.main {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr min(360px, 32vw);
  min-height: 0;
}

.graph-wrap {
  min-height: 0;
  padding: 1rem;
}

.footer {
  padding: 0.5rem 1.25rem;
  font-size: 0.7rem;
  color: #64748b;
  border-top: 1px solid #334155;
}

.footer code {
  font-size: 0.65rem;
  color: #94a3b8;
}

@media (max-width: 900px) {
  .main {
    grid-template-columns: 1fr;
    grid-template-rows: 55vh auto;
  }
}
</style>
