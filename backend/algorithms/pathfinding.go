package algorithms

import (
	"fmt"
	"graph-theory-api/models"
	"math"
	"sort"
	"time"
)

func BFS(g *models.Graph, start, end string) *models.AlgorithmResult {
	startTime := time.Now()
	result := &models.AlgorithmResult{
		Steps:   []models.AlgorithmStep{},
		Success: false,
	}

	// Validate nodes exist
	if g.GetNode(start) == nil || g.GetNode(end) == nil {
		result.Message = "Invalid start or end node"
		result.ExecutionTime = time.Since(startTime).Seconds()
		return result
	}

	// Validate no negative weights for BFS
	for _, edge := range g.Edges {
		if edge.Weight < 0 {
			result.Message = "Graph contains negative weight edges; BFS supports only non-negative weights"
			result.ExecutionTime = time.Since(startTime).Seconds()
			return result
		}
	}

	adj := g.BuildAdjacencyList()
	visited := make(map[string]bool)
	queue := []struct {
		node string
		path []string
		cost float64
	}{}

	queue = append(queue, struct {
		node string
		path []string
		cost float64
	}{start, []string{start}, 0})
	visited[start] = true

	result.Steps = append(result.Steps, models.AlgorithmStep{
		CurrentNode:  start,
		VisitedNodes: []string{start},
		Frontier:     []string{start},
		Path:         []string{start},
		Message:      fmt.Sprintf("Starting BFS from node %s", start),
	})

	for len(queue) > 0 {
		current := queue[0]
		queue = queue[1:]

		if current.node == end {
			result.Path = current.path
			result.Cost = current.cost
			result.Hops = len(current.path) - 1
			result.Success = true
			result.Message = fmt.Sprintf("Found path from %s to %s with cost %.2f", start, end, current.cost)

			visitedList := make([]string, 0, len(visited))
			for k := range visited {
				visitedList = append(visitedList, k)
			}
			sort.Strings(visitedList)

			result.Steps = append(result.Steps, models.AlgorithmStep{
				CurrentNode:  current.node,
				VisitedNodes: visitedList,
				Frontier:     []string{},
				Path:         current.path,
				Message:      fmt.Sprintf("Found destination %s! Path: %v", end, current.path),
			})
			result.ExecutionTime = time.Since(startTime).Seconds()
			return result
		}

		neighbors := adj[current.node]
		var newFrontier []string

		for _, neighbor := range neighbors {
			if !visited[neighbor.Node] {
				visited[neighbor.Node] = true
				newPath := append([]string{}, current.path...)
				newPath = append(newPath, neighbor.Node)
				queue = append(queue, struct {
					node string
					path []string
					cost float64
				}{neighbor.Node, newPath, current.cost + neighbor.Weight})
				newFrontier = append(newFrontier, neighbor.Node)
			}
		}

		frontierList := make([]string, 0)
		for _, q := range queue {
			frontierList = append(frontierList, q.node)
		}

		visitedList := make([]string, 0, len(visited))
		for k := range visited {
			visitedList = append(visitedList, k)
		}
		sort.Strings(visitedList)

		result.Steps = append(result.Steps, models.AlgorithmStep{
			CurrentNode:  current.node,
			VisitedNodes: visitedList,
			Frontier:     frontierList,
			Path:         current.path,
			Message:      fmt.Sprintf("Exploring %s, added neighbors: %v", current.node, newFrontier),
		})
	}

	result.Message = fmt.Sprintf("No path found from %s to %s", start, end)
	result.ExecutionTime = time.Since(startTime).Seconds()
	return result
}

func DFS(g *models.Graph, start, end string) *models.AlgorithmResult {
	startTime := time.Now()
	result := &models.AlgorithmResult{
		Steps:   []models.AlgorithmStep{},
		Success: false,
	}

	if g.GetNode(start) == nil || g.GetNode(end) == nil {
		result.Message = "Invalid start or end node"
		result.ExecutionTime = time.Since(startTime).Seconds()
		return result
	}

	// Validate no negative weights for DFS
	for _, edge := range g.Edges {
		if edge.Weight < 0 {
			result.Message = "Graph contains negative weight edges; DFS supports only non-negative weights"
			result.ExecutionTime = time.Since(startTime).Seconds()
			return result
		}
	}

	adj := g.BuildAdjacencyList()
	visited := make(map[string]bool)
	stack := []struct {
		node string
		path []string
		cost float64
	}{}

	stack = append(stack, struct {
		node string
		path []string
		cost float64
	}{start, []string{start}, 0})

	result.Steps = append(result.Steps, models.AlgorithmStep{
		CurrentNode:  start,
		VisitedNodes: []string{},
		Frontier:     []string{start},
		Path:         []string{start},
		Message:      fmt.Sprintf("Starting DFS from node %s", start),
	})

	for len(stack) > 0 {
		current := stack[len(stack)-1]
		stack = stack[:len(stack)-1]

		if visited[current.node] {
			continue
		}
		visited[current.node] = true

		if current.node == end {
			result.Path = current.path
			result.Cost = current.cost
			result.Hops = len(current.path) - 1
			result.Success = true
			result.Message = fmt.Sprintf("Found path from %s to %s with cost %.2f", start, end, current.cost)

			visitedList := make([]string, 0, len(visited))
			for k := range visited {
				visitedList = append(visitedList, k)
			}
			sort.Strings(visitedList)

			result.Steps = append(result.Steps, models.AlgorithmStep{
				CurrentNode:  current.node,
				VisitedNodes: visitedList,
				Frontier:     []string{},
				Path:         current.path,
				Message:      fmt.Sprintf("Found destination %s! Path: %v", end, current.path),
			})
			result.ExecutionTime = time.Since(startTime).Seconds()
			return result
		}

		neighbors := adj[current.node]
		var newFrontier []string

		for _, neighbor := range neighbors {
			if !visited[neighbor.Node] {
				newPath := append([]string{}, current.path...)
				newPath = append(newPath, neighbor.Node)
				stack = append(stack, struct {
					node string
					path []string
					cost float64
				}{neighbor.Node, newPath, current.cost + neighbor.Weight})
				newFrontier = append(newFrontier, neighbor.Node)
			}
		}

		stackList := make([]string, 0)
		for _, s := range stack {
			stackList = append(stackList, s.node)
		}

		visitedList := make([]string, 0, len(visited))
		for k := range visited {
			visitedList = append(visitedList, k)
		}
		sort.Strings(visitedList)

		result.Steps = append(result.Steps, models.AlgorithmStep{
			CurrentNode:  current.node,
			VisitedNodes: visitedList,
			Frontier:     stackList,
			Path:         current.path,
			Message:      fmt.Sprintf("Exploring %s (DFS stack), neighbors: %v", current.node, newFrontier),
		})
	}

	result.Message = fmt.Sprintf("No path found from %s to %s", start, end)
	result.ExecutionTime = time.Since(startTime).Seconds()
	return result
}

// Dijkstra - Single source shortest path with weights
func Dijkstra(g *models.Graph, start, end string) *models.AlgorithmResult {
	startTime := time.Now()
	result := &models.AlgorithmResult{
		Steps:   []models.AlgorithmStep{},
		Success: false,
	}

	if g.GetNode(start) == nil || g.GetNode(end) == nil {
		result.Message = "Invalid start or end node"
		result.ExecutionTime = time.Since(startTime).Seconds()
		return result
	}

	// Validate no negative weights for Dijkstra
	for _, edge := range g.Edges {
		if edge.Weight < 0 {
			result.Message = "Graph contains negative weight edges; Dijkstra supports only non-negative weights"
			result.ExecutionTime = time.Since(startTime).Seconds()
			return result
		}
	}

	adj := g.BuildAdjacencyList()
	distances := make(map[string]float64)
	previous := make(map[string]string)
	unvisited := make(map[string]bool)

	for _, node := range g.Nodes {
		distances[node.ID] = math.Inf(1)
		unvisited[node.ID] = true
	}
	distances[start] = 0

	result.Steps = append(result.Steps, models.AlgorithmStep{
		CurrentNode:  start,
		VisitedNodes: []string{},
		Frontier:     []string{start},
		Path:         []string{start},
		Message:      fmt.Sprintf("Dijkstra: Initialize distances, start at %s with distance 0", start),
	})

	for len(unvisited) > 0 {
		// Find unvisited node with minimum distance
		current := ""
		minDist := math.Inf(1)

		for node := range unvisited {
			if distances[node] < minDist {
				minDist = distances[node]
				current = node
			}
		}

		if math.IsInf(minDist, 1) {
			break
		}

		delete(unvisited, current)

		if current == end {
			// Reconstruct path
			path := []string{}
			for node := current; node != ""; node = previous[node] {
				path = append([]string{node}, path...)
			}

			visitedList := make([]string, 0, len(g.Nodes)-len(unvisited))
			for _, node := range g.Nodes {
				if !unvisited[node.ID] {
					visitedList = append(visitedList, node.ID)
				}
			}
			sort.Strings(visitedList)

			result.Path = path
			result.Cost = distances[end]
			result.Hops = len(path) - 1
			result.Success = true
			result.Message = fmt.Sprintf("Dijkstra complete! Path: %v, Cost: %.2f", path, distances[end])

			result.Steps = append(result.Steps, models.AlgorithmStep{
				CurrentNode:  current,
				VisitedNodes: visitedList,
				Frontier:     []string{},
				Path:         path,
				Message:      fmt.Sprintf("Reached destination %s! Total cost: %.2f", end, distances[end]),
			})

			result.ExecutionTime = time.Since(startTime).Seconds()
			return result
		}

		neighbors := adj[current]
		for _, neighbor := range neighbors {
			if unvisited[neighbor.Node] {
				alt := distances[current] + neighbor.Weight
				if alt < distances[neighbor.Node] {
					distances[neighbor.Node] = alt
					previous[neighbor.Node] = current

					unvisitedList := make([]string, 0, len(unvisited))
					for k := range unvisited {
						unvisitedList = append(unvisitedList, k)
					}
					sort.Strings(unvisitedList)

					result.Steps = append(result.Steps, models.AlgorithmStep{
						CurrentNode:  current,
						VisitedNodes: []string{},
						Frontier:     unvisitedList,
						Path:         []string{},
						Message:      fmt.Sprintf("Updated distance to %s: %.2f (via %s)", neighbor.Node, alt, current),
					})
				}
			}
		}
	}

	result.Message = fmt.Sprintf("No path found from %s to %s", start, end)
	result.ExecutionTime = time.Since(startTime).Seconds()
	return result
}

// AStar - Heuristic-based shortest path
func AStar(g *models.Graph, start, end string) *models.AlgorithmResult {
	startTime := time.Now()
	result := &models.AlgorithmResult{
		Steps:   []models.AlgorithmStep{},
		Success: false,
	}

	if g.GetNode(start) == nil || g.GetNode(end) == nil {
		result.Message = "Invalid start or end node"
		result.ExecutionTime = time.Since(startTime).Seconds()
		return result
	}

	// Validate no negative weights for A*
	for _, edge := range g.Edges {
		if edge.Weight < 0 {
			result.Message = "Graph contains negative weight edges; A* supports only non-negative weights"
			result.ExecutionTime = time.Since(startTime).Seconds()
			return result
		}
	}

	adj := g.BuildAdjacencyList()
	gScore := make(map[string]float64)
	fScore := make(map[string]float64)
	previous := make(map[string]string)
	openSet := make(map[string]bool)
	closedSet := make(map[string]bool)

	for _, node := range g.Nodes {
		gScore[node.ID] = math.Inf(1)
		fScore[node.ID] = math.Inf(1)
	}

	gScore[start] = 0
	heuristic := g.EuclideanDistance(start, end)
	fScore[start] = heuristic
	openSet[start] = true

	result.Steps = append(result.Steps, models.AlgorithmStep{
		CurrentNode:  start,
		VisitedNodes: []string{},
		Frontier:     []string{start},
		Path:         []string{start},
		Message:      fmt.Sprintf("A*: Start at %s, h(heuristic)=%.2f", start, heuristic),
	})

	for len(openSet) > 0 {
		// Find node in openSet with minimum fScore
		current := ""
		minF := math.Inf(1)

		for node := range openSet {
			if fScore[node] < minF {
				minF = fScore[node]
				current = node
			}
		}

		if current == end {
			// Reconstruct path
			path := []string{}
			for node := current; node != ""; node = previous[node] {
				path = append([]string{node}, path...)
			}

			closedList := make([]string, 0, len(closedSet))
			for k := range closedSet {
				closedList = append(closedList, k)
			}
			sort.Strings(closedList)

			result.Path = path
			result.Cost = gScore[end]
			result.Hops = len(path) - 1
			result.Success = true
			result.Message = fmt.Sprintf("A* complete! Path: %v, Cost: %.2f", path, gScore[end])

			result.Steps = append(result.Steps, models.AlgorithmStep{
				CurrentNode:  current,
				VisitedNodes: closedList,
				Frontier:     []string{},
				Path:         path,
				Message:      fmt.Sprintf("A* Complete! Path found with g(cost)=%.2f", gScore[end]),
			})

			result.ExecutionTime = time.Since(startTime).Seconds()
			return result
		}

		delete(openSet, current)
		closedSet[current] = true

		neighbors := adj[current]
		for _, neighbor := range neighbors {
			if closedSet[neighbor.Node] {
				continue
			}

			tentativeG := gScore[current] + neighbor.Weight
			if tentativeG < gScore[neighbor.Node] {
				previous[neighbor.Node] = current
				gScore[neighbor.Node] = tentativeG
				h := g.EuclideanDistance(neighbor.Node, end)
				fScore[neighbor.Node] = tentativeG + h

				if !openSet[neighbor.Node] {
					openSet[neighbor.Node] = true
				}

				openList := make([]string, 0, len(openSet))
				for k := range openSet {
					openList = append(openList, k)
				}
				sort.Strings(openList)

				closedList := make([]string, 0, len(closedSet))
				for k := range closedSet {
					closedList = append(closedList, k)
				}
				sort.Strings(closedList)

				result.Steps = append(result.Steps, models.AlgorithmStep{
					CurrentNode:  current,
					VisitedNodes: closedList,
					Frontier:     openList,
					Path:         []string{},
					Message:      fmt.Sprintf("A*: %s → g=%.2f, h=%.2f, f=%.2f", neighbor.Node, tentativeG, h, fScore[neighbor.Node]),
				})
			}
		}
	}

	result.Message = fmt.Sprintf("No path found from %s to %s", start, end)
	result.ExecutionTime = time.Since(startTime).Seconds()
	return result
}

// BellmanFord - Handles negative weights
func BellmanFord(g *models.Graph, start, end string) *models.AlgorithmResult {
	startTime := time.Now()
	result := &models.AlgorithmResult{
		Steps:   []models.AlgorithmStep{},
		Success: false,
	}

	if g.GetNode(start) == nil || g.GetNode(end) == nil {
		result.Message = "Invalid start or end node"
		result.ExecutionTime = time.Since(startTime).Seconds()
		return result
	}

	distances := make(map[string]float64)
	previous := make(map[string]string)

	for _, node := range g.Nodes {
		distances[node.ID] = math.Inf(1)
	}
	distances[start] = 0

	result.Steps = append(result.Steps, models.AlgorithmStep{
		CurrentNode:  start,
		VisitedNodes: []string{},
		Frontier:     []string{start},
		Path:         []string{start},
		Message:      fmt.Sprintf("Bellman-Ford: Initialize, %d iterations needed", len(g.Nodes)-1),
	})

	// Relax edges V-1 times
	for i := 0; i < len(g.Nodes)-1; i++ {
		updated := false

		for _, edge := range g.Edges {
			weight := edge.Weight
			if weight == 0 {
				weight = 1
			}

			distU := distances[edge.From]
			distV := distances[edge.To]

			if !math.IsInf(distU, 1) && distU+weight < distV {
				distances[edge.To] = distU + weight
				previous[edge.To] = edge.From
				updated = true

				result.Steps = append(result.Steps, models.AlgorithmStep{
					CurrentNode:  edge.From,
					VisitedNodes: []string{},
					Frontier:     []string{},
					Path:         []string{},
					Message:      fmt.Sprintf("Iteration %d: Relaxed edge %s→%s, new distance: %.2f", i+1, edge.From, edge.To, distU+weight),
				})
			}
		}

		if !updated {
			break
		}
	}

	// Build path
	path := []string{}
	for node := end; node != ""; node = previous[node] {
		path = append([]string{node}, path...)
	}

	if len(path) > 0 && path[0] == start {
		result.Path = path
		result.Cost = distances[end]
		result.Hops = len(path) - 1
		result.Success = true
		result.Message = fmt.Sprintf("Bellman-Ford complete! Path: %v, Cost: %.2f", path, distances[end])

		result.Steps = append(result.Steps, models.AlgorithmStep{
			CurrentNode:  end,
			VisitedNodes: []string{},
			Frontier:     []string{},
			Path:         path,
			Message:      fmt.Sprintf("Bellman-Ford Complete! Path: %v, Cost: %.2f", path, distances[end]),
		})
	} else {
		result.Message = fmt.Sprintf("No path found from %s to %s", start, end)
	}

	result.ExecutionTime = time.Since(startTime).Seconds()
	return result
}

// FloydWarshall - All pairs shortest paths
func FloydWarshall(g *models.Graph) map[string]map[string]float64 {
	nodeIDs := make([]string, len(g.Nodes))
	for i, node := range g.Nodes {
		nodeIDs[i] = node.ID
	}

	dist := make(map[string]map[string]float64)
	for _, i := range nodeIDs {
		dist[i] = make(map[string]float64)
		for _, j := range nodeIDs {
			if i == j {
				dist[i][j] = 0
			} else {
				dist[i][j] = math.Inf(1)
			}
		}
	}

	for _, edge := range g.Edges {
		weight := edge.Weight
		if weight == 0 {
			weight = 1
		}
		dist[edge.From][edge.To] = weight
	}

	// Floyd-Warshall main loop
	for _, k := range nodeIDs {
		for _, i := range nodeIDs {
			for _, j := range nodeIDs {
				if dist[i][k]+dist[k][j] < dist[i][j] {
					dist[i][j] = dist[i][k] + dist[k][j]
				}
			}
		}
	}

	return dist
}

// FindAllPaths - Find all possible paths between two nodes
func FindAllPaths(g *models.Graph, start, end string) *models.AlgorithmResult {
	startTime := time.Now()
	result := &models.AlgorithmResult{
		AllPaths: []models.PathResult{},
		Success:  false,
		Steps:    []models.AlgorithmStep{},
	}

	if g.GetNode(start) == nil || g.GetNode(end) == nil {
		result.Message = "Invalid start or end node"
		result.ExecutionTime = time.Since(startTime).Seconds()
		return result
	}

	adj := g.BuildAdjacencyList()
	var allPaths []models.PathResult

	var dfsAllPaths func(current, target string, visited map[string]bool, path []string, cost float64)
	dfsAllPaths = func(current, target string, visited map[string]bool, path []string, cost float64) {
		if current == target {
			allPaths = append(allPaths, models.PathResult{
				Path: append([]string{}, path...),
				Cost: cost,
				Hops: len(path) - 1,
			})
			return
		}

		visited[current] = true
		neighbors := adj[current]

		for _, neighbor := range neighbors {
			if !visited[neighbor.Node] {
				dfsAllPaths(neighbor.Node, target, visited, append(path, neighbor.Node), cost+neighbor.Weight)
			}
		}

		delete(visited, current)
	}

	dfsAllPaths(start, end, make(map[string]bool), []string{start}, 0)

	// Sort by cost (best first)
	sort.Slice(allPaths, func(i, j int) bool {
		return allPaths[i].Cost < allPaths[j].Cost
	})

	result.AllPaths = allPaths
	if len(allPaths) > 0 {
		result.BestPath = &allPaths[0]
		result.Path = allPaths[0].Path
		result.Cost = allPaths[0].Cost
		result.Hops = allPaths[0].Hops
		result.Success = true
		result.Message = fmt.Sprintf("Found %d paths, best path has cost %.2f", len(allPaths), allPaths[0].Cost)
	} else {
		result.Message = fmt.Sprintf("No paths found from %s to %s", start, end)
	}

	result.ExecutionTime = time.Since(startTime).Seconds()
	return result
}

// PriorityQueue for Dijkstra variant operations
type PriorityQueue struct {
	items []PQItem
}

type PQItem struct {
	node  string
	value float64
	index int
}

func (pq PriorityQueue) Len() int           { return len(pq.items) }
func (pq PriorityQueue) Less(i, j int) bool { return pq.items[i].value < pq.items[j].value }
func (pq PriorityQueue) Swap(i, j int) {
	pq.items[i], pq.items[j] = pq.items[j], pq.items[i]
	pq.items[i].index = i
	pq.items[j].index = j
}

func (pq *PriorityQueue) Push(x interface{}) {
	n := len(pq.items)
	item := x.(PQItem)
	item.index = n
	pq.items = append(pq.items, item)
}

func (pq *PriorityQueue) Pop() interface{} {
	old := pq.items
	n := len(old)
	item := old[n-1]
	pq.items = old[0 : n-1]
	return item
}
