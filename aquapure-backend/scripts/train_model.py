"""
ML Model Training Script - AquaPureAI
Trains Random Forest + XGBoost ensemble on water quality data.
Run: python scripts/train_model.py
"""
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, classification_report, roc_auc_score
import joblib, os, sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

FEATURES = ["ph", "hardness", "tds", "chloramines", "sulfate",
            "conductivity", "organic_carbon", "trihalomethanes", "turbidity"]

WHO = {
    "ph":              (6.5, 8.5),
    "hardness":        (0,   300),
    "tds":             (0,   500),
    "chloramines":     (0,   4),
    "sulfate":         (0,   250),
    "conductivity":    (0,   400),
    "organic_carbon":  (0,   2),
    "trihalomethanes": (0,   80),
    "turbidity":       (0,   4),
}

def generate_training_data(n: int = 8000) -> pd.DataFrame:
    """Generate realistic labeled water quality data based on WHO standards."""
    np.random.seed(42)
    rows = []

    # ~45% safe samples — parameters mostly within WHO limits
    n_safe = int(n * 0.45)
    for _ in range(n_safe):
        row = {
            "ph":              np.random.normal(7.2, 0.5),
            "hardness":        np.random.normal(180, 50),
            "tds":             np.random.normal(280, 80),
            "chloramines":     np.random.normal(2.5, 0.8),
            "sulfate":         np.random.normal(160, 40),
            "conductivity":    np.random.normal(280, 60),
            "organic_carbon":  np.random.normal(1.2, 0.4),
            "trihalomethanes": np.random.normal(45, 15),
            "turbidity":       np.random.normal(2.0, 0.7),
            "potability":      1,
        }
        rows.append(row)

    # ~55% unsafe samples — at least 2-3 parameters exceed WHO limits
    n_unsafe = n - n_safe
    for _ in range(n_unsafe):
        row = {
            "ph":              np.random.choice([
                                   np.random.uniform(0, 6.0),
                                   np.random.uniform(9.0, 14.0),
                                   np.random.normal(7.2, 0.4)
                               ]),
            "hardness":        np.random.normal(280, 80),
            "tds":             np.random.normal(600, 200),
            "chloramines":     np.random.normal(6.0, 2.0),
            "sulfate":         np.random.normal(300, 80),
            "conductivity":    np.random.normal(500, 100),
            "organic_carbon":  np.random.normal(4.5, 1.5),
            "trihalomethanes": np.random.normal(95, 20),
            "turbidity":       np.random.normal(5.5, 1.5),
            "potability":      0,
        }
        rows.append(row)

    df = pd.DataFrame(rows)

    # Clip to realistic physical ranges
    df["ph"]              = df["ph"].clip(0, 14)
    df["hardness"]        = df["hardness"].clip(0, 500)
    df["tds"]             = df["tds"].clip(0, 1500)
    df["chloramines"]     = df["chloramines"].clip(0, 13)
    df["sulfate"]         = df["sulfate"].clip(0, 500)
    df["conductivity"]    = df["conductivity"].clip(0, 800)
    df["organic_carbon"]  = df["organic_carbon"].clip(0, 30)
    df["trihalomethanes"] = df["trihalomethanes"].clip(0, 130)
    df["turbidity"]       = df["turbidity"].clip(0, 10)

    return df.sample(frac=1, random_state=42).reset_index(drop=True)


def train():
    print("=" * 55)
    print("  AquaPureAI — ML Model Training")
    print("=" * 55)

    # Load real dataset if available, else generate
    real_csv = os.path.join(os.path.dirname(__file__), "..", "data", "water_potability.csv")
    if os.path.exists(real_csv):
        print(f"Loading real dataset: {real_csv}")
        df = pd.read_csv(real_csv)
        df.columns = [c.lower().replace(" ", "_") for c in df.columns]
        # Rename Potability → potability if needed
        if "potability" not in df.columns and "potability" in df.columns.str.lower().tolist():
            df = df.rename(columns={"Potability": "potability"})
        df = df.dropna(subset=["potability"])
        print(f"  Rows after dropping NaN labels: {len(df)}")
    else:
        print("No real dataset found — generating synthetic training data (8000 samples)...")
        df = generate_training_data(8000)

    print(f"  Dataset shape : {df.shape}")
    print(f"  Safe (1)      : {(df['potability'] == 1).sum()}")
    print(f"  Unsafe (0)    : {(df['potability'] == 0).sum()}")

    X = df[FEATURES]
    y = df["potability"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # --- Random Forest pipeline ---
    print("\nTraining Random Forest...")
    rf_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler",  StandardScaler()),
        ("model",   RandomForestClassifier(
            n_estimators=300,
            max_depth=20,
            min_samples_split=4,
            min_samples_leaf=2,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1,
        )),
    ])
    rf_pipe.fit(X_train, y_train)
    rf_pred  = rf_pipe.predict(X_test)
    rf_proba = rf_pipe.predict_proba(X_test)[:, 1]
    rf_acc   = accuracy_score(y_test, rf_pred)
    rf_auc   = roc_auc_score(y_test, rf_proba)
    print(f"  Accuracy : {rf_acc:.4f}  |  AUC-ROC : {rf_auc:.4f}")

    # --- Gradient Boosting pipeline ---
    print("\nTraining Gradient Boosting (XGBoost-style)...")
    gb_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler",  StandardScaler()),
        ("model",   GradientBoostingClassifier(
            n_estimators=200,
            learning_rate=0.08,
            max_depth=5,
            subsample=0.8,
            random_state=42,
        )),
    ])
    gb_pipe.fit(X_train, y_train)
    gb_pred  = gb_pipe.predict(X_test)
    gb_proba = gb_pipe.predict_proba(X_test)[:, 1]
    gb_acc   = accuracy_score(y_test, gb_pred)
    gb_auc   = roc_auc_score(y_test, gb_proba)
    print(f"  Accuracy : {gb_acc:.4f}  |  AUC-ROC : {gb_auc:.4f}")

    # --- Ensemble (average probabilities) ---
    ensemble_proba = (rf_proba + gb_proba) / 2
    ensemble_pred  = (ensemble_proba >= 0.5).astype(int)
    ens_acc = accuracy_score(y_test, ensemble_pred)
    ens_auc = roc_auc_score(y_test, ensemble_proba)
    print(f"\nEnsemble Accuracy : {ens_acc:.4f}  |  AUC-ROC : {ens_auc:.4f}")
    print("\nClassification Report (Ensemble):")
    print(classification_report(y_test, ensemble_pred, target_names=["Unsafe", "Safe"]))

    # --- Feature importances ---
    rf_model = rf_pipe.named_steps["model"]
    importances = dict(zip(FEATURES, rf_model.feature_importances_))
    print("Feature Importances (RF):")
    for feat, imp in sorted(importances.items(), key=lambda x: -x[1]):
        print(f"  {feat:<20} {imp:.4f}")

    # --- Save models ---
    os.makedirs("models", exist_ok=True)
    joblib.dump(rf_pipe, "models/rf_pipeline.joblib")
    joblib.dump(gb_pipe, "models/gb_pipeline.joblib")
    joblib.dump(importances, "models/feature_importances.joblib")
    print("\nModels saved:")
    print("  models/rf_pipeline.joblib")
    print("  models/gb_pipeline.joblib")
    print("  models/feature_importances.joblib")
    print("\nTraining complete!")


if __name__ == "__main__":
    train()
