from fastapi import FastAPI
from pydantic import BaseModel, field_validator
from model.loader import model, le

app = FastAPI(title="Crop Recommendation API")

class InputData(BaseModel):
    features: list[float]

    @field_validator("features")
    @classmethod
    def check_length(cls, v):
        if len(v) != 7:
            raise ValueError("Exactly 7 features required")
        return v

@app.post("/predict")
def predict(data: InputData):
    pred = model.predict([data.features])
    crop_name = le.inverse_transform(pred)
    
    # Get prediction probabilities for confidence
    proba = model.predict_proba([data.features])
    confidence = float(proba[0].max())
    
    # Model accuracy from training (you should update this with your actual accuracy)
    model_accuracy = 0.9909  # Update this with your actual model accuracy from training

    return {
        "predicted_crop": crop_name[0],
        "confidence": confidence,
        "model_accuracy": model_accuracy
    }

@app.get("/")
def root():
    return {"message": "API is running"}
