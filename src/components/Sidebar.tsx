import React, { useState } from "react";
import { GraphData, FilterOptions, Node } from "../types/types";
import "./Sidebar.css";

interface SidebarProps {
  isOpen: boolean;
  graphData: GraphData;
  filterOptions: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  selectedNode: string | null;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  graphData,
  filterOptions,
  onFilterChange,
  selectedNode,
}) => {
  const [activeTab, setActiveTab] = useState<
    "filters" | "details" | "overview"
  >("filters");

  // Get unique values for filter options
  const availableDatabases = Array.from(
    new Set(graphData.nodes.map((node) => node.database))
  );
  const availableSchemas = Array.from(
    new Set(graphData.nodes.map((node) => node.schema))
  );
  const availableNodeTypes = ["table", "view", "query", "dashboard"];

  const selectedNodeData = selectedNode
    ? graphData.nodes.find((node) => node.id === selectedNode)
    : null;
  const connectedEdges = selectedNode
    ? graphData.edges.filter(
        (edge) => edge.source === selectedNode || edge.target === selectedNode
      )
    : [];

  const handleDatabaseChange = (database: string, checked: boolean) => {
    const newDatabases = checked
      ? [...filterOptions.databases, database]
      : filterOptions.databases.filter((db) => db !== database);

    onFilterChange({
      ...filterOptions,
      databases: newDatabases,
    });
  };

  const handleSchemaChange = (schema: string, checked: boolean) => {
    const newSchemas = checked
      ? [...filterOptions.schemas, schema]
      : filterOptions.schemas.filter((s) => s !== schema);

    onFilterChange({
      ...filterOptions,
      schemas: newSchemas,
    });
  };

  const handleNodeTypeChange = (nodeType: string, checked: boolean) => {
    const newNodeTypes = checked
      ? [...filterOptions.nodeTypes, nodeType]
      : filterOptions.nodeTypes.filter((type) => type !== nodeType);

    onFilterChange({
      ...filterOptions,
      nodeTypes: newNodeTypes,
    });
  };

  const clearAllFilters = () => {
    onFilterChange({
      databases: [],
      schemas: [],
      tables: [],
      nodeTypes: availableNodeTypes,
    });
  };

  const renderFiltersTab = () => (
    <div className="filters-section">
      <div className="filter-header">
        <h3>Filters</h3>
        <button className="clear-filters" onClick={clearAllFilters}>
          Clear All
        </button>
      </div>

      <div className="filter-group">
        <h4>Databases</h4>
        {availableDatabases.map((database) => (
          <label key={database} className="checkbox-label">
            <input
              type="checkbox"
              checked={
                filterOptions.databases.length === 0 ||
                filterOptions.databases.includes(database)
              }
              onChange={(e) => handleDatabaseChange(database, e.target.checked)}
            />
            <span>{database}</span>
          </label>
        ))}
      </div>

      <div className="filter-group">
        <h4>Schemas</h4>
        {availableSchemas.map((schema) => (
          <label key={schema} className="checkbox-label">
            <input
              type="checkbox"
              checked={
                filterOptions.schemas.length === 0 ||
                filterOptions.schemas.includes(schema)
              }
              onChange={(e) => handleSchemaChange(schema, e.target.checked)}
            />
            <span>{schema}</span>
          </label>
        ))}
      </div>

      <div className="filter-group">
        <h4>Node Types</h4>
        {availableNodeTypes.map((nodeType) => (
          <label key={nodeType} className="checkbox-label">
            <input
              type="checkbox"
              checked={filterOptions.nodeTypes.includes(nodeType)}
              onChange={(e) => handleNodeTypeChange(nodeType, e.target.checked)}
            />
            <span className="capitalize">{nodeType}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const renderDetailsTab = () => (
    <div className="details-section">
      {selectedNodeData ? (
        <div>
          <h3>Node Details</h3>
          <div className="node-info">
            <div className="info-row">
              <strong>Name:</strong>
              <span>{selectedNodeData.label}</span>
            </div>
            <div className="info-row">
              <strong>Type:</strong>
              <span className={`node-type ${selectedNodeData.type}`}>
                {selectedNodeData.type}
              </span>
            </div>
            <div className="info-row">
              <strong>Database:</strong>
              <span>{selectedNodeData.database}</span>
            </div>
            <div className="info-row">
              <strong>Schema:</strong>
              <span>{selectedNodeData.schema}</span>
            </div>
            {selectedNodeData.columns &&
              selectedNodeData.columns.length > 0 && (
                <div className="info-section">
                  <strong>Columns:</strong>
                  <ul className="columns-list">
                    {selectedNodeData.columns.map((column) => (
                      <li key={column}>{column}</li>
                    ))}
                  </ul>
                </div>
              )}
          </div>

          {connectedEdges.length > 0 && (
            <div className="connections-section">
              <h4>Connections ({connectedEdges.length})</h4>
              {connectedEdges.map((edge) => (
                <div key={edge.id} className="connection-item">
                  <div className="connection-type">{edge.type}</div>
                  <div className="connection-details">
                    {edge.source === selectedNode ? (
                      <span>
                        →{" "}
                        {
                          graphData.nodes.find((n) => n.id === edge.target)
                            ?.label
                        }
                      </span>
                    ) : (
                      <span>
                        ←{" "}
                        {
                          graphData.nodes.find((n) => n.id === edge.source)
                            ?.label
                        }
                      </span>
                    )}
                  </div>
                  {edge.sourceColumn && edge.targetColumn && (
                    <div className="column-mapping">
                      {edge.sourceColumn} → {edge.targetColumn}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="no-selection">
          <p>Select a node to view its details</p>
        </div>
      )}
    </div>
  );

  const renderOverviewTab = () => (
    <div className="overview-section">
      <h3>Graph Overview</h3>
      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-value">{graphData.nodes.length}</div>
          <div className="stat-label">Total Nodes</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{graphData.edges.length}</div>
          <div className="stat-label">Total Edges</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{availableDatabases.length}</div>
          <div className="stat-label">Databases</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{availableSchemas.length}</div>
          <div className="stat-label">Schemas</div>
        </div>
      </div>

      <div className="type-breakdown">
        <h4>Node Types</h4>
        {availableNodeTypes.map((type) => {
          const count = graphData.nodes.filter(
            (node) => node.type === type
          ).length;
          return (
            <div key={type} className="type-stat">
              <span className={`type-indicator ${type}`}></span>
              <span className="type-name capitalize">{type}</span>
              <span className="type-count">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className={`sidebar ${isOpen ? "open" : "closed"}`}>
      <div className="sidebar-header">
        <div className="sidebar-tabs">
          <button
            className={`tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>
          <button
            className={`tab ${activeTab === "filters" ? "active" : ""}`}
            onClick={() => setActiveTab("filters")}
          >
            Filters
          </button>
          <button
            className={`tab ${activeTab === "details" ? "active" : ""}`}
            onClick={() => setActiveTab("details")}
          >
            Details
          </button>
        </div>
      </div>

      <div className="sidebar-content">
        {activeTab === "overview" && renderOverviewTab()}
        {activeTab === "filters" && renderFiltersTab()}
        {activeTab === "details" && renderDetailsTab()}
      </div>
    </div>
  );
};

export default Sidebar;
