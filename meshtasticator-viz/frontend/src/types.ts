export interface SimConfig {
  nr_nodes: number;
  xsize: number;
  ysize: number;
  hop_limit: number;
  simtime_min: number;
  modem_preset: string;
  region: string;
  pathloss_model: number;
  seed: number | null;
}

export interface SimNode {
  id: number;
  x: number;
  y: number;
  z: number;
  reachable_ids: number[];
  role: string;
  hop_limit: number;
}

export interface SimPacket {
  seq: number;
  from: number;
  to: number;
  tx_node: number;
  hop_limit: number;
  gen_time_ms: number;
  time_on_air_ms: number;
  collided: boolean[];
  received: boolean[];
}

export interface SimMessage {
  seq: number;
  from: number;
  to: number;
  path: number[];
  hop_count: number;
  gen_time_ms: number;
}

export interface SimStats {
  collisionRate: number;
  reachability: number;
  usefulness: number;
  meanDelay_ms: number;
  txAirUtilization: number;
  nrCollisions: number;
  nrReceived: number;
  nrUseful: number;
  nrMessages: number;
  nrPackets: number;
  totalPairs: number;
}

export interface SimResult {
  id: string;
  config: SimConfig;
  nodes: SimNode[];
  connectivity_matrix: boolean[][];
  pathloss_matrix: number[][] | null;
  packets: SimPacket[];
  messages: SimMessage[];
  stats: SimStats;
}
