# Diabetes Prediction — Full Stack MERN + Python ML Demo

A full stack prototype that performs Diabetes prediction using a Python ML model served behind an Express API, with a modern React frontend.

## Team
- **VEDANSH MISHRA** (2315002432)
- **VIKASH VAIBHAW** (2315002450)
- **HIMANSHU** (2315000967)
- **SHASHANK SINGHAL** (2215001641)
- Section: **AF**
- Guide: **Mr. SHIV KUMAR VERMA**

## Project Overview

This application provides a usable demo for entering medical parameters, getting predictions and probabilities, and viewing results in a responsive, polished UI with:
- Animated gradient background
- Glass morphism card design
- Gradient buttons
- Floating blob animations

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Material UI v5 |
| Backend | Express.js, Node.js |
| ML Engine | Python 3, scikit-learn |
| Model | Random Forest / Logistic Regression with Grid Search |

## Input Features

- **Glucose** — Blood glucose level (mg/dL)
- **Blood Pressure** — Diastolic blood pressure (mm Hg)
- **BMI** — Body Mass Index (kg/m²)
- **Age** — Patient age (years)
- **Sleeping Schedule** — Sleep pattern (0=Irregular, 1=Regular, 2=Excessive)

## Project Structure

```
.
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       │   └── PredictionForm.js
│       ├── App.js
│       ├── App.css
│       └── index.js
├── server/                 # Express backend
│   └── src/
│       ├── index.js
│       └── ml/
│           ├── train_model.py
│           ├── predict.py
│           ├── model.pkl      (generated)
│           └── scaler.pkl     (generated)
├── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- Python 3 (with scikit-learn, numpy, pandas)

### Installation

```bash
# Install all dependencies (root, server, client)
npm run install:all
```

### Train the Model

```bash
npm run train
```

This creates `model.pkl` and `scaler.pkl` in `server/src/ml/`.

### Run the Application

```bash
# Run both backend and frontend concurrently
npm run dev
```

- Backend API: http://localhost:5000
- Frontend App: http://localhost:3000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/predict` | Get diabetes prediction |

### Prediction Request Body

```json
{
  "glucose": 120,
  "bloodPressure": 80,
  "bmi": 28.5,
  "age": 35,
  "sleepingSchedule": 1
}
```

### Prediction Response

```json
{
  "prediction": 0,
  "prediction_label": "No Diabetes",
  "confidence": 0.85,
  "probability": {
    "no_diabetes": 0.85,
    "diabetes": 0.15
  },
  "risk_level": "Low Risk",
  "input_features": {
    "Glucose": 120,
    "BMI": 28.5,
    "Age": 35,
    "BloodPressure": 80,
    "SleepingSchedule": 1
  }
}
```

## ML Pipeline

1. **Dataset Generation** — Synthetic dataset based on realistic medical distributions
2. **Preprocessing** — StandardScaler normalization
3. **Model Selection** — Compares Logistic Regression vs Random Forest with GridSearchCV
4. **Serialization** — Saves best model and scaler as `.pkl` files
5. **Inference** — Python script loads artifacts and returns JSON predictions

## Features

- Responsive design with Material UI
- Animated gradient background with floating blobs
- Glass morphism UI card
- Probability breakdown with visual progress bars
- Risk level assessment (Low / Moderate / High)
- Input validation and error handling
- Loading states with progress indicators

