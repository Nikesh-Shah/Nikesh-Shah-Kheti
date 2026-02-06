import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib
import json
import shutil
import os

print("Loading dataset...")
df = pd.read_csv('Crop_recommendation.csv')

# Remove duplicates
df = df.drop_duplicates()
print(f"Dataset shape after removing duplicates: {df.shape}")

# Handle outliers using IQR method
numeric_cols = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']

print("Handling outliers...")
for col in numeric_cols:
    Q1 = df[col].quantile(0.25)
    Q3 = df[col].quantile(0.75)
    IQR = Q3 - Q1
    lower = Q1 - 1.5 * IQR
    upper = Q3 + 1.5 * IQR
    df[col] = df[col].clip(lower, upper)

# Encode labels
print("Encoding labels...")
le = LabelEncoder()
df['label_encoded'] = le.fit_transform(df['label'])

# Prepare features and target
X = df[numeric_cols]
y = df['label_encoded']

# Split data
print("Splitting data...")
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train Random Forest model
print("Training Random Forest model...")
rf = RandomForestClassifier(n_estimators=100, random_state=42)
rf.fit(X_train, y_train)

# Make predictions
y_pred = rf.predict(X_test)

# Calculate accuracy
accuracy = accuracy_score(y_test, y_pred)
print(f"\nModel Accuracy: {accuracy:.4f}")

# Save the model (NOT the accuracy!)
print("\nSaving model...")
joblib.dump(rf, "Kheti_AI_model.pkl")
joblib.dump(le, "label_encoder.pkl")

# Save metadata
model_metadata = {
    'accuracy': accuracy,
    'model_type': 'RandomForestClassifier',
    'n_estimators': 100,
    'training_samples': len(X_train),
    'test_samples': len(X_test)
}

with open('model_metadata.json', 'w') as f:
    json.dump(model_metadata, f, indent=4)

print("Model metadata saved to model_metadata.json")

# Copy files to the ml_api/model directory
print("\nCopying files to backend/ml_api/model/...")
target_dir = "../backend/ml_api/model"
shutil.copy("Kheti_AI_model.pkl", os.path.join(target_dir, "Kheti_AI_model.pkl"))
shutil.copy("label_encoder.pkl", os.path.join(target_dir, "label_encoder.pkl"))

print("✅ Model training complete!")
print(f"✅ Files copied to {target_dir}")
print(f"\nModel can predict {len(le.classes_)} different crops:")
print(", ".join(le.classes_))

# Test the model
print("\n" + "="*50)
print("Testing model with sample data...")
test_data = [[90, 42, 43, 20.87, 82.00, 6.50, 202.93]]
pred = rf.predict(test_data)
crop_name = le.inverse_transform(pred)
print(f"Sample prediction: {crop_name[0]}")
print("="*50)
