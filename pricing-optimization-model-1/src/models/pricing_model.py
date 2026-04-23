class PricingModel:
    def __init__(self, base_price):
        self.base_price = base_price

    def apply_discount(self, discount_percentage):
        discount_amount = self.base_price * (discount_percentage / 100)
        return self.base_price - discount_amount

    def apply_markup(self, markup_percentage):
        markup_amount = self.base_price * (markup_percentage / 100)
        return self.base_price + markup_amount

    def calculate_final_price(self, discount_percentage=0, markup_percentage=0):
        price_after_discount = self.apply_discount(discount_percentage)
        final_price = price_after_discount + (price_after_discount * (markup_percentage / 100))
        return final_price

    def get_price_breakdown(self, discount_percentage=0, markup_percentage=0):
        discounted_price = self.apply_discount(discount_percentage)
        final_price = self.calculate_final_price(discount_percentage, markup_percentage)
        return {
            "base_price": self.base_price,
            "discounted_price": discounted_price,
            "final_price": final_price
        }