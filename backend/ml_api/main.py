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

    return {
        "predicted_crop": crop_name[0]
    }

@app.get("/")
def root():
    return {"message": "API is running"}
