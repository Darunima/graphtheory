# Graph Theory Visualization & Analysis Platform

A production-ready graph theory application with a React frontend and Go backend, demonstrating proper implementation of graph theory concepts and algorithms following academic standards.

## 🎯 Project Overview

This application implements graph theory concepts **exactly** as defined in computer science literature, with:

- **Proper Graph Models**: Valid graph structure with constraints
- **Rigorous Algorithm Implementations**: Correct implementations of classic graph algorithms
- **Backend Architecture**: RESTful Go API for scalability
- **Docker Support**: Complete containerization for easy deployment
- **Real-time Visualization**: Interactive graph manipulation and algorithm animation
- **Comprehensive Analysis**: Graph properties, connectivity, cycles, and more

## 📋 Architecture

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Components**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS
- **State Management**: React hooks
- **Visualization**: SVG-based canvas with interactive nodes/edges

### Backend (Go)
- **Framework**: Gin Web Framework
- **Language**: Go 1.21
- **API Style**: RESTful
- **Algorithms**: Pure Go implementation
- **Performance**: Optimized for large graphs (up to 1000 nodes)

## ✨ Features

### Pathfinding Algorithms
- **BFS** (Breadth-First Search) - Unweighted shortest path
- **DFS** (Depth-First Search) - Graph traversal
- **Dijkstra's Algorithm** - Weighted shortest path
- **A* Algorithm** - Heuristic-based pathfinding
- **Bellman-Ford** - Handles negative weights
- **Floyd-Warshall** - All-pairs shortest paths
- **All Paths** - Find every possible path
- **Yen's K-Shortest Paths** - Find K best paths

### Graph Analysis
- **Connectivity Analysis** - Connected components
- **Cycle Detection** - Detect cycles and count them
- **Bipartite Check** - Check if graph is bipartite
- **DAG Detection** - Identify directed acyclic graphs
- **Articulation Points** - Find cut vertices
- **Bridge Detection** - Find bridge edges
- **Graph Properties** - Degree, density, diameter, etc.

### Interactive Features
- 📐 **Visual Graph Building** - Click to add nodes, drag to position
- 🔗 **Edge Management** - Add edges with custom weights
- ⏯️ **Algorithm Animation** - Step-by-step visualization
- 📊 **Result Analytics** - Cost, hops, path information
- 📤 **Image Upload** - Base your graph on uploaded images
- 💾 **Graph Export** - Save your graphs

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose
- OR Node.js 18+ & Go 1.21

### Option 1: Docker (Recommended)

```bash
# Clone or navigate to project directory
cd "Graph theory pro 2"

# Build and start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:8080
# Health Check: http://localhost:8080/health
```

### Option 2: Local Development

#### Backend Setup
```bash
cd backend

# Download Go modules (if go.sum doesn't exist)
go mod download

# Run the server
go run main.go
```

#### Frontend Setup
```bash
# Install dependencies
npm install

# Start development server (with Vite proxy to backend)
npm run dev
```

## 📚 API Documentation

### Base URL
```
http://localhost:8080
```

### Health Check
```
GET /health
```

### Algorithm Endpoints

#### BFS
```http
POST /api/algorithms/bfs
Content-Type: application/json

{
  "graph": {
    "nodes": [
      {"id": "A", "x": 100, "y": 100, "label": "A"},
      {"id": "B", "x": 200, "y": 100, "label": "B"}
    ],
    "edges": [
      {"from": "A", "to": "B", "weight": 1}
    ]
  },
  "start": "A",
  "end": "B"
}

Response:
{
  "path": ["A", "B"],
  "cost": 1,
  "hops": 1,
  "success": true,
  "message": "Found path from A to B with cost 1.00",
  "executionTime": 0.000234,
  "steps": [...]
}
```

#### Dijkstra
```http
POST /api/algorithms/dijkstra
(Same request/response format as BFS)
```

#### A*
```http
POST /api/algorithms/astar
(Same request/response format as BFS)
```

#### Bellman-Ford
```http
POST /api/algorithms/bellman-ford
(Same request/response format as BFS, handles negative weights)
```

#### Floyd-Warshall
```http
POST /api/algorithms/floyd-warshall
Content-Type: application/json

{
  "graph": {
    "nodes": [...],
    "edges": [...]
  }
}

Response:
{
  "success": true,
  "distances": {
    "A": {"A": 0, "B": 1, "C": 2},
    ...
  }
}
```

#### All Paths
```http
POST /api/algorithms/all-paths
(Same request format as BFS)

Response includes "allPaths" array with all possible paths sorted by cost
```

#### Yen's K-Shortest Paths
```http
POST /api/algorithms/yen-k-shortest
Content-Type: application/json

{
  "graph": {...},
  "start": "A",
  "end": "B",
  "k": 5
}

Response includes "allPaths" with up to K best paths
```

### Graph Analysis Endpoints

#### Analyze Graph
```http
POST /api/analysis/graph-properties
Content-Type: application/json

{
  "graph": {
    "nodes": [...],
    "edges": [...]
  }
}

Response:
{
  "success": true,
  "analysis": {
    "totalNodes": 4,
    "totalEdges": 5,
    "isConnected": true,
    "isDAG": true,
    "isBipartite": true,
    "isCyclic": false,
    "numberOfCycles": 0,
    "averageDegree": 2.5,
    "density": 0.667,
    "nodeAnalyses": [...],
    "connectedComponents": [...],
    "diameter": 2
  }
}
```

#### Check Connectivity
```http
POST /api/analysis/connectivity
(Same request format as analyze)

Response includes:
{
  "isConnected": boolean,
  "components": [],
  "articulations": [],
  "bridges": []
}
```

#### Find Connected Components
```http
POST /api/analysis/components

Response:
{
  "success": true,
  "components": [["A", "B", "C"], ["D"]],
  "count": 2
}
```

#### Detect Cycles
```http
POST /api/analysis/cycles

Response:
{
  "success": true,
  "hasCycles": false,
  "cycleCount": 0,
  "message": "Graph is acyclic (DAG)"
}
```

### Batch Operations
```http
POST /api/batch/run-all-algorithms

Response includes results from all algorithms and analyses
```

## 🏗️ Project Structure

```
Graph theory pro 2/
├── backend/                    # Go backend
│   ├── main.go                # Entry point
│   ├── go.mod                 # Go modules
│   ├── Dockerfile             # Backend container
│   ├── models/
│   │   └── models.go          # Graph data structures
│   ├── algorithms/
│   │   ├── pathfinding.go     # Pathfinding algorithms
│   │   └── analysis.go        # Graph analysis algorithms
│   └── handlers/
│       └── handlers.go        # REST API handlers
├── src/                        # React frontend
│   ├── main.tsx               # Entry point
│   ├── App.tsx                # Main component
│   ├── pages/
│   │   └── Index.tsx          # Main page (local)
│   │   └── IndexWithBackend.tsx # Main page (with backend)
│   ├── components/            # React components
│   ├── algorithms/            # TypeScript algorithm implementations
│   ├── services/
│   │   └── api.ts             # Backend API client
│   ├── types/
│   │   └── graph.ts           # TypeScript types
│   └── utils/
│       └── graphAnalysis.ts   # Graph analysis utilities
├── Dockerfile                 # Frontend container
├── docker-compose.yml         # Docker composition
├── DOCKER_GUIDE.md           # Docker documentation
├── vite.config.ts            # Vite configuration
└── package.json              # Node.js dependencies
```

## 🔧 Technology Stack

### Frontend
- React 18.3
- TypeScript 5.8
- Vite 5.4
- Tailwind CSS 3.4
- shadcn/ui (Radix UI components)
- React Router v6
- Sonner (Toast notifications)

### Backend
- Go 1.21
- Gin 1.9 (Web framework)
- Standard library only (no external algorithm dependencies)

### DevOps
- Docker & Docker Compose
- Alpine Linux (minimal base images)
- Multi-stage builds for optimization

## 📊 Graph Theory Concepts Implemented

### Graph Models
- ✅ Undirected graphs
- ✅ Directed graphs
- ✅ Weighted graphs
- ✅ Unweighted graphs
- ✅ Self-loops support
- ✅ Multiple edges between same nodes

### Graph Properties
- ✅ Degree analysis (in-degree, out-degree)
- ✅ Connectivity (connected/disconnected components)
- ✅ Density calculation
- ✅ Diameter computation
- ✅ Cycle detection
- ✅ DAG (Directed Acyclic Graph) identification
- ✅ Bipartiteness check

### Advanced Concepts
- ✅ Articulation points (cut vertices)
- ✅ Bridge edges (cut edges)
- ✅ Shortest path variants
- ✅ All-pairs shortest paths
- ✅ Heuristic-based pathfinding

## 🎮 Usage Guide

### Creating a Graph
1. Click "Add Node" and click on the canvas to add nodes
2. Click "Connect" and click two nodes to create edges
3. Enter weight when prompted (default is 1)
4. Use "Delete" tool to remove nodes/edges

### Running Algorithms
1. Select algorithm from dropdown
2. Choose source and destination nodes
3. Click "Run Algorithm"
4. Watch the step-by-step visualization
5. View results and path information

### Analyzing Graph
1. Check graph properties (nodes, edges, connectivity)
2. View connected components
3. Detect cycles
4. Identify articulation points and bridges

## 🚢 Deployment

### Docker Deployment
```bash
# Production build
docker-compose -f docker-compose.yml build --no-cache

# Run with health checks and auto-restart
docker-compose up -d

# Monitor
docker-compose ps
docker-compose logs -f
```

### Environment Variables
Create `.env` file:
```
PORT=8080
GIN_MODE=release
REACT_APP_API_URL=https://your-api-domain.com
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
go test ./...
```

### Frontend Tests
```bash
npm test
```

## 📝 Algorithm Complexity

| Algorithm | Time Complexity | Space Complexity | Notes |
|-----------|-----------------|------------------|-------|
| BFS | O(V + E) | O(V) | Unweighted shortest path |
| DFS | O(V + E) | O(V) | Graph traversal |
| Dijkstra | O(V²) or O((V+E)log V) | O(V) | Non-negative weights |
| A* | O(V + E) | O(V) | Heuristic-based, with distance |
| Bellman-Ford | O(VE) | O(V) | Handles negative weights |
| Floyd-Warshall | O(V³) | O(V²) | All-pairs shortest paths |

## 🐛 Troubleshooting

### Backend Connection Issues
```bash
# Check if backend is running
curl http://localhost:8080/health

# View backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend
```

### Port Conflicts
```bash
# Check occupied ports
# On Windows
netstat -ano | findstr :3000
netstat -ano | findstr :8080

# Kill process (replace PID)
taskkill /PID <PID> /F
```

## 📄 License

MIT License - feel free to use for educational and commercial purposes

## 🤝 Contributing

Contributions welcome! Areas for enhancement:
- [ ] More graph algorithms
- [ ] Graph database integration
- [ ] Real-time collaboration
- [ ] Advanced visualizations
- [ ] Performance optimizations

## 📞 Support

For issues and questions:
1. Check Docker logs: `docker-compose logs`
2. Verify graph structure in API responses
3. Ensure weights are non-negative for Dijkstra
4. Check backend health: `curl http://localhost:8080/health`

---

**Built with ❤️ for graph theory enthusiasts**
