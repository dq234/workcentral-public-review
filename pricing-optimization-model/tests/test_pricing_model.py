import unittest
from src.models.pricing_model import PricingModel

class TestPricingModel(unittest.TestCase):

    def setUp(self):
        self.pricing_model = PricingModel()

    def test_calculate_price(self):
        # Example test case for calculating price
        self.pricing_model.set_base_price(100)
        self.pricing_model.set_discount(10)
        expected_price = 90  # 100 - 10% of 100
        self.assertEqual(self.pricing_model.calculate_price(), expected_price)

    def test_set_base_price(self):
        self.pricing_model.set_base_price(200)
        self.assertEqual(self.pricing_model.base_price, 200)

    def test_set_discount(self):
        self.pricing_model.set_discount(15)
        self.assertEqual(self.pricing_model.discount, 15)

if __name__ == '__main__':
    unittest.main()