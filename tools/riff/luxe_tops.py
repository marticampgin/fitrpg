"""Patterns and embroidery for the four premium tops and wire aviators."""
from math import cos, sin, pi
from construction import Part, sides
from luxe_patterns import CHEST, Facing, shell, stripes, long_sleeve, fitted, upper, round_threads


def aviators():
    shades = Part('Aviators')
    bone = 'Skull'
    # Two wire bridges rise just above the nose. Tilt the lenses around
    # the sockets and roll a fine metal rim back onto their inside edge.
    contour = [(-.242,.064),(-.199,-.048),(-.124,-.146),(-.043,-.195),
               (.052,-.207),(.142,-.18),(.216,-.113),(.247,-.017),
               (.238,.087),(.198,.146),(.104,.179),(-.046,.184),(-.18,.165),(-.237,.124)]
    for s,k in sides:
        def lens(u,v,d):
            return (s*(.321+u),3.22+v,.678-.424*u-.211*v+d)
        rings = []
        for r,d in [(.938,-.018),(1,-.025),(1.025,.004),(.984,.02),(.927,.021),(.913,.006)]:
            rings.append([shades.vert(lens(u*r,v*r,d),bone) for u,v in contour[::s]])
        shades.join(rings,stripes('AgentLens','AgentFrame','AgentFrame','AgentFrame','AgentFrame'),False)
        shades.face(rings[0][::-1],'AgentLens')
        shades.face(rings[-1],'AgentLens')
        # A low reflected horizon and two highlights cut across the smoke.
        for row,color in [
            ([(-.178,-.036),(-.106,-.128),(-.032,-.165),(.054,-.179),(.123,-.156),
              (.187,-.089),(.215,-.009),(.14,-.029),(.092,-.008),(.023,-.034),(-.097,-.02)],'AgentGlass'),
            ([(-.062,.056),(.015,.142),(.066,.142),(-.018,.056)],'LuxeGleam'),
            ([(.007,.056),(.094,.14),(.112,.133),(.031,.056)],'AgentGlass'),
        ]:
            shades.panel([lens(x,y,.012) for x,y in row[::s]],color,bone)
        shades.tube([lens(.226,.096,0),(s*.642,3.319,.439),(s*.715,3.273,.222),
                     (s*.681,3.223,.014),(s*.601,3.157,-.134)],
                    [.027,.019,.016,.018,.024],'AgentFrame',bone)
        shades.gem(lens(.228,.091,.012),(.028,.021,.022),'LuxeNickel',bone,6)
    for y,z,rise in [(3.302,.749,.037),(3.376,.718,.01)]:
        shades.tube([(-.145,y,z),(0,y+rise,z+.025),(.145,y,z)],.014,'AgentFrame',bone,6)
    shades.finish()


def rivet(part,side,y,angle,offset,radius,size,color,weight):
    """Sink a short shank into the sleeve and roll a chamfer around its cap."""
    x,z = sin(angle),cos(angle)
    rings = []
    for r,d in [(size,-.033),(size,.005),(size*.71,size*.48)]:
        ring = []
        for i in range(6):
            u,v = r*cos(i*pi/3),r*sin(i*pi/3)
            ring.append(part.vert((side*(offset+(radius+d)*x+u*z),y+v,
                                   (radius+d)*z-u*x),weight))
        rings.append(ring[::side])
    part.join(rings,stripes('LuxeSteel',color))


def chronograph():
    """Keep the bezel rigid as the bracelet opens over a rolled cuff."""
    watch = Part('Chronograph')
    bone = 'SleeveL'
    band,metal,dial = 'ChronoBand','ChronoBezel','ChronoDial'
    watch.loft([(1.608,.137,.134),(1.621,.18,.178),(1.639,.187,.186),
                (1.737,.19,.19),(1.755,.188,.186),(1.768,.15,.147)],
               stripes(band,metal,band,metal,band),bone,-.556,n=16)
    bracelet = len(watch.points)
    # In the watch gesture, this normal points up toward the character
    # with a slight roll so the viewer can also see the time.
    nx,nz = -.488,.873
    def case(x,y,z):
        return (-.556+nx*z+nz*x,1.708+y,nz*z-nx*x)
    rings = []
    for r,d in [(.084,.125),(.108,.177),(.108,.196),(.095,.209),(.083,.209),(.081,.205)]:
        rings.append([watch.vert(case(r*cos(i*pi/8),r*sin(i*pi/8),d),bone)
                      for i in range(16)])
    watch.join(rings,stripes(band,'LuxeSteel',metal,metal,metal),False)
    watch.face(rings[0][::-1],band)
    watch.face(rings[-1],dial)
    for i in range(12):
        a = i*pi/6
        h = .018 if i%3==0 else .009
        watch.panel([case(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),.207)
                     for u,v in [(.077-h,-.005),(.077,-.005),(.077,.005),(.077-h,.005)]],
                    'LuxePoplin' if i%3==0 else metal,bone)
    for x,y,z,c in [(-.041,.022,.209,metal),(.039,.042,.212,'LuxePoplin'),(.019,-.059,.215,'AgentSilk')]:
        r = .056 if c=='AgentSilk' else .142
        watch.panel([case(u*x-v*y,u*y+v*x,z) for u,v in [(-.21,-r),(1,-r*.42),(1,r*.42),(-.21,r)]],c,bone)
    watch.gem(case(0,0,.215),(.011,.011,.011),metal,bone,6)
    watch.gem(case(.111,0,.185),(.016,.017,.017),metal,bone,6)
    obj = watch.finish()
    obj.shape_key_add(name='Basis')
    key = obj.shape_key_add(name='Cuffed',from_mix=False)
    for i,v in enumerate(key.data):
        if i<bracelet:
            gain = 1.27+.102*(v.co.z-1.611)/.18
            v.co.x = -.556+(v.co.x+.556)*gain
            v.co.y *= gain
        else:
            v.co.x += .057*nx
            v.co.y -= .057*nz


def agent():
    wool, hem, edge = 'AgentWool','AgentShadow','AgentEdge'
    white, grey = 'LuxePoplin','LuxeShade'
    blazer = shell('Agent',[
        (1.447,.633,.452),(1.482,.627,.454),(1.571,.575,.445),(1.68,.56,.431),
        (1.761,.578,.441),(1.85,.584,.448),(1.988,.594,.45),(2.102,.596,.456),
        (2.219,.62,.45),(2.316,.627,.438),(2.412,.602,.398),(2.501,.488,.353),
        (2.543,.379,.313),(2.594,.281,.274)],
        lambda j,i:hem if j==0 or i in (8,15) and j<=3 else wool,
        lambda y,a:max(0,1-(y-1.447)/.19)*(.068*max(0,cos(a))**32+.051*max(0,-cos(a))**31))
    front, back = Facing(blazer), Facing(blazer,True)
    front.row([(-.043,1.987,.021,.04,1.987,.021),(-.124,2.184,.02,.124,2.184,.02),
               (-.172,2.329,.018,.172,2.329,.018),(-.212,2.448,.023,.212,2.448,.023),
               (-.234,2.531,.025,.234,2.531,.025),(-.22,2.568,.021,.22,2.568,.021)],
              [grey,white,white,grey],fold=.008)
    # Woven tie, hexagonal Windsor knot and a small brushed tie bar.
    front.row([(-.01,2.012,.045,.009,2.012,.045),(-.071,2.074,.042,.071,2.074,.042),
               (-.042,2.342,.052,.042,2.342,.052),(-.04,2.424,.055,.04,2.424,.055)],
              ['AgentTie','AgentTie','AgentSilk','AgentTie'],fold=.012)
    front.row([(-.047,2.386,.079,.047,2.386,.079),(-.079,2.475,.084,.079,2.475,.084),
               (-.05,2.503,.076,.05,2.503,.076)],'AgentTie',fold=.015)
    front.row([(-.061,2.198,.081,.079,2.208,.081),(-.061,2.223,.083,.079,2.233,.083)],'LuxeNickel')
    for s,k in sides:
        # A longer, crossing double-breasted front and a notched step
        # lapel distinguish this cut from the short dinner jacket.
        front.row([(.001,1.97,.044,.04,1.94,.048),(.069,2.149,.045,.186,2.074,.045),
                   (.128,2.306,.046,.362,2.272,.051),(.138,2.339,.048,.419,2.386,.037),
                   (.17,2.408,.045,.318,2.386,.056)],
                  [edge,wool,wool,hem],s,.019)
        front.row([(.13,2.363,.066,.329,2.382,.079),(.208,2.529,.039,.398,2.479,.048),
                   (.243,2.541,.037,.353,2.523,.033)],
                  [hem,wool,wool,edge],s,.019)
        front.row([(.12,2.335,.063,.133,2.338,.065),(.031,2.478,.073,.194,2.481,.064),
                   (.097,2.567,.046,.216,2.543,.058)],white,s,.008)
        for y in (1.595,1.781,1.968):
            front.stud(s*.109,y,.03,'LuxeNickel',.051,hem)
        back.cord([(s*.297,1.483),(s*.294,1.705),(s*.277,1.929),(s*.344,2.292),
                   (s*.382,2.421)],.005,hem,.012,False)
    front.cord([(-.145,1.505),(-.143,1.59),(-.143,1.873),(-.139,1.961),
                (-.019,2.029)],.007,hem,.019)
    front.row([(.294,2.159,.05,.472,2.171,.05),(.294,2.192,.052,.472,2.204,.052)],hem)
    front.row([(.33,2.189,.031,.437,2.196,.031),(.388,2.247,.037,.401,2.242,.037)],white)
    front.stud(-.28,2.329,.028,'LuxeGold',.083,hem,6)
    blazer.loft([(2.443,.316,.291),(2.531,.322,.287),(2.613,.296,.278)],white,CHEST,n=16)
    round_threads(upper(blazer),white,grey,hem,edge,'AgentTie','AgentSilk')

    arms = Part('AgentArms')
    for s,k in sides:
        long_sleeve(arms,s,k,[
            (1.448,.147),(1.503,.166),(1.532,.185),(1.611,.187),
            (1.712,.204),(1.831,.2),(1.932,.197),(2.021,.209),(2.103,.218),
            (2.184,.224),(2.327,.237),(2.454,.242),(2.518,.149)],
            lambda j,i:(white,hem,wool)[min(j,2)])
        for y,r,t in [(1.579,.184,0),(1.632,.187,.041),(1.685,.198,.16)]:
            rivet(arms,s,y,1.26,.556,r,.019,'LuxeNickel',{'Sleeve'+k:1-t,'Elbow'+k:t})
        rivet(arms,s,1.474,1.26,.556,.157,.019,'LuxeGold','Sleeve'+k)
    fitted(arms,.69)
    aviators()
    chronograph()


def cable():
    wool, braid, trim = 'CableYarn','CableRib','CableTrim'
    knit = shell('Cable',[
        (1.534,.563,.419),(1.571,.572,.422),(1.599,.575,.427),(1.652,.578,.431),
        (1.689,.586,.436),(1.735,.601,.451),(1.931,.602,.444),(2.128,.614,.454),
        (2.274,.621,.44),(2.387,.601,.397),(2.48,.501,.344),
        (2.538,.398,.328),(2.582,.28,.284)],
        lambda j,i: trim if j in (0,2) else braid if j in (1,3) else wool)
    front, back = Facing(knit), Facing(knit,True)
    # Two raised strands alternate over and under, with a narrow purl
    # channel between adjacent cables. The locked ribs follow Gather.
    for panel in (front,back):
        for s in (-1,1):
            for x,high in [(.172,2.457),(.374,2.373)]:
                for strand in (-1,1):
                    path = [(s*(x+.035*strand*sin(j*pi/4)),1.718+(high-1.718)*j/32)
                            for j in range(33)]
                    panel.cord(path,.022,braid,lambda u:.024+.012*strand*cos(u*pi*8))
            for x in (.069,.263,.291,.445):
                panel.cord([(s*x,1.717),(s*x,2.377)],.009,braid)
        for i in range(-10,11):
            x = i*.043
            panel.cord([(x,1.603),(x,1.653)],.008,wool,.01,False)
    # Knitted standing collar with a small open placket.
    knit.loft([(2.433,.348,.337),(2.485,.366,.339),(2.526,.365,.346),
               (2.559,.352,.34),(2.616,.342,.325),(2.63,.32,.298)],
              stripes(wool,trim,braid,wool,trim),CHEST,n=20)
    front.row([(-.035,2.046,.034,.035,2.046,.034),(-.032,2.298,.047,.032,2.298,.047),
               (-.045,2.422,.043,.045,2.422,.043),(-.112,2.565,.063,.112,2.565,.063)],
              [braid,trim,trim,braid],fold=.011)
    front.cord([(0,2.058),(0,2.352)],.008,'LuxeGold',.065)
    front.row([(-.035,2.233,.078,.034,2.233,.078),(-.028,2.338,.074,.028,2.338,.074)],
              'LuxeSaddle')
    front.stud(0,2.346,.028,'LuxeGold',.088,'LuxeLeather')
    round_threads(upper(knit),braid,trim)
    sleeves = Part('CableArms')
    for s,k in sides:
        long_sleeve(sleeves,s,k,[
            (1.45,.155),(1.496,.179),(1.531,.181),(1.606,.184),(1.711,.245),
            (1.831,.253),(1.932,.233),(2.029,.237),(2.102,.248),(2.202,.254),
            (2.318,.267),(2.438,.254),(2.525,.151)],
            lambda j,i: (trim,braid,trim,braid)[j] if j<4 else braid if i in (2,3,8,9) else wool)
    fitted(sleeves,.47)


def rocker():
    hide, red, edge = 'MetalHide','MetalBolt','MetalEdge'
    steel, nickel, studs = 'LuxeSteel','LuxeNickel','LuxeSilver'
    leather = shell('Rocker',[
        (1.55,.58,.438),(1.58,.583,.439),(1.676,.575,.435),(1.706,.569,.431),
        (1.769,.577,.426),(1.945,.58,.444),(2.088,.596,.449),(2.199,.615,.449),
        (2.31,.629,.438),(2.416,.603,.417),(2.503,.494,.359),(2.553,.371,.305),
        (2.586,.287,.271)],
        lambda j,i:edge if j in (0,2) or i in (6,17) else hide)
    front, back = Facing(leather),Facing(leather,True)
    # Split lapels, with an off-axis zip. Its teeth follow the same
    # projected curve as the tape, rather than a floating diagonal line.
    front.row([(-.151,1.67,.019,-.098,1.67,.019),(-.012,1.949,.024,.038,1.949,.024),
               (.081,2.14,.033,.128,2.14,.033),(.206,2.371,.034,.252,2.371,.034)],
              [steel,nickel,studs,steel])
    for i in range(13):
        x,y = -.126+.025*i,1.696+.049*i
        front.cord([(x-.023,y+.011),(x+.017,y-.01)],.005,steel,.047,False)
    front.row([(.095,2.008,.051,.157,2.024,.051),(.081,2.15,.048,.118,2.158,.048)],
              studs)
    front.row([(-.002,1.978,.036,.012,1.978,.04),(-.16,2.243,.039,.127,2.243,.038),
               (-.22,2.407,.032,.205,2.407,.039),(-.241,2.545,.033,.224,2.545,.039)],
              'LuxeRubber')
    front.patch([(-.07,2.335),(.031,2.354),(-.015,2.26),(.057,2.26),
                 (-.059,2.121),(-.021,2.222),(-.107,2.223)],red,.061,(-.038,2.24))
    for s,k in sides:
        # Snap-down points, shouldered yoke, welt zipper and belt loops.
        front.row([(.017,1.984,.055,.089,2.02,.067),(.104,2.219,.062,.359,2.247,.047),
                   (.157,2.336,.047,.386,2.335,.053),(.227,2.487,.056,.246,2.467,.042)],
                  [nickel,edge,edge,steel],s,.021)
        front.row([(.183,2.376,.071,.427,2.316,.064),(.211,2.438,.067,.406,2.43,.045),
                   (.286,2.545,.056,.341,2.542,.042)],[hide,hide,edge,edge],s,.022)
        front.stud(s*.276,2.295,.032,studs,.098,steel)
        front.stud(s*.374,2.369,.019,studs,.095,steel)
        front.cord([(s*.246,1.766),(s*.455,2.061)],.033,edge,.024)
        front.cord([(s*.242,1.773),(s*.453,2.062)],.011,nickel,.038)
        front.row([(.406,1.913,.049,.454,1.924,.047),(.422,2.043,.044,.46,2.047,.042)],
                  nickel,s)
        for x in (.141,.371):
            front.row([(x-.038,1.551,.032,x+.038,1.551,.032),
                       (x-.036,1.713,.033,x+.036,1.713,.033)],edge,s)
            front.stud(s*x,1.674,.015,studs,.05,steel)
    front.row([(-.096,1.578,.037,.103,1.578,.037),(-.096,1.68,.041,.103,1.68,.041)],nickel)
    front.row([(-.064,1.599,.052,.071,1.599,.052),(-.064,1.661,.055,.071,1.661,.055)],hide)
    front.cord([(-.075,1.628),(.02,1.628)],.007,studs,.07)
    # Cut leather motif, a broken wing on either side of the lightning.
    for s in (-1,1):
        for j in range(3):
            x=.457-.064*j
            y=2.285-.108*j
            back.row([(.106,y-.142,.022,x-.09,y-.076,.022),
                      (.139,y-.077,.023,x,y+.05,.023)],['LuxeCanvas',nickel,'LuxeCanvas',nickel],s)
        back.cord([(s*.449,2.403),(s*.21,2.348),(s*.019,2.334)],.018,edge,.018)
    back.patch([(-.063,2.335),(.093,2.335),(.005,2.126),(-.149,2.096)],
               red,.036)
    back.patch([(-.019,2.167),(.135,2.167),(-.084,1.824)],red,.037)
    leather.loft([(2.459,.314,.298),(2.516,.37,.31),(2.607,.398,.333),
                  (2.636,.383,.315)],stripes(hide,hide,edge),CHEST,n=16)
    round_threads(upper(leather),edge,steel,nickel)
    arms = Part('RockerArms')
    for s,k in sides:
        long_sleeve(arms,s,k,[
            (1.45,.156),(1.502,.164),(1.521,.178),(1.583,.178),
            (1.694,.216),(1.812,.218),(1.932,.208),(2.039,.212),(2.109,.219),
            (2.214,.238),(2.317,.255),(2.45,.247),(2.527,.164)],
            lambda j,i:nickel if j==1 else edge if j in (0,8,10) else hide)
        for y,r,t in [(2.26,.245,0),(2.33,.252,.017),(2.405,.245,.113)]:
            weight = {'Arm'+k:1-t,CHEST:t}
            for i in range(3):
                rivet(arms,s,y,.909+i*.556,.556-.15*t,r,.032,studs,weight)
        arms.tube([(s*.727,1.556,.042),(s*.746,1.632,.054),(s*.756,1.706,.068)],
                  .014,nickel,'Sleeve'+k,5)
    fitted(arms,.65)


def tropical(panel,x,y,size,angle):
    """Five petal hibiscus, a saffron centre and a pair of pointed leaves."""
    for a in (angle-.44, angle+.78):
        def leaf(u,v):
            return (x+size*(u*cos(a)-v*sin(a)),y+size*(u*sin(a)+v*cos(a)))
        panel.patch([leaf(*p) for p in [(.37,0),(1.16,-.324),(1.76,0),(1.236,.238),(.63,.203)]],
                    'AlohaLeaf',.012)
    for j in range(5):
        a = angle+j*2*pi/5
        points = []
        for u,v in [(0,0),(.49,-.327),(.867,-.322),(1.04,-.071),
                    (.934,.245),(.623,.39),(.293,.292)]:
            points.append((x+size*(u*cos(a)-v*sin(a)),y+size*(u*sin(a)+v*cos(a))))
        panel.patch(points,'AlohaBloom',.021)
    panel.patch([(x+size*.292*cos(i*pi/4),y+size*.292*sin(i*pi/4))
                 for i in range(8)],'AlohaSun',.03)


def aloha():
    linen, ivory, leaf = 'AlohaLinen','AlohaTank','AlohaLeaf'
    shirt = shell('Aloha',[
        (1.436,.663,.476),(1.478,.655,.464),(1.617,.596,.45),(1.808,.575,.431),
        (2.007,.581,.434),(2.249,.6,.429),(2.379,.594,.402),(2.49,.483,.352),
        (2.554,.367,.326),(2.595,.282,.282)],
        lambda j,i:leaf if j==0 else linen,
        lambda y,a:max(0,1-(y-1.436)/.196)*(.065*abs(sin(a))**10+.073*max(0,cos(a))**36))
    front,back = Facing(shirt),Facing(shirt,True)
    # An unbuttoned camp collar rolls away from the cotton tank.
    front.row([(-.018,2.055,.025,.018,2.055,.025),(-.081,2.247,.021,.081,2.247,.021),
               (-.181,2.432,.027,.181,2.432,.027),(-.238,2.552,.03,.238,2.552,.03)],
              [ivory,ivory,ivory,ivory],fold=.007)
    front.row([(-.036,1.513,.019,.032,1.513,.02),(-.038,1.813,.019,.036,1.813,.021),
               (-.035,2.126,.04,.034,2.126,.04)],[leaf,linen,linen,leaf])
    for y in (1.59,1.748,1.906,2.066):
        front.stud(.003,y,.023,'LuxeThread',.052,'LuxeSaddle')
    for s in (-1,1):
        front.row([(.021,2.067,.041,.038,2.083,.041),(.063,2.214,.042,.212,2.284,.049),
                   (.119,2.335,.04,.322,2.31,.056),(.169,2.473,.042,.281,2.477,.051)],
                  [leaf,linen,linen,leaf],s,.018)
        front.row([(.239,2.257,.082,.258,2.261,.084),(.169,2.443,.061,.398,2.45,.059),
                   (.219,2.573,.04,.288,2.558,.051)],[leaf,linen,linen,leaf],s,.016)
    shirt.loft([(2.485,.332,.31),(2.565,.348,.31),(2.597,.324,.293)],
               stripes(linen,leaf),CHEST,n=16)
    for item in [(-.274,1.702,.149,.74),(.161,1.604,.075,.216),(.351,1.838,.132,1.21),
                 (.16,2.044,.089,-.446),(-.174,1.991,.073,1.56),(-.368,2.201,.103,2.64),
                 (.43,2.129,.068,1.351)]:
        tropical(front,*item)
    for item in [(-.274,1.654,.111,1.04),(.069,1.796,.143,1.89),(.317,1.624,.094,.1),
                 (.344,2.089,.141,2.14),(-.315,2.014,.133,.56),(.029,2.246,.092,.03),
                 (-.264,2.383,.086,2.72)]:
        tropical(back,*item)
    round_threads(upper(shirt),leaf,'AlohaBloom','AlohaSun',ivory,'LuxeSaddle')
    sleeves = Part('AlohaArms')
    for s,k in sides:
        arm = 'Arm'+k
        weight = [arm,arm,arm,arm,arm,{arm:.96,CHEST:.04},
                  {arm:.73,CHEST:.27},{arm:.39,CHEST:.61},{arm:.21,CHEST:.79}]
        sleeves.loft([(1.996,.222,.227),(2.019,.251,.254),(2.052,.253,.255),
                      (2.079,.246,.248),(2.233,.257,.258),(2.32,.259,.26),
                      (2.414,.247,.25,0,-s*.024),(2.493,.19,.191,0,-s*.092),
                      (2.537,.093,.092,0,-s*.11)],
                     lambda j,i:leaf if j==1 else linen,lambda j:weight[j],s*.556,n=12)
    for back in (False,True):
        panel = Facing(sleeves,back)
        tropical(panel,.571,2.244,.104,.75)
        tropical(panel,-.596,2.221,.105,2.104)
    round_threads(fitted(sleeves,.61),leaf,'AlohaBloom','AlohaSun')
