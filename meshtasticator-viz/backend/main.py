from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional

from simulator import run_simulation, SCENARIOS

app = FastAPI(title="Meshtastic Mesh Visualizer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class SimulateRequest(BaseModel):
    nr_nodes: int = Field(default=10, ge=2, le=100, description="Number of nodes")
    xsize: float = Field(default=15000, ge=100, description="Area width (m)")
    ysize: float = Field(default=15000, ge=100, description="Area height (m)")
    hop_limit: int = Field(default=3, ge=1, le=7, description="Mesh hop limit")
    simtime_min: float = Field(default=30, ge=0.1, description="Simulation duration (minutes)")
    modem_preset: str = Field(default="LONG_FAST", description="LoRa modem preset")
    region: str = Field(default="US", description="Frequency region")
    pathloss_model: int = Field(default=5, ge=0, le=6, description="Path loss model index")
    seed: Optional[int] = Field(default=None, description="Random seed")

results_cache = {}

@app.get("/api/scenarios")
def get_scenarios():
    return {"scenarios": list(SCENARIOS.keys()), "details": SCENARIOS}

@app.post("/api/simulate")
def simulate(req: SimulateRequest):
    try:
        data = run_simulation(
            nr_nodes=req.nr_nodes,
            xsize=req.xsize,
            ysize=req.ysize,
            hop_limit=req.hop_limit,
            simtime_min=req.simtime_min,
            modem_preset=req.modem_preset,
            region=req.region,
            pathloss_model=req.pathloss_model,
            seed=req.seed,
        )
        results_cache[data["id"]] = data
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/results/{sim_id}")
def get_result(sim_id: str):
    if sim_id not in results_cache:
        raise HTTPException(status_code=404, detail="Simulation not found")
    return results_cache[sim_id]

@app.get("/api/health")
def health():
    return {"status": "ok"}
