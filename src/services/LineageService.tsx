import { api } from "./api";
import { GraphData } from "../types/types";
import {
  SnowflakeConnection,
  LineageRequest,
  BackendLineageResponse,
  ConnectionTestResponse,
} from "../types/api";

class LineageService {
  /**
   * Test connection to Snowflake via backend API
   */
  async testConnection(
    connection: SnowflakeConnection
  ): Promise<ConnectionTestResponse> {
    try {
      const response = await api.post<ConnectionTestResponse>(
        "/lineage/test-connection",
        {
          database_type: "snowflake",
          connection_params: connection,
          name: "Test Connection",
        }
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.detail || "Connection failed",
      };
    }
  }

  /**
   * Extract lineage data via backend API
   */
  async extractLineage(request: LineageRequest): Promise<GraphData> {
    try {
      const response = await api.post<BackendLineageResponse>(
        "/lineage/extract",
        request
      );

      // Transform backend response to frontend graph format
      return this.transformBackendResponse(response.data);
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Failed to extract lineage"
      );
    }
  }

  /**
   * Get supported database types via backend API
   */
  async getSupportedDatabases(): Promise<string[]> {
    try {
      const response = await api.get<{ databases: string[] }>(
        "/lineage/supported-databases"
      );
      return response.data.databases;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail || "Failed to get supported databases"
      );
    }
  }

  /**
   * Transform backend response to frontend GraphData format
   */
  private transformBackendResponse(
    backendData: BackendLineageResponse
  ): GraphData {
    const nodes = backendData.lineage_graph.nodes.map((node) => ({
      id: node.id,
      label: `${node.table_name}.${node.column_name}`,
      type: this.mapNodeType(node.table_type),
      database: node.database_name,
      schema: node.schema_name,
      columns: [node.column_name],
      metadata: {
        dataType: node.data_type,
        nodeType: node.node_type,
        tableType: node.table_type,
      },
    }));

    const edges = backendData.lineage_graph.edges.map((edge) => ({
      id: `${edge.source_id}-${edge.target_id}`,
      source: edge.source_id,
      target: edge.target_id,
      type: this.mapEdgeType(edge.transformation_type),
      description: edge.transformation_logic,
      metadata: {
        confidenceScore: edge.confidence_score,
        transformationType: edge.transformation_type,
      },
    }));

    return { nodes, edges };
  }

  /**
   * Map backend table types to frontend node types
   */
  private mapNodeType(
    tableType: string
  ): "table" | "view" | "query" | "dashboard" | "column" {
    switch (tableType.toLowerCase()) {
      case "base table":
      case "table":
        return "table";
      case "view":
      case "materialized view":
        return "view";
      default:
        return "table";
    }
  }

  /**
   * Map backend transformation types to frontend edge types
   */
  private mapEdgeType(
    transformationType: string
  ): "foreign_key" | "view_dependency" | "data_flow" | "column_reference" {
    switch (transformationType.toLowerCase()) {
      case "direct":
        return "column_reference";
      case "aggregation":
      case "calculation":
      case "transformation":
        return "data_flow";
      case "join":
        return "foreign_key";
      default:
        return "view_dependency";
    }
  }
}

export const lineageService = new LineageService();
export type { SnowflakeConnection };
