import joblib
import os

# Get the directory where this file is located
base_dir = os.path.dirname(os.path.abspath(__file__))

print(f"Loading model from: {base_dir}")

model_path = os.path.join(base_dir, "Kheti_AI_model.pkl")
le_path = os.path.join(base_dir, "label_encoder.pkl")

print(f"Model path: {model_path}")
print(f"Label encoder path: {le_path}")

model = joblib.load(model_path)
le = joblib.load(le_path)

print(f"Model type: {type(model)}")
print(f"Label encoder type: {type(le)}")
