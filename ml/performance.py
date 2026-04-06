import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import joblib
import os
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error

# Load dataset
data = pd.read_csv("LCA_multi_metal_with_MCI.csv")

# Targets (same as training)
targets = ["emissions_kgCO2e_per_kg", "MCI"]

drop_cols = targets + [
    "energy_MJ_per_kg", "V_kg", "recovered_kg", "W_kg",
    "year", "country", "missing_data_flag",
    "MCI_raw", "MCI_percent", "LFI", "F",
    "lifespan_clipped", "circularity_index_default",
    "economic_value_USD_per_kg"
]

cols_to_drop = [c for c in drop_cols if c in data.columns]
X = data.drop(columns=cols_to_drop)
y = data[targets]

# Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Load model
model = joblib.load("models/lca_model_v1.pkl")

# Predict
y_pred = model.predict(X_test)

# Metrics for both outputs
for i, target in enumerate(targets):
    r2 = r2_score(y_test.iloc[:, i], y_pred[:, i])
    mae = mean_absolute_error(y_test.iloc[:, i], y_pred[:, i])
    rmse = np.sqrt(mean_squared_error(y_test.iloc[:, i], y_pred[:, i]))

    print(f"\nPerformance for {target}")
    print("R2:", r2)
    print("MAE:", mae)
    print("RMSE:", rmse)

    # Actual vs Predicted
    plt.scatter(y_test.iloc[:, i], y_pred[:, i])
    plt.xlabel("Actual")
    plt.ylabel("Predicted")
    plt.title(f"Actual vs Predicted - {target}")
    plt.savefig(f"actual_vs_predicted_{target}.png")
    plt.close()

    # Error Distribution
    error = y_test.iloc[:, i] - y_pred[:, i]
    plt.hist(error, bins=20)
    plt.title(f"Error Distribution - {target}")
    plt.savefig(f"error_distribution_{target}.png")
    plt.close()

    # Residual Plot
    plt.scatter(y_pred[:, i], error)
    plt.xlabel("Predicted")
    plt.ylabel("Residuals")
    plt.title(f"Residual Plot - {target}")
    plt.savefig(f"residual_plot_{target}.png")
    plt.close()

input("Press Enter to exit...")
