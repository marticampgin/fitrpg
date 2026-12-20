"""Common fitting and surface decoration tools for the four collections."""
from math import cos, sin, pi, ceil
from mathutils import Vector, geometry
from mathutils.bvhtree import BVHTree
from construction import Part, tailor, shade_layer, fit_stitches, sides, elbow_weights
from physique import arm_form, leg_form

CHEST = 'Chest'


def stripes(*colors):
    return lambda j,i: colors[j]


def shaded(obj, name):
    if not obj.data.color_attributes.get('Shade'):
        shade_layer(name,obj.data)
    return obj


def round_threads(obj, *materials):
    """Soften continuous threads and folded tape, leaving the cut faceted.

    Shared normals also let glTF reuse vertices on the small repeated
    details, particularly useful on a pattern with several shape keys.
    """
    for face in obj.data.polygons:
        if obj.data.materials[face.material_index].name in materials:
            face.use_smooth = True


def upper(piece):
    obj = shaded(tailor(piece), 'Windbreaker')
    # A running thigh lifts one corner of the hem. Pin the appliqués to
    # the moving surface too, so petals and piping follow the same fold.
    for s,k in sides:
        key = obj.shape_key_add(name='Knee'+k,from_mix=False)
        for i,v in enumerate(key.data):
            x,d,y = v.co
            if y>=2.06 or d>.03 or i in piece.pins:
                continue
            rise = min(1,(2.06-y)/.557)**1.39
            across = max(0,min(1,(s*x+.06)/.313))
            front = min(1,(.03-d)/.16)
            hem = rise*across*front
            v.co.z += hem*.317
            v.co.x += hem*s*.078
            v.co.y -= hem*.127
        fit_stitches(piece,key)
    return obj


def fitted(piece, strength=1, *, legs=False):
    obj = shaded(piece.finish(),'Cargos' if legs else 'Sleeves')
    obj.shape_key_add(name='Basis')
    for name in (['Stride'] if legs else ['Power','Flex']):
        key = obj.shape_key_add(name=name,from_mix=False)
        for i,v in enumerate(key.data):
            if i in piece.pins:
                continue
            if not legs:
                arm_form(v.co, strength, name=='Flex')
            elif any(b.startswith(('Thigh','Shin','Knee')) for b in piece.weights[i]):
                leg_form(v.co,1 if v.co.x>0 else -1,strength)
        fit_stitches(piece,key)
    return obj


class Facing:
    """Pin new layers to the undeformed triangulation of a cut.

    All vertices are kept on their original triangle through Reach, Gather,
    Stride and Power. Capture the surface before adding any appliqués so a
    button or printed flower cannot become the support for the next one.
    """
    def __init__(self, part, back=False):
        self.part = part
        self.triangles = [(f[0],f[i],f[i+1]) for f in part.faces for i in range(1,len(f)-1)]
        self.shell = BVHTree.FromPolygons(part.points, self.triangles, all_triangles=True)
        self.sign = -1 if back else 1

    def point(self, x, y, depth):
        p = self.part
        s = self.sign
        hit, _, idx, _ = self.shell.ray_cast((x,-s,y),(0,s,0))
        assert hit is not None, (p.name,x,y)
        tri = self.triangles[idx]
        weights = geometry.barycentric_transform(
            hit, *(Vector(p.points[i]) for i in tri),
            Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1)))
        # tailor() converts Chest weights on the main torso into a
        # Chest/Pelvis blend. Sleeves already have joint weights here.
        blend = {}
        for i,w in zip(tri,weights):
            for name,amount in p.weights[i].items():
                blend[name] = blend.get(name,0)+max(0,w)*amount
        j = p.vert((x,y,-hit.y+s*depth),blend)
        p.pins[j] = list(zip(tri,weights))
        return j

    def row(self, coordinates, colors, side=1, fold=0, thickness=True):
        """A shaped facing with folded side returns and a raised roll."""
        p = self.part
        rows = []
        colors = [colors]*4 if isinstance(colors,str) else colors
        for x,y,z,a,b,c in coordinates:
            row = []
            for t in (0,.105,.52,.933,1):
                row.append(self.point(side*(x+t*(a-x)),y+t*(b-y),z+t*(c-z)+fold*sin(t*pi)))
            rows.append(row)
        for n,m in zip(rows,rows[1:]):
            for i,color in enumerate(colors):
                quad = [n[i],n[i+1],m[i+1],m[i]][::side*self.sign]
                p.face(quad[:3],color)
                p.face([quad[0],quad[2],quad[3]],color)
        if thickness:
            for edge,color in [(rows[0],colors[0]),(rows[-1][::-1],colors[-1]),
                               ([r[0] for r in rows[::-1]],colors[0]),
                               ([r[-1] for r in rows],colors[-1])]:
                base = [self.point(p.points[i][0],p.points[i][2],-.006) for i in edge]
                for j in range(len(base)-1):
                    p.face([edge[j],base[j],base[j+1],edge[j+1]][::side*self.sign],color)

    def patch(self, points, color, depth=.012, center=None):
        """Fan a convex printed shape over the curved garment."""
        if not center:
            center = tuple(sum(v[i] for v in points)/len(points) for i in (0,1))
        mid = self.point(*center,depth)
        rim = [self.point(x,y,depth) for x,y in points]
        for i,j in zip(rim,rim[1:]+rim[:1]):
            self.part.face([mid,i,j][::self.sign],color)

    def stud(self,x,y,size,color,depth=.044,rim='LuxeSteel',n=8):
        rings = []
        for radius,z in [(1,-.005),(1,depth-.009),(.7,depth)]:
            ring = [self.point(x+size*radius*cos(2*pi*i/n),y+size*radius*sin(2*pi*i/n),z)
                    for i in range(n)]
            rings.append(ring[::self.sign])
        self.part.join(rings,stripes(rim,color))

    def cord(self, path, r, color, lift=.013, raised=True):
        """A smooth stitched ribbon, with optional bevel and stitch depth."""
        points = []
        for a,b in zip(path,path[1:]):
            a,b = Vector(a),Vector(b)
            n = max(1,ceil((b-a).length/.066))
            points.extend(a.lerp(b,i/n) for i in range(n))
        points.append(Vector(path[-1]))
        rows = []
        for i,v in enumerate(points):
            tangent = (points[min(len(points)-1,i+1)]-points[max(0,i-1)]).normalized()
            normal = Vector((tangent.y,-tangent.x))
            h = lift(i/(len(points)-1)) if callable(lift) else lift
            profile = [(-r,-.002),(-r,h-.004),(0,h+.005),(r,h-.004),(r,-.002)] if raised else [(-r,h),(r,h)]
            if callable(lift):
                profile = [(-r,-.002),(-r*.76,h),(r*.76,h),(r,-.002)]
            rows.append([self.point(*(v+normal*w),d) for w,d in profile])
        for a,b in zip(rows,rows[1:]):
            for i in range(len(a)-1):
                self.part.face([a[i],a[i+1],b[i+1],b[i]][::self.sign],color)


def shell(name, rows, color, hem=None):
    part = Part(name)
    rings = []
    for j,(y,w,d) in enumerate(rows):
        ring = []
        for i in range(24):
            a = i*pi/12
            rise = hem(y,a) if hem else 0
            # A rounded rectangular hem clears the front corners of the
            # hips without adding width at either side seam or the placket.
            hip = min(1,max(0,(1.713-y)/.167))
            x = w*sin(a)*(1+.245*hip*cos(a)**2)
            z = d*cos(a)*(1+.224*hip*sin(a)**2)
            ring.append(part.vert((x,y+rise,z),CHEST))
        rings.append(ring)
    part.join(rings,color,facets=True)
    return part


def long_sleeve(part, side, k, profile, colors):
    """Thirteen cross sections, closing inside the shoulder and paw."""
    weight = elbow_weights(k)
    rows = []
    for j,(y,r) in enumerate(profile):
        shift = side*(-.092 if j==12 else -.026 if j==11 else 0)
        rows.append((y,r,r*1.03,0,shift))
    part.loft(rows,colors,lambda j:weight[j],side*.556,n=12)
