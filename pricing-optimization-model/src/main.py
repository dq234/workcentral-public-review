from models.pricing_model import PricingModel
from models.optimization import Optimization
from data.data_loader import load_data
from config.settings import CONFIG

def main():
    # Load the data
    data = load_data(CONFIG['data_source'])

    # Initialize the pricing model
    pricing_model = PricingModel(data)

    # Calculate pricing strategies
    pricing_strategies = pricing_model.calculate_pricing_strategies()

    # Initialize the optimization process
    optimizer = Optimization(pricing_strategies)

    # Optimize pricing
    optimized_pricing = optimizer.optimize()

    # Output the results
    print("Optimized Pricing:", optimized_pricing)

if __name__ == "__main__":
    main()