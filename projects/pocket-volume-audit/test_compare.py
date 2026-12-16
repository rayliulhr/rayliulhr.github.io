"""Small exact examples require no workbook."""
from itertools import permutations, product
from pathlib import Path
from statistics import mean
from tempfile import TemporaryDirectory
import unittest

from compare import compare, load


class Checks(unittest.TestCase):
    def test_against_every_permutation(self):
        # A has multiple rows and is measured in two screens.
        rows = [('A', 8, 1, '', 'x'), ('A', 8, 7, '', 'x'), ('B', 3, 1, '', 'x'),
                ('A', 8, 4, '', 'y'), ('C', 20, 6, '', 'y')]
        _, _, _, obs, exact, _, balanced, balanced_exact, _ = compare(rows, .5)
        values = []
        for u, v in product(permutations([1,7,1]), permutations([4,6])):
            hits = [int(x/r[1] <= .5) for r, x in zip(rows, u+v)]
            values.append((mean(hits), mean([mean([hits[0],hits[1],hits[3]]),hits[2],hits[4]])))
        self.assertEqual((obs, balanced), values[0])
        self.assertAlmostEqual(exact, mean(x[0] for x in values))
        self.assertAlmostEqual(balanced_exact, mean(x[1] for x in values))

    def test_inclusive_boundary_and_different_protein(self):
        a = compare([('A',40,17,'','x'),('B',20,20,'','x')], .425)
        self.assertEqual(a[:6], (2,2,1,.5,.25,0))

    def test_one_protein_has_no_conditional_draw(self):
        with self.assertRaisesRegex(ValueError, 'No different protein'):
            compare([('A',40,17,'','x')], .425)

    def test_different_workbook_is_rejected(self):
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / 'wrong.xlsx'
            path.write_bytes(b'wrong version')
            with self.assertRaisesRegex(ValueError, 'Different source'):
                load(path)


if __name__ == '__main__':
    unittest.main()
