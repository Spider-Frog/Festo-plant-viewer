# Factory Network Diagram Viewer

Interactive Vue 3 viewer for the industrial network topology defined in `../network_diagram.json`.

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

## Features

- Force-directed graph of all devices and switches
- Color-coded by station / core subnet
- Click a node for inventory details (IP, MAC, function, protocols, connections)
- Search, station filters, switch port labels, physics toggle
- Double-click the graph to fit the view

## Data source

The app fetches `public/network_diagram.json` at runtime (`GET /network_diagram.json`). Update that file when the diagram or inventory changes.

## Build

```bash
npm run build
npm run preview
```
