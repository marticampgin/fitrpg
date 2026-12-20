"""Sea turtle. Angular beak, spotted temples and a tiled, domed carapace."""
from eyes import clip, expression_keys, jaw, marking, skull_half, sockets

for pigment,tone in {
        'TurtleLagoon':'28584c','TurtlePine':'193c38','TurtleOlive':'518160',
        'TurtleSage':'80ac6c','TurtleLime':'abc971','TurtleGold':'f2cf85',
        'TurtleOchre':'c88038','TurtleIvory':'ffebbc','TurtleAmber':'b45120',
        'TurtleCopper':'b35836','TurtleCedar':'60392d','TurtleOak':'995128',
        'TurtleSpruce':'25504a','TurtleOcean':'407763','TurtleFern':'679054',
        'TurtleTeal':'32796a','TurtleGlow':'f5b248'}.items():
    fabric(pigment,tone,.39 if pigment=='TurtleAmber' else .69)

eyes=sockets(Part,keyed_part,'Turtle',mask='TurtleOlive',brow='TurtlePine',
             iris='TurtleAmber',accent='TurtleGlow',limbus='TurtlePine',
             rim='TurtleLagoon',lid='TurtleOlive',lower='TurtleSage',
             color=(.093,.103),pupil=(.073,.089),top=.127,bottom=.103,
             width=.176,mid=3.208,neutral=.078,drop=.086,
             pitch=.009,lidWidth=.023,gaze=.016,
             bridge=['TurtleSage','TurtleSage','TurtleLime','TurtleSage',
                     'TurtleOlive','TurtleOlive','TurtleOlive','TurtleSage'],
             points=[(.148,3.376,.606),(.216,3.431,.574),(.318,3.456,.534),
                     (.424,3.441,.45),(.478,3.398,.394),(.407,3.411,.468),
                     (.329,3.416,.535),(.226,3.404,.582)])

head=Part('Turtle')
outline=[
    [(0,2.658,.277),(.138,2.665,.242),(.252,2.682,.157),(.303,2.689,.038),(.289,2.696,-.109),(.232,2.726,-.242),(.129,2.737,-.303),(0,2.738,-.346)],
    [(0,2.728,.55),(.198,2.75,.508),(.401,2.796,.362),(.533,2.835,.136),(.563,2.84,-.121),(.438,2.826,-.346),(.24,2.861,-.478),(0,2.877,-.526)],
    [(0,3.019,.769),(.202,3.027,.69),(.409,3.009,.524),(.633,2.997,.236),(.702,2.995,-.092),(.563,3.006,-.367),(.334,3.015,-.521),(0,3.033,-.614)],
    [(0,3.137,.714),(.124,3.066,.667),(.407,3.056,.531),(.665,3.1,.254),(.702,3.098,-.109),(.59,3.128,-.376),(.325,3.136,-.568),(0,3.139,-.636)],
    [(0,3.246,.619),(.087,3.227,.63),(.359,3.213,.539),(.667,3.233,.294),(.678,3.224,-.126),(.565,3.236,-.38),(.311,3.243,-.545),(0,3.272,-.612)],
    [(0,3.393,.578),(.154,3.408,.562),(.391,3.442,.471),(.594,3.337,.27),(.624,3.376,-.101),(.516,3.406,-.356),(.288,3.438,-.482),(0,3.439,-.563)],
    [(0,3.601,.433),(.174,3.586,.443),(.376,3.551,.355),(.525,3.521,.18),(.537,3.53,-.075),(.426,3.563,-.302),(.237,3.591,-.419),(0,3.592,-.472)],
    [(0,3.734,.159),(.106,3.733,.132),(.18,3.723,.069),(.227,3.711,.014),(.217,3.714,-.113),(.163,3.719,-.191),(.081,3.721,-.239),(0,3.728,-.258)]]
surface=[
    ['Gold','Gold','Gold','Gold','Gold','Olive','Lagoon'],
    ['Ivory','Ivory','Gold','Gold','Sage','Olive','Lagoon'],
    ['Gold','Lime','Sage','Lime','Sage','Sage','Olive'],
    ['Sage','Sage','Olive','Olive','Olive','Olive','Lagoon'],
    ['Olive','Sage','Olive','Olive','Olive','Lagoon','Lagoon'],
    ['Olive','Olive','Sage','Olive','Olive','Olive','Olive'],
    ['Olive','Olive','Olive','Olive','Olive','Lagoon','Lagoon']]

facets=[]
for s,k in sides:
    rows=skull_half(head,s,outline,surface,facets)
    eyes(head,s,k,rows)

# Clip each scale at the facet boundaries. A single flat mark would cut
# through the ridges of the crown and cheek as the camera turns.
def spot(anchor,normal,u,v,paint,n=7):
    border=[V(anchor)+V(u)*cos(i*2*pi/n)+V(v)*sin(i*2*pi/n) for i in range(n)]
    marking(head,facets,normal,border,'Turtle'+paint)

for s,k in sides:
    for y,z,width,height,paint in [
            (3.194,.266,.052,.044,'Gold'),(3.233,.121,.071,.074,'Lagoon'),
            (3.186,-.014,.042,.037,'Lime'),(3.325,-.026,.073,.069,'Lagoon'),
            (3.25,-.159,.075,.057,'Lagoon'),(3.165,-.225,.041,.039,'Sage'),
            (3.158,.183,.026,.023,'Ivory'),(3.299,.26,.036,.034,'Lime')]:
        spot((s*.624,y,z),(s,0,0),(0,0,-width*s),(0,height,0),paint)
    spot((s*.094,3.056,.73),(0,0,1),(.021,.004*s,0),(0,.012,0),'Pine')
    for x,z,w,h in [(.227,.187,.134,.127),(.211,-.108,.118,.121),
                    (.387,-.233,.097,.083),(.427,.064,.094,.084),(.358,.281,.067,.053)]:
        spot((x*s,3.56,z),(0,1,0),(w,0,0),(0,0,-h),'Lagoon')
spot((0,3.55,.006),(0,1,0),(.098,0,0),(0,0,-.155),'Lagoon',6)
spot((0,3.59,.316),(0,1,0),(.099,0,0),(0,0,-.11),'Sage',6)

expression_keys(head,chin=.051,cheek=.026,width=.42)


def smile(Open=0,Smirk=0,Purse=0):
    part=Part('TurtleSmile')
    def beak(t,a,depth=0):
        u=abs(t)
        x=t*(.291+.018*Smirk-.071*Purse)
        point=max(0,1-u*2.88)
        arc=(1-t*t)**1.39
        y=2.916-.032*point+.012*Open
        y+=(.058+.021*Smirk)*u*u*(1 if t<0 else .69)
        y-=a*(.025+.109*Open-.011*Purse)*arc
        z=.753+.041*point-.454*abs(x)-.019*Purse+depth
        z-=a*arc*(.018+.099*Open)
        return V((x,y,z))
    jaw(part,outline,beak,'TurtleGold','Lip','TurtleIvory','TurtleIvory')
    for i in range(-4,4):
        a=i/10
        b=(i+1)/10
        def tongue(t,a):
            return beak(t,a,-.006+.012*Open)
        part.panel([tongue(a,.951),tongue(b,.951),tongue(b,.576+2.34*b*b),
                    tongue(a,.576+2.34*a*a)],'Tongue',sk)
    return part


keyed_part(smile,['Open','Smirk','Purse'])

# Rolled amber rim. The undercut returns to the back so the edge is
# properly supported in profile on both narrow and broad silhouettes.
shell=Part('TurtleShell')
def dome(x,y,depth):
    return (.73*x,1.951+.702*y,-depth+.04*y)

sections=24
angles=[(i+.5)*pi*2/sections for i in range(sections)]
rim=[]
for r,depth in [(.21,.126),(.66,.244),(.92,.362),(.972,.397),(1,.457),
                (1,.52),(.968,.562),(.917,.587),(.868,.576)]:
    rim.append([shell.vert(dome(r*cos(a),r*sin(a),depth),ch) for a in angles[::-1]])
rim_colors=['Oak','Oak','Copper','Gold','Ivory','Ochre','Oak','Pine']
shell.join(rim,lambda j,i:'Turtle'+('Gold' if j==4 and i%3==0 else rim_colors[j]),
           close=False,facets=True)
shell.face(rim[0][::-1],'TurtleCedar')

# Thirteen scutes radiate out from the vertebral row. Clip each cell by
# the shared perpendicular bisectors so every border meets exactly.
cells=[(0,-.706),(0,-.371),(0,.034),(0,.441),(0,.741)]
for s in (-1,1):
    cells.extend([(s*.375,-.572),(s*.539,-.195),(s*.532,.234),(s*.351,.605)])
for index,(x,y) in enumerate(cells):
    poly=[V((.868*cos(a),.868*sin(a))) for a in angles[::-1]]
    for u,v in cells:
        if x==u and y==v:
            continue
        direction=V((u-x,v-y))
        half=(u*u+v*v-x*x-y*y)*.5
        poly=clip(poly,direction,half)
    centre=sum(poly,V((0,0)))/len(poly)
    tile=[]
    for r,lift in [(1,0),(.926,.019),(.833,.048),(.645,.058),(.533,.052),(.23,.067)]:
        row=[]
        for p in poly:
            a,b=centre.lerp(p,r)
            depth=.99-.548*(a*a+b*b)+lift
            row.append(shell.vert(dome(a,b,depth),ch))
        tile.append(row)
    edge_color='TurtleFern' if index<5 else 'TurtleOcean'
    core='TurtleTeal' if index<5 else 'TurtleSpruce'
    pigments=['TurtlePine',edge_color,core,'TurtleLagoon',core]
    shell.join(tile,lambda j,i:pigments[j],close=False,facets=True)
    shell.face(tile[-1],core)
shell.finish()

# A compact, tapered tail emerges beneath the shell's lower return.
tail=Part('TurtleTail')
tail.tube([(0,1.551,-.247),(-.058,1.403,-.393),(-.131,1.344,-.555),
           (-.214,1.264,-.749),(-.283,1.231,-.854),(-.382,1.255,-.955)],
          [.079,.116,.113,.083,.051,.009],
          lambda j,i:'TurtleGold' if i in (0,1,9) else 'TurtleOlive' if j<3 else 'TurtleSage',
          'Tail',10)
tail.finish()
