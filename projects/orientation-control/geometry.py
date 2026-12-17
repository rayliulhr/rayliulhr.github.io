"""Two identical ellipses in a square cell. Units are arbitrary. No third-party packages."""
import math
from functools import lru_cache

@lru_cache(None)
def touching(long,short,angle,crossed):
    """Separation of centers at external tangency along angle from the major axis."""
    if not (long >= short > 0):
        raise ValueError("Use positive semiaxes with long >= short")
    phi = math.radians(angle % 180)
    x, y = abs(math.cos(phi)), abs(math.sin(phi))
    if not crossed:
        return 2.0 / math.hypot(x / long, y / short)
    # Find the normal whose two support points sum to a vector along the ray.
    lo, hi = 0.0, math.pi / 2
    for _ in range(60):
        mid = (lo + hi) / 2
        c, s = math.cos(mid), math.sin(mid)
        h = math.hypot(long * c, short * s)
        k = math.hypot(short * c, long * s)
        u = c * (long**2 / h + short**2 / k)
        v = s * (short**2 / h + long**2 / k)
        if v * x < u * y:
            lo = mid
        else:
            hi = mid
    return math.hypot(u, v)

def minimum_pitch(long, short, angle, crossed):
    # Running check restricted to aspect ratios <= 2. The axial self contacts
    # and four half diagonals suffice when pitch * sqrt(2) >= 2 * long.
    if long > 2 * short:
        raise ValueError("Aspect ratio exceeds the verified neighborhood")
    axial = max(touching(long, short, angle + t, False) for t in (0, 90))
    diagonal = max(touching(long, short, angle + t, crossed) for t in (45, 135))
    pitch = max(axial, math.sqrt(2) * diagonal)
    assert math.sqrt(2) * pitch >= 2 * long - 1e-10
    return pitch

def compare(ratio, pitch, n=360):
    if n < 1 or pitch <= 0:
        raise ValueError("Use a positive pitch and sample count")
    return tuple(sum(minimum_pitch(ratio, 1, i * 180 / n, crossed) <= pitch + 1e-10
                     for i in range(n)) for crossed in (False, True))

if __name__ == "__main__":
    import csv, sys
    w = csv.writer(sys.stdout, lineterminator="\n")
    w.writerow(["aspect_ratio", "pitch", "aligned_of_360", "crossed_of_360"])
    for ratio in (1, 1.25, 1.5, 1.75, 2):
        for i in range(270, 581, 5):
            w.writerow([ratio, i / 100, *compare(ratio, i / 100)])
