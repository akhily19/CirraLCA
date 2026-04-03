"""
CirraLCA - Model Training Script
Run this once before starting the Flask API.
Usage: python train_model.py
"""
import pandas as pd
import numpy as np
import joblib
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.multioutput import MultiOutputRegressor
from sklearn.metrics import mean_absolute_error, r2_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_DATA_PATH = os.path.join(BASE_DIR, "LCA_multi_metal_with_MCI.csv")
MODEL_SAVE_PATH = os.path.join(BASE_DIR, "models", "lca_model_v1.pkl")

print("=" * 60)
print("  CirraLCA — Model Training")
print("=" * 60)

# Load data
df = pd.read_csv(RAW_DATA_PATH)
print(f"[1/5] Loaded dataset: {df.shape[0]} rows, {df.shape[1]} columns")

# Define targets
targets = ["emissions_kgCO2e_per_kg", "MCI"]
drop_cols = targets + [
    "energy_MJ_per_kg", "V_kg", "recovered_kg", "W_kg",
    "year", "country", "missing_data_flag",
    "MCI_raw", "MCI_percent", "LFI", "F",
    "lifespan_clipped", "circularity_index_default",
    "economic_value_USD_per_kg"
]
cols_to_drop = [c for c in drop_cols if c in df.columns]
X = df.drop(columns=cols_to_drop)
y = df[targets]
print(f"[2/5] Features: {list(X.columns)}")

# Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
print(f"[3/5] Train size: {len(X_train)}, Test size: {len(X_test)}")

# Build pipeline
numeric_features = X_train.select_dtypes(include=["int64", "float64"]).columns.tolist()
categorical_features = X_train.select_dtypes(include=["object"]).columns.tolist()

preprocessor = ColumnTransformer([
    ("num", StandardScaler(), numeric_features),
    ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features),
])

pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("regressor", MultiOutputRegressor(
        RandomForestRegressor(n_estimators=200, max_depth=20, random_state=42, n_jobs=-1)
    ))
])

print("[4/5] Training model (this may take a minute)...")
pipeline.fit(X_train, y_train)

# Evaluate
y_pred = pipeline.predict(X_test)
for i, target in enumerate(targets):
    mae = mean_absolute_error(y_test.iloc[:, i], y_pred[:, i])
    r2 = r2_score(y_test.iloc[:, i], y_pred[:, i])
    print(f"      {target}: MAE={mae:.4f}, R²={r2:.4f}")

# Save
os.makedirs(os.path.dirname(MODEL_SAVE_PATH), exist_ok=True)
joblib.dump(pipeline, MODEL_SAVE_PATH)
print(f"[5/5] Model saved → {MODEL_SAVE_PATH}")
print("=" * 60)
print("  Training complete! Start Flask: python app.py")
print("=" * 60)
