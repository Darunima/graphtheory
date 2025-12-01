export interface GraphNode {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  weight?: number;
}

export interface Graph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface AlgorithmStep {
  currentNode: string;
  visitedNodes: string[];
  frontier: string[];
  path: string[];
  message: string;
}

export interface GraphAnalysis {
  totalNodes: number;
  totalEdges: number;
  nodeAnalyses: Array<{
    nodeId: string;
    neighbors: string[];
    degree: number;
    possiblePathsCount: number;
  }>;
  isConnected: boolean;
  averageDegree: number;
}

export interface AlgorithmResult {
  path: string[];
  cost: number;
  hops: number;
  steps: AlgorithmStep[];
  allPaths?: Array<{ path: string[]; cost: number; hops: number }>;
  bestPath?: { path: string[]; cost: number; hops: number };
  graphAnalysis?: GraphAnalysis;
}

export interface Algorithm {
  id: string;
  name: string;
  description: string;
  requiresSourceDest: boolean;
}
