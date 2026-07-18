import re

with open('/app/Meshtasticator/lib/interactive.py') as f:
    src = f.read()

# 1. Remove choices restriction for nrNodes (limit 0-10) — compose may have more
src = src.replace(
    "parser.add_argument('nrNodes', type=int, nargs='?', choices=range(0, 11), default=0)",
    "parser.add_argument('nrNodes', type=int, nargs='?', default=0)"
)

# 2. Add --compose argument after --verbose
src = src.replace(
    "parser.add_argument('-v', '--verbose', action='store_true', help='enable debug logging')",
    "parser.add_argument('-v', '--verbose', action='store_true', help='enable debug logging')\n"
    "parser.add_argument('--compose', action='store_true', default=False, help='run in Docker Compose mode (nodes are separate containers)')"
)

# 3. In __init__, set self.compose, read NR_NODES from env in compose mode
src = src.replace(
    "self.emulateCollisions = args.collisions",
    "self.emulateCollisions = args.collisions\n"
    "        self.compose = args.compose or os.environ.get('COMPOSE_MODE') == '1'\n"
    "        if self.compose:\n"
    "            conf.NR_NODES = int(os.environ.get('NR_NODES', '5'))\n"
    "            foundNodes = True\n"
    "            config = [None for _ in range(conf.NR_NODES)]"
)

# 4. In init_nodes, return immediately if compose mode
src = src.replace(
    "def init_nodes(self, args):\n"
    "        if self.docker:",
    "def init_nodes(self, args):\n"
    "        if self.compose:\n"
    "            print('Compose mode: nodes are managed by Docker Compose')\n"
    "            print('Waiting for node containers to be ready...')\n"
    "            time.sleep(10)\n"
    "            return\n"
    "        if self.docker:"
)

# 5. In init_forward, longer wait in compose mode
src = src.replace(
    "        else:\n"
    "            time.sleep(4)  # Allow instances to start up their TCP service",
    "        else:\n"
    "            wait = 15 if self.compose else 4\n"
    "            time.sleep(wait)  # Allow instances to start up their TCP service"
)

# 6. In init_communication, connect via Docker DNS hostnames in compose mode
# Use unique surrounding context to avoid matching reconnect_nodes
src = src.replace(
    "                iface = tcp_interface.TCPInterface(hostname=\"localhost\", portNumber=n.TCPPort)\n"
    "                n.add_interface(iface)",
    "                hostname = f'node-{n.nodeid}' if self.compose else 'localhost'\n"
    "                port = (4401 if self.compose else n.TCPPort)\n"
    "                iface = tcp_interface.TCPInterface(hostname=hostname, portNumber=port)\n"
    "                n.add_interface(iface)"
)

# 7. In reconnect_nodes, also use Docker DNS hostnames in compose mode
src = src.replace(
    "                try:\n"
    "                    iface = tcp_interface.TCPInterface(hostname=\"localhost\", portNumber=n.TCPPort)\n"
    "                    n.add_interface(iface)\n"
    "                except OSError:",
    "                try:\n"
    "                    hostname = f'node-{n.nodeid}' if self.compose else 'localhost'\n"
    "                    port = (4401 if self.compose else n.TCPPort)\n"
    "                    iface = tcp_interface.TCPInterface(hostname=hostname, portNumber=port)\n"
    "                    n.add_interface(iface)\n"
    "                except OSError:"
)

# 8. In close_nodes, skip container stop if compose mode
src = src.replace(
    "        if self.docker:\n"
    "            self.stop_container()",
    "        if self.docker and not self.compose:\n"
    "            self.stop_container()"
)

# 9. Call env overrides after conf = Config()
src = src.replace(
    "conf = Config()",
    "conf = Config()\nconf._apply_env_overrides()"
)

# 10. Add import json
src = src.replace("import os\n", "import os\nimport json\n")

# 10. Add export_results method before close_nodes
src = src.replace(
    "    def close_nodes(self):\n"
    "        print(\"\\nClosing all nodes...\")",
    "    def export_results(self, path):\n"
    "        import os as _os\n"
    "        data = {\n"
    '            "config": {\n'
    '                "nrNodes": conf.NR_NODES,\n'
    '                "xSize": conf.XSIZE,\n'
    '                "ySize": conf.YSIZE,\n'
    '                "simtimeMs": conf.SIMTIME,\n'
    '                "modemPreset": conf.MODEM_PRESET,\n'
    '                "hopLimit": conf.hopLimit,\n'
    '                "pathlossModel": conf.MODEL\n'
    "            },\n"
    '            "nodes": [\n'
    "                {\n"
    '                    "nodeId": n.nodeid,\n'
    '                    "hwId": n.hwId,\n'
    '                    "position": {"x": n.position.x, "y": n.position.y},\n'
    '                    "role": (\n'
    '                        "router" if n.isRouter\n'
    '                        else "repeater" if n.isRepeater\n'
    '                        else "client_mute" if n.isClientMute\n'
    '                        else "client"\n'
    "                    ),\n"
    '                    "hopLimit": n.hopLimit,\n'
    '                    "antennaGain": n.antennaGain,\n'
    '                    "neighborInfo": n.neighborInfo,\n'
    '                    "stats": {\n'
    '                        "packetsTx": n.numPacketsTx,\n'
    '                        "packetsRx": n.numPacketsRx,\n'
    '                        "packetsRxBad": n.numPacketsRxBad,\n'
    '                        "packetsRxDupe": n.numRxDupe,\n'
    '                        "packetsTxRelay": n.numTxRelay,\n'
    '                        "packetsTxRelayCanceled": n.numTxRelayCanceled\n'
    "                    },\n"
    '                    "channelUtilization": [\n'
    "                        {\"timestamp\": n.timestamps[i], \"utilization\": n.channelUtilization[i]}\n"
    "                        for i in range(min(len(n.timestamps), len(n.channelUtilization)))\n"
    "                    ],\n"
    '                    "airUtilTx": [\n'
    "                        {\"timestamp\": n.timestamps[i], \"utilization\": n.airUtilTx[i]}\n"
    "                        for i in range(min(len(n.timestamps), len(n.airUtilTx)))\n"
    "                    ]\n"
    "                }\n"
    "                for n in self.nodes\n"
    "            ],\n"
    '            "messages": [\n'
    "                {\n"
    '                    "localId": m.localId,\n'
    '                    "from": m.packet.get("from") if not hasattr(m, "transmitter") or m.transmitter is None or m.transmitter is False else m.transmitter.nodeid,\n'
    '                    "decoded": m.packet.get("decoded"),\n'
    '                    "receivers": [r.nodeid for r in m.receivers] if hasattr(m, "receivers") else [],\n'
    '                    "rssis": list(m.rssis) if hasattr(m, "rssis") else [],\n'
    '                    "snrs": list(m.snrs) if hasattr(m, "snrs") else []\n'
    "                }\n"
    "                for m in self.messages\n"
    "            ],\n"
    '            "metrics": {\n'
    '                "totalMessages": len(self.messages),\n'
    '                "totalPacketsTx": sum(n.numPacketsTx for n in self.nodes),\n'
    '                "totalPacketsRx": sum(n.numPacketsRx for n in self.nodes),\n'
    '                "totalPacketsRxBad": sum(n.numPacketsRxBad for n in self.nodes),\n'
    '                "totalPacketsRxDupe": sum(n.numRxDupe for n in self.nodes),\n'
    '                "totalPacketsTxRelay": sum(n.numTxRelay for n in self.nodes),\n'
    '                "avgHops": (\n'
    "                    sum(len(getattr(m, 'receivers', [])) for m in self.messages) / len(self.messages)\n"
    "                    if self.messages else 0\n"
    "                ),\n"
    '                "deliveryRate": (\n'
    "                    sum(1 for m in self.messages if len(getattr(m, 'receivers', [])) > 0) / len(self.messages)\n"
    "                    if self.messages else 0\n"
    "                )\n"
    "            }\n"
    "        }\n"
    "        _os.makedirs(_os.path.dirname(path), exist_ok=True)\n"
    "        with open(path, 'w') as _f:\n"
    "            json.dump(data, _f, indent=2, default=str)\n"
    '        print(f"Exported results to {path}")\n'
    "\n"
    "    def close_nodes(self):\n"
    '        print("\\nClosing all nodes...")'
)

# 11. Call export_results at end of close_nodes if compose mode
src = src.replace(
    "        if self.forwardToClient:\n"
    "            self.wantExit = True\n"
    "            if self.forwardSocket is not None:\n"
    "                self.forwardSocket.close()\n"
    "            if self.clientSocket is not None:\n"
    "                self.clientSocket.close()\n"
    "\n"
    "    @staticmethod\n"
    "    def exit_simulator(node):",
    "        if self.forwardToClient:\n"
    "            self.wantExit = True\n"
    "            if self.forwardSocket is not None:\n"
    "                self.forwardSocket.close()\n"
    "            if self.clientSocket is not None:\n"
    "                self.clientSocket.close()\n"
    "        if getattr(self, 'compose', False):\n"
    '            self.export_results("/data/results.json")\n'
    "\n"
    "    @staticmethod\n"
    "    def exit_simulator(node):"
)

with open('/app/Meshtasticator/lib/interactive.py', 'w') as f:
    f.write(src)
print('Patched lib/interactive.py')
