declare module 'cytoscape-dagre' {
  import { Ext } from 'cytoscape';
  
  interface DagreLayoutOptions {
    name: 'dagre';
    nodeSep?: number;
    edgeSep?: number;
    rankSep?: number;
    rankDir?: 'TB' | 'BT' | 'LR' | 'RL';
    align?: 'UL' | 'UR' | 'DL' | 'DR';
    ranker?: 'network-simplex' | 'tight-tree' | 'longest-path';
    minLen?: (edge: any) => number;
    edgeWeight?: (edge: any) => number;
    fit?: boolean;
    padding?: number;
    spacingFactor?: number;
    nodeDimensionsIncludeLabels?: boolean;
    animate?: boolean;
    animateFilter?: (node: any, i: number) => boolean;
    animationDuration?: number;
    animationEasing?: string;
    boundingBox?: any;
    transform?: (node: any, position: any) => any;
    ready?: () => void;
    stop?: () => void;
  }

  const dagre: Ext;
  export = dagre;
}

declare module 'cytoscape-cose-bilkent' {
  import { Ext } from 'cytoscape';
  
  interface CoseLayoutOptions {
    name: 'cose-bilkent';
    quality?: 'default' | 'draft' | 'proof';
    nodeDimensionsIncludeLabels?: boolean;
    refresh?: number;
    fit?: boolean;
    padding?: number;
    randomize?: boolean;
    nodeRepulsion?: number;
    idealEdgeLength?: number;
    edgeElasticity?: number;
    nestingFactor?: number;
    gravity?: number;
    numIter?: number;
    tile?: boolean;
    animate?: boolean | string;
    animationDuration?: number;
    tilingPaddingVertical?: number;
    tilingPaddingHorizontal?: number;
    gravityRangeCompound?: number;
    gravityCompound?: number;
    gravityRange?: number;
    initialEnergyOnIncremental?: number;
    stop?: () => void;
    ready?: () => void;
  }

  const cose: Ext;
  export = cose;
}
