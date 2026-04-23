# settings.py

# Configuration settings for the pricing optimization model

# Database configuration
DATABASE_URL = "sqlite:///pricing_optimization.db"

# Logging configuration
LOG_LEVEL = "INFO"
LOG_FILE = "app.log"

# Pricing strategy settings
DEFAULT_PRICE = 100.0
DISCOUNT_RATE = 0.1

# Optimization settings
OPTIMIZATION_ALGORITHM = "gradient_descent"
MAX_ITERATIONS = 1000
TOLERANCE = 1e-6

# Data settings
DATA_SOURCE = "data/sample_data.csv"
SAMPLE_SIZE = 1000

# Feature settings
FEATURES = ["feature1", "feature2", "feature3"]