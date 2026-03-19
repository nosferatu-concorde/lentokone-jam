# Lentokone Jam — Space Travel Game

## Concept
A space travel game where the player navigates between planets, space stations, and waypoints across a connected node graph. Currently prototyping core travel mechanics.

## Tech Stack
- **Phaser 3** (game framework)
- **Vite** (bundler, no TypeScript)
- Entry: `src/main.js`

---

## Node Types
| Type | Shape | Notes |
|------|-------|-------|
| Planet | Circle (large) | Main destinations |
| Space Station | Rectangle (small) | Same mechanics as planet for now, will differ later |
| Waypoint | Circle (small) | Intermediate stops between nodes, player can be at one |

## Graph Structure
- Nodes are connected via edges
- Waypoints sit between planets/stations and act as intermediate nodes
- Each node has a `neighbors` array defining valid connections
- Each planet/station has a `visited` boolean (waypoints do not)

---

## Navigation Rules
- Player is always **at** one node (planet, station, or waypoint)
- **Left / Right** — cycles through available neighbor connections from the current node. Includes a "no selection" state
- **Up** — opens context menu (when a reachable neighbor is selected, or on the current node)
- **Down** — closes context menu / deselects
- **Enter** — confirms selected menu option

## Selection States
| State | Ring Color |
|-------|-----------|
| Current node, no path selected | Yellow |
| Current node, path selected | Green |
| Selected waypoint neighbor | Green |
| Destination beyond selected waypoint | Green ring |
| Unvisited node | Gray, unreachable |

## Travel
- **Instant** for now — player jumps directly to destination on confirm
- Planned: animated travel phase in the future

## Context Menu
- Appears **above** the relevant node
- **"info"** — shown when on a node with no path selected (yellow state)
- **"travel?"** — shown when a reachable neighbor is selected (green state)
  - Options: `1. yes` (green) / `2. no` (red)
  - Up/Down cycles options, Enter confirms
  - Yes: moves player to selected neighbor, resets to yellow state
  - No: closes dialog

## Unlock System
- Unvisited planets/stations are **gray and unreachable**
- A planet/station is **unlocked** when the player reaches its adjacent waypoint
- Once unlocked, `visited = true` and the node becomes navigable

---

## Planned Features (not yet implemented)
- Travel animation / travel phase between nodes
- Space stations with unique interactions (different from planets)
- Resource gathering
- Trade system
- Missions
- Possible combat
- Win condition (prototyping phase — exact condition TBD)

---

## Current Map (hardcoded prototype)
- **Home planet** — center of screen, starts visited and active
- **Planet 2** — top-left corner, starts unvisited
- **Space Station** — top-right area, starts unvisited
- **mid1** — waypoint between home and planet 2
- **mid2** — waypoint between home and space station
