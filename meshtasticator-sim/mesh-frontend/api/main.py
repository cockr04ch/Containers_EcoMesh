from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import docker
import json
import os
import time
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("mesh-api")

app = FastAPI(title="Meshtasticator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    docker_client = docker.from_env()
    docker_client.ping()
    logger.info("Docker client connected")
except Exception as e:
    docker_client = None
    logger.warning(f"Docker not available: {e}")

DATA_PATH = "/data/results.json"
_cache = {"data": None, "mtime": 0}


def load_data():
    try:
        mtime = os.path.getmtime(DATA_PATH)
        if mtime > _cache["mtime"]:
            with open(DATA_PATH) as f:
                _cache["data"] = json.load(f)
                _cache["mtime"] = mtime
            logger.info("Loaded results.json")
        return _cache["data"]
    except (FileNotFoundError, json.JSONDecodeError):
        return None


def wait_for_data():
    data = load_data()
    if data is not None:
        return data
    logger.info("Waiting for results.json...")
    for i in range(60):
        time.sleep(2)
        data = load_data()
        if data is not None:
            return data
    return {"error": "No results available yet"}


@app.get("/api/status")
def get_status():
    exists = os.path.exists(DATA_PATH)
    return {
        "ready": exists,
        "file": os.path.basename(DATA_PATH) if exists else None,
    }


@app.get("/api/nodes")
def get_nodes():
    data = wait_for_data()
    return data.get("nodes", []) if "error" not in data else data


@app.get("/api/messages")
def get_messages():
    data = wait_for_data()
    return data.get("messages", []) if "error" not in data else data


@app.get("/api/metrics")
def get_metrics():
    data = wait_for_data()
    if "error" in data:
        return data
    return {
        "config": data.get("config", {}),
        "metrics": data.get("metrics", {}),
    }


class CommandBody(BaseModel):
    action: str
    nodeId: int


@app.post("/api/command")
def send_command(body: CommandBody):
    if docker_client is None:
        raise HTTPException(503, "Docker not available")

    container_name = f"meshtasticator-node-{body.nodeId}"
    try:
        container = docker_client.containers.get(container_name)
    except docker.errors.NotFound:
        raise HTTPException(404, f"Container {container_name} not found")

    if body.action == "kill":
        container.stop()
        logger.info(f"Killed {container_name}")
        return {"status": "killed", "nodeId": body.nodeId}
    elif body.action == "restore":
        container.start()
        logger.info(f"Restored {container_name}")
        return {"status": "restored", "nodeId": body.nodeId}
    else:
        raise HTTPException(400, f"Unknown action: {body.action}")


@app.get("/api/nodes/status")
def get_nodes_status():
    if docker_client is None:
        return {}

    containers = docker_client.containers.list(
        all=True,
        filters={"name": "meshtasticator-node-"}
    )
    result = {}
    for c in containers:
        node_id = int(c.name.split("-")[-1])
        result[node_id] = {
            "container": c.name,
            "status": c.status,
            "nodeId": node_id,
        }
    return result
