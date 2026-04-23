import unittest
from src.models.optimization import Optimization

class TestOptimization(unittest.TestCase):

    def setUp(self):
        self.optimizer = Optimization()

    def test_optimize_pricing(self):
        # Example test case for the optimize_pricing method
        input_data = [100, 200, 300]
        expected_output = [90, 180, 270]  # Hypothetical expected output
        result = self.optimizer.optimize_pricing(input_data)
        self.assertEqual(result, expected_output)

    def test_invalid_input(self):
        # Test for handling invalid input
        with self.assertRaises(ValueError):
            self.optimizer.optimize_pricing(None)

if __name__ == '__main__':
    unittest.main()