import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Info, ChevronDown, ChevronUp, Network, FileText } from "lucide-react";
import { AlgorithmResult } from "@/types/graph";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { generatePDF } from "@/utils/pdfGenerator";
import { toast } from "sonner";

interface ResultsPanelProps {
  result: AlgorithmResult | null;
  algorithm: string;
  sourceNode?: string;
  destNode?: string;
}

const algorithmInfo: Record<string, { name: string; description: string }> = {
  bfs: { name: "BFS", description: "Breadth-First Search explores level by level, minimizing hop count." },
  dfs: { name: "DFS", description: "Depth-First Search explores deeply before backtracking." },
  dijkstra: { name: "Dijkstra", description: "Finds weighted shortest path with non-negative edges." },
  astar: { name: "A*", description: "Heuristic search balancing cost (g) and estimate (h)." },
  "bellman-ford": { name: "Bellman-Ford", description: "Handles negative edge weights, detects negative cycles." },
  "all-paths": { name: "All Paths", description: "Enumerates every possible path between two nodes." },
  "floyd-warshall": { name: "Floyd-Warshall", description: "All-pairs shortest paths using dynamic programming." },
  "yen-k-shortest": { name: "Yen's K-Shortest", description: "Finds top K shortest paths systematically." },
};

export const ResultsPanel = ({ result, algorithm, sourceNode, destNode }: ResultsPanelProps) => {
  const info = algorithmInfo[algorithm];
  const [showSteps, setShowSteps] = useState(false);
  const [showAllPaths, setShowAllPaths] = useState(false);
  const [showGraphAnalysis, setShowGraphAnalysis] = useState(true);
  const [showNodeDetails, setShowNodeDetails] = useState(false);

  const handleGeneratePDF = () => {
    if (!result) {
      toast.error("No results to export");
      return;
    }

    try {
      generatePDF(result, info?.name || algorithm, sourceNode || "", destNode || "");
      toast.success("PDF report generated successfully!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF report");
    }
  };

  return (
    <Card className="glass p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
      <div>
        <h3 className="text-lg font-semibold mb-4 gradient-text">Results</h3>

        {!result ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/20 flex items-center justify-center">
              <Info className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Configure settings and run an algorithm to see results
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Graph Structure Analysis */}
            {result.graphAnalysis && (
              <Collapsible open={showGraphAnalysis} onOpenChange={setShowGraphAnalysis}>
                <CollapsibleTrigger className="w-full p-4 bg-primary/10 rounded-lg border border-primary/20 flex items-center justify-between hover:bg-primary/15 transition-colors">
                  <div className="flex items-center gap-2">
                    <Network className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Graph Structure Analysis</span>
                  </div>
                  {showGraphAnalysis ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-2 space-y-3">
                  <div className="p-4 bg-card/30 rounded-lg border border-border/30">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2 bg-primary/5 rounded">
                        <div className="text-xs text-muted-foreground">Total Nodes</div>
                        <div className="text-lg font-bold text-primary">{result.graphAnalysis.totalNodes}</div>
                      </div>
                      <div className="p-2 bg-accent/5 rounded">
                        <div className="text-xs text-muted-foreground">Total Edges</div>
                        <div className="text-lg font-bold text-accent">{result.graphAnalysis.totalEdges}</div>
                      </div>
                      <div className="p-2 bg-muted/10 rounded">
                        <div className="text-xs text-muted-foreground">Avg Degree</div>
                        <div className="text-lg font-bold">{result.graphAnalysis.averageDegree.toFixed(2)}</div>
                      </div>
                      <div className="p-2 bg-muted/10 rounded">
                        <div className="text-xs text-muted-foreground">Connected</div>
                        <div className="text-lg font-bold">
                          {result.graphAnalysis.isConnected ? "✓" : "✗"}
                        </div>
                      </div>
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Node-by-Node Analysis */}
            {result.graphAnalysis && result.graphAnalysis.nodeAnalyses.length > 0 && (
              <Collapsible open={showNodeDetails} onOpenChange={setShowNodeDetails}>
                <CollapsibleTrigger className="w-full p-4 bg-secondary/10 rounded-lg border border-secondary/20 flex items-center justify-between hover:bg-secondary/15 transition-colors">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-secondary" />
                    <span className="text-sm font-medium">Node Details & Neighbors</span>
                  </div>
                  {showNodeDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                  {result.graphAnalysis.nodeAnalyses.map((nodeAnalysis) => (
                    <div key={nodeAnalysis.nodeId} className="p-3 bg-card/30 rounded-lg border border-border/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-primary">{nodeAnalysis.nodeId}</span>
                        <span className="text-xs px-2 py-1 bg-accent/20 text-accent rounded">
                          Degree: {nodeAnalysis.degree}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-1">
                        <span className="font-medium">Neighbors:</span>{" "}
                        {nodeAnalysis.neighbors.length > 0 ? nodeAnalysis.neighbors.join(", ") : "None"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <span className="font-medium">Reachable nodes:</span> {nodeAnalysis.possiblePathsCount}
                      </div>
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Best Path Metrics */}
            {result.path.length > 0 && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                    <div className="text-2xl font-bold text-primary">{result.hops}</div>
                    <div className="text-xs text-muted-foreground mt-1">Hops</div>
                  </div>
                  <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
                    <div className="text-2xl font-bold text-accent">
                      {result.cost === Infinity ? "∞" : result.cost.toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Cost</div>
                  </div>
                </div>

                {/* Best Path */}
                <div className="p-4 bg-card/50 rounded-lg border border-border/50">
                  <div className="text-xs text-muted-foreground mb-2">Optimal Path:</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {result.path.map((node, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium">
                          {node}
                        </span>
                        {idx < result.path.length - 1 && (
                          <span className="text-muted-foreground">→</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* All Possible Paths */}
            {result.allPaths && result.allPaths.length > 0 && (
              <Collapsible open={showAllPaths} onOpenChange={setShowAllPaths}>
                <CollapsibleTrigger className="w-full p-4 bg-accent/10 rounded-lg border border-accent/20 flex items-center justify-between hover:bg-accent/15 transition-colors">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-accent" />
                    <span className="text-sm font-medium">All Possible Paths ({result.allPaths.length})</span>
                  </div>
                  {showAllPaths ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-2 space-y-2 max-h-80 overflow-y-auto">
                  {result.allPaths.map((pathResult, idx) => (
                    <div key={idx} className="p-3 bg-card/30 rounded-lg border border-border/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-muted-foreground">Path #{idx + 1}</span>
                        <div className="flex gap-2">
                          <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded">
                            {pathResult.hops} hops
                          </span>
                          <span className="text-xs px-2 py-1 bg-accent/20 text-accent rounded">
                            cost: {pathResult.cost.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        {pathResult.path.map((node, nodeIdx) => (
                          <div key={nodeIdx} className="flex items-center gap-1">
                            <span className="text-xs px-2 py-0.5 bg-muted/20 rounded">{node}</span>
                            {nodeIdx < pathResult.path.length - 1 && (
                              <span className="text-xs text-muted-foreground">→</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Step-by-Step Analysis */}
            {result.steps && result.steps.length > 0 && (
              <Collapsible open={showSteps} onOpenChange={setShowSteps}>
                <CollapsibleTrigger className="w-full p-4 bg-muted/10 rounded-lg border border-border/50 flex items-center justify-between hover:bg-muted/15 transition-colors">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Step-by-Step Execution ({result.steps.length} steps)</span>
                  </div>
                  {showSteps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-2 space-y-2 max-h-96 overflow-y-auto">
                  {result.steps.map((step, idx) => (
                    <div key={idx} className="p-3 bg-card/30 rounded-lg border border-border/30">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono px-2 py-0.5 bg-primary/20 text-primary rounded">
                          Step {idx + 1}
                        </span>
                        {step.currentNode && (
                          <span className="text-xs px-2 py-0.5 bg-accent/20 text-accent rounded">
                            Current: {step.currentNode}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{step.message}</p>
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Algorithm Info */}
            {info && (
              <div className="p-4 bg-muted/10 rounded-lg border border-border/50">
                <div className="flex items-start gap-2 mb-2">
                  <Info className="w-4 h-4 text-primary mt-0.5" />
                  <div className="text-sm font-medium">{info.name}</div>
                </div>
                <p className="text-xs text-muted-foreground">{info.description}</p>
              </div>
            )}

            {/* Generate PDF Report */}
            <Button 
              variant="default" 
              className="w-full"
              onClick={handleGeneratePDF}
            >
              <Download className="w-4 h-4 mr-2" />
              Generate PDF Report
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};
