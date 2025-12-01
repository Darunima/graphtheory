package models

import (
	"fmt"
	"math"
)

// GraphNode represents a node in the graph
type GraphNode struct {
	ID    string  `json:"id" binding:"required"`
	X     float64 `json:"x" binding:"required"`
	Y     float64 `json:"y" binding:"required"`
	Label string  `json:"label" binding:"required"`
}

// GraphEdge represents an edge in the graph
type GraphEdge struct {
	From   string  `json:"from" binding:"required"`
	To     string  `json:"to" binding:"required"`
	Weight float64 `json:"weight"`
}

// Graph represents the entire graph structure
type Graph struct {
	Nodes []GraphNode `json:"nodes" binding:"required"`
	Edges []GraphEdge `json:"edges" binding:"required"`
}

// AlgorithmStep represents a single step in algorithm execution
type AlgorithmStep struct {
	CurrentNode  string   `json:"currentNode"`
	VisitedNodes []string `json:"visitedNodes"`
	Frontier     []string `json:"frontier"`
	Path         []string `json:"path"`
	Message      string   `json:"message"`
}

// AlgorithmResult represents the result of running an algorithm
type AlgorithmResult struct {
	Path           []string          `json:"path"`
	Cost           float64           `json:"cost"`
	Hops           int               `json:"hops"`
	Steps          []AlgorithmStep   `json:"steps"`
	AllPaths       []PathResult      `json:"allPaths,omitempty"`
	BestPath       *PathResult       `json:"bestPath,omitempty"`
	GraphAnalysis  *GraphAnalysis    `json:"graphAnalysis,omitempty"`
	Message        string            `json:"message"`
	Success        bool              `json:"success"`
	ExecutionTime  float64           `json:"executionTime"`
}

// PathResult represents a single path result
type PathResult struct {
	Path []string `json:"path"`
	Cost float64  `json:"cost"`
	Hops int      `json:"hops"`
}

// NodeAnalysis represents analysis for a single node
type NodeAnalysis struct {
	NodeID             string   `json:"nodeId"`
	Neighbors          []string `json:"neighbors"`
	Degree             int      `json:"degree"`
	InDegree           int      `json:"inDegree"`
	OutDegree          int      `json:"outDegree"`
	PossiblePathsCount int      `json:"possiblePathsCount"`
}

// GraphAnalysis represents overall graph analysis
type GraphAnalysis struct {
	TotalNodes       int             `json:"totalNodes"`
	TotalEdges       int             `json:"totalEdges"`
	IsConnected      bool            `json:"isConnected"`
	IsDAG            bool            `json:"isDAG"`
	IsBipartite      bool            `json:"isBipartite"`
	IsCyclic         bool            `json:"isCyclic"`
	NumberOfCycles   int             `json:"numberOfCycles"`
	AverageDegree    float64         `json:"averageDegree"`
	NodeAnalyses     []NodeAnalysis  `json:"nodeAnalyses"`
	ConnectedComponents [][]string   `json:"connectedComponents"`
	Diameter         int             `json:"diameter"`
	Density          float64         `json:"density"`
}

 // ValidateGraph validates graph structure for proper graph theory rules
func (g *Graph) ValidateGraph() error {
	if len(g.Nodes) == 0 {
		return fmt.Errorf("graph must contain at least one node")
	}

	nodeIDs := make(map[string]bool)
	for _, node := range g.Nodes {
		if node.ID == "" {
			return fmt.Errorf("node ID cannot be empty")
		}
		if node.Label == "" {
			return fmt.Errorf("node label cannot be empty")
		}
		if nodeIDs[node.ID] {
			return fmt.Errorf("duplicate node ID: %s", node.ID)
		}
		nodeIDs[node.ID] = true
	}

	// Validate edges
	for _, edge := range g.Edges {
		if edge.From == "" || edge.To == "" {
			return fmt.Errorf("edge nodes cannot be empty")
		}
		if !nodeIDs[edge.From] {
			return fmt.Errorf("edge references non-existent node: %s", edge.From)
		}
		if !nodeIDs[edge.To] {
			return fmt.Errorf("edge references non-existent node: %s", edge.To)
		}
		if edge.From == edge.To {
			// Self-loop allowed in graph theory
			// return fmt.Errorf("self-loops are not allowed")
		}
		if edge.Weight < 0 {
			return fmt.Errorf("edge weights must be non-negative (or allow negative for specific algorithms)")
		}
	}

	return nil
}

// BuildAdjacencyList creates an adjacency list representation (treats as undirected)
func (g *Graph) BuildAdjacencyList() map[string][]EdgeInfo {
	adj := make(map[string][]EdgeInfo)

	// Initialize all nodes
	for _, node := range g.Nodes {
		adj[node.ID] = []EdgeInfo{}
	}

	// Add edges (bidirectional for undirected graph)
	for _, edge := range g.Edges {
		weight := edge.Weight
		if weight == 0 {
			weight = 1
		}
		// Add forward edge
		adj[edge.From] = append(adj[edge.From], EdgeInfo{Node: edge.To, Weight: weight})
		// Add reverse edge (undirected)
		adj[edge.To] = append(adj[edge.To], EdgeInfo{Node: edge.From, Weight: weight})
	}

	return adj
}

// BuildDirectedAdjacencyList creates an adjacency list for directed graphs
func (g *Graph) BuildDirectedAdjacencyList() map[string][]EdgeInfo {
	adj := make(map[string][]EdgeInfo)

	// Initialize all nodes
	for _, node := range g.Nodes {
		adj[node.ID] = []EdgeInfo{}
	}

	// Add directed edges
	for _, edge := range g.Edges {
		weight := edge.Weight
		if weight == 0 {
			weight = 1
		}
		adj[edge.From] = append(adj[edge.From], EdgeInfo{Node: edge.To, Weight: weight})
	}

	return adj
}

// EdgeInfo holds information about a neighbor node
type EdgeInfo struct {
	Node   string
	Weight float64
}

// GetNode returns a node by ID
func (g *Graph) GetNode(id string) *GraphNode {
	for i := range g.Nodes {
		if g.Nodes[i].ID == id {
			return &g.Nodes[i]
		}
	}
	return nil
}

// EuclideanDistance calculates the Euclidean distance between two nodes
func (g *Graph) EuclideanDistance(fromID, toID string) float64 {
	from := g.GetNode(fromID)
	to := g.GetNode(toID)

	if from == nil || to == nil {
		return 0
	}

	dx := to.X - from.X
	dy := to.Y - from.Y
	return math.Sqrt(dx*dx + dy*dy)
}

// GraphValidator ensures graph theory constraints
type GraphValidator struct {
	MaxNodes  int
	MaxEdges  int
	AllowSelfLoops bool
}

var DefaultValidator *GraphValidator

// InitGraphValidator initializes the default graph validator
func InitGraphValidator() {
	DefaultValidator = &GraphValidator{
		MaxNodes:  1000,
		MaxEdges:  10000,
		AllowSelfLoops: true,
	}
}

// Validate validates a graph against the constraints
func (v *GraphValidator) Validate(g *Graph) error {
	if len(g.Nodes) > v.MaxNodes {
		return fmt.Errorf("graph exceeds maximum nodes (%d)", v.MaxNodes)
	}
	if len(g.Edges) > v.MaxEdges {
		return fmt.Errorf("graph exceeds maximum edges (%d)", v.MaxEdges)
	}
	
	if !v.AllowSelfLoops {
		for _, edge := range g.Edges {
			if edge.From == edge.To {
				return fmt.Errorf("self-loops are not allowed")
			}
		}
	}

	return g.ValidateGraph()
}
