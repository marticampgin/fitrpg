"""Recessed welts, turned pocket lips and the paw pose that fits inside."""
from math import cos, sin

from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform


def pocket_panels(part):
    """Sew an open outer pouch to the original triangulated coat front.

    The facing turns back under the lip. The lining is behind that fold,
    leaving an actual slot. Each side can open independently to admit a paw.
    """
    params = {
        # Inside seam, ends of diagonal mouth, outer fabric, welt and piping.
        'Windbreaker': (.227, .344, .496, 'Shell', 'Night', 'Sun'),
        'Varsity': (.135, .325, .51, 'Shell', 'Fold', 'Canvas'),
        'Dinner': (.135, .325, .51, 'Barathea', 'Lapel', 'Selvedge'),
        'Agent': (.137, .328, .51, 'AgentWool', 'AgentShadow', 'AgentEdge'),
        'Gilet': (.176, .354, .515, 'Shell', 'Night', 'Ochre'),
        'Hood': (0, .327, .492, 'Fold', 'Fold', 'Sun'),
    }
    if part.name not in params:
        return {}
    inside, toe, top, fabric, binding, pipe = params[part.name]
    triangles = [(f[0], f[i], f[i+1]) for f in part.faces for i in range(1, len(f)-1)]
    shell = BVHTree.FromPolygons(part.points, triangles, all_triangles=True)
    bary = (Vector((1,0,0)), Vector((0,1,0)), Vector((0,0,1)))
    lift = {}
    for side, key in [(-1, 'L'), (1, 'R')]:
        bulge = lift[key] = {}

        def surface(x, y, depth, stretch=0):
            hit, _, index, _ = shell.ray_cast((side*x, -1, y), (0,1,0))
            assert hit is not None, (part.name, x, y)
            tri = triangles[index]
            co = barycentric_transform(hit, *(Vector(part.points[i]) for i in tri), *bary)
            j = part.vert((side*x, y, depth-hit.y), 'Chest')
            part.pins[j] = list(zip(tri,co))
            if stretch:
                bulge[j] = stretch
            return j

        previous = None
        samples = (0, .043, .115, .225, .382, .53, .68, .824, .94, .975, 1)
        if part.name == 'Gilet':
            # Run a seam ring along each baffle crest and trough. The
            # piping cannot be allowed to cut straight across a fold.
            samples = (0, .043, .104, .21, .262, .307, .442, .566, .718, .824, .876, .921, .975, 1)
        for u in samples:
            y = 1.656 + .355*u
            edge = toe + (top-toe)*u
            taper = min(1, u*6, (1-u)*7)
            fold = min(1, u*15, (1-u)*16)
            open_depth = (.108 + .027*u)*taper
            if part.name == 'Gilet':
                # The pocket bridges the deep valley between baffles.
                open_depth += .046*max(0, 1-abs(u-.328)/.39)
            cover = .056*fold-.018*(1-fold)
            # A ribbed lip returns into the opening. The last three
            # strips line the seat of the pocket and bind its far edge.
            row = [
                surface(inside, y, -.019 if inside else cover*.8),
                surface(inside+(edge-inside-.043)*.31, y, cover*.74, open_depth*.58),
                surface(inside+(edge-inside-.043)*.69, y, cover*.84, open_depth*.84),
                surface(edge-.041, y, cover*.84, open_depth*.92),
                surface(edge-.037, y, cover+.005, open_depth),
                surface(edge-.023, y, cover+.013, open_depth),
                surface(edge-.005, y, cover+.007, open_depth),
                surface(edge-.012, y, cover-.011, open_depth),
                surface(edge-.043, y, cover*.62-.007, open_depth*.72),
                surface(min(.256, edge-.09), y, -.033),
                surface(edge+.021, y, .012*fold-.009*(1-fold)),
                surface(edge+.03, y, .018*fold-.009*(1-fold)),
                surface(edge+.044, y, -.018),
            ]
            lining = 'Noir' if part.name == 'Dinner' else 'Contrast'
            colors = [fabric, fabric, fabric, binding, pipe, binding, lining,
                      lining, 'Tar', 'Tar', binding, binding]
            if previous:
                for i,color in enumerate(colors):
                    quad = [previous[i], previous[i+1], row[i+1], row[i]][::side]
                    part.face(quad, color)
            previous = row
    return lift


def pocket_keys(obj, lift):
    for side, bulge in lift.items():
        key = obj.shape_key_add(name='Pocket'+side, from_mix=False)
        for i, depth in bulge.items():
            key.data[i].co.y -= depth


def tuck_paws(body, thumbs):
    """Flatten the digits to enter the welt and keep the thumb outside."""
    obj = body.finish()
    obj.shape_key_add(name='Basis')
    angle = .555
    for side, k in [(-1, 'L'), (1, 'R')]:
        key = obj.shape_key_add(name='Pocket'+k, from_mix=False)
        for i,pt in enumerate(key.data):
            if 'Paw'+k not in body.weights[i]:
                continue
            x,d,y = pt.co
            a = (y-1.482)*cos(angle)+d*sin(angle)
            b = (y-1.482)*sin(angle)-d*cos(angle)
            if i in thumbs[k]:
                a += .026
                b += .01
            else:
                x = .556*side + .68*(x-.556*side)
                b = .43*b+.006
                a *= .942
            pt.co = (x, a*sin(angle)-b*cos(angle), 1.482+a*cos(angle)+b*sin(angle))
