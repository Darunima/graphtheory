package algorithms

import (
	"fmt"
	"graph-theory-api/models"
	"sort"
	"time"
)

// AnalyzeGraph performs comprehensive graph analysis
func AnalyzeGraph(g *models.Graph) *models.GraphAnalysis {
	analysis := &models.GraphAnalysis{
		TotalNodes:   len(g.Nodes),
		TotalEdges:   len(g.Edges),
		NodeAnalyses: []models.NodeAnalysis{},
	}

	// Calculate densities
	maxPossibleEdges := (len(g.Nodes) * (len(g.Nodes) - 1)) / 2
	if maxPossibleEdges > 0 {
		analysis.Density = float64(len(g.Edges)) / float64(maxPossibleEdges)
	}

	// Build adjacency lists for both directed and undirected
	adjUndirected := g.BuildAdjacencyList()
	adjDirected := g.BuildDirectedAdjacencyList()

	// Calculate node analyses
	totalDegree := 0
	for _, node := range g.Nodes {
		neighbors := adjUndirected[node.ID]
		inDegree := 0
		outDegree := 0

		// Count directed edges
		for _, edge := range g.Edges {
			if edge.To == node.ID {
				inDegree++
			}
			if edge.From == node.ID {
				outDegree++
			}
		}

		neighborIDs := make([]string, len(neighbors))
		for i, neighbor := range neighbors {
			neighborIDs[i] = neighbor.Node
		}

		nodeAnalysis := models.NodeAnalysis{
			NodeID:    node.ID,
			Neighbors: neighborIDs,
			Degree:    len(neighbors),
			InDegree:  inDegree,
			OutDegree: outDegree,
		}

		analysis.NodeAnalyses = append(analysis.NodeAnalyses, nodeAnalysis)
		totalDegree += len(neighbors)
	}

	if len(g.Nodes) > 0 {
		analysis.AverageDegree = float64(totalDegree) / float64(len(g.Nodes))
	}

	// Check connectivity
	visited := make(map[string]bool)
	dfsVisit(g.Nodes[0].ID, adjUndirected, visited)
	analysis.IsConnected = len(visited) == len(g.Nodes)

	// Find connected components
	analysis.ConnectedComponents = FindConnectedComponents(g)

	// Check for cycles
	analysis.IsCyclic = HasCycle(g)
	analysis.NumberOfCycles = CountCycles(g)

	// Check if DAG
	analysis.IsDAG = !analysis.IsCyclic

	// Check if bipartite
	analysis.IsBipartite = IsBipartite(g)

// Calculate diameter (longest shortest path in connected graphs)
	if analysis.IsConnected && len(g.Nodes) > 1 {
		dist := FloydWarshall(g)
		maxDist := 0
		for i := range g.Nodes {
			for j := range g.Nodes {
				if i != j && dist[g.Nodes[i].ID][g.Nodes[j].ID] > 0 && dist[g.Nodes[i].ID][g.Nodes[j].ID] < float64(maxDist) {
					// Skip if dist is less than current maxDist (ignore)
					continue
				}
				if d := int(dist[g.Nodes[i].ID][g.Nodes[j].ID]); d > maxDist && d != int(^uint(0)>>1) {
					maxDist = d
				}
			}
		}
		analysis.Diameter = maxDist
	}

	return analysis
}

// FindConnectedComponents uses DFS to find all connected components
func FindConnectedComponents(g *models.Graph) [][]string {
	adj := g.BuildAdjacencyList()
	visited := make(map[string]bool)
	var components [][]string

	for _, node := range g.Nodes {
		if !visited[node.ID] {
			component := []string{}
			dfsComponent(node.ID, adj, visited, &component)
			sort.Strings(component)
			components = append(components, component)
		}
	}

	// Sort components for consistency
	sort.Slice(components, func(i, j int) bool {
		return len(components[i]) > len(components[j])
	})

	return components
}

// dfsComponent helper for connected components
func dfsComponent(node string, adj map[string][]models.EdgeInfo, visited map[string]bool, component *[]string) {
	visited[node] = true
	*component = append(*component, node)

	for _, neighbor := range adj[node] {
		if !visited[neighbor.Node] {
			dfsComponent(neighbor.Node, adj, visited, component)
		}
	}
}

// dfsVisit helper for simple traversal
func dfsVisit(node string, adj map[string][]models.EdgeInfo, visited map[string]bool) {
	visited[node] = true
	for _, neighbor := range adj[node] {
		if !visited[neighbor.Node] {
			dfsVisit(neighbor.Node, adj, visited)
		}
	}
}

// HasCycle detects if graph has cycles using DFS
func HasCycle(g *models.Graph) bool {
	adj := g.BuildAdjacencyList()
	visited := make(map[string]bool)
	recStack := make(map[string]bool)

	for _, node := range g.Nodes {
		if !visited[node.ID] {
			if hasCycleDFS(node.ID, adj, visited, recStack) {
				return true
			}
		}
	}

	return false
}

// hasCycleDFS helper for cycle detection
func hasCycleDFS(node string, adj map[string][]models.EdgeInfo, visited, recStack map[string]bool) bool {
	visited[node] = true
	recStack[node] = true

	for _, neighbor := range adj[node] {
		if !visited[neighbor.Node] {
			if hasCycleDFS(neighbor.Node, adj, visited, recStack) {
				return true
			}
		} else if recStack[neighbor.Node] {
			return true
		}
	}

	delete(recStack, node)
	return false
}

// CountCycles counts the number of cycles in the graph
func CountCycles(g *models.Graph) int {
	// Simple approach: count fundamental cycles using DFS
	count := 0
	adj := g.BuildAdjacencyList()
	visited := make(map[string]bool)

	for _, node := range g.Nodes {
		if !visited[node.ID] {
			countCyclesDFS(node.ID, "", adj, visited, make(map[string]int), &count)
		}
	}

	// Each cycle is counted twice (once in each direction)
	return count / 2
}

// countCyclesDFS helper for cycle counting
func countCyclesDFS(node, parent string, adj map[string][]models.EdgeInfo, visited map[string]bool, depth map[string]int, count *int) {
	visited[node] = true
	depth[node] = len(visited)

	for _, neighbor := range adj[node] {
		if neighbor.Node == parent {
			continue
		}

		if visited[neighbor.Node] {
			if depth[neighbor.Node] < depth[node] {
				*count = *count + 1
			}
		} else {
			countCyclesDFS(neighbor.Node, node, adj, visited, depth, count)
		}
	}
}

// IsBipartite checks if graph is bipartite using BFS coloring
func IsBipartite(g *models.Graph) bool {
	adj := g.BuildAdjacencyList()
	color := make(map[string]int)

	for _, node := range g.Nodes {
		if _, ok := color[node.ID]; !ok {
			if !isBipartiteBFS(node.ID, adj, color) {
				return false
			}
		}
	}

	return true
}

// isBipartiteBFS helper for bipartiteness check
func isBipartiteBFS(start string, adj map[string][]models.EdgeInfo, color map[string]int) bool {
	queue := []string{start}
	color[start] = 0

	for len(queue) > 0 {
		node := queue[0]
		queue = queue[1:]

		for _, neighbor := range adj[node] {
			if _, ok := color[neighbor.Node]; !ok {
				color[neighbor.Node] = 1 - color[node]
				queue = append(queue, neighbor.Node)
			} else if color[neighbor.Node] == color[node] {
				return false
			}
		}
	}

	return true
}

// CheckConnectivityResult represents connectivity analysis result
type CheckConnectivityResult struct {
	IsConnected         bool
	ConnectedComponents [][]string
	BridgeEdges         []struct {
		From string
		To   string
	}
	ArticulationPoints []string
}

// CheckConnectivity analyzes graph connectivity
func CheckConnectivity(g *models.Graph) *CheckConnectivityResult {
	result := &CheckConnectivityResult{
		ConnectedComponents: FindConnectedComponents(g),
		ArticulationPoints:  FindArticulationPoints(g),
		BridgeEdges:         FindBridges(g),
	}

	result.IsConnected = len(result.ConnectedComponents) == 1

	return result
}

// FindArticulationPoints finds all articulation points (cut vertices)
func FindArticulationPoints(g *models.Graph) []string {
	if len(g.Nodes) < 3 {
		return []string{}
	}

	adj := g.BuildAdjacencyList()
	visited := make(map[string]bool)
	disc := make(map[string]int)
	low := make(map[string]int)
	parent := make(map[string]string)
	var articulationPoints []string
	time := 0

	for _, node := range g.Nodes {
		if !visited[node.ID] {
			findAPDFS(node.ID, adj, visited, disc, low, parent, &articulationPoints, &time)
		}
	}

	return articulationPoints
}

// findAPDFS helper for articulation point detection
func findAPDFS(u string, adj map[string][]models.EdgeInfo, visited map[string]bool, disc, low map[string]int, parent map[string]string, aps *[]string, time *int) {
	children := 0
	visited[u] = true
	disc[u] = *time
	low[u] = *time
	*time++

	for _, v := range adj[u] {
		if !visited[v.Node] {
			children++
			parent[v.Node] = u
			findAPDFS(v.Node, adj, visited, disc, low, parent, aps, time)

			if low[v.Node] > disc[u] && parent[u] != "" {
				if !contains(*aps, u) {
					*aps = append(*aps, u)
				}
			}

			if low[v.Node] < low[u] {
				low[u] = low[v.Node]
			}
		} else if v.Node != parent[u] {
			if disc[v.Node] < low[u] {
				low[u] = disc[v.Node]
			}
		}
	}

	if parent[u] == "" && children > 1 {
		if !contains(*aps, u) {
			*aps = append(*aps, u)
		}
	}
}

// FindBridges finds all bridge edges
func FindBridges(g *models.Graph) []struct {
	From string
	To   string
} {
	adj := g.BuildAdjacencyList()
	visited := make(map[string]bool)
	disc := make(map[string]int)
	low := make(map[string]int)
	var bridges []struct {
		From string
		To   string
	}
	time := 0

	for _, node := range g.Nodes {
		if !visited[node.ID] {
			findBridgesDFS(node.ID, "", adj, visited, disc, low, &bridges, &time)
		}
	}

	return bridges
}

// findBridgesDFS helper for bridge detection
func findBridgesDFS(u, parent string, adj map[string][]models.EdgeInfo, visited map[string]bool, disc, low map[string]int, bridges *[]struct {
	From string
	To   string
}, time *int) {
	visited[u] = true
	disc[u] = *time
	low[u] = *time
	*time++

	for _, v := range adj[u] {
		if !visited[v.Node] {
			findBridgesDFS(v.Node, u, adj, visited, disc, low, bridges, time)

			if low[v.Node] > disc[u] {
				*bridges = append(*bridges, struct {
					From string
					To   string
				}{u, v.Node})
			}

			if low[v.Node] < low[u] {
				low[u] = low[v.Node]
			}
		} else if v.Node != parent {
			if disc[v.Node] < low[u] {
				low[u] = disc[v.Node]
			}
		}
	}
}

// Helper function
func contains(slice []string, item string) bool {
	for _, v := range slice {
		if v == item {
			return true
		}
	}
	return false
}

// DetectCyclesResult represents cycle detection result
type DetectCyclesResult struct {
	HasCycles   bool
	CycleCount  int
	CycleLength int
	Message     string
}

// DetectCycles provides detailed cycle information
func DetectCycles(g *models.Graph) *DetectCyclesResult {
	startTime := time.Now()
	result := &DetectCyclesResult{
		HasCycles:  HasCycle(g),
		CycleCount: CountCycles(g),
	}

	if result.HasCycles {
		result.Message = fmt.Sprintf("Graph contains %d cycle(s)", result.CycleCount)
	} else {
		result.Message = "Graph is acyclic (DAG)"
	}

	_ = startTime // Use startTime if needed for execution time
	return result
}
