import React, { useState } from "react";
import "./App.css";
import NetworkGraph from "./components/NetworkGraph";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ConnectionForm from "./components/ConnectionForm";
import LineageQueryForm from "./components/LineageQueryForm";
import { GraphData, FilterOptions } from "./types/types";
import { SnowflakeConnection } from "./services/LineageService";

const App: React.FC = () => {
  const [connection, setConnection] = useState<SnowflakeConnection | null>(
    null
  );
  const [graphData, setGraphData] = useState<GraphData>({
    nodes: [],
    edges: [],
  });

  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    databases: [],
    schemas: [],
    tables: [],
    nodeTypes: ["table", "view", "query", "dashboard"],
  });

  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnectionSuccess = (newConnection: SnowflakeConnection) => {
    setConnection(newConnection);
    setError(null);
  };

  const handleLineageExtracted = (data: GraphData) => {
    setGraphData(data);
    setIsLoading(false);
    setError(null);

    // Update filter options based on new data
    const databases = Array.from(
      new Set(data.nodes.map((node) => node.database))
    );
    const schemas = Array.from(new Set(data.nodes.map((node) => node.schema)));
    const tables = Array.from(
      new Set(data.nodes.map((node) => node.label.split(".")[0]))
    );

    setFilterOptions({
      databases,
      schemas,
      tables,
      nodeTypes: ["table", "view", "query", "dashboard"],
    });
  };

  const handleDisconnect = () => {
    setConnection(null);
    setGraphData({ nodes: [], edges: [] });
    setSelectedNode(null);
    setError(null);
    setFilterOptions({
      databases: [],
      schemas: [],
      tables: [],
      nodeTypes: ["table", "view", "query", "dashboard"],
    });
  };

  const handleNewQuery = () => {
    setGraphData({ nodes: [], edges: [] });
    setSelectedNode(null);
    setError(null);
    setFilterOptions({
      databases: [],
      schemas: [],
      tables: [],
      nodeTypes: ["table", "view", "query", "dashboard"],
    });
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setIsLoading(false);
  };

  // Show connection form if not connected
  if (!connection) {
    return (
      <div className="app">
        <Header onToggleSidebar={() => {}} sidebarOpen={false} />
        <div className="app-content centered">
          <ConnectionForm onConnectionSuccess={handleConnectionSuccess} />
        </div>
      </div>
    );
  }

  // Show query form if connected but no data
  if (graphData.nodes.length === 0) {
    return (
      <div className="app">
        <Header
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
        />
        <div className="app-content">
          <Sidebar
            isOpen={sidebarOpen}
            graphData={graphData}
            filterOptions={filterOptions}
            onFilterChange={setFilterOptions}
            selectedNode={selectedNode}
          />
          <div
            className={`main-content ${
              sidebarOpen ? "with-sidebar" : "full-width"
            }`}
          >
            <div className="query-form-container">
              <div className="connection-status">
                <div className="connection-info">
                  <span className="connection-indicator connected"></span>
                  <div>
                    <strong>Connected to Snowflake</strong>
                    <p>
                      {connection.database}.{connection.schema}
                    </p>
                  </div>
                </div>
                <button className="disconnect-btn" onClick={handleDisconnect}>
                  Disconnect
                </button>
              </div>

              {error && <div className="global-error">{error}</div>}

              <LineageQueryForm
                connection={connection}
                onLineageExtracted={handleLineageExtracted}
                onError={handleError}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show graph visualization
  return (
    <div className="app">
      <Header
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
      />
      <div className="app-content">
        <Sidebar
          isOpen={sidebarOpen}
          graphData={graphData}
          filterOptions={filterOptions}
          onFilterChange={setFilterOptions}
          selectedNode={selectedNode}
        />
        <div
          className={`main-content ${
            sidebarOpen ? "with-sidebar" : "full-width"
          }`}
        >
          <div className="graph-header">
            <div className="graph-actions">
              <button className="new-query-btn" onClick={handleNewQuery}>
                New Query
              </button>
              <button className="disconnect-btn" onClick={handleDisconnect}>
                Disconnect
              </button>
            </div>
            <div className="connection-status small">
              <span className="connection-indicator connected"></span>
              <span>
                {connection.database}.{connection.schema}
              </span>
            </div>
          </div>

          {error && <div className="global-error">{error}</div>}

          <NetworkGraph
            data={graphData}
            filterOptions={filterOptions}
            onNodeSelect={setSelectedNode}
            selectedNode={selectedNode}
          />
        </div>
      </div>
    </div>
  );
};

export default App;
