from itertools import combinations_with_replacement, permutations
from math import factorial
import unittest

from distribution import distribution, hit_counts


class ExactChecks(unittest.TestCase):
    def test_all_nested_boards_up_to_five(self):
        for n in range(1, 6):
            for sizes in combinations_with_replacement(range(n+1), n):
                expected = [0] * (n+1)
                for order in permutations(range(n)):
                    expected[sum(j < b for j, b in zip(order, sizes))] += 1
                self.assertEqual(hit_counts(sizes), expected)

    def test_two_screens(self):
        rows = [('A', 8, 1, '', 'x'), ('B', 2, 3, '', 'x'),
                ('C', 4, 2, '', 'y'), ('D', 10, 5, '', 'y')]
        hist, always = distribution(rows, .5)
        self.assertEqual(sum(hist), factorial(2)**2)
        self.assertEqual(always, 2)
        self.assertEqual(hist, [0,0,1,2,1])


if __name__ == "__main__":
    unittest.main()
