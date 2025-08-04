export interface Node {
  id: string;
  label: string;
  type: "table" | "view" | "query" | "dashboard" | "column";
  database: string;
  schema: string;
  columns?: string[];
  description?: string;
  metadata?: Record<string, any>;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  sourceColumn?: string;
  targetColumn?: string;
  type: "foreign_key" | "view_dependency" | "data_flow" | "column_reference";
  description?: string;
  metadata?: Record<string, any>;
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

export interface FilterOptions {
  databases: string[];
  schemas: string[];
  tables: string[];
  nodeTypes: string[];
}

export interface CytoscapeNode {
  data: {
    id: string;
    label: string;
    type: string;
    database: string;
    schema: string;
    columns?: string[];
  };
  position?: {
    x: number;
    y: number;
  };
}

export interface CytoscapeEdge {
  data: {
    id: string;
    source: string;
    target: string;
    type: string;
    sourceColumn?: string;
    targetColumn?: string;
  };
}
