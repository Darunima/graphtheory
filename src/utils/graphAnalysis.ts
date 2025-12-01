import { Graph } from "@/types/graph";

export interface NodeAnalysis {
  nodeId: string;
  neighbors: string[];
  degree: number;
  possiblePathsCount: number;
}

export interface GraphAnalysis {
  totalNodes: number;
  totalEdges: number;
  nodeAnalyses: NodeAnalysis[];
  isConnected: boolean;
  averageDegree: number;
}

export const analyzeGraph = (graph: Graph): GraphAnalysis => {
  const adj = new Map<string, Set<string>>();
  
  // Build adjacency list (undirected)
  graph.nodes.forEach(node => {
    adj.set(node.id, new Set());
  });
  
  graph.edges.forEach(edge => {
    adj.get(edge.from)?.add(edge.to);
    adj.get(edge.to)?.add(edge.from);
  });
  
  // Analyze each node
  const nodeAnalyses: NodeAnalysis[] = graph.nodes.map(node => {
    const neighbors = Array.from(adj.get(node.id) || []);
    const degree = neighbors.length;
    
    // Count all possible paths from this node (simple DFS exploration)
    const visited = new Set<string>();
    let pathCount = 0;
    
    const countPaths = (current: string) => {
      visited.add(current);
      pathCount++;
      
      const nodeNeighbors = adj.get(current) || new Set();
      nodeNeighbors.forEach(neighbor => {
        if (!visited.has(neighbor)) {
          countPaths(neighbor);
        }
      });
      
      visited.delete(current);
    };
    
    countPaths(node.id);
    
    return {
      nodeId: node.id,
      neighbors,
      degree,
      possiblePathsCount: pathCount - 1 // Subtract self
    };
  });
  
  // Check connectivity using BFS
  const isConnected = checkConnectivity(graph, adj);
  
  // Calculate average degree
  const totalDegree = nodeAnalyses.reduce((sum, n) => sum + n.degree, 0);
  const averageDegree = graph.nodes.length > 0 ? totalDegree / graph.nodes.length : 0;
  
  return {
    totalNodes: graph.nodes.length,
    totalEdges: graph.edges.length,
    nodeAnalyses,
    isConnected,
    averageDegree
  };
};

const checkConnectivity = (graph: Graph, adj: Map<string, Set<string>>): boolean => {
  if (graph.nodes.length === 0) return true;
  
  const visited = new Set<string>();
  const queue = [graph.nodes[0].id];
  visited.add(graph.nodes[0].id);
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    const neighbors = adj.get(current) || new Set();
    
    neighbors.forEach(neighbor => {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    });
  }
  
  return visited.size === graph.nodes.length;
};

export const findAllPathsBetweenNodes = (
  graph: Graph,
  start: string,
  end: string
): Array<{ path: string[], cost: number }> => {
  const adj = new Map<string, Array<{ node: string; weight: number }>>();
  
  graph.nodes.forEach(node => {
    adj.set(node.id, []);
  });
  
  graph.edges.forEach(edge => {
    const weight = edge.weight || 1;
    adj.get(edge.from)?.push({ node: edge.to, weight });
    adj.get(edge.to)?.push({ node: edge.from, weight });
  });
  
  const allPaths: Array<{ path: string[], cost: number }> = [];
  const visited = new Set<string>();
  
  const dfs = (current: string, path: string[], cost: number) => {
    if (current === end) {
      allPaths.push({ path: [...path], cost });
      return;
    }
    
    visited.add(current);
    
    const neighbors = adj.get(current) || [];
    for (const { node: neighbor, weight } of neighbors) {
      if (!visited.has(neighbor)) {
        path.push(neighbor);
        dfs(neighbor, path, cost + weight);
        path.pop();
      }
    }
    
    visited.delete(current);
  };
  
  dfs(start, [start], 0);
  
  return allPaths.sort((a, b) => a.cost - b.cost);
};
