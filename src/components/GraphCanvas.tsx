import { useRef, useState, useCallback, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Link2, Move, Trash2, Edit3 } from "lucide-react";
import { Graph, GraphNode, GraphEdge, AlgorithmResult } from "@/types/graph";
import { EdgeWeightDialog } from "./EdgeWeightDialog";
import { toast } from "sonner";

interface GraphCanvasProps {
  graph: Graph;
  onNodeAdd: (node: GraphNode) => void;
  onEdgeAdd: (edge: GraphEdge) => void;
  onNodeDelete: (nodeId: string) => void;
  onEdgeDelete: (from: string, to: string) => void;
  result?: AlgorithmResult | null;
  uploadedImage?: string;
}

type Tool = "select" | "addNode" | "addEdge" | "delete";

export const GraphCanvas = ({ graph, onNodeAdd, onEdgeAdd, onNodeDelete, onEdgeDelete, result, uploadedImage }: GraphCanvasProps) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [tool, setTool] = useState<Tool>("select");
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [edgeStart, setEdgeStart] = useState<string | null>(null);
  const [nodeCounter, setNodeCounter] = useState(graph.nodes.length);
  const [showWeightDialog, setShowWeightDialog] = useState(false);
  const [pendingEdge, setPendingEdge] = useState<{ from: string; to: string } | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Reset node counter when graph is cleared
  useEffect(() => {
    if (graph.nodes.length === 0) {
      setNodeCounter(0);
    }
  }, [graph.nodes.length]);

  // Animate algorithm steps
  useEffect(() => {
    if (result && result.steps && result.steps.length > 0 && !isAnimating) {
      setIsAnimating(true);
      setCurrentStep(0);
      toast.success("🎬 Animation started!");

      let step = 0;
      const interval = setInterval(() => {
        step++;
        setCurrentStep(step);

        if (step >= result.steps.length - 1) {
          clearInterval(interval);
          setTimeout(() => setIsAnimating(false), 1000);
          toast.success("✅ Animation complete!");
        }
      }, 1000); // 1 second per step

      return () => clearInterval(interval);
    }
  }, [result]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (tool === "addNode") {
        const newNode: GraphNode = {
          id: String.fromCharCode(65 + nodeCounter),
          x,
          y,
          label: String.fromCharCode(65 + nodeCounter),
        };
        onNodeAdd(newNode);
        setNodeCounter(nodeCounter + 1);
        toast.success(`Added node ${newNode.label}`);
      }
    },
    [tool, nodeCounter, onNodeAdd]
  );

  const handleNodeClick = useCallback(
    (nodeId: string, e: React.MouseEvent) => {
      e.stopPropagation();

      if (tool === "addEdge") {
        if (!edgeStart) {
          setEdgeStart(nodeId);
          toast.info(`Selected ${nodeId}. Click another node to connect.`);
        } else if (edgeStart !== nodeId) {
          setPendingEdge({ from: edgeStart, to: nodeId });
          setShowWeightDialog(true);
        }
      } else if (tool === "select") {
        setSelectedNode(nodeId);
      } else if (tool === "delete") {
        onNodeDelete(nodeId);
        toast.success(`Deleted node ${nodeId}`);
      }
    },
    [tool, edgeStart, onNodeDelete]
  );

  const handleWeightConfirm = (weight: number) => {
    if (pendingEdge) {
      onEdgeAdd({
        from: pendingEdge.from,
        to: pendingEdge.to,
        weight,
      });
      toast.success(`Connected ${pendingEdge.from} → ${pendingEdge.to} (weight: ${weight})`);
      setPendingEdge(null);
      setEdgeStart(null);
    }
  };

  // Get node status for animation
  const getNodeStatus = (nodeId: string): "default" | "current" | "visited" | "frontier" | "path" => {
    if (!result || !result.steps || currentStep >= result.steps.length) {
      return result?.path.includes(nodeId) ? "path" : "default";
    }

    const step = result.steps[currentStep];
    if (step.currentNode === nodeId) return "current";
    if (step.visitedNodes.includes(nodeId)) return "visited";
    if (step.frontier.includes(nodeId)) return "frontier";
    return "default";
  };

  // Check if edge is in the final path
  const isEdgeInPath = (edge: GraphEdge) => {
    if (!result || !result.path) return false;
    const path = result.path;
    for (let i = 0; i < path.length - 1; i++) {
      if (
        (path[i] === edge.from && path[i + 1] === edge.to) ||
        (path[i] === edge.to && path[i + 1] === edge.from)
      ) {
        return true;
      }
    }
    return false;
  };

  return (
    <Card className="glass p-4">
      {/* Toolbar */}
      <div className="flex gap-2 mb-4 p-2 bg-card/50 rounded-lg">
        <Button
          variant={tool === "select" ? "default" : "outline"}
          size="sm"
          onClick={() => setTool("select")}
        >
          <Move className="w-4 h-4 mr-2" />
          Select
        </Button>
        <Button
          variant={tool === "addNode" ? "default" : "outline"}
          size="sm"
          onClick={() => setTool("addNode")}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Node
        </Button>
        <Button
          variant={tool === "addEdge" ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setTool("addEdge");
            setEdgeStart(null);
          }}
        >
          <Link2 className="w-4 h-4 mr-2" />
          Connect
        </Button>
        <Button
          variant={tool === "delete" ? "destructive" : "outline"}
          size="sm"
          onClick={() => setTool("delete")}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete
        </Button>
      </div>

      {/* Animation Step Indicator */}
      {result && result.steps && result.steps.length > 0 && (
        <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="text-sm font-medium">
                Step {currentStep + 1} / {result.steps.length}
              </div>
              {isAnimating && (
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              )}
            </div>
            <div className="flex gap-2 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-accent" />
                <span>Current</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <span>Frontier</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-primary/40" />
                <span>Visited</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                <span>Path</span>
              </div>
            </div>
          </div>
          {result.steps[currentStep] && (
            <p className="text-xs text-muted-foreground mt-2">{result.steps[currentStep].message}</p>
          )}
        </div>
      )}

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="relative w-full h-[600px] bg-card/30 rounded-lg border border-border/50 overflow-hidden cursor-crosshair"
        onClick={handleCanvasClick}
      >
        {uploadedImage && (
          <img
            src={uploadedImage}
            alt="Uploaded graph"
            className="absolute inset-0 w-full h-full object-contain opacity-50"
          />
        )}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {/* Edges */}
          {graph.edges.map((edge, idx) => {
            const fromNode = graph.nodes.find((n) => n.id === edge.from);
            const toNode = graph.nodes.find((n) => n.id === edge.to);
            if (!fromNode || !toNode) return null;

            const inPath = isEdgeInPath(edge);

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={inPath ? "#4ade80" : "hsl(var(--border))"}
                  strokeWidth={inPath ? 4 : 2}
                  className={`${inPath ? "animate-pulse" : ""} ${
                    tool === "delete" ? "cursor-pointer hover:stroke-red-500" : ""
                  } pointer-events-auto transition-all duration-300`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (tool === "delete") {
                      onEdgeDelete(edge.from, edge.to);
                      toast.success(`Deleted edge ${edge.from} → ${edge.to}`);
                    }
                  }}
                />
                {edge.weight && (
                  <text
                    x={(fromNode.x + toNode.x) / 2}
                    y={(fromNode.y + toNode.y) / 2}
                    fill="hsl(var(--foreground))"
                    fontSize="12"
                    className="select-none pointer-events-none font-medium"
                  >
                    {edge.weight}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Nodes */}
        {graph.nodes.map((node) => {
          const status = getNodeStatus(node.id);
          
          return (
            <div
              key={`node-${node.id}`}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
              style={{ left: node.x, top: node.y }}
              onClick={(e) => handleNodeClick(node.id, e)}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 border-2 ${
                  status === "current"
                    ? "bg-accent text-accent-foreground scale-125 animate-pulse shadow-[0_0_20px_rgba(245,158,11,0.6)] border-accent"
                    : status === "frontier"
                    ? "bg-yellow-500/60 text-white border-yellow-400 animate-pulse shadow-[0_0_15px_rgba(234,179,8,0.5)]"
                    : status === "visited"
                    ? "bg-primary/40 text-primary-foreground border-primary/60"
                    : status === "path"
                    ? "bg-green-500/80 text-white border-green-400 shadow-[0_0_15px_rgba(34,197,94,0.5)]"
                    : selectedNode === node.id
                    ? "bg-primary text-primary-foreground scale-110 border-primary"
                    : edgeStart === node.id
                    ? "bg-accent text-accent-foreground border-accent animate-pulse"
                    : "bg-primary/80 text-primary-foreground border-primary"
                } group-hover:scale-110`}
              >
                {node.label}
              </div>
            </div>
          );
        })}

        {edgeStart && tool === "addEdge" && (
          <div className="absolute top-4 left-4 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium animate-pulse">
            Click another node to connect from {edgeStart}
          </div>
        )}

        {uploadedImage && graph.nodes.length === 0 && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="bg-card/90 backdrop-blur-sm p-6 rounded-lg border border-border shadow-lg">
              <Edit3 className="w-12 h-12 mx-auto mb-3 text-primary" />
              <h3 className="text-lg font-semibold mb-2">Edit Your Graph</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Use the tools above to create your graph by adding nodes and connecting them.
                Click "Add Node" and then click on the image to place nodes.
              </p>
            </div>
          </div>
        )}
      </div>

      <EdgeWeightDialog
        open={showWeightDialog}
        onOpenChange={setShowWeightDialog}
        onConfirm={handleWeightConfirm}
        from={pendingEdge?.from || ""}
        to={pendingEdge?.to || ""}
      />
    </Card>
  );
};
