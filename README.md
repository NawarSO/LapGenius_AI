# LapGenius AI

LapGenius AI is the Artificial Intelligence component of **LapGenius**, a laptop recommendation and price prediction system designed for the Syrian laptop market.

This component is responsible for the complete data pipeline, starting from collecting laptop data from Syrian websites and preparing it for machine learning, through building the recommendation and price prediction models, and finally exposing the AI functionality through a **FastAPI** service.

---

## Overview

The AI component consists of two main functionalities:

* **Laptop Recommendation System** — recommends laptops according to the user's budget and intended use.
* **Laptop Price Prediction** — predicts the expected price of a laptop based on its hardware specifications.

The component also includes the data collection and preprocessing pipeline used to provide the models with structured and consistent laptop data.

### Main Pipeline

```text
Syrian Laptop Websites
        │
        ▼
   Data Collection
        │
        ▼
 Data Transformation
        │
        ▼
 Data Cleaning
        │
        ▼
Feature Engineering
        │
        ├───────────────┐
        ▼               ▼
Recommendation      Price Prediction
   System              Model
        │               │
        └───────┬───────┘
                ▼
             FastAPI
                │
                ▼
          Backend / Frontend
```

---

# 1. Data Collection

The project uses real laptop data collected from several Syrian laptop websites.

### Data Sources

The data collection pipeline was developed using **Node.js** and **Axios** and supports multiple sources through separate adapters.

The main sources used in the project were:

* `laptop.sy`
* `syria-technology`
* `new-laptop.net`
* `as2093.com`

Different websites expose their product information in different formats. Therefore, the collection process was designed around source-specific adapters that transform the extracted information into a common structure.

### Collection Process

The collection pipeline generally follows these steps:

1. Retrieve product information or product links from each source.
2. Handle pagination where required.
3. Fetch individual product data.
4. Extract hardware specifications and other relevant information.
5. Transform the extracted data into a unified structure.
6. Export the collected data from each source as a separate CSV file.
7. Use the collected CSV files as input for the preprocessing stage, where the datasets are combined and prepared for further processing.

The pipeline also includes request error handling and mechanisms for dealing with network-related problems such as request timeouts.

---

# 2. Data Processing

Raw laptop data cannot be directly used by the recommendation system or the machine learning model.

Therefore, the collected data goes through several preprocessing and cleaning steps.

The preprocessing stage includes:

* Cleaning inconsistent values.
* Handling missing information.
* Standardizing hardware specifications.
* Converting values into appropriate data types.
* Preparing categorical and numerical features.
* Converting the `new` field into a binary representation.
* Preparing the final dataset for feature engineering and model inference.

---

# 3. Hardware Feature Engineering

A major part of the preprocessing pipeline is extracting meaningful information from laptop hardware specifications.

The system processes specifications such as:

* Brand
* Price
* CPU
* GPU
* RAM
* Storage
* New/Used status

CPU information is transformed into features such as:

```text
cpu_brand
cpu_tier
cpu_model
cpu_suffix
```

GPU information is processed into features such as:

```text
gpu_brand
gpu_model
gpu_family
```

Other hardware features include:

```text
ram_size
ram_type
storage_size
storage_type
```

These structured features are then used by both the recommendation system and the price prediction model.

---

# 4. Laptop Recommendation System

The recommendation system evaluates laptops according to the user's requirements instead of relying only on the laptop price.

Each laptop receives performance scores for its main hardware components:

* CPU score
* GPU score
* RAM score
* Storage score

These scores are combined into an overall **performance score** using different weights depending on the selected use case.

### Supported Use Cases

The system supports four main use cases:

* General
* Programming
* Design
* Gaming

Each use case gives different importance to CPU, GPU, RAM, and storage.

For example, gaming places greater emphasis on GPU performance, while programming gives greater importance to CPU performance and RAM.

---

## Recommendation Pipeline

The recommendation engine follows several stages:

```text
User Requirements
       │
       ▼
 Filter by Budget
       │
       ▼
 Calculate Performance Score
       │
       ▼
 Filter by Minimum Performance
       │
       ▼
 Calculate Value Score
       │
       ▼
 Rank Laptops
       │
       ▼
 Return Best Recommendation
```

The system also calculates a **value score** to compare laptop performance relative to its price.

The value score is based on:

```text
Value Score = Performance Score / log(1 + Price)
```

This helps the system favor laptops that provide better performance for their price rather than simply recommending the most expensive laptop.

---

# 5. Recommendation Explainability

The recommendation system also provides explanations for the generated recommendations.

The explanation component analyzes the hardware characteristics of the selected laptop and generates reasons describing why the laptop is suitable for the requested use case.

This makes the recommendation more understandable to the user instead of returning only a laptop and a numerical score.

---

# 6. Laptop Price Prediction

The second machine learning component predicts the expected price of a laptop based on its specifications.

The model used for price prediction is a:

**Random Forest Regressor**

The model is trained using the processed laptop dataset and the relevant hardware features.

Categorical features are transformed using one-hot encoding, and the resulting feature structure is stored so that incoming data can be aligned with the same training columns during prediction.

### Model Files

The trained model and its supporting files include:

```text
laptop_price_model.pkl
training_columns.pkl
```

The models are loaded using `joblib`.

---

## Model Performance

The final model achieved approximately:

| Metric   | Result |
| -------- | -----: |
| R² Score |  ~0.91 |
| MAE      |    ~83 |

The dataset contains a relatively large variation in laptop prices, which affects the prediction error. The price distribution included both low-cost and high-end laptops, with prices ranging approximately from **50 to 3875** in the collected dataset.

---

# 7. FastAPI AI Service

The AI functionality is exposed through a separate **FastAPI** service.

This allows the main application backend to communicate with the AI component through HTTP requests.

The API is responsible for:

* Receiving laptop data and user requirements.
* Preparing incoming data for the AI components.
* Running the recommendation system.
* Running the price prediction model.
* Returning structured results.

The AI service is independent from the main application backend, allowing the machine learning components to be developed and deployed separately.

---


# 8. Technologies

The AI component was developed using:

### Data Collection

* Node.js
* Axios
* REST APIs
* Web scraping techniques

### Data Processing & Machine Learning

* Python
* Pandas
* NumPy
* Scikit-learn
* Joblib

### AI API

* FastAPI
* Uvicorn

### Development & Deployment

* Git / GitHub
* Environment variables
* Railway

---

# 9. Running the Project

Clone the repository:

```bash
git clone https://github.com/NawarSO/LapGenius_AI.git
cd LapGenius_AI
```

Create and activate a Python virtual environment:

```bash
python -m venv .venv
```

On Windows:

```bash
.venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in a `.env` file.

Then run the FastAPI application:

```bash
uvicorn AI.api.main:app --reload
```

The API will then be available locally through the configured host and port.

---

# 10. Role in the LapGenius System

The AI component works as a separate service within the overall LapGenius architecture.

```text
                    LapGenius
                        │
          ┌─────────────┴─────────────┐
          │                           │
     Main Backend                 AI Service
       Laravel                    FastAPI
          │                           │
          │                ┌──────────┴──────────┐
          │                │                     │
          │          Recommendation        Price Prediction
          │              System                Model
          │
          └────────────── Database
```

The main application communicates with the AI service when it needs recommendation or price prediction functionality.

---

# 11. Future Improvements

Possible future improvements include:

* Increasing the size and diversity of the collected dataset.
* Adding more Syrian laptop sources.
* Improving hardware specification extraction.
* Supporting additional use cases.
* Experimenting with other regression algorithms for price prediction.
* Improving the recommendation scoring system using user feedback.
* Adding automated data collection and model retraining.
* Improving recommendation explanations.

---

## License

This project was developed as a graduation project at **Latakia University – Faculty of Informatics Engineering**.
