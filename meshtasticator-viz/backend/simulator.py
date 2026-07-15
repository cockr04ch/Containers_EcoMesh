import sys, os, copy, random, io, base64
sys.path.insert(0, '/app/Meshtasticator')

import matplotlib
matplotlib.use('Agg')

import numpy as np
from lib.config import Config
from lib.node import NodeConfig, default_generate_node_list
from lib.discrete_event_sim import DiscreteEventSim
from lib.point import Point
from lib.common import find_random_position

SCENARIOS = {
    "tiny":    {"nr_nodes": 3,  "xsize": 5000,  "ysize": 5000,  "hop_limit": 3, "simtime_min": 5,  "modem_preset": "LONG_FAST", "region": "US"},
    "small":   {"nr_nodes": 5,  "xsize": 10000, "ysize": 10000, "hop_limit": 3, "simtime_min": 10, "modem_preset": "LONG_FAST", "region": "US"},
    "medium":  {"nr_nodes": 10, "xsize": 15000, "ysize": 15000, "hop_limit": 3, "simtime_min": 30, "modem_preset": "LONG_FAST", "region": "US"},
    "large":   {"nr_nodes": 15, "xsize": 20000, "ysize": 20000, "hop_limit": 4, "simtime_min": 30, "modem_preset": "LONG_MODERATE", "region": "US"},
    "dense":   {"nr_nodes": 30, "xsize": 15000, "ysize": 15000, "hop_limit": 3, "simtime_min": 60, "modem_preset": "LONG_FAST", "region": "US"},
}

def make_config(nr_nodes=10, xsize=15000, ysize=15000, hop_limit=3,
                simtime_min=30, modem_preset="LONG_FAST", region="US",
                pathloss_model=5, seed=42):
    conf = Config()
    conf.NR_NODES = nr_nodes
    conf.XSIZE = xsize
    conf.YSIZE = ysize
    conf.hopLimit = hop_limit
    conf.MODEM_PRESET = modem_preset
    if region in conf.regions:
        conf.REGION = conf.regions[region]
    conf.MODEL = pathloss_model
    conf.SEED = seed
    conf.SIMTIME = int(simtime_min * 60 * 1000)
    conf.PTX = conf.REGION["power_limit"]
    preset = conf.MODEM_PRESETS[modem_preset]
    conf.FREQ = conf.REGION["freq_start"] + preset["bw"] * conf.CHANNEL_NUM
    conf.MODEL_ASYMMETRIC_LINKS = False
    conf.MOVEMENT_ENABLED = False
    conf.GUI_ENABLED = False
    conf.PLOT = False
    return conf

COUNTER = 0

def run_simulation(nr_nodes=10, xsize=15000, ysize=15000, hop_limit=3,
                   simtime_min=30, modem_preset="LONG_FAST", region="US",
                   pathloss_model=5, seed=None):
    global COUNTER
    COUNTER += 1
    sim_id = f"sim_{COUNTER}"

    if seed is None:
        seed = random.randint(0, 99999)

    conf = make_config(nr_nodes, xsize, ysize, hop_limit, simtime_min,
                       modem_preset, region, pathloss_model, seed)

    np.random.seed(seed)
    random.seed(seed)

    node_configs = default_generate_node_list(conf)
    sim = DiscreteEventSim(conf, node_configs)
    sim.run_simulation()

    results = sim.get_results()
    state = sim.mutated_state

    nodes_data = []
    for n in state.nodes:
        reachable = list(state.connectivity_map.get(n.nodeid, []))
        nodes_data.append({
            "id": n.nodeid,
            "x": round(n.position.x, 1),
            "y": round(n.position.y, 1),
            "z": round(n.position.z, 1),
            "reachable_ids": reachable,
            "role": str(n.role.value) if hasattr(n.role, 'value') else str(n.role),
            "hop_limit": n.hopLimit,
        })

    n_nodes = len(state.nodes)
    cm = [[False] * n_nodes for _ in range(n_nodes)]
    for n in state.nodes:
        for r_id in state.connectivity_map.get(n.nodeid, []):
            cm[n.nodeid][r_id] = True

    pl_matrix = None
    if hasattr(state, 'baseline_pathloss_matrix') and state.baseline_pathloss_matrix is not None:
        pl = state.baseline_pathloss_matrix
        pl_matrix = [[round(float(pl[i][j]), 2) if pl[i][j] is not None and pl[i][j] != 0 else 0
                       for j in range(n_nodes)] for i in range(n_nodes)]

    packets_data = []
    for p in state.packets:
        packets_data.append({
            "seq": p.seq,
            "from": p.origTxNodeId,
            "to": p.destId,
            "tx_node": p.txNodeId,
            "hop_limit": p.hopLimit,
            "gen_time_ms": round(p.genTime, 1),
            "time_on_air_ms": round(p.timeOnAir, 2) if hasattr(p, 'timeOnAir') else 0,
            "collided": [p.collidedAtN[i] for i in range(n_nodes)] if hasattr(p, 'collidedAtN') else [],
            "received": [p.receivedAtN[i] for i in range(n_nodes)] if hasattr(p, 'receivedAtN') else [],
        })

    messages_data = []
    msg_paths = {}
    for p in state.packets:
        seq = p.seq
        if seq not in msg_paths:
            msg_paths[seq] = []
        if p.txNodeId not in msg_paths[seq]:
            msg_paths[seq].append(p.txNodeId)

    for seq, path in msg_paths.items():
        first_p = next((p for p in state.packets if p.seq == seq), None)
        if first_p:
            messages_data.append({
                "seq": seq,
                "from": first_p.origTxNodeId,
                "to": first_p.destId,
                "path": path,
                "hop_count": len(path) - 1,
                "gen_time_ms": round(first_p.genTime, 1),
            })

    def safe_float(v, default=0.0):
        if v is None:
            return default
        try:
            return float(v)
        except (TypeError, ValueError):
            return default

    def safe_int(v, default=0):
        if v is None:
            return default
        try:
            return int(v)
        except (TypeError, ValueError):
            return default

    stats = {
        "collisionRate": round(safe_float(results["collisionRate"]), 4),
        "reachability": round(safe_float(results["nodeReach"]), 4),
        "usefulness": round(safe_float(results["usefulness"]), 4),
        "meanDelay_ms": round(safe_float(results["meanDelay"]), 2),
        "txAirUtilization": round(safe_float(results["txAirUtilizationRate"]), 6),
        "nrCollisions": safe_int(results["nrCollisions"]),
        "nrReceived": safe_int(results["nrReceived"]),
        "nrUseful": safe_int(results["nrUseful"]),
        "nrMessages": safe_int(results["messageSeq"]),
        "nrPackets": len(state.packets),
        "totalPairs": safe_int(results["totalPairs"]) if "totalPairs" in results.results else 0,
    }

    return {
        "id": sim_id,
        "config": {
            "nr_nodes": nr_nodes,
            "xsize": xsize,
            "ysize": ysize,
            "hop_limit": hop_limit,
            "simtime_min": simtime_min,
            "modem_preset": modem_preset,
            "region": region,
            "pathloss_model": pathloss_model,
            "seed": seed,
        },
        "nodes": nodes_data,
        "connectivity_matrix": cm,
        "pathloss_matrix": pl_matrix,
        "packets": packets_data,
        "messages": messages_data,
        "stats": stats,
    }
