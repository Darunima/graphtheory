import { Algorithm } from "@/types/graph";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const algorithms: Algorithm[] = [
  { id: "bfs", name: "BFS (Breadth-First Search)", description: "Unweighted shortest path - minimizes hops", requiresSourceDest: true },
  { id: "dfs", name: "DFS (Depth-First Search)", description: "Explores deeply before backtracking", requiresSourceDest: true },
  { id: "dijkstra", name: "Dijkstra's Algorithm", description: "Weighted shortest path with non-negative weights", requiresSourceDest: true },
  { id: "astar", name: "A* Search", description: "Heuristic-based optimal pathfinding", requiresSourceDest: true },
  { id: "bellman-ford", name: "Bellman-Ford Algorithm", description: "Handles negative edge weights", requiresSourceDest: true },
  { id: "all-paths", name: "All Possible Paths", description: "Find every path between source and destination", requiresSourceDest: true },
  { id: "floyd-warshall", name: "Floyd-Warshall (All Pairs)", description: "Shortest paths between all node pairs", requiresSourceDest: false },
  { id: "yen-k-shortest", name: "Yen's K-Shortest Paths", description: "Find top K shortest paths", requiresSourceDest: true },
];

interface AlgorithmSelectorProps {
  selectedAlgorithm: string;
  onAlgorithmChange: (value: string) => void;
}

export const AlgorithmSelector = ({ selectedAlgorithm, onAlgorithmChange }: AlgorithmSelectorProps) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Algorithm</label>
      <Select value={selectedAlgorithm} onValueChange={onAlgorithmChange}>
        <SelectTrigger className="glass">
          <SelectValue placeholder="Select algorithm" />
        </SelectTrigger>
        <SelectContent>
          {algorithms.map((algo) => (
            <SelectItem key={algo.id} value={algo.id}>
              <div className="flex flex-col items-start">
                <div className="font-medium">{algo.name}</div>
                <div className="text-xs text-muted-foreground">{algo.description}</div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
