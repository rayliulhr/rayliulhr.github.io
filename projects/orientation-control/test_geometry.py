import math
import unittest
from geometry import compare, minimum_pitch, touching

class ControlTests(unittest.TestCase):
    def test_round(self):
        for t in range(90):
            for b in (True, False):
                self.assertAlmostEqual(minimum_pitch(1,1,t,b),math.sqrt(8))
        self.assertEqual(compare(1, 2.8), (0, 0))
        self.assertEqual(compare(1, 2.9), (360, 360))

    def test_symmetries(self):
        for a in (1.25, 1.5, 2.0):
            self.assertAlmostEqual(touching(a,1,0,False), 2*a)
            self.assertAlmostEqual(touching(a,1,90,False), 2)
            self.assertAlmostEqual(touching(a,1,0,True), 1+a)
            self.assertAlmostEqual(touching(a,1,45,True), math.sqrt(2*(a*a+1)))
            for t in range(0,90,7):
                for b in (True,False):
                    self.assertAlmostEqual(minimum_pitch(a,1,t,b),minimum_pitch(a,1,t+90,b))

    def test_independent_support_bound(self):
        # Independently approximate the radial boundary by intersecting support half spaces.
        samples = [(math.cos(math.radians(j/50)),math.sin(math.radians(j/50))) for j in range(4501)]
        for a in (1.25,1.5,2):
            for angle in (0,11,24,37,45,76,90):
                x,y=math.cos(math.radians(angle)),math.sin(math.radians(angle))
                rho=min((math.hypot(a*c,s)+math.hypot(c,a*s))/(c*x+s*y)
                        for c,s in samples if c*x+s*y>1e-8)
                self.assertAlmostEqual(rho,touching(a,1,angle,True),delta=1e-6)

    def test_flip(self):
        self.assertEqual(compare(1.5,3.5),(58,0))
        self.assertEqual(compare(1.5,3.6),(90,298))
        self.assertEqual(compare(1.5,4.3),(360,360))
        with self.assertRaises(ValueError):
            compare(2.1,5)

if __name__=="__main__":
    unittest.main()
