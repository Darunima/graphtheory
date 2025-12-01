import { Graph, AlgorithmResult, AlgorithmStep } from "@/types/graph";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export interface APIResponse<T> {
  success: boolean;
  error?: string;
  message?: string;
  data?: T;
  [key: string]: unknown;
}

export class GraphTheoryAPI {
  private static baseURL = API_URL;

  static setBaseURL(url: string) {
    this.baseURL = url;
  }

  private static async request<T>(
    endpoint: string,
    method: string = "POST",
    body?: unknown
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const options: RequestInit = {
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `API Error: ${response.status}`);
      }

      return (await response.json()) as T;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  // Graph Validation
  static async validateGraph(graph: Graph): Promise<APIResponse<unknown>> {
    return this.request("/api/validate-graph", "POST", { graph });
  }

  // Pathfinding Algorithms
  static async runBFS(
    graph: Graph,
    start: string,
    end: string
  ): Promise<AlgorithmResult> {
    return this.request("/api/algorithms/bfs", "POST", { graph, start, end });
  }

  static async runDFS(
    graph: Graph,
    start: string,
    end: string
  ): Promise<AlgorithmResult> {
    return this.request("/api/algorithms/dfs", "POST", { graph, start, end });
  }

  static async runDijkstra(
    graph: Graph,
    start: string,
    end: string
  ): Promise<AlgorithmResult> {
    return this.request("/api/algorithms/dijkstra", "POST", { graph, start, end });
  }

  static async runAStar(
    graph: Graph,
    start: string,
    end: string
  ): Promise<AlgorithmResult> {
    return this.request("/api/algorithms/astar", "POST", { graph, start, end });
  }

  static async runBellmanFord(
    graph: Graph,
    start: string,
    end: string
  ): Promise<AlgorithmResult> {
    return this.request("/api/algorithms/bellman-ford", "POST", {
      graph,
      start,
      end,
    });
  }

  static async runFloydWarshall(graph: Graph): Promise<APIResponse<unknown>> {
    return this.request("/api/algorithms/floyd-warshall", "POST", { graph });
  }

  static async findAllPaths(
    graph: Graph,
    start: string,
    end: string
  ): Promise<AlgorithmResult> {
    return this.request("/api/algorithms/all-paths", "POST", {
      graph,
      start,
      end,
    });
  }

  static async yenKShortestPaths(
    graph: Graph,
    start: string,
    end: string,
    k: number
  ): Promise<AlgorithmResult> {
    return this.request("/api/algorithms/yen-k-shortest", "POST", {
      graph,
      start,
      end,
      k,
    });
  }

  // Graph Analysis
  static async analyzeGraph(graph: Graph): Promise<APIResponse<unknown>> {
    return this.request("/api/analysis/graph-properties", "POST", { graph });
  }

  static async checkConnectivity(graph: Graph): Promise<APIResponse<unknown>> {
    return this.request("/api/analysis/connectivity", "POST", { graph });
  }

  static async findConnectedComponents(
    graph: Graph
  ): Promise<APIResponse<unknown>> {
    return this.request("/api/analysis/components", "POST", { graph });
  }

  static async detectCycles(graph: Graph): Promise<APIResponse<unknown>> {
    return this.request("/api/analysis/cycles", "POST", { graph });
  }

  // Batch Operations
  static async runAllAlgorithms(
    graph: Graph,
    start: string,
    end: string
  ): Promise<APIResponse<unknown>> {
    return this.request("/api/batch/run-all-algorithms", "POST", {
      graph,
      start,
      end,
    });
  }

  // Health Check
  static async healthCheck(): Promise<APIResponse<unknown>> {
    return this.request("/health", "GET");
  }
}
