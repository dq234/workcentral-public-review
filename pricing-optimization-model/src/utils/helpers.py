def calculate_percentage_change(old_value, new_value):
    if old_value == 0:
        return 0
    return ((new_value - old_value) / old_value) * 100

def round_to_nearest(value, nearest):
    return round(value / nearest) * nearest

def format_currency(value):
    return "${:,.2f}".format(value)

def validate_price(price):
    if price < 0:
        raise ValueError("Price cannot be negative.")
    return True

def extract_pricing_info(pricing_data):
    return {
        "base_price": pricing_data.get("base_price"),
        "discount": pricing_data.get("discount"),
        "final_price": pricing_data.get("final_price"),
    }