import json
import pickle
import os
import sys
import numpy as np

def load_artifacts():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(script_dir, 'model.pkl')
    scaler_path = os.path.join(script_dir, 'scaler.pkl')

    if not os.path.exists(model_path):
        print(json.dumps({"error": f"Model file not found at {model_path}. Please run train_model.py first."}))
        sys.exit(1)

    if not os.path.exists(scaler_path):
        print(json.dumps({"error": f"Scaler file not found at {scaler_path}. Please run train_model.py first."}))
        sys.exit(1)

    with open(model_path, 'rb') as f:
        model = pickle.load(f)

    with open(scaler_path, 'rb') as f:
        scaler = pickle.load(f)

    return model, scaler

def predict():
    try:
        input_json = sys.stdin.read()
        data = json.loads(input_json)
    except json.JSONDecodeError as e:
        print(json.dumps({"error": f"Invalid JSON input: {str(e)}"}))
        sys.exit(1)

    required_fields = ['Glucose', 'BMI', 'Age', 'BloodPressure', 'SleepingSchedule']
    missing = [f for f in required_fields if f not in data]
    if missing:
        print(json.dumps({"error": f"Missing fields: {', '.join(missing)}"}))
        sys.exit(1)

    try:
        features = np.array([[
            float(data['Glucose']),
            float(data['BMI']),
            float(data['Age']),
            float(data['BloodPressure']),
            float(data['SleepingSchedule'])
        ]])
    except (ValueError, TypeError) as e:
        print(json.dumps({"error": f"Invalid feature values: {str(e)}"}))
        sys.exit(1)

    model, scaler = load_artifacts()
    features_scaled = scaler.transform(features)

    prediction = int(model.predict(features_scaled)[0])

    # Get probability if available
    probability = None
    if hasattr(model, 'predict_proba'):
        proba = model.predict_proba(features_scaled)[0]
        probability = {
            "no_diabetes": round(float(proba[0]), 4),
            "diabetes": round(float(proba[1]), 4)
        }
        confidence = round(float(proba[prediction]), 4)
    else:
        confidence = None

    result = {
        "prediction": prediction,
        "prediction_label": "Diabetes" if prediction == 1 else "No Diabetes",
        "confidence": confidence,
        "probability": probability,
        "input_features": {
            "Glucose": float(data['Glucose']),
            "BMI": float(data['BMI']),
            "Age": int(data['Age']),
            "BloodPressure": float(data['BloodPressure']),
            "SleepingSchedule": int(data['SleepingSchedule'])
        },
        "risk_level": get_risk_level(prediction, confidence, data)
    }

    print(json.dumps(result))

def get_risk_level(prediction, confidence, data):
    if prediction == 0:
        return "Low Risk"

    # For diabetes prediction, consider additional factors
    glucose = float(data.get('Glucose', 0))
    bmi = float(data.get('BMI', 0))
    age = float(data.get('Age', 0))

    risk_factors = 0
    if glucose > 160:
        risk_factors += 1
    if bmi > 35:
        risk_factors += 1
    if age > 50:
        risk_factors += 1

    if risk_factors >= 2 and confidence and confidence > 0.8:
        return "High Risk"
    elif risk_factors >= 1 or (confidence and confidence > 0.7):
        return "Moderate Risk"
    else:
        return "Low-Moderate Risk"

if __name__ == '__main__':
    predict()

