# How to Switch to Backend-Integrated Frontend

Your application now has **two versions** of the main page:

1. **`Index.tsx`** - Original (local algorithms only)
2. **`IndexWithBackend.tsx`** - Enhanced (with backend support)

## Why Two Versions?

The backend version adds:
- ✅ Automatic backend detection
- ✅ Smart fallback to local algorithms
- ✅ Backend connectivity indicator
- ✅ Better performance with large graphs
- ✅ Access to all backend-only features

## How to Switch

### Option 1: Automatic (Recommended)

Just run the app with Docker - it will automatically try to use the backend:

```bash
docker-compose up --build
```

The frontend will:
1. Check if backend is available
2. Use backend if connected
3. Fallback to local if not

### Option 2: Manual Switch

Edit `src/pages/Index.tsx` or `src/App.tsx` routing to use the backend version:

#### In `App.tsx`:
```typescript
// Change from:
import Index from "./pages/Index";

// To:
import Index from "./pages/IndexWithBackend";

// Keep the rest the same
<Routes>
  <Route path="/" element={<Index />} />
  ...
</Routes>
```

Or, replace the entire `Index.tsx` with `IndexWithBackend.tsx`:
```bash
cp src/pages/IndexWithBackend.tsx src/pages/Index.tsx
```

### Option 3: Route Both

Keep both versions and route them to different paths:

```typescript
import Index from "./pages/Index";
import IndexWithBackend from "./pages/IndexWithBackend";

<Routes>
  <Route path="/" element={<IndexWithBackend />} />
  <Route path="/local" element={<Index />} />
  <Route path="*" element={<NotFound />} />
</Routes>
```

Then:
- `http://localhost:3000/` → Backend-integrated version
- `http://localhost:3000/local` → Local-only version

## What Changes?

### Frontend Status Indicator

The backend version shows connection status in the header:

```
Backend Connected ✓ (green dot)
Backend Checking... ⚡ (yellow dot)
Offline Mode ✗ (red dot)
```

### Algorithm Execution

```typescript
// Backend version smart flow:
if (backendStatus === "connected") {
  // Use backend API (faster, handles bigger graphs)
  result = await GraphTheoryAPI.runDijkstra(graph, start, end);
} else {
  // Fallback to local JavaScript (always works)
  result = localDijkstra(graph, start, end);
}
```

### Benefits

✅ **Scalability**: Backend handles 1000+ nodes
✅ **Reliability**: Falls back if backend unavailable
✅ **Performance**: Faster computation on backend
✅ **Transparency**: User doesn't need to know which runs where

## Configuration

### Setting Backend URL

The API client looks for `VITE_API_URL` environment variable:

```bash
# In .env file:
VITE_API_URL=http://backend:8080

# Or Docker:
environment:
  - REACT_APP_API_URL=http://backend:8080
```

### Development Mode

If running locally without Docker:

```bash
# Backend running separately on port 8080
npm run dev

# Vite will proxy /api requests to http://localhost:8080
```

## Testing the Integration

### Test 1: With Backend Running
```bash
docker-compose up --build
# Should show "Backend Connected" ✓
```

### Test 2: Without Backend
```bash
npm run dev
# Without starting Go backend
# Should show "Offline Mode" ✗
# But still works with local algorithms
```

### Test 3: Create a Large Graph
```
1. Add 200+ nodes
2. Add edges between them
3. Run Dijkstra
4. Backend version: <200ms
5. Local version: <500ms
```

## API Client Usage

The backend integration uses the `GraphTheoryAPI` client:

```typescript
import { GraphTheoryAPI } from "@/services/api.ts";

// Check if backend is available
await GraphTheoryAPI.healthCheck();

// Run algorithms
await GraphTheoryAPI.runBFS(graph, start, end);
await GraphTheoryAPI.runDijkstra(graph, start, end);
await GraphTheoryAPI.analyzeGraph(graph);

// Get connectivity info
await GraphTheoryAPI.checkConnectivity(graph);
```

## Troubleshooting

### "Backend not responding"
```bash
# Check if backend is running
curl http://localhost:8080/health

# View backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend
```

### "Wrong backend URL"
```bash
# Check VITE_API_URL
echo $VITE_API_URL

# Update in docker-compose.yml
environment:
  - VITE_API_URL=http://your-backend-url:8080
```

### "Performance is slow"
```
If backend is slow:
1. Check server logs: docker logs graph-theory-api
2. Check CPU/Memory: docker stats
3. Reduce graph size temporarily
4. Run local version to compare
```

## Migration Path

### When to Use Each Version

**Use Local Version:**
- Small graphs (<100 nodes)
- Learning/debugging
- Offline work
- Testing algorithms locally

**Use Backend Version:**
- Large graphs (100-1000 nodes)
- Production deployment
- Performance critical
- Scaling considerations

**Use Docker (Both):**
- Full-stack development
- Production deployment
- Easy testing
- CI/CD pipelines

## Files Reference

```
Frontend Files:
├── src/pages/Index.tsx                 ← Current (choose one)
├── src/pages/IndexWithBackend.tsx      ← Alternative
├── src/services/api.ts                 ← API client
├── src/App.tsx                         ← Routes (may need editing)
├── src/algorithms/pathfinding.ts       ← Local implementations
└── vite.config.ts                      ← Proxy configuration

Backend Files:
├── backend/main.go                     ← Server
├── backend/handlers/handlers.go        ← API endpoints
├── backend/algorithms/                 ← Algorithm implementations
└── docker-compose.yml                  ← Service orchestration
```

## Quick Commands

```bash
# Switch to backend version
cp src/pages/IndexWithBackend.tsx src/pages/Index.tsx

# Rebuild Docker
docker-compose build --no-cache frontend

# Full restart
docker-compose down
docker-compose up --build

# Check backend health
curl http://localhost:8080/health

# View logs
docker-compose logs -f frontend
docker-compose logs -f backend
```

---

**Choose your version based on your needs:**

- **Learning mode**: Use local version (`Index.tsx`)
- **Production mode**: Use backend version + Docker
- **Hybrid**: Use backend version with automatic fallback

Both are fully functional! 🚀
