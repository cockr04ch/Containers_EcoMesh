export interface NodeData {
  nodeId: number
  hwId: number
  position: { x: number; y: number }
  role: string
  hopLimit: number
  antennaGain: number
  neighborInfo: boolean
  stats: {
    packetsTx: number
    packetsRx: number
    packetsRxBad: number
    packetsRxDupe: number
    packetsTxRelay: number
    packetsTxRelayCanceled: number
  }
  channelUtilization: { timestamp: number; utilization: number }[]
  airUtilTx: { timestamp: number; utilization: number }[]
}

export interface MessageData {
  localId: number
  from: number
  decoded?: number
  receivers: number[]
  rssis: number[]
  snrs: number[]
}

export interface ConfigData {
  nrNodes: number
  xSize: number
  ySize: number
  simtimeMs: number
  modemPreset: string
  hopLimit: number
  pathlossModel: number
}

export interface MetricsData {
  totalMessages: number
  totalPacketsTx: number
  totalPacketsRx: number
  totalPacketsRxBad: number
  totalPacketsRxDupe: number
  totalPacketsTxRelay: number
  avgHops: number
  deliveryRate: number
}

export interface NodeStatusEntry {
  container: string
  status: string
  nodeId: number
}

export type NodeStatus = Record<number, NodeStatusEntry>

export interface ResultsData {
  config?: ConfigData
  nodes?: NodeData[]
  messages?: MessageData[]
  metrics?: MetricsData
}
