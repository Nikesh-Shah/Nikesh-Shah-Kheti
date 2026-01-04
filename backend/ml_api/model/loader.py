import joblib
import os

# Get the directory where this file is located
base_dir = os.path.dirname(__file__)

model = joblib.load(os.path.join(base_dir, "Kheti_AI_model.pkl"))
le = joblib.load(os.path.join(base_dir, "label_encoder.pkl"))
