from flask import Flask, request, jsonify
from PIL import Image
import io
import random
import requests

app = Flask(__name__)

# Mock disease database for demo (replace with actual ML model)
DISEASE_DB = {
    "healthy": {
        "diseaseName": "Healthy Plant",
        "confidence": 96.5,
        "severity": "low",
        "remedies": [],
        "organicRemedies": [],
        "fertilizers": [],
        "preventiveMeasures": ["Regular monitoring", "Proper irrigation"],
        "isHealthy": True
    },
    "leaf_blight": {
        "diseaseName": "Leaf Blight",
        "confidence": 89.3,
        "severity": "medium",
        "remedies": ["Apply copper fungicide", "Remove affected leaves", "Ensure proper drainage", "Avoid overhead irrigation"],
        "organicRemedies": ["Neem oil spray (5ml/L)", "Garlic extract solution"],
        "fertilizers": [{"name": "DAP", "dosage": "50kg/acre", "applicationMethod": "Broadcast"},
                       {"name": "MOP", "dosage": "30kg/acre", "applicationMethod": "Soil application"}],
        "preventiveMeasures": ["Crop rotation every 3 years", "Use resistant varieties", "Maintain plant spacing"],
        "isHealthy": False
    },
    "powdery_mildew": {
        "diseaseName": "Powdery Mildew",
        "confidence": 92.1,
        "severity": "medium",
        "remedies": ["Sulfur-based fungicide spray", "Remove infected plant parts", "Improve air circulation"],
        "organicRemedies": ["Baking soda spray (1 tbsp/L)", "Milk solution (40% diluted)"],
        "fertilizers": [{"name": "Potassium Silicate", "dosage": "2g/L", "applicationMethod": "Foliar spray"}],
        "preventiveMeasures": ["Avoid dense planting", "Water at soil level"],
        "isHealthy": False
    },
    "bacterial_wilt": {
        "diseaseName": "Bacterial Wilt",
        "confidence": 85.7,
        "severity": "high",
        "remedies": ["Remove and destroy affected plants", "Drench soil with copper oxychloride", "Improve drainage"],
        "organicRemedies": ["Trichoderma biocontrol application", "Compost tea drench"],
        "fertilizers": [{"name": "Calcium Nitrate", "dosage": "25kg/acre", "applicationMethod": "Fertigation"}],
        "preventiveMeasures": ["Use disease-free seeds", "Soil solarization before planting"],
        "isHealthy": False
    }
}


@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "service": "AgriTech ML Disease Detection"})


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        image_url = data.get('image_url')
        
        if not image_url:
            return jsonify({"error": "image_url is required"}), 400

        # Download and verify image
        response = requests.get(image_url, timeout=10)
        img = Image.open(io.BytesIO(response.content))
        img_array = list(img.getdata())  # Simplified - replace with actual model inference

        # TODO: Replace with actual ML model prediction
        # model = load_model('plant_disease_model.h5')
        # img_processed = preprocess_image(img)
        # prediction = model.predict(img_processed)
        
        # Demo: random disease selection (replace with actual prediction)
        diseases = list(DISEASE_DB.keys())
        selected = random.choice(diseases)
        result = DISEASE_DB[selected].copy()

        return jsonify(result)

    except requests.exceptions.Timeout:
        return jsonify({"error": "Image download timed out"}), 408
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/diseases', methods=['GET'])
def list_diseases():
    return jsonify({"diseases": list(DISEASE_DB.keys()), "total": len(DISEASE_DB)})


if __name__ == '__main__':
    print("🌿 AgriTech ML Disease Detection Service starting...")
    app.run(host='0.0.0.0', port=8000, debug=True)
