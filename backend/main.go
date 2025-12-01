package main

import (
	"graph-theory-api/handlers"
	"graph-theory-api/models"
	"log"
	"os"

	"github.com/gin-gonic/gin"
)

func main() {
	// Set log output
	log.SetOutput(os.Stdout)

	// Initialize Gin router
	router := gin.New()

	// Middleware
	router.Use(gin.Logger())
	router.Use(gin.Recovery())
	router.Use(CORSMiddleware())

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "ok",
			"service": "Graph Theory API",
		})
	})

	// Graph validation endpoint
	router.POST("/api/validate-graph", handlers.ValidateGraph)

	// Algorithm endpoints
	router.POST("/api/algorithms/bfs", handlers.RunBFS)
	router.POST("/api/algorithms/dfs", handlers.RunDFS)
	router.POST("/api/algorithms/dijkstra", handlers.RunDijkstra)
	router.POST("/api/algorithms/astar", handlers.RunAStar)
	router.POST("/api/algorithms/bellman-ford", handlers.RunBellmanFord)
	router.POST("/api/algorithms/floyd-warshall", handlers.RunFloydWarshall)
	router.POST("/api/algorithms/all-paths", handlers.FindAllPaths)
	router.POST("/api/algorithms/yen-k-shortest", handlers.YenKShortestPaths)

	// Graph analysis endpoints
	router.POST("/api/analysis/graph-properties", handlers.AnalyzeGraph)
	router.POST("/api/analysis/connectivity", handlers.CheckConnectivity)
	router.POST("/api/analysis/components", handlers.FindConnectedComponents)
	router.POST("/api/analysis/cycles", handlers.DetectCycles)

	// Batch operations
	router.POST("/api/batch/run-all-algorithms", handlers.RunAllAlgorithms)

	// Initialize models (ensures proper graph structure validation)
	log.Println("Initializing Graph Theory API...")
	models.InitGraphValidator()

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Starting Graph Theory API server on :%s\n", port)
	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v\n", err)
	}
}

// CORSMiddleware allows cross-origin requests
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}
