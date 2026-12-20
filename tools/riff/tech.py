"""Four premium cuts for the Pepstep wardrobe. Build with atelier.py.

Each look shares the armature and ankle/shoulder landmarks. The garments
are separate meshes with independent local materials and shape channels.
"""
from tech_tailor import Press, shell, shade, arm, pants, leg


def swatches(group, colors, rough=.72):
    channels = [group+name for name in ('Cloth', 'Trim', 'Dark')]
    for channel, tone, r in zip(channels, colors, (rough, .41, .68)):
        fabric(channel, tone, r)
    return channels


fabric('TechBrass', 'f7be5b', .36, .34)
fabric('TechIvory', 'fff3d4', .51)
fabric('TechRubber', '131425', .75)
fabric('TechAzure', '53edee', .36)
fabric('TechAlloy', 'a4bec4', .34, .27)
fabric('TechSpark', 'fff599', .31, .06)
brass, ivory, rubber = 'TechBrass', 'TechIvory', 'TechRubber'
azure, alloy, spark = 'TechAzure', 'TechAlloy', 'TechSpark'


def ronin():
    cloth, trim, dark = swatches('Ronin', ('333056', 'ff3c67', '19172f'))
    # Flared haori, folded sash and double collar. The skirt parts at the
    # hips. Its outermost edge shares its waist anchor with the trailing fold.
    cut = [
        (1.322, .627, .439, trim), (1.347, .629, .443, dark),
        (1.399, .613, .437, cloth), (1.517, .563, .429, cloth),
        (1.677, .51, .404, dark), (1.698, .53, .42, trim),
        (1.754, .521, .424, dark), (1.827, .52, .418, trim),
        (1.859, .507, .414, cloth), (1.975, .553, .433, cloth),
        (2.152, .584, .457, cloth), (2.33, .591, .443, cloth),
        (2.453, .543, .394, cloth), (2.518, .44, .353, dark),
        (2.547, .396, .348, trim), (2.618, .364, .313, dark),
        (2.634, .29, .272, dark),
    ]

    def edge(j, i, a, x, y, z):
        if j < 4:
            y += (.163 if i in (0, 12) else .099 if i in (6, 18) else 0)*(1-j*.264)
        if 4 <= j <= 8:
            y += .046*sin(a+.37)
        if j > 12:
            y -= .061*max(0, cos(a))**4
        return x, y, z

    top = shell('Ronin', cut, 24, edge)
    p = Press(top)
    # Overlaid diagonal lapels and the loose end under the obi.
    p.tape([(-.286, 2.507), (-.227, 2.444), (-.124, 2.32), (0, 2.177),
            (.089, 2.064)], .071, dark, .024)
    p.tape([(-.243, 2.507), (-.18, 2.432), (-.081, 2.322), (.036, 2.185)],
           .012, ivory, .038)
    p.tape([(.286, 2.501), (.235, 2.438), (.141, 2.32), (.036, 2.194),
            (-.079, 2.061), (-.2, 1.916), (-.278, 1.821)], .077, dark, .046)
    p.tape([(.238, 2.497), (.185, 2.431), (.09, 2.311), (-.022, 2.181),
            (-.135, 2.053), (-.235, 1.921), (-.304, 1.836)], .018, trim, .061)
    p.tape([(-.343, 1.693), (-.401, 1.576), (-.454, 1.441), (-.477, 1.352)],
           [.038, .046, .067, .055], dark, .033)
    p.tape([(-.329, 1.692), (-.39, 1.576), (-.438, 1.443), (-.458, 1.36)],
           .012, trim, .047)
    # Braided clasp and two slim cord ends.
    for side in (-1, 1):
        p.tape([(side*.42, 1.783+side*.037), (side*.34, 1.797+side*.028),
                (side*.197, 1.792+side*.015), (0, 1.799)], .009, brass, .019)
    p.disk(0, 1.799, .078, .078, [(1, -.02, dark), (1, .019, brass),
           (.847, .04, trim), (.522, .046, trim)], n=8)
    # Circular house mark on the back with five stylised ginkgo leaves.
    for x, y, scale, side in [(0, 2.195, 1, -1), (.31, 2.213, .343, 1)]:
        p.disk(x, y, .23*scale, .23*scale, [(1, -.012, dark), (1, .009, trim),
               (.877, .016, dark), (.866, .024, dark)], side, 18)
        for i in range(5):
            angle = i*pi*2/5
            u, v = cos(angle), sin(angle)
            leaf = [(scale*(u*a-v*b), scale*(v*a+u*b)) for a, b in
                    [(0, -.061), (.055, -.004), (.065, .054), (.023, .074),
                     (-.024, .074), (-.065, .054), (-.055, -.004)]]
            p.stamp(x-.104*scale*v, y+.104*scale*u, leaf,
                    [(1, .016, trim), (.93, .038, brass)], side)
        p.disk(x, y, .039*scale, .039*scale, [(1, .006, dark), (.76, .036, trim)], side, 7)
    shade(top, 'Windbreaker')

    # Wrapped forearms emerge from a wide, swept sleeve. A short stack
    # of lacquered lames is held with lacing on just the forward shoulder.
    sleeve = Part('RoninArms')
    for s, k in sides:
        profile = [
            (1.441, .141, 0, dark), (1.51, .174, 1, trim), (1.54, .177, 2, dark),
            (1.619, .178, 3, cloth), (1.684, .194, 4, dark), (1.739, .187, 4, cloth),
            (1.793, .2, 4, dark), (1.872, .19, 5, dark), (1.933, .171, 6, dark),
            (2.012, .193, 7, dark), (2.022, .306, 7, trim), (2.057, .308, 7, dark),
            (2.106, .298, 8, cloth), (2.186, .274, 9, cloth), (2.289, .27, 10, cloth),
            (2.384, .252, 10, cloth), (2.467, .233, 11, cloth), (2.545, .131, 12, cloth),
        ]
        if s > 0:
            profile[13:] = [
                (2.161, .257, 9, dark), (2.182, .308, 9, trim),
                (2.21, .304, 9, dark), (2.27, .293, 10, cloth),
                (2.28, .324, 10, trim), (2.305, .319, 10, dark),
                (2.378, .29, 10, cloth), (2.393, .31, 10, trim),
                (2.419, .297, 10, dark), (2.496, .238, 11, dark),
                (2.55, .141, 12, cloth),
            ]

        def flare(s, j, i, a, x, y, z):
            if j in (3, 4, 5, 6):
                y += .04*sin(a)
            if j >= 9:
                y -= (.081 if j <= 12 else .047)*sin(a)
                z -= .049 if j <= 12 else .009
            return x, y, z

        arm(sleeve, s, k, profile, flare)
        if s > 0:
            for dx in (.06, .161):
                for j, (y, z) in enumerate([(2.218, .298), (2.328, .302), (2.435, .255)]):
                    h = y-.14*dx
                    d = z-(.048 if dx > .1 else 0)
                    sleeve.tube([(.556+dx, h-.04, d-.024), (.556+dx, h, d+.007),
                                 (.556+dx, h+.036, d-.029)], .013,
                                brass, elbow_weights(k)[9+j], 5)
    shade(sleeve, 'Sleeves', 'arm', .47)

    lower = pants('Hakama', dark, dark)
    pleats = [
        (.23, .102, .11, 0, dark), (.39, .142, .135, 1, dark),
        (.448, .149, .139, 1, trim), (.479, .157, .147, 2, dark),
        (.572, .165, .16, 3, dark), (.621, .184, .169, 4, dark),
        (.614, .307, .284, 4, trim), (.646, .317, .286, 4, dark),
        (.695, .315, .298, 5, cloth), (.816, .311, .295, 6, cloth),
        (.93, .301, .301, 7, cloth), (1.046, .304, .308, 8, cloth),
        (1.233, .302, .312, 10, cloth), (1.432, .303, .301, 11, cloth),
        (1.604, .206, .224, 12, cloth),
    ]

    def fold(s, j, i, a, x, y, z):
        if j >= 6:
            x += .04*max(0, 1-(y-.625))+.055*max(-sin(a), 0)
            z *= .892 if i%3 == 2 else 1
            y += .041*cos(a*3+.6) if j < 9 else 0
        return x, y, z

    for s, k in sides:
        leg(lower, s, k, pleats, fold, lambda _, j, i, c: dark if j >= 8 and i%3 == 2 else c, 18)
    shade(lower, 'Cargos', 'legs', .41)

    # A lacquered travelling hat, including binding on the underside.
    # Leave two working vents for the ears instead of intersecting a disk.
    hat = Part('Kasa')
    profile = [
        (.166, 3.715, dark), (.39, 3.549, dark), (.674, 3.489, trim),
        (.981, 3.456, dark), (1.097, 3.456, trim), (1.119, 3.474, trim),
        (1.115, 3.511, dark), (1.068, 3.52, cloth), (.962, 3.577, cloth),
        (.723, 3.679, cloth), (.519, 3.774, cloth), (.279, 3.886, trim),
        (.199, 3.916, dark), (.142, 3.947, brass), (.09, 3.964, brass),
    ]
    rings = []
    for j, (r, y, _) in enumerate(profile):
        row = []
        for i in range(32):
            a = i*pi/16
            ears = abs(sin(a))**10
            if j in (2, 9) and i in (8, 24):
                row.append(None)
                continue
            w = r-(.04*ears if j == 9 else .064*ears if j == 10 else 0)
            depth = max(.81, r) if j in (1, 2, 9, 10) and i%16 in (7, 9) else r
            row.append(hat.vert((w*sin(a), y+.065*r*cos(a)+.045*r*ears,
                                 depth*.917*cos(a)-.055), sk))
        rings.append(row)
    for j, (lo, hi) in enumerate(zip(rings, rings[1:])):
        for i in range(32):
            if j in (1, 2, 8, 9) and i%16 in (7, 8):
                continue
            c = dark if 7 <= j <= 10 and i%4 == 1 else profile[j][2]
            hat.face([lo[i], lo[(i+1)%32], hi[(i+1)%32], hi[i]], c)
    hat.face(rings[0][::-1], dark)
    hat.face(rings[-1], brass)
    for center in (8, 24):
        portal = [(0, -1), (0, 0), (0, 1), (1, 1),
                  (2, 1), (2, 0), (2, -1), (1, -1)]
        upper = [rings[8+j][center+i] for j, i in portal]
        lower = [rings[3-j][center+i] for j, i in portal]
        hat.join([upper, lower], dark, close=False, facets=True)
        edge = [(hat.points[v][0], hat.points[v][2]+.006, -hat.points[v][1]) for v in upper]
        hat.tube(edge+[edge[0]], .011, dark, sk, 5)
    surface = BVHTree.FromPolygons(hat.points, hat.faces)
    # Pin the braid to each actual facet, including the break at the brim.
    for s, k in sides:
        path = []
        for i in range(32):
            u = i/31
            x, z = (.12+.363*u)*s, .126+.705*u
            hit = surface.ray_cast((x, -z, 4.12), (0, 0, -1))[0]
            path.append((x, hit.z+.002, z))
        hat.tube(path, .012, brass, sk, 5)
    shade(hat, 'Peak')


def cyberpunk():
    cloth, trim, dark = swatches('Cyber', ('513881', 'c4ff46', '1d1834'), .53)
    cut = [
        (1.406, .535, .387, dark), (1.54, .546, .426, trim),
        (1.571, .543, .428, dark), (1.711, .552, .437, dark),
        (1.746, .648, .486, cloth), (1.797, .659, .481, cloth),
        (1.917, .638, .474, cloth), (2.067, .628, .468, cloth),
        (2.223, .635, .46, cloth), (2.348, .641, .453, dark),
        (2.447, .582, .404, dark), (2.505, .46, .362, cloth),
        (2.533, .537, .415, cloth), (2.644, .541, .438, trim),
        (2.676, .542, .44, dark), (2.679, .262, .246, dark),
    ]

    def cutaway(j, i, a, x, y, z):
        if j >= 11:
            # Notched tall collar stays below the chin in profile.
            y += .068*sin(a)**2-.134*max(0, cos(a))**4
            z += .079*max(0, cos(a)) if j in (12, 13, 14) else 0
        if 3 <= j <= 5:
            y -= .072*sin(a) + .038*cos(a*3)
        if j in (8, 9):
            y += .06*sin(a)
        if j <= 2:
            y += .036*sin(a)-.019
        return x, y, z

    def panel(j, i, c):
        if 4 <= j <= 8 and i in (4, 5, 6, 8, 13, 14, 15, 16):
            return dark
        if j in (5, 6, 7, 8) and i in (1, 2):
            return dark
        if j in (8, 9) and i in (10, 11):
            return trim
        return c
    top = shell('Cyber', cut, 24, cutaway, panel)
    p = Press(top)
    # Offset waterproof zipper with molded backing and hanging pull.
    long_zip = [(-.237, 1.788), (-.153, 1.939), (-.066, 2.071),
                (.044, 2.223), (.117, 2.327), (.185, 2.419)]
    p.tape(long_zip, .056, dark, .021)
    p.tape(long_zip, .012, trim, .034)
    p.tape([(.163, 2.281), (.125, 2.341), (.126, 2.36)], [.024, .018, .014], alloy, .056)
    # The triangular routing mark repeats on the back in larger scale.
    for side, scale, x, y in ((1, .44, -.235, 2.176), (-1, 1, 0, 2.089)):
        for path, c in [
            ([(-.237, -.118), (-.125, .019), (-.007, .163), (.097, .163)], trim),
            ([(-.116, -.118), (.021, -.118), (.159, -.118), (.24, -.118),
              (.168, -.018), (.112, .06)], trim),
            ([(.011, -.023), (.081, .056)], azure),
        ]:
            p.tape([(x+u*scale, y+v*scale) for u, v in path], .029*scale, c, .029, side)
    # Bent tactical slash pocket on the opposite side.
    pocket = [(-.094, -.128), (.09, -.096), (.102, .093), (.068, .117),
              (-.082, .09), (-.108, .042)]
    p.stamp(.322, 1.968, pocket, [(1, -.022, dark), (1, .035, cloth),
            (.891, .052, cloth), (.806, .059, dark)])
    p.tape([(.248, 1.997), (.321, 2.013), (.392, 2.028)], .011, trim, .076)
    p.tape([(-.405, 1.845), (-.345, 1.915), (-.266, 2.001)], .035, dark, .028)
    for i, c in enumerate((trim, trim, alloy)):
        p.tape([(.256, 2.201-i*.049), (.32, 2.222-i*.049), (.36, 2.237-i*.049)],
               .011, c, .016)
    shade(top, 'Windbreaker')

    sleeve = Part('CyberArms')
    for s, k in sides:
        profile = [
            (1.448, .149, 0, dark), (1.494, .17, 1, trim), (1.533, .183, 2, dark),
            (1.58, .199, 2, cloth), (1.603, .245, 3, cloth), (1.698, .254, 4, cloth),
            (1.824, .22, 5, dark), (1.931, .206, 6, dark),
            (2.012, .231, 7, cloth), (2.097, .244, 8, dark),
            (2.147, .264, 9, cloth), (2.266, .297, 10, trim),
            (2.316, .308, 10, dark), (2.424, .298, 11, dark),
            (2.487, .251, 11, cloth), (2.572, .132, 12, cloth),
        ]

        def facets(s, j, i, a, x, y, z):
            if j in (10, 11, 12):
                y += .057*cos(a)-.048*sin(a)
            if j == 13:
                x += .061*max(0, sin(a))
            if j in (4, 5, 6):
                y += .039*sin(a*2+.57*j)
            return x, y, z

        def signal(s, j, i, c):
            if i in (2, 3) and j in (11, 12, 13):
                return trim if i == 2 else dark
            if s > 0 and j in (4, 5) and i in (1, 2, 3, 4):
                return trim
            if j in (9, 10) and i >= 8:
                return cloth
            return c
        arm(sleeve, s, k, profile, facets, signal)
    # The translator sits on a wide mount on the left forearm.
    sleeve.loft([(1.596, .039, .107), (1.654, .07, .137), (1.772, .056, .126),
                 (1.799, .031, .091)], dark, 'SleeveL', -.792, n=8)
    for i in range(3):
        sleeve.loft([(1.641+.042*i, .016, .071), (1.666+.042*i, .012, .064)],
                    azure if i < 2 else trim, 'SleeveL', -.848, n=6)
    shade(sleeve, 'Sleeves', 'arm', .56)

    lower = pants('Circuits', dark, dark)
    cut = [
        (.241, .103, .111, 0, dark), (.448, .142, .14, 1, dark),
        (.482, .152, .153, 2, trim), (.522, .155, .157, 2, dark),
        (.614, .166, .161, 3, dark), (.732, .199, .188, 5, cloth),
        (.777, .224, .217, 5, dark), (.849, .209, .217, 6, dark),
        (.926, .236, .23, 7, dark), (1.029, .226, .226, 8, cloth),
        (1.081, .261, .246, 8, dark), (1.142, .261, .265, 9, dark),
        (1.18, .291, .277, 10, cloth), (1.297, .295, .302, 10, cloth),
        (1.423, .285, .301, 11, cloth), (1.605, .199, .218, 12, dark),
    ]
    for s, k in sides:
        def fold(s, j, i, a, x, y, z):
            if j in (6, 7, 9, 10):
                y += (.04 if j > 7 else -.04)*cos(a)
            if 10 <= j <= 12:
                y += .042*s*sin(a)
            if 11 <= j <= 14:
                x += .049*max(0, sin(a))
            if j in (7, 8, 9) and i in (0, 1, 15):
                z += .039 if j == 8 else .015
            return x, y, z

        def bars(s, j, i, c):
            if 4 <= j <= 9 and i == 2:
                return trim
            if 6 <= j <= 9 and i in (0, 15):
                return cloth if j in (7, 8) else dark
            if j == 10 and i in (2, 3):
                return alloy
            if 12 <= j <= 14 and i in (4, 5):
                return trim if i == 4 else dark
            return c
        leg(lower, s, k, cut, fold, bars)
    shade(lower, 'Cargos', 'legs', .83)

    # A cantilevered monocle with a luminous targeting arc. Leave the gaze,
    # smile and brow visible. The curved rail is seated against the temple.
    lens = Part('Optics')
    def rim(x, y, offset=0):
        return (x, y, .712-.378*(x-.256)-.154*(y-3.247)+offset)
    for i in range(2):
        path = [rim(.313+.241*cos(a*pi/12), 3.236+.196*sin(a*pi/12), .016*i)
                for a in range(-10+i, 12-i)]
        lens.tube(path, .025 if not i else .012, dark if not i else trim, sk, 5)
    for y in (3.15, 3.225, 3.301):
        lens.tube([rim(.48, y, .023), rim(.548, y, .02)], .008, azure, sk, 4)
    lens.tube([rim(.515, 3.222), (.657, 3.233, .49), (.706, 3.227, .335),
               (.727, 3.201, .16), (.68, 3.183, .033), (.56, 3.18, -.042)],
              [.055, .061, .07, .065, .051, .031], dark, sk, 6)
    lens.tube([(.621, 3.228, .407), (.721, 3.231, .422), (.752, 3.229, .426)],
              [.116, .11, .073], cloth, sk, 8)
    lens.tube([(.748, 3.233, .429), (.764, 3.233, .43)], .064, trim, sk, 8)
    lens.tube([(.662, 3.23, .473), (.714, 3.232, .344), (.741, 3.209, .17)],
              .013, azure, sk, 5)
    lens.finish()


def retro_racer():
    cloth, trim, dark = swatches('Racer', ('dc3440', 'ffe8c5', '282840'), .51)
    cut = [
        (1.424, .495, .361, dark), (1.484, .53, .383, dark),
        (1.53, .529, .387, trim), (1.552, .522, .389, dark),
        (1.599, .518, .39, cloth), (1.672, .54, .424, cloth),
        (1.799, .524, .407, cloth), (1.967, .551, .426, cloth),
        (2.062, .57, .434, dark), (2.092, .576, .438, trim),
        (2.244, .609, .455, dark), (2.267, .604, .454, cloth),
        (2.357, .588, .419, cloth), (2.445, .552, .381, cloth),
        (2.512, .432, .346, dark), (2.536, .348, .313, trim),
        (2.609, .344, .304, dark), (2.626, .282, .276, dark),
    ]

    def jacket(j, i, a, x, y, z):
        pitch = -.145*sin(a) if j in (8, 9, 10, 11) else -.077*sin(a) if j in (7, 12) else 0
        return x, y+pitch, z

    def seams(j, i, c):
        if 5 <= j <= 13 and min(i, 23-i) in (4, 7):
            return dark
        if 4 <= j <= 13 and min(i, 23-i) in (5, 6):
            return trim
        return c
    top = shell('Racer', cut, 24, jacket, seams)
    p = Press(top)
    zipper = [(0, y) for y, *_ in cut[1:-1]]
    p.tape(zipper, .028, dark, .012)
    p.tape(zipper, .008, alloy, .023)
    p.tape([(.022, 2.371), (0, 2.446), (0, 2.478)], [.025, .02, .014], brass, .037)
    # Slanted number 17, enamelled onto the roundels on the chest and back.
    for x, y, s, r in [(.288, 2.144, 1, .529), (0, 2.104, -1, 1)]:
        p.disk(x, y, .284*r, .289*r, [(1, -.011, dark), (1, .026, dark),
               (.914, .031, trim), (.88, .032, trim), (.434, .034, trim)], s, 18)
        for path in [
            [(-.151, .065), (-.102, .116), (-.058, .116), (-.077, 0), (-.101, -.132)],
            [(.004, .116), (.094, .116), (.155, .116), (.133, .073),
             (.062, -.022), (.032, -.131)],
        ]:
            p.tape([(x+s*u*r, y+v*r) for u, v in path], .029*r, dark, .05, s)
    # Checkerboard strip on one chest panel.
    for j in range(2):
        for i in range(6):
            if (i+j)%2:
                continue
            x = -.386+i*.055
            y = 2.131-.266*x+j*.055
            half = .028
            path = [(u, v-.266*u) for u, v in [(-half, -half), (half, -half),
                    (half, half), (-half, half)]]
            p.stamp(x, y, path, [(1, -.009, dark), (1, .014, dark)])
    for s, k in sides:
        slit = [(s*.282, 1.675), (s*.329, 1.747), (s*.376, 1.821), (s*.426, 1.902)]
        p.tape(slit, .021, dark, .017)
        p.tape(slit, .007, trim, .023)
    shade(top, 'Windbreaker')

    sleeve = Part('RacerArms')
    lower = pants('RaceLegs', cloth, dark)
    for s, k in sides:
        profile = [
            (1.429, .143, 0, dark), (1.501, .168, 1, trim), (1.527, .174, 2, dark),
            (1.565, .179, 2, cloth), (1.694, .207, 4, cloth), (1.816, .204, 5, cloth),
            (1.93, .19, 6, cloth), (2.027, .208, 7, cloth), (2.101, .218, 8, cloth),
            (2.208, .236, 9, cloth), (2.291, .244, 10, cloth), (2.378, .243, 10, cloth),
            (2.447, .22, 11, cloth), (2.521, .176, 12, trim), (2.536, .117, 12, dark),
        ]
        def speed(s, j, i, a, x, y, z):
            return x, y+.034*cos(a) if j in (8, 9, 10, 11) else y, z
        def check(s, j, i, c):
            if 8 <= j <= 11 and 0 <= i <= 5:
                return trim if (i+j)%2 else dark
            if 3 <= j <= 7 and i in (2, 3):
                return trim
            if 4 <= j <= 6 and 4 <= i <= 7:
                return dark
            return c
        arm(sleeve, s, k, profile, speed, check)

        profile = [
            (.228, .122, .11, 0, dark), (.466, .135, .134, 1, dark),
            (.516, .149, .15, 2, trim), (.548, .154, .15, 3, dark),
            (.602, .161, .161, 4, cloth), (.738, .196, .183, 5, cloth),
            (.81, .206, .19, 6, cloth), (.85, .219, .215, 6, cloth),
            (.929, .236, .237, 7, cloth), (1.004, .228, .222, 8, cloth),
            (1.05, .221, .213, 8, cloth), (1.167, .239, .242, 9, cloth),
            (1.304, .267, .263, 10, cloth), (1.443, .279, .274, 11, cloth),
            (1.612, .234, .221, 12, cloth),
        ]
        def knees(s, j, i, a, x, y, z):
            if 7 <= j <= 9:
                z += .034*max(0, cos(a))**4
            angle = .042*cos(a) if j in (5, 10) else 0
            return x, y+angle, z
        def inlay(s, j, i, c):
            if 4 <= j <= 13:
                if 2 <= i <= 4:
                    return dark if i == 2 else trim
                if 6 <= j <= 9 and min(i, 15-i) < 2:
                    return dark if j not in (7, 8) else rubber
                if j in (8, 9) and i in (6, 7, 8):
                    return dark
            return c
        leg(lower, s, k, profile, knees, inlay)
    shade(sleeve, 'Sleeves', 'arm', .69)
    shade(lower, 'Cargos', 'legs', .83)

    # Open-face shell. Tall rear skirt, leather lower binding, central racing
    # stripe and two raised amber goggles with a recessed bridge.
    lid = Part('PitLid')
    crown = [
        (3.502, .662, .623, dark), (3.515, .727, .68, dark),
        (3.562, .754, .698, cloth), (3.651, .764, .694, cloth),
        (3.75, .757, .665, cloth), (3.891, .685, .615, cloth),
        (3.991, .542, .485, cloth), (4.064, .344, .326, cloth),
        (4.091, .164, .184, trim), (4.096, .071, .078, trim),
    ]
    rings = []
    for j, (y, w, d, _) in enumerate(crown):
        row = []
        for i in range(24):
            a = i*pi/12
            rear = .5*(1-cos(a))
            dip = .512*rear*max(0, 1-j/5)
            row.append(lid.vert((w*sin(a), y-dip, d*cos(a)-.039), sk))
        rings.append(row)
    def stripes(j, i):
        if j >= 2 and i in (0, 11, 12, 23):
            return trim
        if j == 3 and 3 <= i <= 20:
            return dark
        return crown[j][3]
    lid.join(rings, stripes, facets=True)
    eyepiece = [(-.17, -.075), (-.095, -.123), (.107, -.117), (.17, -.05),
                (.169, .075), (.095, .126), (-.1, .126), (-.174, .058)]
    for s, k in sides:
        rings = []
        for size, depth in [(1.025, -.073), (1.04, .023), (.98, .055), (.811, .055),
                            (.748, .033), (.632, .05)]:
            row = []
            for dx, dy in eyepiece[::s]:
                u, v = dx*size, dy*size
                row.append(lid.vert((s*(.237+u), 3.73+v-.072*u,
                                     .605-.401*u-.313*v+depth), sk))
            rings.append(row)
        lid.join(rings, lambda j, i: [dark, rubber, alloy, dark, dark][j], facets=True)
        lid.tube(sidepoints([(.135, 3.719, .719), (.174, 3.799, .68),
                             (.235, 3.796, .656)], s), .009, ivory, sk, 5)
        lid.tube(sidepoints([(.403, 3.72, .557), (.556, 3.699, .437),
                             (.71, 3.635, .201), (.758, 3.57, .084)], s), .051, dark, sk, 6)
        lid.gem((s*.735, 3.422, .041), (.047, .092, .093), dark, sk)
        lid.gem((s*.774, 3.427, .042), (.021, .055, .061), brass, sk)
    lid.tube([(-.063, 3.716, .699), (0, 3.742, .706), (.063, 3.716, .699)],
             .035, dark, sk, 6)
    shade(lid, 'Peak')


def superhero():
    cloth, trim, dark = swatches('Helios', ('18687b', 'ffbe3e', '102941'), .55)
    cut = [
        (1.42, .47, .349, dark), (1.47, .489, .36, trim),
        (1.508, .497, .362, dark), (1.592, .498, .364, trim),
        (1.62, .48, .354, cloth), (1.732, .458, .339, cloth),
        (1.876, .452, .34, cloth), (2.018, .493, .359, cloth),
        (2.151, .537, .381, cloth), (2.286, .563, .407, cloth),
        (2.364, .556, .393, cloth), (2.424, .526, .352, dark),
        (2.511, .412, .309, dark), (2.552, .315, .264, trim),
        (2.602, .288, .26, dark),
    ]

    def sculpt(j, i, a, x, y, z):
        sternum = max(0, 1-abs(y-2.283)/.248)*max(0, cos(a))
        pec = max(0, 1-abs(abs(x)-.19)/.19)
        if j <= 4:
            y -= .062*max(0, cos(a))**4
        if j in (10, 11):
            y -= .091*max(0, cos(a))**4
        return x, y-.024*pec*sternum, z+.042*pec*sternum
    def flank(j, i, c):
        index = min(i, 23-i)
        if 4 <= j <= 10:
            if 3 <= index <= 8 and j >= 6:
                return dark
            if 2 <= index <= 9 and j < 6:
                return dark
        return c
    top = shell('Helios', cut, 24, sculpt, flank)
    p = Press(top)
    # Winged rising sun: a bright central disk inside two swept bands,
    # separated by negative space. Each ray has its own deforming surface.
    for side, r, y in [(1, 1, 2.176), (-1, .624, 2.239)]:
        p.disk(0, y, .192*r, .192*r, [(1, -.014, dark), (1, .026, dark),
               (.847, .038, trim), (.53, .048, trim)], side, 18)
        p.disk(0, y+.016*r, .084*r, .086*r, [(1, .032, trim), (.94, .06, spark)], side)
        for s in (-1, 1):
            for points, widths in [
                ([(.149, .062), (.259, .098), (.351, .163), (.437, .217)],
                 [.041, .051, .043, .004]),
                ([(.146, -.047), (.218, -.012), (.292, .021), (.345, .071)],
                 [.037, .033, .031, .002]),
                ([(.046, -.143), (.115, -.114), (.19, -.081), (.239, -.056)],
                 [.029, .028, .021, .002]),
            ]:
                p.tape([(s*u*r, y+v*r) for u, v in points],
                       [w*r for w in widths], trim, .037, side)
    # The obliques meet the metal fastening of the belt.
    for s in (-1, 1):
        p.tape([(s*.134, 1.606), (s*.19, 1.743), (s*.268, 1.887), (s*.346, 2.006)],
               [.021, .026, .022, .003], trim)
    p.disk(0, 1.49, .12, .085, [(1, -.025, dark), (1, .019, trim),
           (.813, .041, dark), (.524, .045, trim), (.359, .052, trim)], n=8)
    shade(top, 'Windbreaker')

    sleeve = Part('HeliosArms')
    lower = pants('SolarLegs', dark, dark)
    for s, k in sides:
        # A long bracer flares into a sharp swept tip outside the elbow.
        profile = [
            (1.436, .143, 0, dark), (1.491, .164, 1, trim), (1.542, .173, 2, dark),
            (1.567, .175, 2, cloth), (1.721, .198, 4, cloth), (1.78, .216, 4, trim),
            (1.827, .209, 5, dark), (1.86, .159, 5, dark), (1.932, .148, 6, dark),
            (2.037, .17, 7, cloth), (2.143, .202, 9, cloth), (2.246, .199, 9, dark),
            (2.307, .22, 10, trim), (2.344, .231, 10, cloth), (2.403, .235, 10, cloth),
            (2.472, .192, 11, cloth), (2.523, .12, 12, cloth),
        ]
        def raised(s, j, i, a, x, y, z):
            if j in (5, 6):
                flare = max(0, sin(a))**3
                y += .098*flare-.041*cos(a)
                x += .04*flare
            if j in (11, 12, 13):
                y += .071*cos(a)
            return x, y, z

        def arc(s, j, i, c):
            if j in (3, 4) and i == 2:
                return trim
            if 9 <= j <= 10 and i in (0, 1, 11):
                return dark
            return c
        arm(sleeve, s, k, profile, raised, arc)
        profile = [
            (.242, .109, .112, 0, dark), (.411, .132, .129, 1, dark),
            (.51, .141, .138, 2, dark), (.593, .149, .148, 3, dark),
            (.705, .177, .168, 5, dark), (.79, .202, .184, 6, dark),
            (.834, .199, .181, 6, trim), (.869, .194, .181, 6, dark),
            (.939, .193, .195, 7, dark), (1.004, .206, .196, 8, cloth),
            (1.111, .224, .226, 9, cloth), (1.24, .258, .253, 10, cloth),
            (1.412, .27, .293, 11, cloth), (1.615, .22, .21, 12, dark),
        ]
        def contour(s, j, i, a, x, y, z):
            if j in (6, 7):
                y += .051*cos(a)
            if j in (9, 10):
                y += .046*sin(a)+.03*cos(a)
            return x, y, z

        def dart(s, j, i, c):
            if i in (3, 4) and 7 <= j <= 12:
                return trim if i == 3 else dark
            if j in (9, 10, 11, 12) and 5 <= i <= 8:
                return dark
            if j in (8, 9) and i in (0, 1, 15):
                return cloth
            return c
        leg(lower, s, k, profile, contour, dart)
    shade(sleeve, 'Sleeves', 'arm', .87)
    shade(lower, 'Cargos', 'legs', .978)

    # Narrow flight boots with gold toe guards, swept cutaways on the
    # sides and an asymmetric leg opening. The foot sole stays planar.
    boots = Part('FlareBoots')
    for s, k in sides:
        x = s*.285
        footprint = [(0, .597), (.143, .562), (.224, .462), (.246, .295),
                     (.219, .104), (.206, -.127), (.179, -.242), (.12, -.305), (0, -.325)]
        rings = []
        bands = []
        def level(half, material, shin=0, rise=0):
            pts = half+[(-w, h, z) for w, h, z in half[-2:0:-1]]
            rings.append([boots.vert((x+w, h+rise*max(0, 4.8*w*s)**2, z), ankle(k, shin))
                          for w, h, z in pts])
            bands.append(material)

        for h, scale, c in [(0, .908, rubber), (.041, 1, dark), (.098, 1, trim),
                            (.117, .967, dark)]:
            level([(w*scale, h+(.023 if i < 2 and h else 0), z*scale)
                   for i, (w, z) in enumerate(footprint)], c)
        level([(0, .201, .56), (.128, .197, .52), (.207, .19, .444),
               (.224, .19, .305), (.209, .207, .09), (.196, .204, -.079),
               (.167, .196, -.232), (.106, .203, -.276), (0, .211, -.294)], cloth)
        level([(0, .267, .453), (.134, .261, .426), (.186, .245, .367),
               (.211, .241, .264), (.195, .254, .101), (.182, .271, -.074),
               (.164, .277, -.17), (.104, .296, -.236), (0, .301, -.251)], cloth)
        level([(0, .348, .293), (.109, .336, .283), (.163, .326, .246),
               (.19, .312, .181), (.187, .319, .068), (.179, .342, -.072),
               (.156, .359, -.153), (.1, .37, -.206), (0, .379, -.223)], cloth, .031)
        for y, r, c, t, flare in [(.449, .191, cloth, .113, 0),
                                  (.518, .183, trim, .189, .058),
                                  (.581, .204, dark, .289, .092),
                                  (.607, .214, trim, .36, .088),
                                  (.622, .181, dark, .381, .051),
                                  (.533, .123, dark, .25, 0),
                                  (.311, .104, dark, 0, 0)]:
            level([(r*sin(i*pi/8), y+.028*cos(i*pi/8), r*cos(i*pi/8))
                   for i in range(9)], c, t, flare)
        def flash(j, i):
            e = min(i, 15-i)
            if j in (3, 4) and e < 2:
                return trim
            if j in (4, 5, 6, 7) and e >= 5:
                return dark
            if (j, e) in [(4, 4), (5, 3), (6, 2), (7, 1)]:
                return trim
            return bands[j]
        boots.join(rings, flash, facets=True)
    shade(boots, 'Runners')


def sunveil():
    cloth, trim, dark = swatches('Sunveil', ('ef6336', 'ffbe3e', 'af2f40'), .59)
    cape = Part('Sunveil')
    # A continuous yoke, hooked under the shoulders. The brass studs are
    # anchored to the collar so they do not follow the wind in the hem.
    cape.loft([(2.447, .416, .364), (2.485, .473, .393), (2.535, .445, .386),
               (2.565, .37, .334), (2.605, .257, .241)],
              lambda j, i: [dark, cloth, cloth, dark][j], ch, n=20)
    for s, k in sides:
        cape.gem((s*.273, 2.513, .312), (.083, .076, .057), trim, ch, 8)
        cape.gem((s*.281, 2.514, .356), (.041, .043, .029), spark, ch, 8)

    # Wind carries the train away from the curled tail. All four morphs
    # share the same thick turned edge. Fold depth increases down the cloth.
    measure = {}
    rows = []
    for j, t in enumerate([0, .07, .136, .235, .378, .513, .654, .786, .892, .931, .97, 1]):
        outer, inner = [], []
        for i in range(25):
            u = i/24
            phase = pi*(u*7.7-t*.63)
            fold = sin(phase)
            wave = cos(phase)
            sweep = min(1, max(0, (u-.23)/.55))
            sweep = sweep*sweep*(3-2*sweep)
            drop = .66+.622*sweep+.078*wave+.089*sin(u*pi*5)
            x = (u-.5)*(.653+1.562*t)+.616*t*t
            y = 2.521-t*drop+.039*t*sin(phase)
            z = -.319+.126*(2*u-1)**2-.31*t-.372*sin(t*pi/2)+(.027+.112*t)*fold
            # The cloth turns over the back of the yoke before it falls.
            # This keeps the first pleat outside a raised deltoid.
            z -= .119*min(1, t/.074)*(1-t)**3
            for layer in (outer, inner):
                idx = cape.vert((x, y, z+(.021 if layer is inner else 0)), ch)
                layer.append(idx)
                measure[idx] = (u, t, wave, fold, drop)
        rows.append(outer+inner[::-1])

    def stripe(j, i):
        if i in (24, 49) or j == 10:
            return dark
        col = i if i < 24 else 48-i
        if j == 9 or col in (0, 23):
            return trim
        if i > 24 or (j >= 7 and col in (3, 17) and j <= 8):
            return dark
        return cloth
    cape.join(rows, stripe, close=False, facets=True)
    for row in (rows[0], rows[-1]):
        for i in range(24):
            cape.face([row[i], row[i+1], row[48-i], row[49-i]], dark)
    obj = cape.finish()
    obj.shape_key_add(name='Basis')
    for name in ('Power', 'Lift', 'DriftL', 'DriftR'):
        key = obj.shape_key_add(name=name, from_mix=False)
        for idx, (u, t, wave, fold, drop) in measure.items():
            p = key.data[idx].co
            if name == 'Power':
                p.y += .064*sin(t*pi)
            elif name == 'Lift':
                # The hanging edge sweeps out and up. Retain the collar's
                # rest position even when Lift and Drift are both at full.
                p.x += (.077+.051*fold)*t*t
                p.y += (.265+.126*u+.053*wave)*t
                p.z += t*t*(.765*drop+.16*fold)
            else:
                d = 1 if name == 'DriftR' else -1
                p.x += d*.239*t*t
                p.y += d*.121*t*wave
                p.z += d*.097*t*fold


ronin()
cyberpunk()
retro_racer()
superhero()
sunveil()
