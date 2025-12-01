import { Graph } from "@/types/graph";
import { buildAdjacencyList } from "./pathfinding";

export interface PathResult {
  path: string[];
  cost: number;
  hops: number;
}

// Find ALL possible paths between two nodes using DFS
export const findAllPaths = (graph: Graph, start: string, end: string): PathResult[] => {
  const adj = buildAdjacencyList(graph);
  const allPaths: PathResult[] = [];
  
  const dfsAllPaths = (current: string, target: string, visited: Set<string>, path: string[], cost: number) => {
    if (current === target) {
      allPaths.push({
        path: [...path, current],
        cost,
        hops: path.length
      });
      return;
    }
    
    visited.add(current);
    const neighbors = adj.get(current) || [];
    
    for (const { node: neighbor, weight } of neighbors) {
      if (!visited.has(neighbor)) {
        dfsAllPaths(neighbor, target, visited, [...path, current], cost + weight);
      }
    }
    
    visited.delete(current);
  };
  
  dfsAllPaths(start, end, new Set(), [], 0);
  
  // Sort by cost (best first)
  return allPaths.sort((a, b) => a.cost - b.cost);
};

// Floyd-Warshall Algorithm - All pairs shortest paths
export const floydWarshall = (graph: Graph): Map<string, Map<string, { distance: number; next: string | null }>> => {
  const nodes = graph.nodes.map(n => n.id);
  const dist = new Map<string, Map<string, number>>();
  const next = new Map<string, Map<string, string | null>>();
  
  // Initialize
  nodes.forEach(i => {
    dist.set(i, new Map());
    next.set(i, new Map());
    nodes.forEach(j => {
      dist.get(i)!.set(j, i === j ? 0 : Infinity);
      next.get(i)!.set(j, null);
    });
  });
  
  // Set edge weights
  graph.edges.forEach(edge => {
    const weight = edge.weight || 1;
    dist.get(edge.from)!.set(edge.to, weight);
    next.get(edge.from)!.set(edge.to, edge.to);
  });
  
  // Floyd-Warshall main loop
  for (const k of nodes) {
    for (const i of nodes) {
      for (const j of nodes) {
        const distIK = dist.get(i)!.get(k)!;
        const distKJ = dist.get(k)!.get(j)!;
        const distIJ = dist.get(i)!.get(j)!;
        
        if (distIK + distKJ < distIJ) {
          dist.get(i)!.set(j, distIK + distKJ);
          next.get(i)!.set(j, next.get(i)!.get(k));
        }
      }
    }
  }
  
  // Build result
  const result = new Map<string, Map<string, { distance: number; next: string | null }>>();
  nodes.forEach(i => {
    result.set(i, new Map());
    nodes.forEach(j => {
      result.get(i)!.set(j, {
        distance: dist.get(i)!.get(j)!,
        next: next.get(i)!.get(j)!
      });
    });
  });
  
  return result;
};

// Reconstruct path from Floyd-Warshall result
export const reconstructPath = (
  floydResult: Map<string, Map<string, { distance: number; next: string | null }>>,
  start: string,
  end: string
): PathResult | null => {
  const path: string[] = [];
  let current: string | null = start;
  
  if (!floydResult.get(start)?.get(end)?.next && start !== end) {
    return null; // No path exists
  }
  
  while (current && current !== end) {
    path.push(current);
    current = floydResult.get(current)?.get(end)?.next || null;
  }
  
  if (current === end) {
    path.push(end);
    const distance = floydResult.get(start)!.get(end)!.distance;
    return {
      path,
      cost: distance,
      hops: path.length - 1
    };
  }
  
  return null;
};

// Yen's K-Shortest Paths Algorithm
export const yenKShortestPaths = (
  graph: Graph,
  start: string,
  end: string,
  k: number,
  shortestPathFn: (g: Graph, s: string, e: string) => PathResult | null
): PathResult[] => {
  const A: PathResult[] = [];
  const B: PathResult[] = [];
  
  // Find the shortest path
  const firstPath = shortestPathFn(graph, start, end);
  if (!firstPath || firstPath.path.length === 0) return [];
  
  A.push(firstPath);
  
  for (let k_i = 1; k_i < k; k_i++) {
    const prevPath = A[k_i - 1];
    
    for (let i = 0; i < prevPath.path.length - 1; i++) {
      const spurNode = prevPath.path[i];
      const rootPath = prevPath.path.slice(0, i + 1);
      
      const edgesToRemove: Array<{ from: string; to: string }> = [];
      
      // Remove edges that are part of previous paths
      for (const p of A) {
        if (JSON.stringify(p.path.slice(0, i + 1)) === JSON.stringify(rootPath) && p.path.length > i + 1) {
          edgesToRemove.push({ from: p.path[i], to: p.path[i + 1] });
        }
      }
      
      // Create a temporary graph without removed edges
      const tempGraph: Graph = {
        nodes: graph.nodes,
        edges: graph.edges.filter(edge => 
          !edgesToRemove.some(rem => rem.from === edge.from && rem.to === edge.to)
        )
      };
      
      // Find spur path
      const spurPath = shortestPathFn(tempGraph, spurNode, end);
      
      if (spurPath && spurPath.path.length > 0) {
        // Combine root path and spur path
        const totalPath = [...rootPath.slice(0, -1), ...spurPath.path];
        const totalCost = prevPath.cost - calculatePathCost(graph, prevPath.path.slice(i)) + spurPath.cost;
        
        const newPath: PathResult = {
          path: totalPath,
          cost: totalCost,
          hops: totalPath.length - 1
        };
        
        // Add to B if not already present
        if (!B.some(p => JSON.stringify(p.path) === JSON.stringify(newPath.path))) {
          B.push(newPath);
        }
      }
    }
    
    if (B.length === 0) break;
    
    // Sort B and add the best path to A
    B.sort((a, b) => a.cost - b.cost);
    A.push(B.shift()!);
  }
  
  return A;
};

const calculatePathCost = (graph: Graph, path: string[]): number => {
  let cost = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const edge = graph.edges.find(e => e.from === path[i] && e.to === path[i + 1]);
    cost += edge?.weight || 1;
  }
  return cost;
};
