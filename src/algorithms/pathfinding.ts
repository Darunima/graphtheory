import { Graph, AlgorithmStep, AlgorithmResult } from "@/types/graph";

// Helper to build adjacency list (treats graph as UNDIRECTED for bidirectional traversal)
export const buildAdjacencyList = (graph: Graph) => {
  const adj = new Map<string, Array<{ node: string; weight: number }>>();
  
  graph.nodes.forEach(node => {
    adj.set(node.id, []);
  });
  
  graph.edges.forEach(edge => {
    const weight = edge.weight || 1;
    // Add edge in BOTH directions for undirected graph
    adj.get(edge.from)?.push({ node: edge.to, weight });
    adj.get(edge.to)?.push({ node: edge.from, weight });
  });
  
  return adj;
};

// Calculate Euclidean distance between two nodes
const euclideanDistance = (graph: Graph, from: string, to: string): number => {
  const fromNode = graph.nodes.find(n => n.id === from);
  const toNode = graph.nodes.find(n => n.id === to);
  if (!fromNode || !toNode) return 0;
  return Math.sqrt(Math.pow(toNode.x - fromNode.x, 2) + Math.pow(toNode.y - fromNode.y, 2));
};

// BFS - Breadth-First Search (unweighted shortest path)
export const bfs = (graph: Graph, start: string, end: string): AlgorithmResult => {
  const adj = buildAdjacencyList(graph);
  const visited = new Set<string>();
  const queue: Array<{ node: string; path: string[]; cost: number }> = [
    { node: start, path: [start], cost: 0 }
  ];
  const steps: AlgorithmStep[] = [];
  
  visited.add(start);
  steps.push({
    currentNode: start,
    visitedNodes: [start],
    frontier: [start],
    path: [start],
    message: `Starting BFS from node ${start}`
  });
  
  while (queue.length > 0) {
    const { node, path, cost } = queue.shift()!;
    
    if (node === end) {
      steps.push({
        currentNode: node,
        visitedNodes: Array.from(visited),
        frontier: [],
        path: path,
        message: `Found destination ${end}! Path: ${path.join(' → ')}`
      });
      return { path, cost, hops: path.length - 1, steps };
    }
    
    const neighbors = adj.get(node) || [];
    const newFrontier: string[] = [];
    
    for (const { node: neighbor, weight } of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        const newPath = [...path, neighbor];
        queue.push({ node: neighbor, path: newPath, cost: cost + weight });
        newFrontier.push(neighbor);
      }
    }
    
    steps.push({
      currentNode: node,
      visitedNodes: Array.from(visited),
      frontier: queue.map(q => q.node),
      path: path,
      message: `Exploring ${node}, added neighbors: ${newFrontier.join(', ') || 'none'}`
    });
  }
  
  return { path: [], cost: Infinity, hops: 0, steps };
};

// DFS - Depth-First Search
export const dfs = (graph: Graph, start: string, end: string): AlgorithmResult => {
  const adj = buildAdjacencyList(graph);
  const visited = new Set<string>();
  const stack: Array<{ node: string; path: string[]; cost: number }> = [
    { node: start, path: [start], cost: 0 }
  ];
  const steps: AlgorithmStep[] = [];
  
  steps.push({
    currentNode: start,
    visitedNodes: [],
    frontier: [start],
    path: [start],
    message: `Starting DFS from node ${start}`
  });
  
  while (stack.length > 0) {
    const { node, path, cost } = stack.pop()!;
    
    if (visited.has(node)) continue;
    visited.add(node);
    
    if (node === end) {
      steps.push({
        currentNode: node,
        visitedNodes: Array.from(visited),
        frontier: [],
        path: path,
        message: `Found destination ${end}! Path: ${path.join(' → ')}`
      });
      return { path, cost, hops: path.length - 1, steps };
    }
    
    const neighbors = adj.get(node) || [];
    const newFrontier: string[] = [];
    
    for (const { node: neighbor, weight } of neighbors) {
      if (!visited.has(neighbor)) {
        const newPath = [...path, neighbor];
        stack.push({ node: neighbor, path: newPath, cost: cost + weight });
        newFrontier.push(neighbor);
      }
    }
    
    steps.push({
      currentNode: node,
      visitedNodes: Array.from(visited),
      frontier: stack.map(s => s.node),
      path: path,
      message: `Exploring ${node} (DFS stack), neighbors: ${newFrontier.join(', ') || 'none'}`
    });
  }
  
  return { path: [], cost: Infinity, hops: 0, steps };
};

// Dijkstra's Algorithm - Single source shortest path with weights
export const dijkstra = (graph: Graph, start: string, end: string): AlgorithmResult => {
  const adj = buildAdjacencyList(graph);
  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const unvisited = new Set<string>(graph.nodes.map(n => n.id));
  const steps: AlgorithmStep[] = [];
  
  graph.nodes.forEach(node => {
    distances.set(node.id, Infinity);
    previous.set(node.id, null);
  });
  distances.set(start, 0);
  
  steps.push({
    currentNode: start,
    visitedNodes: [],
    frontier: [start],
    path: [start],
    message: `Dijkstra: Initialize distances, start at ${start} with distance 0`
  });
  
  while (unvisited.size > 0) {
    let current = Array.from(unvisited).reduce((min, node) =>
      distances.get(node)! < distances.get(min)! ? node : min
    );
    
    if (distances.get(current) === Infinity) break;
    
    unvisited.delete(current);
    const visited = Array.from(graph.nodes.map(n => n.id)).filter(n => !unvisited.has(n));
    
    if (current === end) {
      const path: string[] = [];
      let temp: string | null = end;
      while (temp) {
        path.unshift(temp);
        temp = previous.get(temp) || null;
      }
      steps.push({
        currentNode: current,
        visitedNodes: visited,
        frontier: [],
        path: path,
        message: `Reached destination ${end}! Total cost: ${distances.get(end)?.toFixed(2)}`
      });
      return { path, cost: distances.get(end)!, hops: path.length - 1, steps };
    }
    
    const neighbors = adj.get(current) || [];
    
    for (const { node: neighbor, weight } of neighbors) {
      if (unvisited.has(neighbor)) {
        const alt = distances.get(current)! + weight;
        if (alt < distances.get(neighbor)!) {
          distances.set(neighbor, alt);
          previous.set(neighbor, current);
          
          steps.push({
            currentNode: current,
            visitedNodes: visited,
            frontier: Array.from(unvisited),
            path: [],
            message: `Updated distance to ${neighbor}: ${alt.toFixed(2)} (via ${current})`
          });
        }
      }
    }
  }
  
  return { path: [], cost: Infinity, hops: 0, steps };
};

// A* Algorithm - Heuristic-based shortest path
export const aStar = (graph: Graph, start: string, end: string): AlgorithmResult => {
  const adj = buildAdjacencyList(graph);
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const openSet = new Set<string>([start]);
  const closedSet = new Set<string>();
  const steps: AlgorithmStep[] = [];
  
  graph.nodes.forEach(node => {
    gScore.set(node.id, Infinity);
    fScore.set(node.id, Infinity);
    previous.set(node.id, null);
  });
  gScore.set(start, 0);
  fScore.set(start, euclideanDistance(graph, start, end));
  
  steps.push({
    currentNode: start,
    visitedNodes: [],
    frontier: [start],
    path: [start],
    message: `A*: Start at ${start}, h(heuristic)=${fScore.get(start)?.toFixed(2)}`
  });
  
  while (openSet.size > 0) {
    let current = Array.from(openSet).reduce((min, node) =>
      fScore.get(node)! < fScore.get(min)! ? node : min
    );
    
    if (current === end) {
      const path: string[] = [];
      let temp: string | null = end;
      while (temp) {
        path.unshift(temp);
        temp = previous.get(temp) || null;
      }
      steps.push({
        currentNode: current,
        visitedNodes: Array.from(closedSet),
        frontier: [],
        path: path,
        message: `A* Complete! Path found with g(cost)=${gScore.get(end)?.toFixed(2)}`
      });
      return { path, cost: gScore.get(end)!, hops: path.length - 1, steps };
    }
    
    openSet.delete(current);
    closedSet.add(current);
    
    const neighbors = adj.get(current) || [];
    
    for (const { node: neighbor, weight } of neighbors) {
      if (closedSet.has(neighbor)) continue;
      
      const tentativeG = gScore.get(current)! + weight;
      
      if (tentativeG < gScore.get(neighbor)!) {
        previous.set(neighbor, current);
        gScore.set(neighbor, tentativeG);
        const h = euclideanDistance(graph, neighbor, end);
        fScore.set(neighbor, tentativeG + h);
        
        if (!openSet.has(neighbor)) openSet.add(neighbor);
        
        steps.push({
          currentNode: current,
          visitedNodes: Array.from(closedSet),
          frontier: Array.from(openSet),
          path: [],
          message: `A*: ${neighbor} → g=${tentativeG.toFixed(2)}, h=${h.toFixed(2)}, f=${fScore.get(neighbor)?.toFixed(2)}`
        });
      }
    }
  }
  
  return { path: [], cost: Infinity, hops: 0, steps };
};

// Bellman-Ford Algorithm - Handles negative weights
export const bellmanFord = (graph: Graph, start: string, end: string): AlgorithmResult => {
  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const steps: AlgorithmStep[] = [];
  
  graph.nodes.forEach(node => {
    distances.set(node.id, Infinity);
    previous.set(node.id, null);
  });
  distances.set(start, 0);
  
  steps.push({
    currentNode: start,
    visitedNodes: [],
    frontier: [start],
    path: [start],
    message: `Bellman-Ford: Initialize, ${graph.nodes.length - 1} iterations needed`
  });
  
  // Relax edges V-1 times
  for (let i = 0; i < graph.nodes.length - 1; i++) {
    let updated = false;
    
    for (const edge of graph.edges) {
      const weight = edge.weight || 1;
      const distU = distances.get(edge.from)!;
      const distV = distances.get(edge.to)!;
      
      if (distU + weight < distV) {
        distances.set(edge.to, distU + weight);
        previous.set(edge.to, edge.from);
        updated = true;
        
        steps.push({
          currentNode: edge.from,
          visitedNodes: [],
          frontier: [],
          path: [],
          message: `Iteration ${i + 1}: Relaxed edge ${edge.from}→${edge.to}, new distance: ${(distU + weight).toFixed(2)}`
        });
      }
    }
    
    if (!updated) break;
  }
  
  // Build path
  const path: string[] = [];
  let temp: string | null = end;
  while (temp) {
    path.unshift(temp);
    temp = previous.get(temp) || null;
  }
  
  if (path[0] !== start) {
    return { path: [], cost: Infinity, hops: 0, steps };
  }
  
  steps.push({
    currentNode: end,
    visitedNodes: [],
    frontier: [],
    path: path,
    message: `Bellman-Ford Complete! Path: ${path.join(' → ')}, Cost: ${distances.get(end)?.toFixed(2)}`
  });
  
  return { path, cost: distances.get(end)!, hops: path.length - 1, steps };
};
