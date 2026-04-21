"""
ML Prediction Service - AquaPureAI
Uses trained Random Forest + Gradient Boosting ensemble.
"""
import os
import numpy as np
import joblib
from typing import Dict, List, Any

# ── paths ──────────────────────────────────────────────────────────────────────
_BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_MODELS_DIR = os.path.join(_BASE, "models")

# ── load models once at import time ───────────────────────────────────────────
try:
    _RF = joblib.load(os.path.join(_MODELS_DIR, "rf_pipeline.joblib"))
    _GB = joblib.load(os.path.join(_MODELS_DIR, "gb_pipeline.joblib"))
    _IMPORTANCES: Dict[str, float] = joblib.load(
        os.path.join(_MODELS_DIR, "feature_importances.joblib")
    )
    _MODEL_LOADED = True
    print("✓ ML models loaded successfully")
except Exception as e:
    _MODEL_LOADED = False
    print(f"⚠ ML models not found ({e}). Run scripts/train_model.py first.")

# ── constants ─────────────────────────────────────────────────────────────────
FEATURES = [
    "ph", "hardness", "tds", "chloramines", "sulfate",
    "conductivity", "organic_carbon", "trihalomethanes", "turbidity",
]

WHO_STANDARDS = {
    "ph":              {"min": 6.5, "max": 8.5,  "unit": ""},
    "hardness":        {"min": 0,   "max": 300,   "unit": "mg/L"},
    "tds":             {"min": 0,   "max": 500,   "unit": "mg/L"},
    "chloramines":     {"min": 0,   "max": 4,     "unit": "mg/L"},
    "sulfate":         {"min": 0,   "max": 250,   "unit": "mg/L"},
    "conductivity":    {"min": 0,   "max": 400,   "unit": "μS/cm"},
    "organic_carbon":  {"min": 0,   "max": 2,     "unit": "mg/L"},
    "trihalomethanes": {"min": 0,   "max": 80,    "unit": "μg/L"},
    "turbidity":       {"min": 0,   "max": 4,     "unit": "NTU"},
}

PARAM_LABELS = {
    "ph": "pH", "hardness": "Hardness", "tds": "TDS",
    "chloramines": "Chloramines", "sulfate": "Sulfate",
    "conductivity": "Conductivity", "organic_carbon": "Organic Carbon",
    "trihalomethanes": "Trihalomethanes", "turbidity": "Turbidity",
}


# ── main prediction function ───────────────────────────────────────────────────
def predict_water_quality(params: Dict[str, float]) -> Dict[str, Any]:
    X = np.array([[params[f] for f in FEATURES]])

    if _MODEL_LOADED:
        rf_proba  = _RF.predict_proba(X)[0]   # [p_unsafe, p_safe]
        gb_proba  = _GB.predict_proba(X)[0]
        avg_proba = (rf_proba + gb_proba) / 2  # ensemble
        p_safe    = float(avg_proba[1])
        is_safe   = p_safe >= 0.5
        confidence = min(98, round(max(p_safe, 1 - p_safe) * 100))
        importances = _IMPORTANCES
        model_name  = "Random Forest + Gradient Boosting Ensemble"
    else:
        # Fallback rule-based prediction
        p_safe, is_safe, confidence, importances, model_name = _rule_based(params)

    # Water Quality Index: 0–100 (higher = better)
    wqi         = round(p_safe * 100)
    health_risk = round((1 - p_safe) * 100)

    return {
        "isSafe":           is_safe,
        "confidence":       confidence,
        "modelUsed":        model_name,
        "waterQualityIndex": wqi,
        "healthRiskScore":  health_risk,
        "parameterImpacts": _parameter_impacts(params, importances),
        "whoComparison":    _who_comparison(params),
        "diseaseRisks":     _disease_risks(params, health_risk),
    }


# ── helpers ───────────────────────────────────────────────────────────────────
def _rule_based(params):
    """Simple WHO-threshold fallback when models aren't loaded."""
    std = WHO_STANDARDS
    violations = sum([
        not (std["ph"]["min"] <= params["ph"] <= std["ph"]["max"]),
        params["hardness"]        > std["hardness"]["max"],
        params["tds"]             > std["tds"]["max"],
        params["chloramines"]     > std["chloramines"]["max"],
        params["sulfate"]         > std["sulfate"]["max"],
        params["conductivity"]    > std["conductivity"]["max"],
        params["organic_carbon"]  > std["organic_carbon"]["max"],
        params["trihalomethanes"] > std["trihalomethanes"]["max"],
        params["turbidity"]       > std["turbidity"]["max"],
    ])
    is_safe    = violations <= 2
    p_safe     = max(0.05, min(0.95, 1 - violations / 9))
    confidence = min(98, round(max(p_safe, 1 - p_safe) * 100))
    importances = {f: 1 / len(FEATURES) for f in FEATURES}
    return p_safe, is_safe, confidence, importances, "Rule-Based (WHO Standards)"


def _parameter_impacts(params: Dict[str, float], importances: Dict[str, float]) -> List[Dict]:
    impacts = []
    for feat in FEATURES:
        std   = WHO_STANDARDS[feat]
        value = params[feat]
        imp   = importances.get(feat, 0.1)

        # Normalised deviation from safe range
        if feat == "ph":
            mid = (std["min"] + std["max"]) / 2
            dev = abs(value - mid) / ((std["max"] - std["min"]) / 2)
        else:
            dev = value / std["max"] if std["max"] > 0 else 0

        shap_val = round(imp * min(dev, 2.0), 4)

        if shap_val > 0.15:   level = "critical"
        elif shap_val > 0.08: level = "high"
        elif shap_val > 0.03: level = "medium"
        else:                 level = "low"

        impacts.append({
            "parameter": PARAM_LABELS[feat],
            "value":     value,
            "impact":    level,
            "shapValue": shap_val,
        })

    impacts.sort(key=lambda x: x["shapValue"], reverse=True)
    return impacts


def _who_comparison(params: Dict[str, float]) -> List[Dict]:
    result = []
    for feat in FEATURES:
        s     = WHO_STANDARDS[feat]
        value = params[feat]
        if feat == "ph":
            if value < s["min"] or value > s["max"]:   status = "danger"
            elif value < s["min"] + 0.5 or value > s["max"] - 0.5: status = "warning"
            else:                                       status = "safe"
            limit = f"{s['min']} – {s['max']}"
        else:
            ratio  = value / s["max"] if s["max"] > 0 else 0
            status = "danger" if ratio > 1 else "warning" if ratio > 0.8 else "safe"
            limit  = f"≤ {s['max']} {s['unit']}".strip()

        result.append({
            "parameter":     PARAM_LABELS[feat],
            "userValue":     value,
            "standardLimit": limit,
            "status":        status,
        })
    return result


def _disease_risks(params: Dict[str, float], health_risk: int) -> List[Dict]:
    """
    Fully dynamic disease risk assessment:
    - Risk percentages driven by ML health_risk score × parameter-specific ratios
    - Symptoms, prevention, and solutions are contextual — they highlight the
      specific parameters that are actually violated for this water sample.
    """
    ml_factor = health_risk / 100.0
    std = WHO_STANDARDS

    def _ratio(key: str) -> float:
        val = params[key]
        if key == "ph":
            mid  = (std["ph"]["min"] + std["ph"]["max"]) / 2
            half = (std["ph"]["max"] - std["ph"]["min"]) / 2
            return min(2.0, abs(val - mid) / half)
        return min(2.0, val / std[key]["max"]) if std[key]["max"] > 0 else 0.0

    def _exceeded(key: str) -> bool:
        val = params[key]
        if key == "ph": return val < std["ph"]["min"] or val > std["ph"]["max"]
        return val > std[key]["max"]

    # ── per-parameter violation flags ─────────────────────────────────────────
    high_turbidity   = _exceeded("turbidity")
    high_oc          = _exceeded("organic_carbon")
    high_chloramines = _exceeded("chloramines")
    high_tds         = _exceeded("tds")
    high_conductivity= _exceeded("conductivity")
    high_sulfate     = _exceeded("sulfate")
    high_hardness    = _exceeded("hardness")
    high_thm         = _exceeded("trihalomethanes")
    bad_ph           = _exceeded("ph")

    # ── risk scores ───────────────────────────────────────────────────────────
    gastro     = min(95, round((_ratio("turbidity")*0.40 + _ratio("organic_carbon")*0.35 + _ratio("chloramines")*0.25) * ml_factor * 100))
    cholera    = min(90, round((_ratio("tds")*0.40 + _ratio("turbidity")*0.35 + _ratio("conductivity")*0.25) * ml_factor * 90))
    diarrhea   = min(92, round((_ratio("organic_carbon")*0.35 + _ratio("turbidity")*0.35 + _ratio("tds")*0.30) * ml_factor * 92))
    typhoid    = min(88, round((_ratio("tds")*0.35 + _ratio("organic_carbon")*0.35 + _ratio("chloramines")*0.30) * ml_factor * 88))
    fluorosis  = min(80, round((_ratio("sulfate")*0.55 + _ratio("conductivity")*0.45) * ml_factor * 80))
    heavy_metal= min(85, round((_ratio("tds")*0.40 + _ratio("hardness")*0.30 + _ratio("conductivity")*0.30) * ml_factor * 85))
    hepatitis  = min(88, round((_ratio("turbidity")*0.45 + _ratio("organic_carbon")*0.30 + _ratio("ph")*0.25) * ml_factor * 88))
    skin_dis   = min(82, round((_ratio("hardness")*0.40 + _ratio("chloramines")*0.35 + _ratio("ph")*0.25) * ml_factor * 82))

    # ── contextual symptom/prevention/solution builders ───────────────────────
    def _gastro_content():
        symptoms = ["Nausea and vomiting", "Watery diarrhea", "Abdominal cramps and pain", "Fever and chills", "Dehydration and fatigue"]
        if high_turbidity: symptoms.append(f"Worsened by high turbidity ({round(params['turbidity'],2)} NTU — limit 4 NTU)")
        if high_oc:        symptoms.append(f"Aggravated by excess organic matter ({round(params['organic_carbon'],2)} mg/L — limit 2 mg/L)")
        prevention = ["Boil water for at least 1 minute before drinking", "Use WHO-certified water purification tablets"]
        if high_turbidity: prevention.append(f"Install sediment pre-filter — turbidity is {round(params['turbidity'],2)} NTU (limit: 4 NTU)")
        if high_oc:        prevention.append(f"Use activated carbon filter — organic carbon is {round(params['organic_carbon'],2)} mg/L (limit: 2 mg/L)")
        if high_chloramines: prevention.append(f"Reduce chloramine dosing — current level {round(params['chloramines'],2)} mg/L exceeds 4 mg/L limit")
        solution = "Install multi-stage purification: sediment filter → activated carbon → UV sterilization."
        if high_turbidity and high_oc: solution = "Priority: Install coagulation-flocculation + activated carbon + UV system to address both turbidity and organic carbon."
        return symptoms, prevention, solution

    def _cholera_content():
        symptoms = ["Profuse watery diarrhea ('rice-water' stools)", "Rapid severe dehydration", "Muscle cramps (especially legs)", "Vomiting", "Sunken eyes and dry skin"]
        if high_tds:         symptoms.append(f"Risk elevated by high TDS ({round(params['tds'],2)} mg/L — limit 500 mg/L)")
        if high_conductivity:symptoms.append(f"High conductivity ({round(params['conductivity'],2)} μS/cm) indicates dissolved contaminants")
        prevention = ["Use only chlorinated or boiled water", "Avoid untreated surface water sources", "Wash hands with soap before eating"]
        if high_tds:         prevention.append(f"Install RO system — TDS is {round(params['tds'],2)} mg/L (limit: 500 mg/L)")
        if high_conductivity:prevention.append(f"Reduce conductivity ({round(params['conductivity'],2)} μS/cm) with ion-exchange or RO filter")
        prevention.append("Get cholera vaccination if in endemic area")
        solution = "Implement chlorination + RO filtration to reduce TDS and conductivity to safe levels."
        return symptoms, prevention, solution

    def _diarrhea_content():
        symptoms = ["Frequent loose or watery stools", "Abdominal pain and bloating", "Urgency and incontinence", "Dehydration signs (dry mouth, dark urine)", "Weakness and fatigue"]
        if high_oc:  symptoms.append(f"Organic carbon ({round(params['organic_carbon'],2)} mg/L) promotes bacterial growth")
        if high_tds: symptoms.append(f"High TDS ({round(params['tds'],2)} mg/L) indicates dissolved contaminants")
        prevention = ["Boil drinking water or use certified filter", "Store water in clean, covered containers"]
        if high_oc:  prevention.append(f"Activated carbon filtration — organic carbon {round(params['organic_carbon'],2)} mg/L (limit: 2 mg/L)")
        if high_tds: prevention.append(f"RO filtration — TDS {round(params['tds'],2)} mg/L (limit: 500 mg/L)")
        prevention.append("Maintain strict hand hygiene and food safety")
        solution = "Install reverse osmosis (RO) system with activated carbon pre-filter to address organic carbon and TDS."
        return symptoms, prevention, solution

    def _typhoid_content():
        symptoms = ["Sustained high fever (39–40°C)", "Severe headache and body ache", "Abdominal pain and constipation or diarrhea", "Rose-colored spots on chest/abdomen", "Extreme weakness and fatigue"]
        if high_tds: symptoms.append(f"High TDS ({round(params['tds'],2)} mg/L) increases bacterial load risk")
        if high_oc:  symptoms.append(f"Organic carbon ({round(params['organic_carbon'],2)} mg/L) supports Salmonella survival")
        prevention = ["Drink only treated or boiled water", "Get typhoid vaccination (Vi polysaccharide or Ty21a)"]
        if high_tds: prevention.append(f"Reduce TDS with RO — current {round(params['tds'],2)} mg/L (limit: 500 mg/L)")
        if high_oc:  prevention.append(f"Remove organic matter — current {round(params['organic_carbon'],2)} mg/L (limit: 2 mg/L)")
        prevention.append("Wash hands thoroughly before meals and after toilet use")
        solution = "Multi-barrier treatment: coagulation → sand filtration → activated carbon → chlorination → UV."
        return symptoms, prevention, solution

    def _fluorosis_content():
        symptoms = ["Dental fluorosis (white/brown spots on teeth)", "Skeletal fluorosis (bone and joint pain)", "Stiffness and limited joint mobility", "Increased bone fracture risk", "Neurological effects in severe cases"]
        if high_sulfate:     symptoms.append(f"Sulfate at {round(params['sulfate'],2)} mg/L (limit: 250 mg/L) — major contributor")
        if high_conductivity:symptoms.append(f"High conductivity ({round(params['conductivity'],2)} μS/cm) indicates excess dissolved minerals")
        prevention = ["Use defluoridation/desulfurization filter", "Monitor water mineral content regularly"]
        if high_sulfate:     prevention.append(f"Reduce sulfate — current {round(params['sulfate'],2)} mg/L exceeds 250 mg/L limit")
        if high_conductivity:prevention.append(f"Reduce conductivity ({round(params['conductivity'],2)} μS/cm) with ion-exchange resin")
        prevention.append("Use bottled or RO-treated water for drinking and cooking")
        solution = "Install reverse osmosis or activated alumina filter to reduce sulfate and fluoride to safe levels."
        return symptoms, prevention, solution

    def _heavy_metal_content():
        symptoms = ["Chronic fatigue and weakness", "Cognitive impairment and memory loss", "Kidney and liver damage (long-term)", "Nausea, vomiting, abdominal pain", "Neurological symptoms (tremors, numbness)"]
        if high_tds:         symptoms.append(f"High TDS ({round(params['tds'],2)} mg/L) may indicate dissolved heavy metals")
        if high_hardness:    symptoms.append(f"High hardness ({round(params['hardness'],2)} mg/L) suggests excess calcium/magnesium and possibly heavy metals")
        if high_conductivity:symptoms.append(f"Elevated conductivity ({round(params['conductivity'],2)} μS/cm) indicates dissolved ionic contaminants")
        prevention = ["Test water specifically for lead, arsenic, mercury, cadmium", "Use NSF-certified heavy metal removal filter"]
        if high_tds:         prevention.append(f"Install RO system — TDS {round(params['tds'],2)} mg/L (limit: 500 mg/L)")
        if high_hardness:    prevention.append(f"Install water softener — hardness {round(params['hardness'],2)} mg/L (limit: 300 mg/L)")
        prevention.append("Replace old lead pipes and plumbing fixtures")
        solution = "Install multi-stage RO with activated carbon and ion-exchange resin to remove heavy metals and reduce TDS."
        return symptoms, prevention, solution

    def _hepatitis_content():
        symptoms = ["Jaundice (yellowing of skin and eyes)", "Dark urine and pale stools", "Severe fatigue and loss of appetite", "Nausea, vomiting, abdominal pain", "Fever in early stages"]
        if high_turbidity: symptoms.append(f"Turbidity ({round(params['turbidity'],2)} NTU) enables viral survival in water")
        if bad_ph:         symptoms.append(f"pH {round(params['ph'],2)} outside safe range (6.5–8.5) affects disinfection efficacy")
        prevention = ["Vaccinate against Hepatitis A and E", "Use only treated and filtered water"]
        if high_turbidity: prevention.append(f"Reduce turbidity ({round(params['turbidity'],2)} NTU) with coagulation + sand filtration")
        if bad_ph:         prevention.append(f"Correct pH ({round(params['ph'],2)}) to 6.5–8.5 range for effective chlorination")
        prevention.append("Ensure proper sewage treatment to prevent fecal contamination")
        solution = "Install coagulation-flocculation + sand filter + UV disinfection to eliminate viral contamination."
        return symptoms, prevention, solution

    def _skin_content():
        symptoms = ["Skin rashes, itching, and irritation", "Eczema and dermatitis flare-ups", "Dry, cracked skin from hard water", "Eye and mucous membrane irritation", "Hair loss and scalp problems"]
        if high_hardness:    symptoms.append(f"Hard water ({round(params['hardness'],2)} mg/L) strips natural skin oils")
        if high_chloramines: symptoms.append(f"Chloramines ({round(params['chloramines'],2)} mg/L) cause skin and eye irritation")
        if bad_ph:           symptoms.append(f"pH {round(params['ph'],2)} disrupts skin's natural acid mantle (ideal: 6.5–8.5)")
        prevention = ["Install water softener for bathing water", "Use pH-balanced water for skin contact"]
        if high_hardness:    prevention.append(f"Reduce hardness ({round(params['hardness'],2)} mg/L) with ion-exchange softener (limit: 300 mg/L)")
        if high_chloramines: prevention.append(f"Reduce chloramines ({round(params['chloramines'],2)} mg/L) with activated carbon filter (limit: 4 mg/L)")
        if bad_ph:           prevention.append(f"Adjust pH from {round(params['ph'],2)} to 6.5–8.5 with pH correction filter")
        solution = "Install water softener + activated carbon filter to reduce hardness and chloramines for safe bathing water."
        return symptoms, prevention, solution

    # ── build disease list ────────────────────────────────────────────────────
    g_sym, g_prev, g_sol = _gastro_content()
    c_sym, c_prev, c_sol = _cholera_content()
    d_sym, d_prev, d_sol = _diarrhea_content()
    t_sym, t_prev, t_sol = _typhoid_content()
    f_sym, f_prev, f_sol = _fluorosis_content()
    h_sym, h_prev, h_sol = _heavy_metal_content()
    hep_sym, hep_prev, hep_sol = _hepatitis_content()
    s_sym, s_prev, s_sol = _skin_content()

    diseases = [
        {"disease": "Gastroenteritis",      "riskLevel": _risk_level(gastro),      "riskPercentage": gastro,      "description": "Inflammation of stomach and intestines caused by bacteria, viruses, or parasites in contaminated water. Primarily driven by turbidity and organic carbon levels.", "symptoms": g_sym, "prevention": g_prev, "solution": g_sol},
        {"disease": "Cholera",              "riskLevel": _risk_level(cholera),     "riskPercentage": cholera,     "description": "Acute diarrheal illness caused by Vibrio cholerae bacteria. Risk increases with high TDS and conductivity indicating dissolved contaminants.", "symptoms": c_sym, "prevention": c_prev, "solution": c_sol},
        {"disease": "Diarrhea",             "riskLevel": _risk_level(diarrhea),    "riskPercentage": diarrhea,    "description": "Frequent loose bowel movements from waterborne pathogens. Organic carbon and turbidity are the primary drivers for this water sample.", "symptoms": d_sym, "prevention": d_prev, "solution": d_sol},
        {"disease": "Typhoid Fever",        "riskLevel": _risk_level(typhoid),     "riskPercentage": typhoid,     "description": "Bacterial infection from Salmonella typhi. High TDS and organic carbon create conditions for bacterial survival and growth.", "symptoms": t_sym, "prevention": t_prev, "solution": t_sol},
        {"disease": "Fluorosis",            "riskLevel": _risk_level(fluorosis),   "riskPercentage": fluorosis,   "description": "Chronic condition from excess sulfate and dissolved minerals causing progressive damage to teeth and skeletal system.", "symptoms": f_sym, "prevention": f_prev, "solution": f_sol},
        {"disease": "Heavy Metal Poisoning","riskLevel": _risk_level(heavy_metal), "riskPercentage": heavy_metal, "description": "Accumulation of toxic metals (lead, arsenic, mercury) indicated by high TDS, hardness, and conductivity in this water sample.", "symptoms": h_sym, "prevention": h_prev, "solution": h_sol},
        {"disease": "Hepatitis A/E",        "riskLevel": _risk_level(hepatitis),   "riskPercentage": hepatitis,   "description": "Viral liver infection transmitted through fecally contaminated water. Turbidity and abnormal pH reduce disinfection effectiveness.", "symptoms": hep_sym, "prevention": hep_prev, "solution": hep_sol},
        {"disease": "Skin & Eye Disorders", "riskLevel": _risk_level(skin_dis),    "riskPercentage": skin_dis,    "description": "Dermatological and ocular conditions caused by hard water, excess chloramines, and abnormal pH affecting skin and mucous membranes.", "symptoms": s_sym, "prevention": s_prev, "solution": s_sol},
    ]

    diseases.sort(key=lambda x: x["riskPercentage"], reverse=True)
    return diseases


def _risk_level(pct: int) -> str:
    if pct > 70:  return "critical"
    if pct > 50:  return "high"
    if pct > 25:  return "medium"
    return "low"
