import React, { useEffect, useRef, useState } from "react";
import cytoscape, { Core, ElementDefinition } from "cytoscape";
import dagre from "cytoscape-dagre";
import cose from "cytoscape-cose-bilkent";
import {
  GraphData,
  FilterOptions,
  CytoscapeNode,
  CytoscapeEdge,
} from "../types/types";
import "./NetworkGraph.css";

// Register the layout extensions
cytoscape.use(dagre);
cytoscape.use(cose);

interface NetworkGraphProps {
  data: GraphData;
  filterOptions: FilterOptions;
  onNodeSelect: (nodeId: string | null) => void;
  selectedNode: string | null;
}

const NetworkGraph: React.FC<NetworkGraphProps> = ({
  data,
  filterOptions,
  onNodeSelect,
  selectedNode,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const [layout, setLayout] = useState<"dagre" | "cose" | "circle">("dagre");

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Cytoscape
    const cy = cytoscape({
      container: containerRef.current,
      elements: [],
      style: [
        {
          selector: "node",
          style: {
            "background-color": "#3498db",
            label: "data(label)",
            "text-valign": "center",
            "text-halign": "center",
            color: "#fff",
            "font-size": "12px",
            "font-weight": "bold",
            width: "80px",
            height: "40px",
            shape: "roundrectangle",
            "border-width": 2,
            "border-color": "#2980b9",
            "text-wrap": "wrap",
            "text-max-width": "70px",
          },
        },
        {
          selector: 'node[type="table"]',
          style: {
            "background-color": "#e74c3c",
            "border-color": "#c0392b",
          },
        },
        {
          selector: 'node[type="view"]',
          style: {
            "background-color": "#f39c12",
            "border-color": "#e67e22",
          },
        },
        {
          selector: 'node[type="query"]',
          style: {
            "background-color": "#9b59b6",
            "border-color": "#8e44ad",
          },
        },
        {
          selector: 'node[type="dashboard"]',
          style: {
            "background-color": "#27ae60",
            "border-color": "#229954",
          },
        },
        {
          selector: "node:selected",
          style: {
            "border-width": 4,
            "border-color": "#ff6b6b",
            "background-color": "#ff9ff3",
          },
        },
        {
          selector: "edge",
          style: {
            width: 3,
            "line-color": "#95a5a6",
            "target-arrow-color": "#95a5a6",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier",
            "arrow-scale": 1.2,
          },
        },
        {
          selector: 'edge[type="foreign_key"]',
          style: {
            "line-color": "#e74c3c",
            "target-arrow-color": "#e74c3c",
            "line-style": "solid",
          },
        },
        {
          selector: 'edge[type="view_dependency"]',
          style: {
            "line-color": "#f39c12",
            "target-arrow-color": "#f39c12",
            "line-style": "dashed",
          },
        },
        {
          selector: 'edge[type="data_flow"]',
          style: {
            "line-color": "#3498db",
            "target-arrow-color": "#3498db",
            "line-style": "dotted",
          },
        },
        {
          selector: "edge:selected",
          style: {
            "line-color": "#ff6b6b",
            "target-arrow-color": "#ff6b6b",
            width: 5,
          },
        },
      ],
      layout: {
        name: "dagre" as any,
        padding: 50,
        spacingFactor: 1.5,
        nodeDimensionsIncludeLabels: true,
        rankDir: 'TB',
        fit: true,
      } as any,
    });

    // Add event listeners
    cy.on("tap", "node", (event) => {
      const nodeId = event.target.id();
      onNodeSelect(nodeId);
    });

    cy.on("tap", (event) => {
      if (event.target === cy) {
        onNodeSelect(null);
      }
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
    };
  }, [onNodeSelect]);

  // Update graph data
  useEffect(() => {
    if (!cyRef.current) return;

    const cy = cyRef.current;

    // Filter data based on filter options
    const filteredNodes = data.nodes.filter((node) => {
      if (
        filterOptions.databases.length > 0 &&
        !filterOptions.databases.includes(node.database)
      ) {
        return false;
      }
      if (
        filterOptions.schemas.length > 0 &&
        !filterOptions.schemas.includes(node.schema)
      ) {
        return false;
      }
      if (
        filterOptions.nodeTypes.length > 0 &&
        !filterOptions.nodeTypes.includes(node.type)
      ) {
        return false;
      }
      return true;
    });

    const filteredNodeIds = new Set(filteredNodes.map((node) => node.id));
    const filteredEdges = data.edges.filter(
      (edge) =>
        filteredNodeIds.has(edge.source) && filteredNodeIds.has(edge.target)
    );

    // Convert to Cytoscape format
    const cytoscapeNodes: CytoscapeNode[] = filteredNodes.map((node) => ({
      data: {
        id: node.id,
        label: node.label,
        type: node.type,
        database: node.database,
        schema: node.schema,
        columns: node.columns,
      },
    }));

    const cytoscapeEdges: CytoscapeEdge[] = filteredEdges.map((edge) => ({
      data: {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
        sourceColumn: edge.sourceColumn,
        targetColumn: edge.targetColumn,
      },
    }));

    // Update the graph
    cy.elements().remove();
    cy.add([...cytoscapeNodes, ...cytoscapeEdges]);

    // Apply layout
    const layoutConfig: any = {
      name: layout,
      padding: 50,
      spacingFactor: layout === "dagre" ? 1.5 : 2,
      nodeDimensionsIncludeLabels: true,
      fit: true,
      ...(layout === "dagre" && {
        rankDir: 'TB',
        ranker: 'network-simplex',
      }),
      ...(layout === "cose" && {
        idealEdgeLength: 100,
        nodeOverlap: 20,
        refresh: 20,
        randomize: false,
        componentSpacing: 100,
        nodeRepulsion: 400000,
        edgeElasticity: 100,
        nestingFactor: 5,
        gravity: 80,
        numIter: 1000,
        initialTemp: 200,
        coolingFactor: 0.95,
        minTemp: 1.0,
      }),
    };

    cy.layout(layoutConfig).run();
  }, [data, filterOptions, layout]);

  // Handle node selection
  useEffect(() => {
    if (!cyRef.current) return;

    const cy = cyRef.current;
    cy.elements().removeClass("selected");

    if (selectedNode) {
      cy.getElementById(selectedNode).addClass("selected");
      // Also highlight connected edges
      cy.getElementById(selectedNode).connectedEdges().addClass("selected");
    }
  }, [selectedNode]);

  const handleLayoutChange = (newLayout: "dagre" | "cose" | "circle") => {
    setLayout(newLayout);
  };

  const handleFitToScreen = () => {
    if (cyRef.current) {
      cyRef.current.fit();
    }
  };

  const handleZoomIn = () => {
    if (cyRef.current) {
      cyRef.current.zoom(cyRef.current.zoom() * 1.2);
    }
  };

  const handleZoomOut = () => {
    if (cyRef.current) {
      cyRef.current.zoom(cyRef.current.zoom() * 0.8);
    }
  };

  return (
    <div className="network-graph">
      <div className="graph-controls">
        <div className="layout-controls">
          <label>Layout:</label>
          <select
            value={layout}
            onChange={(e) => handleLayoutChange(e.target.value as any)}
          >
            <option value="dagre">Hierarchical (Dagre)</option>
            <option value="cose">Force-directed (Cose)</option>
            <option value="circle">Circle</option>
          </select>
        </div>
        <div className="zoom-controls">
          <button onClick={handleZoomIn} title="Zoom In">
            +
          </button>
          <button onClick={handleZoomOut} title="Zoom Out">
            -
          </button>
          <button onClick={handleFitToScreen} title="Fit to Screen">
            ⌂
          </button>
        </div>
      </div>
      <div ref={containerRef} className="cytoscape-container" />
      <div className="legend">
        <h4>Legend</h4>
        <div className="legend-item">
          <span className="legend-color table"></span>
          <span>Table</span>
        </div>
        <div className="legend-item">
          <span className="legend-color view"></span>
          <span>View</span>
        </div>
        <div className="legend-item">
          <span className="legend-color query"></span>
          <span>Query</span>
        </div>
        <div className="legend-item">
          <span className="legend-color dashboard"></span>
          <span>Dashboard</span>
        </div>
      </div>
    </div>
  );
};

export default NetworkGraph;
