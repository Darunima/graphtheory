import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Loader2 } from "lucide-react";
import { Graph } from "@/types/graph";
import { AlgorithmSelector, algorithms } from "./AlgorithmSelector";

interface ControlPanelProps {
  graph: Graph;
  selectedAlgorithm: string;
  onAlgorithmChange: (value: string) => void;
  sourceNode: string;
  onSourceChange: (value: string) => void;
  destNode: string;
  onDestChange: (value: string) => void;
  onRun: () => void;
  isRunning: boolean;
}

export const ControlPanel = ({
  graph,
  selectedAlgorithm,
  onAlgorithmChange,
  sourceNode,
  onSourceChange,
  destNode,
  onDestChange,
  onRun,
  isRunning,
}: ControlPanelProps) => {
  const selectedAlgo = algorithms.find(a => a.id === selectedAlgorithm);

  return (
    <Card className="glass p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4 gradient-text">Algorithm Settings</h3>

        {/* Algorithm Selection */}
        <AlgorithmSelector 
          selectedAlgorithm={selectedAlgorithm}
          onAlgorithmChange={onAlgorithmChange}
        />

        {/* Source & Destination Selection (only if algorithm requires it) */}
        {selectedAlgo?.requiresSourceDest && (
          <>
            <div className="space-y-2 mt-4">
              <label className="text-sm font-medium">Source Node</label>
              <Select value={sourceNode} onValueChange={onSourceChange}>
                <SelectTrigger className="glass">
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {graph.nodes.map((node) => (
                    <SelectItem key={node.id} value={node.id}>
                      {node.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 mt-4">
              <label className="text-sm font-medium">Destination Node</label>
              <Select value={destNode} onValueChange={onDestChange}>
                <SelectTrigger className="glass">
                  <SelectValue placeholder="Select destination" />
                </SelectTrigger>
                <SelectContent>
                  {graph.nodes.map((node) => (
                    <SelectItem key={node.id} value={node.id}>
                      {node.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {/* Run Button */}
        <Button
          onClick={onRun}
          disabled={
            isRunning ||
            !selectedAlgorithm ||
            (selectedAlgo?.requiresSourceDest && (!sourceNode || !destNode))
          }
          className="w-full glass-button mt-4"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Running...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              Run Algorithm
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};
