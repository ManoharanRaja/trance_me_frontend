export interface SnowflakeConnection {
  account: string;
  user: string;
  password: string;
  warehouse: string;
  database: string;
  schema: string;
}

export interface LineageRequest {
  database_type: "snowflake";
  connection_params: SnowflakeConnection;
  target_database: string;
  target_schema: string;
  target_table: string;
  target_column?: string;
  max_depth?: number;
  include_upstream?: boolean;
  include_downstream?: boolean;
}

export interface BackendLineageResponse {
  lineage_graph: {
    nodes: Array<{
      id: string;
      database_name: string;
      schema_name: string;
      table_name: string;
      column_name: string;
      data_type: string;
      node_type: string;
      table_type: string;
    }>;
    edges: Array<{
      source_id: string;
      target_id: string;
      transformation_type: string;
      transformation_logic?: string;
      confidence_score: number;
    }>;
  };
  summary: any;
  execution_time: number;
  timestamp: string;
}

export interface ConnectionTestResponse {
  success: boolean;
  message: string;
  snowflake_version?: string;
}
