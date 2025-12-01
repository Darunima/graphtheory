import { useState, useEffect } from "react";
import { UploadArea } from "@/components/UploadArea";
import { GraphCanvas } from "@/components/GraphCanvas";
import { ControlPanel } from "@/components/ControlPanel";
import { ResultsPanel } from "@/components/ResultsPanel";
import { Graph, GraphNode, GraphEdge, AlgorithmResult } from "@/types/graph";
import { bfs, dfs, dijkstra, aStar, bellmanFord } from "@/algorithms/pathfinding";
import { findAllPaths, floydWarshall, reconstructPath, yenKShortestPaths } from "@/algorithms/allPaths";
import { analyzeGraph } from "@/utils/graphAnalysis";
import { GraphTheoryAPI } from "@/services/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

const Index = () => {
  const [graph, setGraph] = useState<Graph>({ nodes: [], edges: [] });
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>("");
  const [sourceNode, setSourceNode] = useState<string>("");
  const [destNode, setDestNode] = useState<string>("");
  const [result, setResult] = useState<AlgorithmResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string>("");
  const [useBackend, setUseBackend] = useState(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "connected" | "disconnected">("checking");

  // Check backend connection on mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        await GraphTheoryAPI.healthCheck();
        setBackendStatus("connected");
        setUseBackend(true);
        toast.success("Backend API connected");
      } catch (error) {
        setBackendStatus("disconnected");
        setUseBackend(false);
        console.log("Backend not available, using local algorithms");
      }
    };

    checkBackend();
  }, []);

  const handleImageUpload = async (file: File) => {
    const imageUrl = URL.createObjectURL(file);
    setUploadedImage(imageUrl);
    setGraph({ nodes: [], edges: [] });
    setSourceNode("");
    setDestNode("");
    setResult(null);
  };

  const handleNodeAdd = (node: GraphNode) => {
    setGraph((prev) => ({
      ...prev,
      nodes: [...prev.nodes, node],
    }));
  };

  const handleEdgeAdd = (edge: GraphEdge) => {
    setGraph((prev) => ({
      ...prev,
      edges: [...prev.edges, edge],
    }));
  };

  const handleNodeDelete = (nodeId: string) => {
    setGraph((prev) => ({
      nodes: prev.nodes.filter((n) => n.id !== nodeId),
      edges: prev.edges.filter((e) => e.from !== nodeId && e.to !== nodeId),
    }));
  };

  const handleEdgeDelete = (from: string, to: string) => {
    setGraph((prev) => ({
      ...prev,
      edges: prev.edges.filter((e) => !(e.from === from && e.to === to)),
    }));
  };

  const runBackendAlgorithm = async (algorithmName: string): Promise<AlgorithmResult | null> => {
    try {
      let result;

      switch (algorithmName) {
        case "bfs":
          result = await GraphTheoryAPI.runBFS(graph, sourceNode, destNode);
          break;
        case "dfs":
          result = await GraphTheoryAPI.runDFS(graph, sourceNode, destNode);
          break;
        case "dijkstra":
          result = await GraphTheoryAPI.runDijkstra(graph, sourceNode, destNode);
          break;
        case "astar":
          result = await GraphTheoryAPI.runAStar(graph, sourceNode, destNode);
          break;
        case "bellman-ford":
          result = await GraphTheoryAPI.runBellmanFord(graph, sourceNode, destNode);
          break;
        case "all-paths":
          result = await GraphTheoryAPI.findAllPaths(graph, sourceNode, destNode);
          break;
        case "yen-k-shortest":
          result = await GraphTheoryAPI.yenKShortestPaths(graph, sourceNode, destNode, 5);
          break;
        case "floyd-warshall":
          const res = await GraphTheoryAPI.runFloydWarshall(graph);
          return res as unknown as AlgorithmResult;
        default:
          return null;
      }

      return result as AlgorithmResult;
    } catch (error) {
      console.error("Backend algorithm error:", error);
      throw error;
    }
  };

  const handleRunAlgorithm = async () => {
    if (!selectedAlgorithm) {
      toast.error("Please select an algorithm");
      return;
    }

    if (graph.nodes.length === 0) {
      toast.error("Please add nodes to the graph");
      return;
    }

    const requiresSourceDest = !["floyd-warshall"].includes(selectedAlgorithm);
    if (requiresSourceDest && (!sourceNode || !destNode)) {
      toast.error("Please select source and destination nodes");
      return;
    }

    const weightedAlgos = ["dijkstra", "astar", "bellman-ford", "yen-k-shortest"];
    if (weightedAlgos.includes(selectedAlgorithm)) {
      const hasWeights = graph.edges.some(e => e.weight !== undefined && e.weight !== 1);
      if (!hasWeights) {
        toast.error("Please add edge weights for this algorithm");
        return;
      }
    }

    setIsRunning(true);

    try {
      const graphAnalysis = analyzeGraph(graph);
      let algorithmResult: AlgorithmResult;

      // Try backend first if available
      if (useBackend && backendStatus === "connected") {
        try {
          algorithmResult = await runBackendAlgorithm(selectedAlgorithm);
          if (algorithmResult && !algorithmResult.graphAnalysis) {
            algorithmResult.graphAnalysis = graphAnalysis;
          }
          toast.success("Algorithm executed on backend!");
          setResult(algorithmResult);
          setIsRunning(false);
          return;
        } catch (backendError) {
          console.warn("Backend failed, falling back to local:", backendError);
          toast.info("Backend unavailable, using local algorithms");
          setBackendStatus("disconnected");
        }
      }

      // Fallback to local algorithms
      switch (selectedAlgorithm) {
        case "bfs":
          algorithmResult = { ...bfs(graph, sourceNode, destNode), graphAnalysis };
          break;
        case "dfs":
          algorithmResult = { ...dfs(graph, sourceNode, destNode), graphAnalysis };
          break;
        case "dijkstra":
          algorithmResult = { ...dijkstra(graph, sourceNode, destNode), graphAnalysis };
          break;
        case "astar":
          algorithmResult = { ...aStar(graph, sourceNode, destNode), graphAnalysis };
          break;
        case "bellman-ford":
          algorithmResult = { ...bellmanFord(graph, sourceNode, destNode), graphAnalysis };
          break;
        case "all-paths":
          const allPaths = findAllPaths(graph, sourceNode, destNode);
          if (allPaths.length === 0) {
            toast.error("No paths found between source and destination");
            algorithmResult = { path: [], cost: Infinity, hops: 0, steps: [], allPaths: [] };
          } else {
            const best = allPaths[0];
            algorithmResult = {
              path: best.path,
              cost: best.cost,
              hops: best.hops,
              steps: [{
                currentNode: sourceNode,
                visitedNodes: [],
                frontier: [],
                path: best.path,
                message: `Found ${allPaths.length} possible paths. Showing best path with cost ${best.cost.toFixed(2)}`
              }],
              allPaths: allPaths,
              bestPath: best,
              graphAnalysis
            };
          }
          break;
        case "floyd-warshall":
          const floydResult = floydWarshall(graph);
          const allPairs = [];
          graph.nodes.forEach(nodeI => {
            graph.nodes.forEach(nodeJ => {
              if (nodeI.id !== nodeJ.id) {
                const pathResult = reconstructPath(floydResult, nodeI.id, nodeJ.id);
                if (pathResult) {
                  allPairs.push(pathResult);
                }
              }
            });
          });
          algorithmResult = {
            path: [],
            cost: 0,
            hops: 0,
            steps: [{
              currentNode: "",
              visitedNodes: [],
              frontier: [],
              path: [],
              message: `Floyd-Warshall computed all ${allPairs.length} shortest paths between node pairs`
            }],
            allPaths: allPairs,
            graphAnalysis
          };
          break;
        case "yen-k-shortest":
          const kPaths = yenKShortestPaths(
            graph,
            sourceNode,
            destNode,
            5,
            (g, s, e) => {
              const result = dijkstra(g, s, e);
              return result.path.length > 0 ? result : null;
            }
          );
          if (kPaths.length === 0) {
            toast.error("No paths found");
            algorithmResult = { path: [], cost: Infinity, hops: 0, steps: [], allPaths: [] };
          } else {
            const best = kPaths[0];
            algorithmResult = {
              path: best.path,
              cost: best.cost,
              hops: best.hops,
              steps: [{
                currentNode: sourceNode,
                visitedNodes: [],
                frontier: [],
                path: best.path,
                message: `Yen's algorithm found ${kPaths.length} shortest paths`
              }],
              allPaths: kPaths,
              bestPath: best,
              graphAnalysis
            };
          }
          break;
        default:
          toast.error("Algorithm not implemented");
          setIsRunning(false);
          return;
      }

      if (algorithmResult.path.length === 0 && !algorithmResult.allPaths?.length) {
        toast.error("No path found between the selected nodes");
      } else {
        toast.success("Algorithm completed successfully!");
      }

      setResult(algorithmResult);
    } catch (error) {
      console.error("Algorithm error:", error);
      toast.error("An error occurred while running the algorithm");
    }

    setIsRunning(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold gradient-text">NetworkSense</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${backendStatus === "connected" ? "bg-green-500" : backendStatus === "checking" ? "bg-yellow-500" : "bg-red-500"}`} />
                <span className="text-xs text-muted-foreground">
                  {backendStatus === "connected" ? "Backend Connected" : backendStatus === "checking" ? "Checking..." : "Offline Mode"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Visualize & analyze graph algorithms
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Panel - Upload & Controls */}
          <div className="lg:col-span-3 space-y-6 animate-slide-in">
            <UploadArea onImageUpload={handleImageUpload} />
            <ControlPanel
              graph={graph}
              selectedAlgorithm={selectedAlgorithm}
              onAlgorithmChange={setSelectedAlgorithm}
              sourceNode={sourceNode}
              onSourceChange={setSourceNode}
              destNode={destNode}
              onDestChange={setDestNode}
              onRun={handleRunAlgorithm}
              isRunning={isRunning}
            />
          </div>

          {/* Center - Graph Canvas */}
          <div className="lg:col-span-6 animate-scale-in">
            <GraphCanvas
              graph={graph}
              onNodeAdd={handleNodeAdd}
              onEdgeAdd={handleEdgeAdd}
              onNodeDelete={handleNodeDelete}
              onEdgeDelete={handleEdgeDelete}
              result={result}
              uploadedImage={uploadedImage}
            />
          </div>

          {/* Right Panel - Results */}
          <div className="lg:col-span-3 animate-slide-in" style={{ animationDelay: "0.1s" }}>
            <ResultsPanel
              result={result}
              algorithm={selectedAlgorithm}
              sourceNode={sourceNode}
              destNode={destNode}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
