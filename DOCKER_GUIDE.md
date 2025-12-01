# Graph Theory Application - Docker Development Guide

## Prerequisites
- Docker Desktop installed
- Docker Compose installed

## Quick Start

### 1. **Build and Run with Docker Compose**
```bash
cd "Graph theory pro 2"
docker-compose up --build
```

This will:
- Build the Go backend image
- Build the React frontend image
- Start both services on the configured ports
- Create a shared network for communication

### 2. **Access the Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Health Check: http://localhost:8080/health

### 3. **Stop the Application**
```bash
docker-compose down
```

## Service Details

### Backend API (Go)
- **Port**: 8080
- **Framework**: Gin Web Framework
- **Endpoints**: See API Documentation below

### Frontend (React)
- **Port**: 3000
- **Framework**: React 18 + TypeScript + Vite
- **Server**: Serve (production-ready)

## API Endpoints

### Graph Validation
```
POST /api/validate-graph
Body: { "nodes": [...], "edges": [...] }
```

### Pathfinding Algorithms
```
POST /api/algorithms/bfs              - Breadth-First Search
POST /api/algorithms/dfs              - Depth-First Search
POST /api/algorithms/dijkstra         - Dijkstra's Algorithm
POST /api/algorithms/astar            - A* Algorithm
POST /api/algorithms/bellman-ford     - Bellman-Ford Algorithm
POST /api/algorithms/floyd-warshall   - Floyd-Warshall Algorithm
POST /api/algorithms/all-paths        - Find All Paths
POST /api/algorithms/yen-k-shortest   - K-Shortest Paths

Request Body for pathfinding:
{
  "graph": {
    "nodes": [{ "id": "A", "x": 100, "y": 100, "label": "A" }],
    "edges": [{ "from": "A", "to": "B", "weight": 1 }]
  },
  "start": "A",
  "end": "B"
}
```

### Graph Analysis
```
POST /api/analysis/graph-properties   - Analyze graph structure
POST /api/analysis/connectivity       - Check connectivity
POST /api/analysis/components         - Find connected components
POST /api/analysis/cycles             - Detect cycles

Request Body:
{
  "graph": {
    "nodes": [...],
    "edges": [...]
  }
}
```

### Batch Operations
```
POST /api/batch/run-all-algorithms    - Run all algorithms at once
```

## Environment Variables

### Backend
- `PORT`: API port (default: 8080)
- `GIN_MODE`: debug or release (default: release)

### Frontend
- `REACT_APP_API_URL`: Backend API URL (default: http://localhost:8080)

## Docker Commands

### Build
```bash
# Build all services
docker-compose build

# Build specific service
docker-compose build backend
docker-compose build frontend

# Build without cache
docker-compose build --no-cache
```

### Run
```bash
# Run in foreground
docker-compose up

# Run in background
docker-compose up -d

# Follow logs
docker-compose logs -f

# Follow specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Clean Up
```bash
# Stop containers
docker-compose stop

# Remove containers
docker-compose down

# Remove containers and volumes
docker-compose down -v

# Remove unused images
docker image prune
```

## Development Mode

For development with hot-reload:

```bash
# Edit docker-compose.yml for backend development:
# Change: command: "go run main.go"
# Add: volumes: ["./backend:/app"]

docker-compose up --build
```

## Production Build

```bash
# Build for production
docker-compose -f docker-compose.yml build --no-cache

# Use production Dockerfile (without hot-reload)
# Remove development volumes and commands
```

## Troubleshooting

### Port Already in Use
```bash
# Find what's using the port
lsof -i :3000
lsof -i :8080

# Kill the process
kill -9 <PID>
```

### Health Check Failures
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Manually check health
curl http://localhost:8080/health
curl http://localhost:3000/
```

### Network Issues
```bash
# Inspect network
docker network ls
docker network inspect graph-theory-pro-2_graph-network

# Rebuild network
docker-compose down -v
docker-compose up --build
```

## Advanced Usage

### Access Container Shell
```bash
# Backend
docker-compose exec backend sh

# Frontend
docker-compose exec frontend sh
```

### Run Tests (Add to services)
```yaml
tests:
  build:
    context: ./backend
    dockerfile: Dockerfile.test
  depends_on:
    - backend
```

### Monitoring
```bash
# View resource usage
docker stats

# View all containers
docker-compose ps

# Inspect specific container
docker inspect graph-theory-api
```

## Notes

- Both services have health checks configured
- Frontend depends_on backend with health check condition
- Services communicate via docker network
- Volumes are mounted for development (remove in production)
- Production images use multi-stage builds for optimization
