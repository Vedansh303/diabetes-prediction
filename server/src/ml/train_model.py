import json
import pickle
import os
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

# Create synthetic dataset based on Pima Indians Diabetes with Sleeping Schedule feature
def create_dataset():
    np.random.seed(42)
    n_samples = 1000

    data = {
        'Glucose': np.random.normal(120, 30, n_samples).clip(50, 250),
        'BloodPressure': np.random.normal(70, 12, n_samples).clip(40, 130),
        'BMI': np.random.normal(32, 6, n_samples).clip(15, 55),
        'Age': np.random.normal(33, 11, n_samples).clip(18, 85).astype(int),
        'SleepingSchedule': np.random.choice([0, 1, 2], n_samples, p=[0.3, 0.5, 0.2]),  # 0=irregular, 1=regular, 2=excessive
    }

    df = pd.DataFrame(data)

    # Generate target based on realistic medical relationships
    risk_score = (
        (df['Glucose'] - 100) * 0.03 +
        (df['BMI'] - 25) * 0.05 +
        (df['Age'] - 30) * 0.02 +
        (df['BloodPressure'] - 70) * 0.02 +
        (df['SleepingSchedule'] == 0).astype(int) * 0.5 -
        (df['SleepingSchedule'] == 1).astype(int) * 0.2
    )

    df['Outcome'] = (risk_score + np.random.normal(0, 0.5, n_samples) > 0.5).astype(int)

    return df

def train_and_save():
    df = create_dataset()
    print(f"Dataset created with {len(df)} samples")
    print(f"Diabetes positive: {df['Outcome'].sum()} ({df['Outcome'].mean()*100:.1f}%)")

    X = df[['Glucose', 'BMI', 'Age', 'BloodPressure', 'SleepingSchedule']]
    y = df['Outcome']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Train Logistic Regression
    lr = LogisticRegression(max_iter=1000, random_state=42)
    lr.fit(X_train_scaled, y_train)
    lr_pred = lr.predict(X_test_scaled)
    lr_acc = accuracy_score(y_test, lr_pred)
    print(f"\nLogistic Regression Accuracy: {lr_acc:.4f}")

    # Train Random Forest with Grid Search
    param_grid = {
        'n_estimators': [50, 100, 200],
        'max_depth': [5, 10, None],
        'min_samples_split': [2, 5]
    }
    rf = RandomForestClassifier(random_state=42)
    grid_search = GridSearchCV(rf, param_grid, cv=3, scoring='accuracy', n_jobs=-1)
    grid_search.fit(X_train_scaled, y_train)

    best_rf = grid_search.best_estimator_
    rf_pred = best_rf.predict(X_test_scaled)
    rf_acc = accuracy_score(y_test, rf_pred)
    print(f"Random Forest Accuracy: {rf_acc:.4f}")
    print(f"Best params: {grid_search.best_params_}")

    # Select best model
    if rf_acc >= lr_acc:
        model = best_rf
        model_name = "RandomForest"
        print("\nSelected model: Random Forest")
    else:
        model = lr
        model_name = "LogisticRegression"
        print("\nSelected model: Logistic Regression")

    # Final evaluation
    y_pred = model.predict(X_test_scaled)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    # Save artifacts
    script_dir = os.path.dirname(os.path.abspath(__file__))

    model_path = os.path.join(script_dir, 'model.pkl')
    scaler_path = os.path.join(script_dir, 'scaler.pkl')
    meta_path = os.path.join(script_dir, 'model_meta.json')

    with open(model_path, 'wb') as f:
        pickle.dump(model, f)

    with open(scaler_path, 'wb') as f:
        pickle.dump(scaler, f)

    metadata = {
        'model_type': model_name,
        'features': ['Glucose', 'BMI', 'Age', 'BloodPressure', 'SleepingSchedule'],
        'accuracy': float(max(lr_acc, rf_acc)),
        'dataset_size': len(df)
    }
    with open(meta_path, 'w') as f:
        json.dump(metadata, f, indent=2)

    print(f"\nModel saved to: {model_path}")
    print(f"Scaler saved to: {scaler_path}")
    print(f"Metadata saved to: {meta_path}")

if __name__ == '__main__':
    train_and_save()

