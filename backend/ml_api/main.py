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
    
    proba = model.predict_proba([data.features])
    confidence = float(proba[0].max())
    
    model_accuracy = 0.9932  # 99.32% accuracy from Random Forest training

    return {
        "predicted_crop": crop_name[0],
        "confidence": confidence,
        "model_accuracy": model_accuracy
    }

@app.get("/")
def root():
    return {"message": "API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
