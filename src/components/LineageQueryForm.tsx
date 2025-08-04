import React, { useState } from "react";
import {
  lineageService,
  SnowflakeConnection,
} from "../services/LineageService";
import { GraphData } from "../types/types";
import "./LineageQueryForm.css";

interface LineageQueryFormProps {
  connection: SnowflakeConnection;
  onLineageExtracted: (data: GraphData) => void;
  onError?: (error: string) => void;
}

const LineageQueryForm: React.FC<LineageQueryFormProps> = ({
  connection,
  onLineageExtracted,
  onError,
}) => {
  const [query, setQuery] = useState({
    targetDatabase: connection.database,
    targetSchema: connection.schema,
    targetTable: "",
    targetColumn: "",
    maxDepth: 5,
    includeUpstream: true,
    includeDownstream: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: string, value: any) => {
    setQuery((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const handleExtractLineage = async () => {
    if (!query.targetTable.trim()) {
      setError("Table name is required");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Make HTTP API call to backend
      const lineageData = await lineageService.extractLineage({
        database_type: "snowflake",
        connection_params: connection,
        target_database: query.targetDatabase,
        target_schema: query.targetSchema,
        target_table: query.targetTable.trim(),
        target_column: query.targetColumn.trim() || undefined,
        max_depth: query.maxDepth,
        include_upstream: query.includeUpstream,
        include_downstream: query.includeDownstream,
      });

      onLineageExtracted(lineageData);
    } catch (error: any) {
      const errorMessage = error.message || "Failed to extract lineage";
      setError(errorMessage);
      if (onError) onError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = () => {
    return (
      query.targetTable.trim() !== "" &&
      query.targetDatabase.trim() !== "" &&
      query.targetSchema.trim() !== ""
    );
  };

  return (
    <div className="lineage-query-form">
      <div className="query-header">
        <h3>Extract Column Lineage</h3>
        <p>Specify the target table and column to analyze data lineage</p>
      </div>

      <div className="query-form-grid">
        <div className="form-group">
          <label htmlFor="targetDatabase">Database *</label>
          <input
            id="targetDatabase"
            type="text"
            value={query.targetDatabase}
            onChange={(e) =>
              handleInputChange("targetDatabase", e.target.value)
            }
            placeholder="Enter database name"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="targetSchema">Schema *</label>
          <input
            id="targetSchema"
            type="text"
            value={query.targetSchema}
            onChange={(e) => handleInputChange("targetSchema", e.target.value)}
            placeholder="Enter schema name"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="targetTable">Table *</label>
          <input
            id="targetTable"
            type="text"
            value={query.targetTable}
            onChange={(e) => handleInputChange("targetTable", e.target.value)}
            placeholder="Enter table name"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="targetColumn">Column (optional)</label>
          <input
            id="targetColumn"
            type="text"
            value={query.targetColumn}
            onChange={(e) => handleInputChange("targetColumn", e.target.value)}
            placeholder="Enter column name"
            disabled={isLoading}
          />
          <small>Leave empty to analyze all columns</small>
        </div>

        <div className="form-group">
          <label htmlFor="maxDepth">Max Depth</label>
          <select
            id="maxDepth"
            value={query.maxDepth}
            onChange={(e) =>
              handleInputChange("maxDepth", parseInt(e.target.value))
            }
            disabled={isLoading}
          >
            <option value={1}>1 Level</option>
            <option value={3}>3 Levels</option>
            <option value={5}>5 Levels</option>
            <option value={7}>7 Levels</option>
            <option value={10}>10 Levels</option>
          </select>
          <small>Maximum number of dependency levels to explore</small>
        </div>
      </div>

      <div className="options-section">
        <h4>Lineage Options</h4>
        <div className="checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={query.includeUpstream}
              onChange={(e) =>
                handleInputChange("includeUpstream", e.target.checked)
              }
              disabled={isLoading}
            />
            <span>Include Upstream Dependencies</span>
            <small>Show tables and columns that feed into the target</small>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={query.includeDownstream}
              onChange={(e) =>
                handleInputChange("includeDownstream", e.target.checked)
              }
              disabled={isLoading}
            />
            <span>Include Downstream Dependencies</span>
            <small>Show tables and columns that use the target</small>
          </label>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      <button
        className="extract-lineage-btn"
        onClick={handleExtractLineage}
        disabled={isLoading || !isFormValid()}
      >
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Extracting Lineage...
          </>
        ) : (
          "Extract Lineage"
        )}
      </button>

      <div className="query-info">
        <h4>How it works:</h4>
        <ul>
          <li>Analyzes Snowflake's INFORMATION_SCHEMA and ACCESS_HISTORY</li>
          <li>Traces column-level dependencies across tables and views</li>
          <li>Identifies transformations and data flow patterns</li>
          <li>Visualizes impact analysis for the selected target</li>
        </ul>
      </div>
    </div>
  );
};

export default LineageQueryForm;
