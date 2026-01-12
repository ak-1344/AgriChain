from flask import Flask, request, render_template
from flask_cors import CORS
import numpy as np
import pickle
from dotenv import load_dotenv
import os
import json

# Load environment variables
load_dotenv()

# ========== Load ML models ==========
Jmodel = pickle.load(open('jmodel.pkl', 'rb'))
Wmodel = pickle.load(open('wmodel.pkl', 'rb'))
Cmodel = pickle.load(open('cmodel.pkl', 'rb'))
Smodel = pickle.load(open('smodel.pkl', 'rb'))
Bmodel = pickle.load(open('bmodel.pkl', 'rb'))
preprocessor = pickle.load(open('preprocessor.pkl', 'rb'))

# ========== Flask setup ==========
app = Flask(__name__, template_folder='templates', static_folder='static')
CORS(app)  # Enable CORS for all routes

# ========== Dummy crop data (to replace MongoDB) ==========
dummy_crop_data = [
    {"commodity": "Jowar", "district": "Solapur"},
    {"commodity": "Cotton", "district": "Nanded"},
    {"commodity": "Sugarcane", "district": "Amravati"},
    {"commodity": "Bajara", "district": "Buldhana"},
    {"commodity": "Wheat", "district": "Sambhajinagar"}
]

# ========== Routes ==========

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/home')
def home():
    return render_template('homepage.html')

@app.route('/submitCropData')
def submitcropdata():
    return render_template('submitCropDetails.html')

@app.route('/cropDetailsSubmited', methods=['POST'])
def cropdatasubmited():
    if request.method == 'POST':
        commodity = request.form['commodityname']
        district = request.form['district']
        crop_data = {"commodity": commodity, "district": district}
        # Instead of inserting into MongoDB, print to console
        print("Received crop data:", crop_data)
        dummy_crop_data.append(crop_data)
        return render_template('cropDataSubmit.html')


@app.route('/predict')
def predict():
    return render_template('predict.html')


@app.route('/crop_statistics', methods=['POST', 'GET'])
def crop_statistics():
    distlist = ['Solapur', 'Nanded', 'Buldhana', 'Amravati', 'Sambhajinagar']
    commoditylist = ['Jowar', 'Bajara', 'Cotton', 'Sugarcane', 'Wheat']

    # Use dummy data
    data = dummy_crop_data

    crop_per_dist = [[0]*5 for _ in range(5)]

    for dataele in data:
        commodityindex = commoditylist.index(dataele.get('commodity'))
        distindex = distlist.index(dataele.get('district'))
        crop_per_dist[distindex][commodityindex] += 1

    crop_state = [sum(x) for x in zip(*crop_per_dist)]

    return render_template("crop_statistics.html", crop_state_data=json.dumps(crop_state))


@app.route('/<commodity>')
def commodity_page(commodity):
    commodity = commodity.capitalize()
    distlist = ['Solapur', 'Nanded', 'Buldhana', 'Amravati', 'Sambhajinagar']
    frequency_count = [0]*5

    for dist in dummy_crop_data:
        if dist.get('commodity') == commodity:
            distindex = distlist.index(dist.get('district'))
            frequency_count[distindex] += 1

    return render_template('commodity.html', ID=commodity, commodity_data=json.dumps(frequency_count))


@app.route('/<district>')
def district_page(district):
    district = district.capitalize()
    commoditylist = ['Jowar', 'Bajara', 'Cotton', 'Sugarcane', 'Wheat']
    crop_frequency = [0]*5

    for dataele in dummy_crop_data:
        if dataele.get('district') == district:
            commodityindex = commoditylist.index(dataele.get('commodity'))
            crop_frequency[commodityindex] += 1

    return render_template('district.html', ID=district, crop_frequency=json.dumps(crop_frequency))


@app.route('/api/predict', methods=['POST'])
def predict_api():
    """API endpoint for price prediction - returns JSON"""
    try:
        data = request.get_json()
        if not data:
            return json.dumps({"error": "No data provided"}), 400, {'Content-Type': 'application/json'}
        
        commoditytype = data.get('commodityname')
        month = int(data.get('month'))
        Year = int(data.get('year'))
        NextYear = Year + 1
        average_rain_fall = float(data.get('average_rain_fall'))

        months_labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

        cropimges = {
            "Jowar": '/static/images/jowarlogo.webp',
            "Wheat": '/static/images/wheatlogo.avif',
            "Cotton": '/static/images/cottonlogo.jpg',
            "Sugarcane": '/static/images/sugarcanelogo.jpg',
            "Bajara": '/static/images/bajralogo.jpg'
        }

        features = np.array([[month, Year, average_rain_fall]], dtype=object)
        transformed_features = preprocessor.transform(features)

        def calculate_predictions(model, min_factor, max_factor, cropface):
            prediction = model.predict(transformed_features).reshape(1, -1)
            predicted_value = round(prediction[0][0], 3)
            min_value = round((predicted_value * min_factor) / 100, 2)
            max_value = round((predicted_value * max_factor) / 100, 2)
            avg_value = round((min_value + max_value) / 2, 2)
            return predicted_value, min_value, max_value, avg_value, cropface

        mapping = {
            "Jowar": (Jmodel, 1550, 2970, cropimges.get("Jowar", "")),
            "Wheat": (Wmodel, 1350, 2125, cropimges.get("Wheat", "")),
            "Cotton": (Cmodel, 3600, 6080, cropimges.get("Cotton", "")),
            "Sugarcane": (Smodel, 2250, 2775, cropimges.get("Sugarcane", "")),
            "Bajara": (Bmodel, 1175, 2350, cropimges.get("Bajara", ""))
        }

        if commoditytype not in mapping:
            return json.dumps({"error": "Invalid commodity type"}), 400, {'Content-Type': 'application/json'}

        model, min_factor, max_factor, cropface = mapping[commoditytype]
        predicted_value, min_value, max_value, avg_value, cropface = calculate_predictions(model, min_factor, max_factor, cropface)

        # Simplified dummy chart data
        mspyear = [min_value + i * 10 for i in range(12)]
        avgPriceyear = [min_value + i * 5 for i in range(12)]
        mspnextyear = [x + 50 for x in mspyear]
        avgPriceNextyear = [x + 25 for x in avgPriceyear]

        maxmspyear = max(mspyear)
        maxavgPriceyear = max(avgPriceyear)
        goldmonthindex = mspyear.index(maxmspyear) + 1
        minmspyear = min(mspyear)
        minavgPriceyear = min(avgPriceyear)
        silvermonthindex = mspyear.index(minmspyear) + 1

        response = {
            "success": True,
            "prediction": predicted_value,
            "min_value": min_value,
            "max_value": max_value,
            "avg_value": avg_value,
            "year": Year,
            "nextYear": NextYear,
            "month": month,
            "monthName": months_labels[month - 1],
            "maxHigh": maxmspyear,
            "maxLow": maxavgPriceyear,
            "minHigh": minmspyear,
            "minLow": minavgPriceyear,
            "goldMonth": goldmonthindex,
            "goldMonthName": months_labels[goldmonthindex - 1],
            "silverMonth": silvermonthindex,
            "silverMonthName": months_labels[silvermonthindex - 1],
            "monthsLabels": months_labels,
            "mspYear": mspyear,
            "minPriceYear": avgPriceyear,
            "mspNextYear": mspnextyear,
            "minPriceNextYear": avgPriceNextyear,
            "commodity": commoditytype
        }

        return json.dumps(response), 200, {'Content-Type': 'application/json'}
    except Exception as e:
        return json.dumps({"error": str(e)}), 500, {'Content-Type': 'application/json'}


@app.route('/result', methods=['POST'])
def result():
    if request.method == 'POST':
        commoditytype = request.form['commodityname']
        month = request.form['month']
        Year = request.form['year']
        NextYear = int(Year) + 1
        average_rain_fall = request.form['average_rain_fall']

        avgPriceyear = []
        mspyear = []
        mspnextyear = []
        avgPriceNextyear = []
        months_labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        monthcount = 1
        yearcount = 2021

        rainfall2024 = [1, 2, 3, 1, 8, 673, 1318, 779, 408, 106, 44, 8]
        rainfall2023 = [90, 7.2, 29.9, 41.4, 67.6, 148.6, 315.9, 162.7, 190.3, 50.8, 9.3, 8]
        x_count = 0

        cropimges = [
            '/static/images/jowarlogo.webp',
            '/static/images/wheatlogo.avif',
            '/static/images/cottonlogo.jpg',
            '/static/images/sugarcanelogo.jpg',
            '/static/images/bajralogo.jpg'
        ]

        features = np.array([[month, Year, average_rain_fall]], dtype=object)
        transformed_features = preprocessor.transform(features)

        def calculate_predictions(model, min_factor, max_factor, cropface):
            prediction = model.predict(transformed_features).reshape(1, -1)
            predicted_value = round(prediction[0][0], 3)
            min_value = round((predicted_value * min_factor) / 100, 2)
            max_value = round((predicted_value * max_factor) / 100, 2)
            avg_value = round((min_value + max_value) / 2, 2)
            return predicted_value, min_value, max_value, avg_value, cropface

        mapping = {
            "Jowar": (Jmodel, 1550, 2970, cropimges[0]),
            "Wheat": (Wmodel, 1350, 2125, cropimges[1]),
            "Cotton": (Cmodel, 3600, 6080, cropimges[2]),
            "Sugarcane": (Smodel, 2250, 2775, cropimges[3]),
            "Bajara": (Bmodel, 1175, 2350, cropimges[4])
        }

        if commoditytype not in mapping:
            return "Invalid commodity type", 400

        model, min_factor, max_factor, cropface = mapping[commoditytype]
        predicted_value, min_value, max_value, avg_value, cropface = calculate_predictions(model, min_factor, max_factor, cropface)

        # Simplified dummy chart data
        mspyear = [min_value + i * 10 for i in range(12)]
        avgPriceyear = [min_value + i * 5 for i in range(12)]
        mspnextyear = [x + 50 for x in mspyear]
        avgPriceNextyear = [x + 25 for x in avgPriceyear]

        maxmspyear = max(mspyear)
        maxavgPriceyear = max(avgPriceyear)
        goldmonthindex = mspyear.index(maxmspyear) + 1
        minmspyear = min(mspyear)
        minavgPriceyear = min(avgPriceyear)
        silvermonthindex = mspyear.index(minmspyear) + 1

        return render_template(
            'result.html',
            prediction=predicted_value,
            cropface=cropface,
            min_value=min_value,
            max_value=max_value,
            avg_value=avg_value,
            year=Year,
            NextYear=NextYear,
            month=month,
            maxhigh=maxmspyear,
            maxlow=maxavgPriceyear,
            minhigh=minmspyear,
            minlow=minavgPriceyear,
            goldmonth=goldmonthindex,
            silvermonth=silvermonthindex,
            months_labels=months_labels,
            mspyear=json.dumps(mspyear),
            minPriceYear=json.dumps(avgPriceyear),
            mspnextyear=json.dumps(mspnextyear),
            minPriceNextYear=json.dumps(avgPriceNextyear)
        )


if __name__ == "__main__":
    port = int(os.environ.get('PORT', 5000))
    print(f"Starting Flask ML service on port {port}")
    print(f"Price prediction API available at: http://localhost:{port}/api/predict")
    app.run(host='0.0.0.0', port=port, debug=True)
