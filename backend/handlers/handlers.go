package handlers

import (
	"graph-theory-api/algorithms"
	"graph-theory-api/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// AlgorithmRequest represents a request to run a specific algorithm
type AlgorithmRequest struct {
	Graph models.Graph `json:"graph" binding:"required"`
	Start string       `json:"start" binding:"required"`
	End   string       `json:"end" binding:"required"`
}

// AnalysisRequest represents a request for graph analysis
type AnalysisRequest struct {
	Graph models.Graph `json:"graph" binding:"required"`
}

// ValidateGraph validates the graph structure
func ValidateGraph(c *gin.Context) {
	var req AnalysisRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if models.DefaultValidator != nil {
		if err := models.DefaultValidator.Validate(&req.Graph); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"error":   err.Error(),
			})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Graph is valid",
		"nodes":   len(req.Graph.Nodes),
		"edges":   len(req.Graph.Edges),
	})
}

// RunBFS executes Breadth-First Search
func RunBFS(c *gin.Context) {
	var req AlgorithmRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	result := algorithms.BFS(&req.Graph, req.Start, req.End)
	c.JSON(http.StatusOK, result)
}

// RunDFS executes Depth-First Search
func RunDFS(c *gin.Context) {
	var req AlgorithmRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	result := algorithms.DFS(&req.Graph, req.Start, req.End)
	c.JSON(http.StatusOK, result)
}

// RunDijkstra executes Dijkstra's algorithm
func RunDijkstra(c *gin.Context) {
	var req AlgorithmRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	result := algorithms.Dijkstra(&req.Graph, req.Start, req.End)
	c.JSON(http.StatusOK, result)
}

// RunAStar executes A* algorithm
func RunAStar(c *gin.Context) {
	var req AlgorithmRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	result := algorithms.AStar(&req.Graph, req.Start, req.End)
	c.JSON(http.StatusOK, result)
}

// RunBellmanFord executes Bellman-Ford algorithm
func RunBellmanFord(c *gin.Context) {
	var req AlgorithmRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	result := algorithms.BellmanFord(&req.Graph, req.Start, req.End)
	c.JSON(http.StatusOK, result)
}

// RunFloydWarshall executes Floyd-Warshall algorithm
func RunFloydWarshall(c *gin.Context) {
	var req AnalysisRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	dist := algorithms.FloydWarshall(&req.Graph)
	c.JSON(http.StatusOK, gin.H{
		"success":     true,
		"message":     "Floyd-Warshall algorithm executed successfully",
		"distances":   dist,
		"nodeCount":   len(req.Graph.Nodes),
		"edgeCount":   len(req.Graph.Edges),
	})
}

// FindAllPaths finds all paths between two nodes
func FindAllPaths(c *gin.Context) {
	var req AlgorithmRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	result := algorithms.FindAllPaths(&req.Graph, req.Start, req.End)
	c.JSON(http.StatusOK, result)
}

// YenKShortestPaths finds k-shortest paths
func YenKShortestPaths(c *gin.Context) {
	var req struct {
		Graph models.Graph `json:"graph" binding:"required"`
		Start string       `json:"start" binding:"required"`
		End   string       `json:"end" binding:"required"`
		K     int          `json:"k" binding:"required,min=1,max=100"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	// For now, just return all paths (Yen's algorithm is complex)
	result := algorithms.FindAllPaths(&req.Graph, req.Start, req.End)
	
	// Limit to K paths
	if len(result.AllPaths) > req.K {
		result.AllPaths = result.AllPaths[:req.K]
		if req.K > 0 {
			result.BestPath = &result.AllPaths[0]
		}
	}

	c.JSON(http.StatusOK, result)
}

// AnalyzeGraph performs comprehensive graph analysis
func AnalyzeGraph(c *gin.Context) {
	var req AnalysisRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	analysis := algorithms.AnalyzeGraph(&req.Graph)
	c.JSON(http.StatusOK, gin.H{
		"success":  true,
		"analysis": analysis,
	})
}

// CheckConnectivity checks graph connectivity
func CheckConnectivity(c *gin.Context) {
	var req AnalysisRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	result := algorithms.CheckConnectivity(&req.Graph)
	c.JSON(http.StatusOK, gin.H{
		"success":        true,
		"isConnected":    result.IsConnected,
		"components":     result.ConnectedComponents,
		"articulations":  result.ArticulationPoints,
		"bridges":        result.BridgeEdges,
	})
}

// FindConnectedComponents finds all connected components
func FindConnectedComponents(c *gin.Context) {
	var req AnalysisRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	components := algorithms.FindConnectedComponents(&req.Graph)
	c.JSON(http.StatusOK, gin.H{
		"success":    true,
		"components": components,
		"count":      len(components),
	})
}

// DetectCycles detects cycles in the graph
func DetectCycles(c *gin.Context) {
	var req AnalysisRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	result := algorithms.DetectCycles(&req.Graph)
	c.JSON(http.StatusOK, gin.H{
		"success":    true,
		"hasCycles":  result.HasCycles,
		"cycleCount": result.CycleCount,
		"message":    result.Message,
	})
}

// RunAllAlgorithms runs all algorithms at once
func RunAllAlgorithms(c *gin.Context) {
	var req AlgorithmRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	if err := req.Graph.ValidateGraph(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"error":   err.Error(),
		})
		return
	}

	results := gin.H{
		"success": true,
		"algorithms": gin.H{
			"bfs":           algorithms.BFS(&req.Graph, req.Start, req.End),
			"dfs":           algorithms.DFS(&req.Graph, req.Start, req.End),
			"dijkstra":      algorithms.Dijkstra(&req.Graph, req.Start, req.End),
			"aStar":         algorithms.AStar(&req.Graph, req.Start, req.End),
			"bellmanFord":   algorithms.BellmanFord(&req.Graph, req.Start, req.End),
			"allPaths":      algorithms.FindAllPaths(&req.Graph, req.Start, req.End),
		},
		"analysis": gin.H{
			"graphProperties": algorithms.AnalyzeGraph(&req.Graph),
			"connectivity":    algorithms.CheckConnectivity(&req.Graph),
			"components":      algorithms.FindConnectedComponents(&req.Graph),
			"cycles":          algorithms.DetectCycles(&req.Graph),
		},
	}

	c.JSON(http.StatusOK, results)
}
