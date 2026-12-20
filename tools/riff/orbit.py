"""Orbit. A soft pressure suit, sealed boots and a removable flight unit.

Built by atelier.py in the same rest coordinates as the streetwear.
The hoses and pressure controls sit on the upper body, clear of the tail.
"""
from wardrobe import webbing


for suffix, color, roughness, metal in [
    ('Porcelain', 'f0ead4', .75, 0), ('Flare', 'f56834', .58, .02),
    ('Abyss', '22314a', .63, .04), ('Mint', '53e3d3', .29, .12),
    ('Fog', 'a8c6c6', .49, .08), ('Marine', '357985', .55, .08),
    ('Seal', '141f32', .78, 0), ('Light', 'fff9db', .38, .08),
]:
    fabric('Orbit'+suffix, color, roughness, metal)


def wrap(part, alias, correction=None):
    obj = tailor(part) if alias == 'Windbreaker' else part.finish()
    shade_layer(alias, obj.data)
    if correction:
        obj.shape_key_add(name='Basis')
        for key in ['Power', 'Flex'] if correction == 'arm' else ['Stride']:
            pose = obj.shape_key_add(name=key, from_mix=False)
            for v in pose.data:
                if correction == 'arm':
                    arm_form(v.co, .59, key == 'Flex')
                else:
                    leg_form(v.co, 1 if v.co.x > 0 else -1, .61)
    return obj


def stripe(colors):
    return lambda j, i: 'Orbit'+colors[j]


# Sloped faces and chamfered corners on instrument housings. Their front
# surfaces stay locked to the pressure shell during reach and strength poses.
def console(part, x, y, z, width, height, bevel, layers, pin=None, back=False, joint=ch):
    direction = -1 if back else 1
    outline = [(-width+bevel, -height), (width-bevel, -height),
               (width, -height+bevel), (width, height-bevel),
               (width-bevel, height), (-width+bevel, height),
               (-width, height-bevel), (-width, -height+bevel)]
    rings = []
    for r, lift, _ in layers:
        row = []
        for u, v in outline[::direction]:
            point = (x+r*u, y+r*v, z+direction*lift)
            row.append(pin(*point) if pin else part.vert(point, joint))
        rings.append(row)
    part.join(rings, stripe([c for _, _, c in layers]))


def planet(part, x, y, z, size, back=False, pin=None):
    # A two-colour enamel planet crossed by a tilted orbital ring. Keep
    # the far arc behind the globe, and bring the near arc in front.
    direction = -1 if back else 1
    def point(dx, dy, dz):
        pos = (x+dx*size, y+dy*size, z+direction*dz*size)
        return pin(*pos) if pin else part.vert(pos, ch)
    planet_rings = []
    # Recess the badge's base into the panel. The front rim remains proud
    # of the housing, including in profile with the elastic chest engaged.
    for scale, depth in [(1, -.45), (1, .005), (.89, .087), (.62, .117)]:
        planet_rings.append([point(scale*cos(a*pi/8), scale*sin(a*pi/8), depth)
                             for a in range(16)][::direction])
    part.join(planet_rings, stripe(['Abyss', 'Flare', 'Flare']))
    band = []
    for i in range(25):
        a = i*pi/12
        edge = []
        for j in range(5):
            b = j*pi/2.5
            u, v = cos(a)*(1.57+.099*cos(b)), sin(a)*(.34+.099*cos(b))
            edge.append(point(.934*u-.356*v, .356*u+.934*v, -.29*sin(a)+.045*sin(b)))
        band.append(edge[::-direction])
    part.join(band, 'OrbitLight', close=False, facets=True)


# One inflated, low-waisted shell with a ribbed bottom seal, two exposed
# hip gaskets and a high double neck ring. The yoke sweeps down at the back.
coat = Part('Orbit')
rings = []
suit = [
    (1.405, .521, .384, 'Abyss'), (1.461, .56, .411, 'Marine'),
    (1.494, .556, .422, 'Abyss'), (1.582, .563, .421, 'Fog'),
    (1.602, .563, .434, 'Porcelain'), (1.688, .58, .438, 'Fog'),
    (1.72, .552, .434, 'Porcelain'), (1.807, .594, .463, 'Porcelain'),
    (1.89, .585, .443, 'Porcelain'), (2.028, .609, .459, 'Porcelain'),
    (2.212, .628, .466, 'Porcelain'), (2.327, .62, .452, 'Porcelain'),
    (2.394, .596, .412, 'Flare'), (2.478, .524, .369, 'Porcelain'),
    (2.507, .416, .346, 'Abyss'), (2.54, .417, .361, 'Marine'),
    (2.594, .413, .341, 'Light'), (2.611, .383, .325, 'Abyss'),
    (2.633, .287, .288, 'Abyss'),
]
for j, (y, w, d, _) in enumerate(suit):
    row = []
    for i in range(20):
        a = i*pi/10
        fold = .031*sin(3*a+.62*j) if 5 <= j <= 8 else 0
        tilt = .063*cos(a)-.024 if 11 <= j <= 13 else 0
        # Taper the vent across four seams. Bringing the side up in one
        # step turns the belt inside out when the torso leans forward.
        vent = [.113, .106, .103, .077, .072, .039, .033][j]*abs(sin(a))**4 if j < 7 else 0
        row.append(coat.vert((w*sin(a), y+fold+tilt+vent, d*cos(a)), ch))
    rings.append(row)


def piping(j, i):
    e = min(i, 19-i)
    if 5 <= j <= 11 and 3 <= e <= 6:
        return 'OrbitMarine' if e in (4, 5) else 'OrbitFog'
    if j in (9, 10, 11) and e >= 8:
        return 'OrbitFog'
    return 'Orbit'+suit[j][3]


coat.join(rings, piping, facets=True)
tris = [(f[0], f[i], f[i+1]) for f in coat.faces for i in range(1, len(f)-1)]
hull = BVHTree.FromPolygons(coat.points, tris, all_triangles=True)


def pin(x, y, z):
    hit, _, idx, _ = hull.ray_cast((x, -1, y), (0, 1, 0))
    tri = tris[idx]
    coord = geometry.barycentric_transform(hit, *(V(coat.points[v]) for v in tri),
                                          V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1)))
    p = coat.vert((x, y, z), ch)
    coat.pins[p] = list(zip(tri, coord))
    return p


console(coat, 0, 2.163, .467, .291, .209, .044,
        [(1, -.133, 'Marine'), (1, .015, 'Fog'), (.925, .045, 'Abyss'),
         (.896, .051, 'Abyss')], pin)
planet(coat, -.093, 2.181, .54, .103, pin=pin)
for i, color in enumerate(('Mint', 'Mint', 'Flare')):
    console(coat, .149, 2.25-i*.077, .53, .063, .023, .008,
            [(1, -.014, 'Seal'), (1, .005, color), (.901, .01, color)], pin)
# An orange pressure release sits in a dark gasket in the hip belt.
console(coat, 0, 1.542, .426, .104, .061, .016,
        [(1, -.054, 'Abyss'), (1, .021, 'Fog'), (.828, .037, 'Flare'),
         (.66, .039, 'Flare')], pin)
for s, k in sides:
    for i, (radius, z, col) in enumerate([(.079, .368, 'Marine'), (.061, .387, 'Abyss'),
                                          (.041, .409, 'Flare' if s > 0 else 'Mint')]):
        coat.gem((s*(.325+.009*i), 1.826, z), (radius, radius, .042), 'Orbit'+col, ch, 10)
wrap(coat, 'Windbreaker')


# The bellows use a single series of rings, with the seam on the inside
# of the elbow. This avoids separate plates emerging through a bent arm.
arms = Part('OrbitArms')
legs = Part('OrbitLegs')
legs.loft([(1.222, .287, .214), (1.312, .428, .277), (1.425, .502, .331),
           (1.544, .488, .339), (1.644, .441, .289)],
          stripe(['Fog', 'Porcelain', 'Porcelain', 'Abyss']), 'Pelvis', n=16)
for s, k in sides:
    weights = elbow_weights(k)
    rings = []
    sleeves = [
        # height, radius, rig sample, cap setback, facing
        (1.43, .14, 0, 0, 'Seal'), (1.465, .179, 1, 0, 'Abyss'),
        (1.49, .193, 1, 0, 'Flare'), (1.545, .194, 2, 0, 'Marine'),
        (1.565, .19, 2, 0, 'Fog'), (1.581, .213, 2, 0, 'Porcelain'),
        (1.676, .23, 3, 0, 'Porcelain'), (1.785, .228, 4, 0, 'Fog'),
        (1.812, .196, 4, 0, 'Abyss'), (1.856, .219, 5, 0, 'Marine'),
        (1.888, .181, 5, 0, 'Abyss'), (1.935, .209, 6, 0, 'Marine'),
        (1.973, .189, 6, 0, 'Abyss'), (2.02, .223, 7, 0, 'Marine'),
        (2.057, .198, 7, 0, 'Fog'), (2.091, .246, 8, 0, 'Porcelain'),
        (2.156, .25, 9, 0, 'Flare'), (2.247, .263, 9, 0, 'Porcelain'),
        (2.341, .266, 10, 0, 'Porcelain'), (2.433, .244, 11, -.017, 'Fog'),
        (2.505, .193, 11, -.031, 'Porcelain'), (2.549, .111, 12, -.071, 'Porcelain'),
    ]
    for j, (y, r, w, setback, _) in enumerate(sleeves):
        row = []
        for i in range(12):
            a = i*pi/6
            turn = .024*sin(2*a+.592*j) if 5 <= j < 8 else 0
            tilt = -.036*s*sin(a) if j >= 15 else 0
            row.append(arms.vert((s*(.556+setback)+r*sin(a), y+tilt+turn,
                                  r*1.04*cos(a)), weights[w]))
        rings.append(row)
    arms.join(rings, stripe([c for *_, c in sleeves]), facets=True)
    # Wrist reader on the outside of the left arm, carried by the distal bone.
    if s < 0:
        for y, h, w, h2, color in [(1.67, .079, .111, .224, 'Abyss'),
                                    (1.675, .046, .078, .251, 'Mint')]:
            arms.loft([(y-h, .033, .82*w), (y-.75*h, .047, w),
                       (y+.75*h, .047, w), (y+h, .033, .82*w)],
                      'Orbit'+color, 'Sleeve'+k, s*(.556+h2), n=8)

    thigh, knee, shin = 'Thigh'+k, 'Knee'+k, 'Shin'+k
    weights = [ankle(k, t) for t in (0, .08, .23, .42, .69)] + [
        {shin: .9, knee: .1}, {shin: .67, knee: .33}, knee,
        {thigh: .56, knee: .44}, {thigh: .84, knee: .16}, thigh,
        {thigh: .91, 'Pelvis': .09}, {thigh: .44, 'Pelvis': .56}]
    suit_legs = [
        (.269, .112, .109, 0, 'Abyss'), (.42, .143, .14, 1, 'Marine'),
        (.506, .157, .151, 2, 'Abyss'), (.576, .155, .152, 3, 'Fog'),
        (.61, .206, .189, 4, 'Porcelain'), (.669, .209, .196, 4, 'Flare'),
        (.721, .211, .193, 5, 'Porcelain'), (.788, .187, .185, 5, 'Marine'),
        (.821, .213, .213, 6, 'Abyss'), (.929, .236, .229, 7, 'Abyss'),
        (1.022, .224, .219, 8, 'Marine'), (1.061, .21, .202, 8, 'Fog'),
        (1.088, .246, .244, 9, 'Porcelain'), (1.196, .282, .276, 10, 'Porcelain'),
        (1.279, .263, .271, 10, 'Porcelain'), (1.407, .304, .313, 11, 'Porcelain'),
        (1.542, .25, .261, 11, 'Porcelain'), (1.63, .213, .209, 12, 'Porcelain')]
    rings = []
    for j, (y, w, d, wi, _) in enumerate(suit_legs):
        row = []
        for i in range(16):
            a = i*pi/8
            pad = max(0, cos(a))**2 if 8 <= j <= 10 else 0
            turn = .033*sin(a*2+.86*j) if j in (13, 14) else 0
            dy = -.04*pad if j == 8 else .037*pad if j == 10 else 0
            row.append(legs.vert((s*.285+w*sin(a), y+turn+dy, d*cos(a)+.036*pad),
                                 weights[wi]))
        rings.append(row)
    def insert(j, i):
        outside = i if s > 0 else 15-i
        if j in (8, 9) and min(i, 15-i) <= 1:
            return 'OrbitMarine'
        if 12 <= j <= 15:
            if outside == 3:
                return 'OrbitFlare'
            if outside in (2, 4):
                return 'OrbitFog'
        return 'Orbit'+suit_legs[j][-1]
    legs.join(rings, insert, facets=True)
wrap(arms, 'Sleeves', 'arm')
wrap(legs, 'Cargos', 'leg')


# Square, soft-shell moon boots with raised rubber bumpers, a gaiter seal,
# two side locks and recessed chevron tread visible in flight.
boots = Part('OrbitBoots')
for s, k in sides:
    x = s*.285
    foot = 'Foot'+k
    outline = [(0, .602), (.171, .585), (.259, .506), (.271, .298), (.252, .098),
               (.24, -.122), (.217, -.263), (.159, -.328), (0, -.345)]
    rings = []
    colors = []
    def row(points, material, t=0):
        pts = points+[(-w, h, z) for w, h, z in points[-2:0:-1]]
        rings.append([boots.vert((x+w, h, z), ankle(k, t)) for w, h, z in pts])
        colors.append('Orbit'+material)
    for h, scale, color in [(.014, .929, 'Seal'), (.059, 1, 'Abyss'),
                            (.135, 1, 'Marine'), (.156, .978, 'Fog'),
                            (.199, .951, 'Porcelain')]:
        row([(w*scale, h+(.014 if i <= 1 else 0), z*scale) for i, (w, z) in enumerate(outline)],
            color)
    row([(0, .3, .539), (.164, .295, .521), (.222, .27, .458), (.245, .275, .304),
         (.226, .278, .107), (.222, .264, -.115), (.203, .262, -.241),
         (.128, .267, -.299), (0, .263, -.315)], 'Porcelain')
    row([(0, .35, .43), (.13, .334, .416), (.207, .329, .37), (.235, .329, .272),
         (.218, .339, .111), (.214, .33, -.076), (.19, .32, -.21),
         (.136, .323, -.26), (0, .321, -.28)], 'Porcelain')
    for y, z, w, t, color in [(.444, .297, .213, .064, 'Flare'),
                              (.523, .239, .214, .161, 'Porcelain'),
                              (.571, .218, .217, .245, 'Abyss'),
                              (.603, .217, .221, .31, 'Marine'),
                              (.617, .21, .202, .354, 'Abyss')]:
        row([(0, y, z), (.108, y-.017, .953*z), (.165, y-.032, .8*z),
             (w*.96, y-.039, .512*z), (w, y-.048, .027), (w*.95, y-.044, -.081),
             (w*.833, y-.031, -.161), (w*.53, y-.018, -.203),
             (0, y-.014, -.226)], color, t)
    for y, r, t in [(.546, .136, .27), (.31, .116, 0)]:
        row([(r*sin(i*pi/8), y, r*cos(i*pi/8)) for i in range(9)], 'Seal', t)
    def seam(j, i):
        e = min(i, 15-i)
        if j == 4 and e < 2:
            return 'OrbitFog'
        if j in (4, 5, 6) and e in (3, 4):
            return 'OrbitMarine' if e == 4 else 'OrbitFog'
        if j in (5, 6, 7, 8) and e == 7:
            return 'OrbitAbyss'
        return colors[j]
    boots.join(rings, seam, close=False, facets=True)
    boots.face(rings[-1], 'OrbitSeal')
    rim = [boots.vert((x+w*.889, 0, .901*z), foot)
           for w, z in outline+[(-u, v) for u, v in outline[-2:0:-1]]]
    boots.join([rim, rings[0]], 'OrbitSeal', close=False)
    tread = [[rim[0]]*3]
    for i in range(1, 8):
        tread.append([rim[i], boots.vert((x, .012, .901*outline[i][1]+.077), foot), rim[-i]])
    tread.append([rim[8]]*3)
    for i, (edge, nxt) in enumerate(zip(tread, tread[1:])):
        for j in range(2):
            boots.face(list(dict.fromkeys([edge[j], edge[j+1], nxt[j+1], nxt[j]])),
                       'OrbitMarine' if i in (1, 3, 5) else 'OrbitSeal')
    boots.loft([(.387, .018, .075, .011), (.407, .039, .083, .011),
                (.459, .038, .081, .012), (.474, .024, .061, .012)],
               stripe(['Abyss', 'Abyss', 'Fog']), ankle(k, .138), s*.502, n=8)
wrap(boots, 'Runners')


# Backpack hard shell. Keep all load-bearing parts on the Chest bone so
# the tank rack remains rigid. Only the harness uses garment correctives.
pack = Part('OrbitPack')
cinch = {}
for s, k in sides:
    first = len(pack.colors)
    webbing(pack, s, cinch)
    for i in range(first, len(pack.colors)):
        pack.colors[i] = 'OrbitFlare' if pack.colors[i] == 'Ochre' else 'OrbitAbyss'
strap_end = len(pack.points)
console(pack, 0, 2.155, -.493, .433, .414, .092,
        [(.914, -.238, 'Abyss'), (1, -.059, 'Fog'), (1, .077, 'Marine'),
         (.906, .159, 'Marine')], back=True)
console(pack, 0, 2.168, -.692, .214, .407, .067,
        [(1, -.188, 'Abyss'), (1, .079, 'Fog'), (.87, .123, 'Abyss'),
         (.85, .126, 'Abyss')], back=True)
planet(pack, 0, 2.272, -.846, .095, back=True)
for i in range(3):
    console(pack, 0, 2.098-i*.074, -.825, .116, .021, .01,
            [(1, -.019, 'Seal'), (1, .015, 'Mint' if i < 2 else 'Marine'),
             (.888, .023, 'Mint' if i < 2 else 'Marine')], back=True)
for s, k in sides:
    pack.loft([(1.712, .099, .095, -.633), (1.758, .142, .14, -.641),
               (1.816, .117, .119, -.645), (1.85, .155, .149, -.649),
               (1.89, .171, .164, -.649), (1.961, .172, .166, -.649),
               (2.019, .168, .164, -.649), (2.325, .168, .164, -.649),
               (2.39, .172, .167, -.649), (2.46, .168, .155, -.649),
               (2.514, .126, .124, -.65), (2.533, .065, .063, -.65)],
              stripe(['Seal', 'Marine', 'Abyss', 'Fog', 'Flare', 'Porcelain',
                      'Porcelain', 'Flare', 'Porcelain', 'Fog', 'Marine']), ch, s*.367, 12)
    pack.tube(sidepoints([(.364, 2.524, -.647), (.351, 2.573, -.62),
                          (.272, 2.587, -.584), (.195, 2.517, -.56)], s),
              .032, 'OrbitFlare', ch, 7)
    pack.tube(sidepoints([(.471, 2.26, -.571), (.512, 2.211, -.459),
                          (.512, 2.04, -.445), (.399, 1.979, -.436)], s),
              .029, 'OrbitAbyss', ch, 7)
flight = tailor(pack)
for key in flight.data.shape_keys.key_blocks:
    if key.name == 'Basis':
        continue
    for i in range(strap_end, len(pack.points)):
        key.data[i].co = pack.points[i]
# tailor adds an elastic hip weight to anything close to the waist.
# Restore a rigid mount to the backplate, including its bottom corners.
rack = list(range(strap_end, len(pack.points)))
group = flight.vertex_groups.get('Pelvis')
if group:
    group.remove(rack)
flight.vertex_groups['Chest'].add(rack, 1, 'REPLACE')
key = flight.shape_key_add(name='Cinched', from_mix=False)
for i, target in cinch.items():
    key.data[i].co = target
