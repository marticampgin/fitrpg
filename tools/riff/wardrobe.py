"""Patterns for the court, campus and trail sets. Distances use the Riff bind pose."""
from math import sin, cos, pi

SIDES = [(-1, 'L'), (1, 'R')]
CHEST, HEAD = 'Chest', 'Skull'


def make_collection(Part, tailor, embroidery, chevron, elbow_weights):
    names = []

    def pattern(name):
        names.append(name)
        return Part(name)

    def stripes(colors):
        return lambda j, i: colors[j]

    def stitch(part, path, width, color='Tape', back=False):
        embroidery(part, path, width, CHEST, color, back)

    def mirror(path, side):
        return [(x*side, y, z) for x, y, z in path]

    # Loose tank with side inserts. Cut the neck into a shallow V and slope
    # the shoulder seams down the back. Both numbers follow the cloth.
    jersey = pattern('Jersey')
    rings = []
    for y, w, d, dip in [
        (1.429,.546,.423,0), (1.464,.551,.426,0), (1.496,.551,.424,0),
        (1.684,.544,.412,0), (1.81,.541,.408,0), (1.932,.54,.402,0),
        (2.075,.54,.394,0), (2.329,.536,.381,0),
        (2.503,.449,.321,.131), (2.551,.423,.311,.144), (2.566,.301,.277,.146)
    ]:
        ring = []
        for i in range(16):
            a = i*pi/8
            neck = dip*max(0, 1-abs(sin(a))*1.7) if cos(a) > 0 else 0
            ring.append(jersey.vert((w*sin(a), y-neck, d*cos(a)+.31*neck), CHEST))
        rings.append(ring)

    def knit(j, i):
        if j in (0,9): return 'Night'
        if j in (1,8): return 'Tape'
        if i in (3,4,11,12): return 'Fold'
        return 'Shell'

    jersey.join(rings, knit, facets=True)
    for s,k in SIDES:
        stitch(jersey, [(s*.416,1.493),(s*.431,1.786),(s*.429,2.104),
                        (s*.393,2.315),(s*.361,2.461)], .023)
        # Exposed shoulder cap, blended into the upper arm.
        jersey.loft([(2.156,.184,.182),(2.369,.185,.165),(2.463,.145,.12,0,-s*.04),
                     (2.513,.074,.066,0,-s*.127)], 'Cocoa',
                    lambda j:['Arm'+k,'Arm'+k,{'Arm'+k:.77,CHEST:.23},CHEST][j],.556*s,10)
    for back in (False,True):
        size = 1.16 if back else 1
        for line in [
            [(-.225,.145),(-.181,.184),(-.094,.184),(-.051,.142),(-.051,-.131),
             (-.096,-.174),(-.18,-.174),(-.225,-.131),(-.225,.154)],
            [(.055,.108),(.055,.179),(.248,.179),(.119,-.183)]
        ]:
            stitch(jersey, [((-1 if back else 1)*x*size,2.013+y*size) for x,y in line],
                   .032*size,'Tape',back)
    chevron(jersey,0,2.292,.099,CHEST,'Tape')
    stitch(jersey, [(-.309,1.58),(-.172,1.58)],.037,'Night')
    stitch(jersey, [(-.274,1.58),(-.202,1.58)],.012)
    tailor(jersey)

    # Baseball collar, press studs, contrast raglan sleeves and chenille P.
    varsity = pattern('Varsity')
    varsity.loft([(1.49,.494,.391),(1.524,.506,.396),(1.55,.514,.4),
                  (1.577,.512,.403),(1.597,.514,.406),(1.64,.52,.409),
                  (1.715,.591,.439),(1.929,.609,.45),(2.281,.629,.455),
                  (2.406,.575,.412),(2.496,.49,.348),(2.537,.317,.277)],
                 stripes(['Fold','Tape','Shell','Tape','Fold']+['Shell']*6),CHEST,n=16)
    varsity.loft([(2.458,.383,.339),(2.522,.377,.337),(2.548,.372,.335),
                  (2.582,.342,.311),(2.6,.33,.31)],
                 stripes(['Fold','Tape','Shell','Fold']),CHEST,n=14)
    stitch(varsity, [(.014,1.627),(.014,2.473)],.029,'Fold')
    for y,z in [(1.674,.426),(1.855,.451),(2.034,.456),(2.21,.458),(2.393,.422)]:
        # Recess the stem past the placket, including when Gather forms
        # a ridge across the front of the jacket during a jump.
        varsity.gem((.013,y,z-.013),(.032,.034,.052),'Tape',CHEST,8)
    for s,k in SIDES:
        stitch(varsity,[(s*.263,1.747),(s*.434,1.952)],.036,'Fold')
        stitch(varsity,[(s*.263,1.747),(s*.434,1.952)],.019,'Canvas')
    for width,color in [(.043,'Fold'),(.029,'Canvas')]:
        stitch(varsity,[(.18,2.058),(.18,2.333),(.31,2.333),(.36,2.292),
                        (.36,2.204),(.312,2.16),(.18,2.16)],width,color)
    stitch(varsity, [(-.359,2.228),(-.266,2.31),(-.204,2.249),(-.166,2.276),(-.113,2.231)],.017,'Sun')
    for x in (-.143,0,.143):
        stitch(varsity,[(x-.082,2.053),(x+.062,2.241)],.041,'Canvas',True)
    tailor(varsity)

    # A segmented down vest. Each baffle tucks into a dark welt on both sides.
    vest = pattern('Gilet')
    rows = [(1.483,.527,.414),(1.547,.553,.427)]
    fills = ['Night']
    for i in range(4):
        y = 1.547+i*.218
        w = [.616,.636,.656,.643][i]
        d = [.485,.501,.505,.468][i]
        rows.extend([(y+.048,w,d),(y+.146,w+.01,d+.01),(y+.202,w-.047,d-.031),
                     (y+.218,w-.05,d-.037)])
        fills.extend(['Shell','Shell','Shell','Fold'])
    rows.extend([(2.492,.525,.392),(2.549,.418,.334),(2.584,.327,.292)])
    fills.extend(['Sun']*3)
    vest.loft(rows, stripes(fills),CHEST,n=14)
    vest.loft([(2.46,.412,.348),(2.502,.473,.406),(2.607,.475,.402),
               (2.644,.447,.388),(2.648,.315,.296)],
              stripes(['Fold','Shell','Sun','Fold']),CHEST,n=14)
    stitch(vest,[(0,1.529),(0,2.62)],.034,'Night')
    stitch(vest,[(0,1.529),(0,2.609)],.009,'Sole')
    stitch(vest,[(.018,2.483),(.043,2.288)],.018,'Ochre')
    for s,k in SIDES:
        stitch(vest,[(s*.304,1.645),(s*.452,1.923)],.023,'Night')
        stitch(vest,[(s*.395,1.84),(s*.455,1.937)],.013,'Ochre')
    stitch(vest,[(-.29,2.261),(-.125,2.261)],.056,'Night')
    chevron(vest,-.208,2.266,.068,CHEST,'Tape')
    tailor(vest)

    for name in ['VarsityArms','Thermal']:
        part=pattern(name)
        for s,k in SIDES:
            weights=elbow_weights(k)
            if name=='VarsityArms':
                radii=[.172,.191,.19,.238,.256,.237,.243,.252,.263,.279,.269,.247,.122]
                colors=['Fold','Shell','Canvas','Canvas','Canvas','Canvas','Canvas',
                        'Canvas','Canvas','Canvas','Canvas','Canvas']
                # Knit cuffs use the forearm bone and turn with the wrist.
                part.loft([(1.47,.183,.183),(1.499,.195,.195),(1.534,.198,.198),
                           (1.553,.199,.199)],stripes(['Tape','Shell','Tape']),'Sleeve'+k,.556*s)
            else:
                radii=[.166,.177,.176,.203,.212,.193,.199,.202,.215,.218,.221,.208,.109]
                colors=['Fir','Moss','Canvas','Canvas','Canvas','Canvas','Canvas',
                        'Canvas','Canvas','Canvas','Canvas','Khaki']
            heights=[1.449,1.519,1.599,1.644,1.72,1.83,1.932,2.03,2.103,2.182,2.31,2.437,2.521]
            sleeve=[(y,r,r*1.03,0,(-.078 if j==12 else -.02 if j==11 else 0)*s)
                    for j,(y,r) in enumerate(zip(heights,radii))]
            if name=='VarsityArms':
                # Contrasting stripes are in the sleeve itself, so a bend
                # cannot pull the stripes away from the underlying fabric.
                sleeve[10:10]=[(2.214,.278,.287),(2.243,.276,.285),(2.29,.271,.28)]
                weights[10:10]=['Arm'+k]*3
                colors[9:10]=['Shell','Canvas','Shell','Canvas']
            part.loft(sleeve,stripes(colors),lambda j:weights[j],.556*s,n=10)
        part.finish()


    # Independent lower halves. Keep the socks inside the shorts mesh so
    # their length stays correct even with the tall hiking boot or bare paws.
    shorts = pattern('Shorts')
    wide = pattern('Wide')
    for part, fabric in [(shorts,'Scarlet'),(wide,'Wash')]:
        part.loft([(1.21,.329,.261),(1.386,.506,.312),(1.532,.487,.336),
                   (1.605,.462,.33),(1.674,.431,.289)],stripes([fabric]*2+['Night']*2),'Pelvis',n=14)
    for s,k in SIDES:
        x=.285*s
        thigh, knee, shin='Thigh'+k,'Knee'+k,'Shin'+k
        shorts.loft([(.175,.124,.129),(.592,.137,.138),(.632,.157,.157),
                     (.667,.158,.158),(.705,.168,.168),(.74,.172,.172),
                     (.779,.165,.168),(.911,.179,.176),(1.092,.194,.193),
                     (1.264,.222,.213)],
                    stripes(['Canvas','Canvas','Scarlet','Canvas','Night','Canvas','Cocoa','Cocoa','Cocoa']),
                    lambda j:([shin]*6+[{shin:.66,knee:.34},knee,{thigh:.81,knee:.19},thigh])[j],x)
        def blocks(j,i):
            side=i if s>0 else 11-i
            if j < 3: return ['Night','Tape','Night'][j]
            if side==2: return 'Tape'
            if side==3: return 'Wine'
            return 'Scarlet'
        shorts.loft([(.994,.331,.297),(1.025,.332,.301),(1.073,.331,.302),
                     (1.098,.328,.305),(1.279,.316,.311),(1.467,.309,.32),
                     (1.598,.212,.221)],blocks,lambda j:thigh if j<5 else
                    {thigh:.78,'Pelvis':.22} if j==5 else {thigh:.39,'Pelvis':.61},x,12)
        # Cuffed jeans with a slightly bowed outer seam and a folded facing.
        rows=[(.216,.138),(.364,.196),(.412,.256),(.457,.278),(.53,.288),
              (.559,.269),(.604,.317),(.716,.293),(.812,.308),(.93,.306),
              (1.063,.318),(1.283,.327),(1.456,.321),(1.62,.192)]
        weights=[shin]*7+[{shin:.86,knee:.14},{shin:.48,knee:.52},knee,
                         {thigh:.72,knee:.28},thigh,{thigh:.92,'Pelvis':.08},{thigh:.45,'Pelvis':.55}]
        def selvedge(j,i):
            if j in (2,3): return 'Seam'
            if j in (0,1,4): return 'Raw'
            return 'Raw' if (i if s>0 else 11-i)==3 else 'Wash'
        rings=[]
        for j,(y,r) in enumerate(rows):
            ring=[]
            for i in range(12):
                a=i*pi/6
                turn=.026*sin(2*a+.93*j) if j in (6,7,8,10) else 0
                dx=.027*s if j<9 else 0
                ring.append(wide.vert((x+dx+r*sin(a),y+turn,r*cos(a)),weights[j]))
            rings.append(ring)
        wide.join(rings,selvedge,facets=True)
    shorts.finish()
    wide.finish()

    # Each shoe uses its own ground outline. The game samples the bottom
    # ring of the selected last to fit the floor or the pitched board.
    for boot in [False,True]:
        shoe=pattern('Hikers' if boot else 'Courts')
        for s,k in SIDES:
            x=.285*s
            foot='Foot'+k
            toe=.668 if boot else .646
            half=[(0,toe),(.192,toe-.028),(.295,toe-.131),(.312,.291),(.277,.082),
                  (.262,-.197),(.245,-.335),(.166,-.403),(0,-.418)]
            outline=half+[(-dx,z) for dx,z in half[-2:0:-1]]
            if boot:
                bands=[(0,.962,1),( .042,1,1),(.126,1.016,1),(.17,.988,.98),
                       (.238,.954,.951),(.319,.92,.906),(.392,.88,.792),(.538,.84,.492),
                       (.583,.876,.406),(.642,.851,.377),(.661,.729,.328)]
            else:
                bands=[(0,.947,1),(.045,1,1),(.116,1,1),(.142,.969,.981),
                       (.216,.943,.966),(.281,.912,.896),(.351,.846,.68),(.44,.8,.479),
                       (.515,.82,.408),(.555,.743,.343)]
            rings=[]
            for j,(h,w,stride) in enumerate(bands):
                ring=[]
                for dx,z in outline:
                    height=h+max(0,z-.418)*.105*min(1,h/.047) if h<.22 else h-max(0,z-.08)*.091
                    ring.append(shoe.vert((x+w*dx,height,z*(w if z<0 else stride)),foot))
                rings.append(ring)

            def panel(j,i):
                edge=min(i,15-i)
                if boot:
                    if j<=1:return 'Rubber'
                    if j==2:return 'Khaki'
                    if j==3 or (j==4 and edge<2):return 'Rubber'
                    if j>=7:return 'Rubber' if j==9 else 'Leather'
                    return 'Leather' if edge in (4,6,7) else 'Khaki'
                if j==0:return 'Wine'
                if j in (1,2):return 'Sole'
                if j==8:return 'Night'
                if j==7:return 'Scarlet'
                if edge in (2,5,6,7):return 'Scarlet' if j!=5 else 'Wine'
                if edge<2:return 'Scarlet' if j==3 else 'Canvas'
                return 'Canvas' if j<6 else 'Night'

            shoe.join(rings,panel,facets=True)
            top=.69 if boot else .612
            shoe.loft([(.276,.159,.09,.38),(.395,.154,.116,.288),
                       (top-.047,.146,.094,.192),(top,.119,.074,.177)],
                      'Leather' if boot else 'Scarlet',foot,x,8)
            shoe.loft([(top-.105,.078,.043,-.313),(top+.028,.056,.031,-.316)],
                      'Ochre' if boot else 'Wine',foot,x,6)
            for i in range(4):
                y=top-.114-i*.067
                z=[.301,.368,.439,.511][i]-(.027 if not boot else 0)
                shoe.tube([(x-.172,y-.035,z-.072),(x-.106,y,z),(x+.103,y+.019,z),
                           (x+.17,y-.023,z-.06)],.022,'Ochre' if boot else 'Laces',foot,5)
            for f in [-1,1]:
                if boot:
                    for z in [-.29,-.103,.083,.281,.456]:
                        w=.238 if z<0 else .285
                        shoe.loft([(0,.046,.054,z),(.089,.053,.069,z)],'Rubber',foot,x+f*w,6)
                    for i in range(3):
                        shoe.gem((x+f*.188,.569-.063*i,.203+.072*i),(.038,.041,.046),'Brass',foot,6)
                    shoe.tube([(x+f*.259,.188,-.122),(x+f*.27,.345,.051),
                               (x+f*.211,.518,.151)],.032,'Leather',foot,5)
                else:
                    shoe.tube([(x+f*.292,.211,.347),(x+f*.302,.299,.218),
                               (x+f*.279,.244,.08),(x+f*.239,.369,-.172)],
                              [.016,.048,.045,.009],'Scarlet',foot,5)
        shoe.finish()


    # Full brim with two high notches for the ears, sandwich binding, a
    # woven patch, and vents. Its crown clears the tallest fringe point.
    hat=pattern('Bucket')
    hat.loft([(3.561,.735,.666,-.011),(3.689,.733,.654,-.023),
              (3.734,.73,.647,-.027),(3.954,.669,.606,-.039),
              (4.009,.61,.547,-.036),(3.996,.464,.42,-.036)],
             stripes(['Fir','Khaki','Moss','Moss','Fir']),HEAD,n=16)
    brim=[]
    for w,d,h in [(.699,.625,3.669),(.93,.862,3.558),(.957,.892,3.535),
                  (.965,.899,3.498),(.738,.668,3.608)]:
        row=[]
        for i in range(24):
            a=pi*i/12
            notch=abs(sin(a))**12
            row.append(hat.vert(((w-(w-.715)*notch)*sin(a),
                                 h+.075*notch+.025*cos(3*a-.36),d*cos(a)-.023),HEAD))
        brim.append(row)
    hat.join(brim,stripes(['Moss','Khaki','Fir','Fir']),False,True)
    embroidery(hat,[(-.139,3.834),(.139,3.834)],.077,HEAD,'Canvas')
    chevron(hat,0,3.832,.096,HEAD,'Fir')
    for s,k in SIDES:
        for x,z in [(.643,.185),(.679,.006)]:
            hat.gem((s*x,3.836,z),(.028,.033,.036),'Fir',HEAD,6)
    hat.finish()

    glasses=pattern('Readers')
    for s,k in SIDES:
        rim=[]
        for i in range(21):
            a=i*pi/10
            rim.append((s*(.316+.231*sin(a)),3.229+.209*cos(a),
                        .658-.094*sin(a)-.036*cos(a)))
        glasses.tube(rim,.018,'Brass',HEAD,6)
        glasses.tube(mirror([(.532,3.29,.553),(.617,3.282,.435),(.711,3.251,.219),
                             (.686,3.225,.042),(.58,3.181,-.113)],s),.018,'Brass',HEAD)
        glasses.gem((.543*s,3.284,.562),(.041,.032,.029),'Leather',HEAD,7)
    glasses.tube([(-.093,3.266,.751),(0,3.291,.719),(.093,3.266,.751)],.019,'Brass',HEAD)
    glasses.finish()

    # Wrist tape stretches around long sleeves. Keep the inner edge
    # pinched in so the ribbing cannot float free on a slim forearm.
    bands=pattern('Sweatbands')
    for s,k in SIDES:
        bands.loft([(1.463,.14,.133),(1.479,.169,.17),(1.508,.176,.175),
                    (1.546,.177,.176),(1.587,.178,.177),(1.624,.176,.175),
                    (1.641,.148,.144)],stripes(['Night','Night','Canvas','Scarlet','Canvas','Night']),
                   'Sleeve'+k,.556*s,n=10)
    obj=bands.finish()
    obj.shape_key_add(name='Basis')
    key=obj.shape_key_add(name='Cuffed',from_mix=False)
    for vertex in key.data:
        x,d,y=vertex.co
        gain=1.27+.11*(y-1.469)/.18
        center=.556 if x>0 else -.556
        vertex.co.x=center+(x-center)*gain
        vertex.co.y*=gain

    # Roll-top bag shares the back slot with wings. The shoulder straps
    # are part of the garment skin, while the pack itself rides the chest.
    pack=pattern('Daypack')
    pack.loft([(1.659,.311,.152,-.483),(1.731,.429,.227,-.509),(1.882,.452,.236,-.532),
               (2.257,.468,.246,-.528),(2.419,.414,.211,-.508),(2.5,.384,.153,-.501)],
              stripes(['Night','Night','Pond','Pond','Lagoon']),CHEST,n=12)
    pack.loft([(1.796,.277,.106,-.676),(1.861,.352,.141,-.695),
               (2.082,.364,.154,-.697),(2.133,.3,.114,-.695)],
              stripes(['Fir','Lagoon','Night']),CHEST,n=10)
    pack.tube([(-.454,2.426,-.528),(0,2.434,-.561),(.454,2.426,-.528)],
              [.103,.139,.103],'Lagoon',CHEST,9,1.26)
    pack.tube([(0,2.445,-.637),(0,2.336,-.767),(0,2.157,-.781)],.047,'Night',CHEST,5)
    pack.loft([(2.157,.081,.036,-.777),(2.265,.08,.036,-.786)],'Ochre',CHEST,n=6)
    stitch(pack,[(-.108,1.944),(0,2.033),(.052,1.984),(.097,2.013),(.148,1.965)],.016,'Tape',True)
    for s,k in SIDES:
        pack.tube(mirror([(.228,2.38,-.524),(.386,2.512,-.198),(.393,2.52,.118),
                          (.368,2.351,.377),(.387,2.131,.404),(.467,1.932,.352),
                          (.534,1.823,.171),(.529,1.785,-.159),(.335,1.814,-.508)],s),
                  [.062,.081,.085,.075,.069,.059,.046,.044,.059],'Night',CHEST,7,.82)
        pack.tube(mirror([(.379,2.245,.407),(.397,2.14,.422)],s),.077,'Ochre',CHEST,6,.78)
        pack.tube(mirror([(.395,2.354,-.493),(.445,2.238,-.521),(.459,1.965,-.534),
                          (.376,1.771,-.505)],s),.034,'Night',CHEST,6)
    # A thin tank needs a shallower harness than the quilted vest. Pull
    # the straps and their adjusters in together, including the side return.
    obj=tailor(pack)
    key=obj.shape_key_add(name='Cinched',from_mix=False)
    for point in key.data:
        x,d,y=point.co
        front=max(0,min(1,(.19-d)/.47))
        upper=max(0,min(1,(y-2.17)/.31))
        point.co.y+=(.091-.052*upper)*front
        point.co.x*=1-(.106-.088*upper)*max(0,min(1,(.37-d)/.39))
        point.co.z+=.021*upper*front
    return names
