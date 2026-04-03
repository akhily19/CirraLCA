"""
CirraLCA - Flask ML API
Serves predictions from the trained RandomForest model.
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib, os, time, pandas as pd

app = Flask(__name__)
CORS(app)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "lca_model_v1.pkl")

model = None
try:
    model = joblib.load(MODEL_PATH)
    print(f"[OK] Model loaded from {MODEL_PATH}")
except FileNotFoundError:
    print("[WARN] Model not found. Run train_model.py first.")


TRANSPORT_FACTOR = {
    "Truck": 0.000062,
    "Rail": 0.000022,
    "Ship": 0.000011,
    "Truck+Ship": 0.000037,
    "Rail+Ship": 0.000017,
    "Air": 0.000602,
}


def get_interpretation(mci, emissions):
    if mci >= 0.6:
        circ_msg = "Good circularity — material lifecycle is well optimised."
    elif mci >= 0.3:
        circ_msg = "Moderate circularity — room for improvement in recycling."
    else:
        circ_msg = "Poor circularity — significant lifecycle redesign recommended."

    if emissions > 10:
        env_msg = "High emissions — urgent decarbonisation needed."
    elif emissions >= 5:
        env_msg = "Medium emissions — consider renewable energy switching."
    else:
        env_msg = "Low emissions — environmental impact is acceptable."

    return {"circularity": circ_msg, "environmental": env_msg}


@app.get("/")
def health():
    return jsonify({"status": "online", "model_loaded": model is not None})


@app.post("/api/v1/predict")
def predict():
    data = request.get_json(force=True)
    if model is None:
        return jsonify({"detail": "Model is not initialised. Run train_model.py first."}), 500

    t0 = time.perf_counter()

    features = {
        "material": data.get("material", "Aluminum"),
        "route": data.get("route", "Primary"),
        "mining_energy_MJ_per_kg": float(data.get("mining_energy_MJ_per_kg", 5)),
        "smelting_energy_MJ_per_kg": float(data.get("smelting_energy_MJ_per_kg", 10)),
        "refining_energy_MJ_per_kg": float(data.get("refining_energy_MJ_per_kg", 5)),
        "fabrication_energy_MJ_per_kg": float(data.get("fabrication_energy_MJ_per_kg", 3)),
        "recycled_content_frac": float(data.get("recycled_content_frac", 0.2)),
        "recycling_efficiency_frac": float(data.get("recycling_efficiency_frac", 0.5)),
        "recycled_output_kg_per_kg": float(data.get("recycled_output_kg_per_kg", 0.3)),
        "loop_closing_potential_USD_per_kg": float(data.get("loop_closing_potential_USD_per_kg", 0.1)),
        "reuse_potential_score": float(data.get("reuse_potential_score", 0.5)),
        "repairability_score": float(data.get("repairability_score", 0.5)),
        "product_lifetime_years": float(data.get("product_lifetime_years", 10)),
        "end_of_life_route": data.get("end_of_life_route", "Recycled"),
        "transport_distance_km": float(data.get("transport_distance_km", 500)),
        "transport_mode": data.get("transport_mode", "Truck"),
        "electricity_grid_renewable_pct": float(data.get("electricity_grid_renewable_pct", 40)),
        "renewable_electricity_frac": float(data.get("renewable_electricity_frac", 0.4)),
        "material_criticality_score": float(data.get("material_criticality_score", 0.3)),
    }

    df = pd.DataFrame([features])
    preds = model.predict(df)
    emissions = float(preds[0][0])
    mci = float(preds[0][1])

    energy = (
        features["mining_energy_MJ_per_kg"]
        + features["smelting_energy_MJ_per_kg"]
        + features["refining_energy_MJ_per_kg"]
        + features["fabrication_energy_MJ_per_kg"]
    )
    waste = round(1 - features["recycling_efficiency_frac"], 4)
    recovered = features["recycled_output_kg_per_kg"]
    latency = round((time.perf_counter() - t0) * 1000, 2)

    interpretation = get_interpretation(mci, emissions)

    return jsonify({
        "status": "success",
        "data": {
            "mci_score": round(mci, 4),
            "emissions_kgCO2e_per_kg": round(emissions, 4),
            "energy_MJ_per_kg": round(energy, 4),
            "waste_kg": round(waste, 4),
            "recovered_kg": round(recovered, 4),
            "latency_ms": latency,
            "interpretation": interpretation,
        }
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
