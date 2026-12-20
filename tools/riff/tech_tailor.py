"""Fit the four Tech patterns to Riff's bind pose.

The external cut is defined by the designer. Joint weight landmarks are
shared so the same motion and training channels work across all four looks.
"""
from math import sin, cos, pi
from mathutils import Vector as V, geometry
from mathutils.bvhtree import BVHTree
from construction import Part, shade_layer, elbow_weights, tailor
from physique import arm_form, leg_form
from footwear import ankle


def shade(part, alias, correction=None, fit=1):
    obj = tailor(part) if alias == 'Windbreaker' else part.finish()
    shade_layer(alias, obj.data)
    if correction:
        obj.shape_key_add(name='Basis')
        for key in ['Power', 'Flex'] if correction == 'arm' else ['Stride']:
            pose = obj.shape_key_add(name=key, from_mix=False)
            for v in pose.data:
                if correction == 'arm':
                    arm_form(v.co, fit, key == 'Flex')
                else:
                    leg_form(v.co, 1 if v.co.x > 0 else -1, fit)
    return obj


def shell(name, cut, count, adjust=None, panel=None):
    """Make a torso shell. Markings must be pinned before adding details."""
    part = Part(name)
    rows = []
    for j, (y, w, d, _) in enumerate(cut):
        row = []
        for i in range(count):
            a = i*2*pi/count
            p = (w*sin(a), y, d*cos(a))
            if adjust:
                p = adjust(j, i, a, *p)
            row.append(part.vert(p, 'Chest'))
        rows.append(row)
    part.join(rows, lambda j, i: panel(j, i, cut[j][-1]) if panel else cut[j][-1], facets=True)
    return part


class Press:
    """Lay appliqués on the original triangulation, preserving the underlying
    weights and morph deltas even across a fold or stretching seam.
    """
    def __init__(self, part):
        self.part = part
        self.tri = [(f[0], f[i], f[i+1]) for f in part.faces for i in range(1, len(f)-1)]
        self.tree = BVHTree.FromPolygons(part.points, self.tri, all_triangles=True)

    def point(self, x, y, lift, side=1):
        hit, _, index, _ = self.tree.ray_cast((x, -2*side, y), (0, side, 0))
        assert hit is not None, (self.part.name, x, y)
        tri = self.tri[index]
        weights = geometry.barycentric_transform(
            hit, *(V(self.part.points[v]) for v in tri), V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1)))
        idx = self.part.vert((x, y, side*lift-hit.y), 'Chest')
        self.part.pins[idx] = list(zip(tri, weights))
        return idx

    def tape(self, path, width, material, lift=.015, side=1):
        """A stitched ribbon. Use a separate sample at each change of slope."""
        rows = []
        for i, (x, y) in enumerate(path):
            before = path[max(i-1, 0)]
            after = path[min(i+1, len(path)-1)]
            tangent = V(after)-V(before)
            u, v = tangent.normalized()
            w = width[i] if isinstance(width, list) else width
            rows.append([self.point(x+v*t*w, y-u*t*w, h, side)
                         for t, h in [(-1, -.008), (-1, lift), (1, lift), (1, -.008)][::side]])
        self.part.join(rows, material, facets=True)

    def stamp(self, x, y, path, layers, side=1):
        """A shallow bevel on a convex badge or a radial emblem."""
        rings = []
        for r, lift, _ in layers:
            rings.append([self.point(x+u*r, y+v*r, lift, side) for u, v in path[::side]])
        self.part.join(rings, lambda j, i: layers[j][-1], close=False, facets=True)
        centre = self.point(x, y, layers[-1][1]+.004, side)
        for i, p in enumerate(rings[-1]):
            self.part.face([rings[-1][i-1], p, centre], layers[-1][-1])

    def disk(self, x, y, w, h, layers, side=1, n=14):
        path = [(w*cos(i*pi*2/n), h*sin(i*pi*2/n)) for i in range(n)]
        self.stamp(x, y, path, layers, side)


def arm(part, s, k, profile, adjust=None, panel=None, count=12):
    # Mirror the outer seam and any bias cuts along with their material.
    weights = elbow_weights(k)
    rows = []
    for j, (y, w, sample, _) in enumerate(profile):
        row = []
        for i in range(count):
            a = i*2*pi/count
            offset = -.077 if sample == 12 else -.021 if sample == 11 else 0
            x, h, z = .556+offset+w*sin(a), y, 1.04*w*cos(a)
            if adjust:
                x, h, z = adjust(s, j, i, a, x, h, z)
            row.append(part.vert((s*x, h, z), weights[sample]))
        rows.append(row[::s])

    def color(j, i):
        default = profile[j][-1]
        return panel(s, j, i if s > 0 else (count-2-i) % count, default) if panel else default
    part.join(rows, color, facets=True)


def pants(name, cloth, waistband):
    part = Part(name)
    part.loft([(1.214, .313, .229), (1.321, .44, .285), (1.431, .49, .332),
               (1.56, .48, .323), (1.64, .412, .289)],
              lambda j, i: cloth if j < 3 else waistband, 'Pelvis', n=16)
    return part


def leg(part, s, k, profile, adjust=None, panel=None, count=16):
    thigh, knee, shin = 'Thigh'+k, 'Knee'+k, 'Shin'+k
    weights = [ankle(k, t) for t in (0, .057, .228, .42, .69)] + [
        {shin: .9, knee: .1}, {shin: .58, knee: .42}, knee,
        {thigh: .56, knee: .44}, {thigh: .84, knee: .16}, thigh,
        {thigh: .91, 'Pelvis': .09}, {thigh: .44, 'Pelvis': .56}]
    rows = []
    for j, (y, w, d, sample, _) in enumerate(profile):
        row = []
        for i in range(count):
            a = i*2*pi/count
            x, h, z = .285+w*sin(a), y, d*cos(a)
            if adjust:
                x, h, z = adjust(s, j, i, a, x, h, z)
            row.append(part.vert((s*x, h, z), weights[sample]))
        rows.append(row[::s])

    def color(j, i):
        default = profile[j][-1]
        return panel(s, j, i if s > 0 else (count-2-i) % count, default) if panel else default
    part.join(rows, color, facets=True)
