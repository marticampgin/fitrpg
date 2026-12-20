"""Round Table. Creased plate, a garnet surcoat and an open circlet.

Run via atelier.py. The beveled lames at each joint share rings with the
quilted layer beneath. This keeps the silhouette intact through flexion.
"""
for suffix, color, roughness, metal in [
    ('Steel', 'acbfd5', .39, .32), ('Silver', 'e3ecf2', .33, .25),
    ('Slate', '637590', .47, .28), ('Midnight', '26324b', .72, .03),
    ('Lining', '161f31', .81, 0), ('Gold', 'e9a546', .35, .29),
    ('Glint', 'ffe3a2', .30, .22), ('Garnet', 'b42b4a', .56, .02),
]:
    fabric('Knight'+suffix, color, roughness, metal)


def scales(part, alias, correction=None):
    obj = tailor(part) if alias == 'Windbreaker' else part.finish()
    shade_layer(alias, obj.data)
    if correction:
        obj.shape_key_add(name='Basis')
        for key in ['Power', 'Flex'] if correction == 'arm' else ['Stride']:
            pose = obj.shape_key_add(name=key, from_mix=False)
            for v in pose.data:
                if correction == 'arm':
                    arm_form(v.co, .54, key == 'Flex')
                else:
                    leg_form(v.co, 1 if v.co.x > 0 else -1, .7)
    return obj


def jewel(part, x, y, z, width, height, depth, bone, back=False):
    # A raised gold setting and a kite-cut stone. The shoulders of the
    # setting continue below the underlying surface even when seen edge on.
    direction = -1 if back else 1
    rings = []
    for r, d in [(1, -.065), (1, .002), (.8, .017), (.46, .017+depth)]:
        rings.append([part.vert((x+width*u*r, y+height*v*r, z+d*direction), bone)
                      for u, v in [(0, -1), (1, 0), (0, 1), (-1, 0)][::direction]])
    part.join(rings, lambda j, i: 'KnightGarnet' if j == 2 else
              'KnightGlint' if i in (1, 2) and j == 1 else 'KnightGold')


# The upper plate has a proud keel and a swept lower edge. The belt and
# the flared, split skirt are continuous with the culet around the back.
coat = Part('Knight')
plate = [
    # height, width, depth, downward sweep, material facing the next ring
    (1.395, .59, .431, .026, 'Gold'),
    (1.43, .596, .439, .025, 'Garnet'),
    (1.60, .528, .406, .019, 'Midnight'),
    (1.63, .541, .415, .023, 'Lining'),
    (1.714, .522, .401, .025, 'Gold'),
    (1.736, .514, .402, .024, 'Midnight'),
    (1.812, .525, .407, .047, 'Slate'),
    (1.831, .546, .426, .055, 'Steel'),
    (1.948, .552, .438, .084, 'Slate'),
    (1.968, .569, .447, .087, 'Gold'),
    (2.007, .563, .459, .089, 'Steel'),
    (2.188, .594, .478, .032, 'Steel'),
    (2.335, .586, .449, .018, 'Steel'),
    (2.443, .509, .385, .054, 'Gold'),
    (2.477, .494, .376, .052, 'Midnight'),
    (2.508, .442, .352, .037, 'Garnet'),
    (2.559, .403, .343, .026, 'Garnet'),
    (2.604, .358, .315, .016, 'Garnet'),
    (2.628, .298, .274, 0, 'Midnight'),
]
rings = []
for j, (y, w, d, sweep, _) in enumerate(plate):
    row = []
    for i in range(24):
        a = i*pi/12
        front = max(0, cos(a))
        ridge = max(0, 1-abs(sin(a))*2.43)*front
        peak = .044*ridge if 7 <= j <= 13 else 0
        slit = (.113 if i in (0, 12) else .043 if i in (6, 18) else 0) if j < 2 else 0
        row.append(coat.vert((w*sin(a), y+slit-sweep*front**4, d*cos(a)+peak), ch))
    rings.append(row)


def enamel(j, i):
    e = min(i, 23-i)
    if j in (10, 11, 12):
        if e < 1:
            return 'KnightGarnet'
        if e == 1:
            return 'KnightSilver' if j == 12 else 'KnightSteel'
        if e in (4, 5, 6, 7):
            return 'KnightSlate'
    if j == 1 and e in (2, 3, 4, 5, 6, 7, 8, 9):
        return 'KnightMidnight'
    return 'Knight'+plate[j][4]


coat.join(rings, enamel, facets=True)
# A four-point evening star pressed into the garnet stripe. Project the
# ray endpoints onto actual faces so all eight facets follow the breast.
tris = [(f[0], f[i], f[i+1]) for f in coat.faces for i in range(1, len(f)-1)]
shell = BVHTree.FromPolygons(coat.points, tris, all_triangles=True)


def pin(x, y, lift):
    hit, _, idx, _ = shell.ray_cast((x, -1, y), (0, 1, 0))
    tri = tris[idx]
    coord = geometry.barycentric_transform(hit, *(V(coat.points[v]) for v in tri),
                                          V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1)))
    p = coat.vert((x, y, lift-hit.y), ch)
    coat.pins[p] = list(zip(tri, coord))
    return p


star = [(0, -.206), (.052, -.055), (.232, 0), (.052, .052),
        (0, .201), (-.052, .052), (-.232, 0), (-.052, -.055)]
ridge = pin(0, 2.163, .075)
edge = [pin(x, 2.163+y, .014) for x, y in star]
base = [pin(x, 2.163+y, -.036) for x, y in star]
for i in range(8):
    coat.face([base[i-1], base[i], edge[i], edge[i-1]], 'KnightGold')
    coat.face([edge[i-1], edge[i], ridge], 'KnightGlint' if i%2 else 'KnightGold')
jewel(coat, 0, 1.65, .433, .121, .098, .017, ch)
for s, k in sides:
    for i in (1, 2):
        a = i*pi/10
        coat.gem((s*.535*sin(a), 1.657, .41*cos(a)), (.024, .024, .02), 'KnightGold', ch, 6)
scales(coat, 'Windbreaker')


# Vambraces, quilted elbow bends and three shingled shoulder lames. The
# high point of each beveled edge moves towards the outside of the arm.
arms = Part('KnightArms')
legs = Part('KnightLegs')
legs.loft([(1.212, .335, .241), (1.376, .481, .319), (1.53, .493, .335),
           (1.664, .396, .298)], 'KnightMidnight', 'Pelvis', n=16)
for s, k in sides:
    weights = elbow_weights(k)
    rings = []
    arm_rows = [
        (1.435, .142, 0, 0, 0, 'Lining'), (1.485, .167, 1, 0, 0, 'Gold'),
        (1.532, .181, 2, 0, .006, 'Steel'), (1.678, .193, 3, 0, .021, 'Steel'),
        (1.792, .219, 4, 0, .031, 'Gold'), (1.824, .213, 4, 0, .028, 'Slate'),
        (1.844, .162, 5, 0, .015, 'Midnight'), (1.932, .17, 6, 0, .006, 'Midnight'),
        (2.012, .187, 7, 0, 0, 'Garnet'), (2.102, .198, 8, 0, 0, 'Slate'),
        (2.109, .245, 8, 0, -.048, 'Gold'), (2.144, .248, 8, 0, -.048, 'Steel'),
        (2.227, .243, 9, 0, -.044, 'Slate'), (2.238, .279, 9, 0, -.047, 'Steel'),
        (2.329, .261, 10, 0, -.048, 'Slate'), (2.344, .298, 10, 0, -.053, 'Gold'),
        (2.379, .291, 10, 0, -.048, 'Steel'), (2.494, .221, 11, -.028, -.036, 'Silver'),
        (2.549, .123, 12, -.071, -.016, 'Silver'),
    ]
    for y, r, w, offset, sweep, _ in arm_rows:
        row = []
        for i in range(12):
            a = i*pi/6
            crest = .019 if i == 0 and 1.5 < y < 1.84 else 0
            row.append(arms.vert((s*(.556+offset)+r*sin(a), y+s*sweep*sin(a),
                                  r*cos(a)+crest), weights[w]))
        rings.append(row)
    arms.join(rings, lambda j, i: 'Knight'+arm_rows[j][-1], facets=True)

    thigh, knee, shin = 'Thigh'+k, 'Knee'+k, 'Shin'+k
    weights = [ankle(k, t) for t in (0, .06, .25, .48, .81)] + [
        {shin: .83, knee: .17}, {shin: .47, knee: .53}, knee,
        {thigh: .51, knee: .49}, {thigh: .83, knee: .17}, thigh,
        {thigh: .89, 'Pelvis': .11}, {thigh: .47, 'Pelvis': .53}]
    lames = [
        (.269, .105, .104, 0, 'Lining'), (.407, .121, .121, 1, 'Lining'),
        (.526, .148, .145, 2, 'Midnight'), (.564, .18, .173, 3, 'Gold'),
        (.593, .181, .175, 3, 'Steel'), (.725, .21, .19, 4, 'Slate'),
        (.766, .198, .189, 5, 'Midnight'), (.841, .183, .175, 6, 'Slate'),
        (.869, .213, .213, 6, 'Steel'), (.93, .229, .23, 7, 'Steel'),
        (1.01, .211, .214, 8, 'Gold'), (1.029, .204, .211, 8, 'Midnight'),
        (1.134, .219, .216, 9, 'Slate'), (1.149, .249, .246, 9, 'Gold'),
        (1.184, .253, .251, 9, 'Steel'), (1.288, .26, .264, 10, 'Slate'),
        (1.302, .282, .276, 10, 'Steel'), (1.416, .292, .305, 11, 'Midnight'),
        (1.629, .207, .223, 12, 'Midnight')]
    rings = []
    for j, (y, w, d, idx, _) in enumerate(lames):
        row = []
        for i in range(16):
            a = i*pi/8
            peak = (.055 if j == 9 else .026 if j in (4, 5, 8, 10) else 0) if i == 0 else 0
            scallop = -.062*max(cos(a), 0)**4 if j in (7, 8, 12, 13, 14) else 0
            if j in (10, 11):
                scallop = .048*max(cos(a), 0)**4
            if j in (15, 16):
                scallop = -.061*max(0, s*sin(a))
            row.append(legs.vert((s*.285+w*sin(a), y+scallop, d*cos(a)+peak), weights[idx]))
        rings.append(row)
    def armor(j, i):
        e = min(i, 15-i)
        if j in (4, 5, 7, 8, 9, 10, 12, 13, 14, 15, 16) and e >= 5:
            return 'KnightMidnight'
        if e == 0 and j in (4, 9, 16):
            return 'KnightSilver'
        return 'Knight'+lames[j][4]
    legs.join(rings, armor, facets=True)
scales(arms, 'Sleeves', 'arm')
scales(legs, 'Cargos', 'leg')


# A fluted sabaton with stepped instep, darker binding and a shallow
# upswept nose. Keep the sampler's entire outer sole on the Foot joint.
boot = Part('KnightBoots')
for s, k in sides:
    x = s*.285
    outline = [(0, .634), (.129, .59), (.227, .462), (.248, .29),
               (.221, .095), (.214, -.113), (.191, -.243), (.129, -.31), (0, -.33)]
    rings = []
    bands = []
    def row(points, material, t=0):
        pts = points+[(-w, h, z) for w, h, z in points[-2:0:-1]]
        rings.append([boot.vert((x+w, h, z), ankle(k, t)) for w, h, z in pts])
        bands.append('Knight'+material)
    for y, scale, c in [(.012, .94, 'Lining'), (.048, 1, 'Midnight'),
                        (.097, .996, 'Gold'), (.119, .979, 'Slate')]:
        row([(w*scale, y+[.026, .014, 0, 0, .012, 0, 0, 0, .003][i], z*scale)
             for i, (w, z) in enumerate(outline)], c)
    row([(0, .238, .572), (.12, .213, .548), (.226, .188, .437), (.231, .196, .282),
         (.201, .227, .099), (.206, .224, -.101), (.181, .22, -.225),
         (.128, .215, -.286), (0, .208, -.307)], 'Steel')
    # Each overlapping toe plate turns into a flexible dark side stay.
    for y, z, w, h, t in [(.288, .424, .227, .281, 0), (.372, .293, .211, .356, .02),
                          (.468, .203, .204, .436, .08)]:
        for lip in (0, 1):
            row([(0, y+.014*lip, z-.034*lip), (.113, y-.024+.014*lip, .946*z-.031*lip),
                 (.165, y-.052+.014*lip, .817*z-.028*lip),
                 (w, y-.065+.009*lip, .568*z-.01*lip), (w*.96, h-.04+.012*lip, .043),
                 (.193, h-.021+.011*lip, -.091), (.162, h+.013*lip, -.169),
                 (.105, h+.014+.012*lip, -.207), (0, h+.02+.012*lip, -.221)],
                'Steel' if lip else 'Slate', t)
    for y, r, t, c in [(.499, .192, .16, 'Gold'), (.536, .198, .27, 'Slate'),
                        (.542, .142, .27, 'Lining'), (.301, .11, 0, 'Lining')]:
        row([(r*sin(i*pi/8), y+.012*cos(i*pi/8), r*cos(i*pi/8)) for i in range(9)], c, t)
    def greave(j, i):
        if 4 <= j < 10 and min(i, 15-i) >= 3:
            return 'KnightMidnight' if j >= 6 else 'KnightSlate'
        if j == 4 and i in (0, 15):
            return 'KnightSilver'
        return bands[j]
    boot.join(rings, greave, close=False, facets=True)
    boot.face(rings[-1], 'KnightLining')
    # A flat perimeter gives the ground/deck solver a stable contact set.
    # The tucked shank between heel and ball carries a diamond maker's mark.
    foot = 'Foot'+k
    rim = [boot.vert((x+.88*w, 0, .9*z), foot)
           for w, z in outline+[(-u, v) for u, v in outline[-2:0:-1]]]
    boot.join([rim, rings[0]], 'KnightLining', close=False, facets=True)
    tread = [[rim[0]]*5]
    for i, (w, z) in enumerate(outline[1:-1], 1):
        arch = .025 if i == 4 else .012
        inside = [boot.vert((x+t*w, arch, .9*z), foot) for t in (.53, 0, -.53)]
        tread.append([rim[i], *inside, rim[-i]])
    tread.append([rim[8]]*5)
    for i, (a, b) in enumerate(zip(tread, tread[1:])):
        for j in range(4):
            ids = list(dict.fromkeys([a[j], a[j+1], b[j+1], b[j]]))
            c = 'KnightMidnight' if j in (1, 2) and i in (1, 2, 5, 6) else 'KnightLining'
            boot.face(ids, c)
    boot.loft([(.009, .054, .096, .084), (.029, .054, .096, .084)],
              'KnightGold', foot, x, n=4)
scales(boot, 'Runners')


# Openwork crown. Recess the side sections between the ears. A wide front
# stone and smaller prongs flank the fringe without reaching the eyebrows.
crown = Part('KnightCrown')
rings = []
for w, d, y, peak in [
    (.512, .485, 3.557, 0), (.642, .621, 3.564, 0),
    (.653, .635, 3.6, 0), (.634, .621, 3.621, 0),
    (.631, .61, 3.702, .007), (.658, .626, 3.717, .004),
    (.659, .627, 3.750, .003), (.678, .628, 3.77, .233),
    (.643, .59, 3.78, .231), (.601, .55, 3.73, .001), (.512, .485, 3.557, 0),
]:
    row = []
    for i in range(32):
        a = i*pi/16
        notch = abs(sin(a))**10
        point = 1 if i == 0 else .7 if i%4 == 0 else .15 if i%2 == 1 else 0
        row.append(crown.vert(((w-.143*notch)*sin(a),
                               y+peak*point-.035*notch, d*cos(a)-.02), sk))
    rings.append(row)
crown.join(rings, lambda j, i: 'Knight'+['Midnight', 'Gold', 'Glint', 'Garnet',
           'Gold', 'Glint', 'Gold', 'Glint', 'Gold', 'Midnight'][j], False, True)
jewel(crown, 0, 3.762, .639, .122, .172, .043, sk)
for s, k in sides:
    for x, z in [(.248, .562), (.44, .422)]:
        crown.gem((x*s, 3.666, z), (.04, .041, .041), 'KnightGlint', sk, 6)
scales(crown, 'Peak')
