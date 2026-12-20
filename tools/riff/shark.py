"""Reef shark. Build through atelier.py on the street skeleton."""
from eyes import expression_keys, jaw, marking, skull_half, sockets

for pigment,tone in {
        'SharkAbyss':'253853','SharkHull':'365474','SharkReef':'426b93',
        'SharkSurf':'5689ae','SharkBlue':'83bfd3','SharkFoam':'e2efef',
        'SharkMist':'b5d5da','SharkInk':'141a30','SharkSun':'e2782c',
        'SharkFlash':'ffd476','SharkGum':'391d33','SharkCoral':'f47b70',
        'SharkIvory':'fff7df'}.items():
    fabric(pigment,tone,.31 if pigment=='SharkSun' else .65)

eyes=sockets(Part,keyed_part,'Shark',mask='SharkReef',rim='SharkHull',
             white='SharkFoam',iris='SharkSun',accent='SharkFlash',limbus='SharkInk',
             brow='SharkAbyss',width=.181,mid=3.228,pitch=.045,neutral=.057,
             drop=.083,color=(.088,.094),pupil=(.063,.078),xbias=.007,gaze=.016,
             bridge=['SharkSurf','SharkSurf','SharkSurf','SharkReef',
                     'SharkReef','SharkReef','SharkHull','SharkReef'],
             points=[(.126,3.349,.635),(.215,3.404,.59),(.363,3.464,.508),
                     (.514,3.451,.376),(.371,3.422,.531),(.228,3.365,.602)])

# The blunt rostrum carries the two nares. The first pair of front panels
# between loops 1 and 2 stays open to receive the articulated jaw.
head=Part('Shark')
outline=[
    [(0,2.657,.303),(.155,2.667,.266),(.267,2.689,.165),(.34,2.704,.022),(.293,2.717,-.153),(.247,2.722,-.243),(.128,2.731,-.303),(0,2.742,-.329)],
    [(0,2.735,.597),(.222,2.752,.548),(.442,2.791,.412),(.554,2.852,.178),(.529,2.867,-.159),(.446,2.877,-.348),(.246,2.878,-.489),(0,2.876,-.521)],
    [(0,3.022,.847),(.222,3.024,.786),(.446,3.014,.621),(.672,3.007,.267),(.703,3.015,-.117),(.556,3.073,-.372),(.329,3.077,-.533),(0,3.074,-.615)],
    [(0,3.157,.766),(.101,3.109,.721),(.409,3.079,.551),(.699,3.112,.241),(.71,3.127,-.122),(.587,3.145,-.393),(.339,3.181,-.547),(0,3.18,-.611)],
    [(0,3.277,.633),(.093,3.253,.642),(.37,3.244,.525),(.674,3.246,.239),(.688,3.275,-.097),(.531,3.291,-.411),(.299,3.297,-.534),(0,3.309,-.597)],
    [(0,3.447,.569),(.151,3.422,.572),(.384,3.488,.46),(.604,3.384,.261),(.615,3.392,-.084),(.501,3.437,-.36),(.285,3.464,-.485),(0,3.468,-.554)],
    [(0,3.603,.446),(.184,3.609,.434),(.357,3.578,.353),(.509,3.541,.183),(.52,3.552,-.081),(.411,3.574,-.303),(.234,3.602,-.401),(0,3.622,-.452)],
    [(0,3.763,.137),(.078,3.762,.113),(.138,3.76,.051),(.195,3.744,-.02),(.201,3.738,-.111),(.136,3.749,-.197),(.073,3.755,-.224),(0,3.765,-.234)]]
patterns=[
    ['Foam','Foam','Mist','Mist','Mist','Mist','Hull'],
    ['Foam','Foam','Foam','Foam','Mist','Hull','Hull'],
    ['Surf','Surf','Surf','Surf','Reef','Reef','Hull'],
    ['Surf','Reef','Reef','Reef','Reef','Hull','Hull'],
    ['Reef','Reef','Reef','Reef','Reef','Reef','Hull'],
    ['Reef','Reef','Reef','Reef','Hull','Hull','Hull'],
    ['Reef','Reef','Reef','Hull','Hull','Hull','Hull']]
facets=[]
for s,k in sides:
    rows=skull_half(head,s,outline,patterns,facets)
    eyes(head,s,k,rows)

# Project each gill rib along the side facets. Its bright lip and deep
# crease follow the same cheek vertices in every expression.
for s,k in sides:
    for i in range(3):
        contour=[]
        for u,w in [(0,.001),(.28,.019),(.61,.021),(.86,.011),(1,.001)]:
            y=3.245-.028*i-u*(.259-.022*i)
            z=.144-.096*i+.056*sin(pi*u)-.062*u
            contour.append([(.66*s,y,z+dz) for dz in [w,-.39*w,-w,-w*1.52]])
        for a,b in zip(contour,contour[1:]):
            for j,col in enumerate(('SharkAbyss','SharkInk','SharkBlue')):
                marking(head,facets,(s,0,0),[a[j],a[j+1],b[j+1],b[j]],col)
    hollow=[]
    for i in range(10):
        a=i*pi/5
        x=s*(.157+.038*cos(a))
        y=3.063+.009*cos(a)+.012*sin(a)
        hollow.append((x,y,.74))
    marking(head,facets,(0,0,1),hollow,'SharkAbyss')

# The thin, swept fins at the rear of the cheek follow ear gestures.
for s,k in sides:
    wing=[(.561,3.151,-.053),(.687,3.026,-.099),(.866,2.964,-.281),
          (.947,2.965,-.423),(.858,3.026,-.342),(.739,3.201,-.172),(.573,3.272,-.082)]
    rings=[]
    for scale,depth in [(.14,-.121),(.91,-.064),(1,-.027),(.83,.006),(.17,.032)]:
        rings.append([head.vert((s*(.687+(x-.687)*scale),3.124+(y-3.124)*scale,
                                 -.136+(z+.136)*scale+depth),'Ear'+k) for x,y,z in wing[::s]])
    head.join(rings,lambda j,i:['SharkHull','SharkAbyss','SharkSurf','SharkReef'][j],facets=True)

# Deform the outside of the jaw without unseating the two seams shared
# with the smile. The jaw skin itself is part of the Open / Smirk keys.
expression_keys(head,chin=.077,cheek=.028,width=.46)


def smile(Open=0,Smirk=0,Purse=0):
    part=Part('SharkSmile')

    def lip(t,a,depth=0):
        u=abs(t)
        arch=max(0,1-u*u)
        w=t*(.377-.076*Purse+.017*Smirk)
        rise=(.053 if t<0 else .021)+(.025 if t<0 else .015)*Smirk
        y=2.928+rise*u*u+.009*Open-.022*Purse
        y-=a*(.084+.122*Open-.051*Purse)*arch**1.26
        z=.826-1.026*w*w-.089*abs(w)+depth-.021*Purse
        z-=a*(.069+.096*Open-.032*Purse)*arch**1.26
        return V((w,y,z))

    jaw(part,outline,lip,'SharkFoam','SharkGum','SharkFoam','SharkFoam',steps=8)
    for i in range(-3,4):
        t=i*.249
        tip=.63-.042*abs(i)-.23*Open
        part.panel([lip(t-.122,.026,.008),lip(t-.023,tip,.008),
                    lip(t+.018,tip-.012,.008),lip(t+.122,.026,.008)],'SharkIvory',sk)
    for i in range(-3,3):
        t=(i+.5)*.249
        part.panel([lip(t-.085,.94,.01),lip(t+.085,.94,.01),
                    lip(t,.64+.145*Open,.011)],'SharkIvory',sk)
    for i in range(-3,3):
        def tongue(t,a):
            return lip(t,a,-.016+.023*Open)
        l=i*.144
        r=l+.144
        part.panel([tongue(l,.98),tongue(r,.98),tongue(r,.63+1.62*r*r),
                    tongue(l,.63+1.62*l*l)],'SharkCoral',sk)
    return part


keyed_part(smile,['Open','Smirk','Purse'])

# A raked, black-tipped dorsal. Kept separate for fitted headwear.
crest=Part('SharkCrest')
crest.loft([(3.534,.23,.356,-.092), (3.715,.196,.284,-.11,.008),
            (3.915,.125,.177,-.156,-.023), (4.063,.076,.101,-.247,-.079),
            (4.127,.045,.068,-.315,-.123), (4.174,.014,.024,-.379,-.177)],
           lambda j,i:'SharkAbyss' if j>=3 else ('SharkSurf' if i in [0,9] else
                        'SharkHull' if i in [3,4,5,6] else 'SharkReef'),sk,n=10)
crest.finish()

# The caudal peduncle flexes from the hip. The longer upper lobe carries
# the Tip bone while the shorter lower lobe follows Curl, preserving the fork.
tail=Part('SharkTail')
tail.tube([(0,1.53,-.213),(-.142,1.419,-.468),(-.388,1.329,-.651),
           (-.698,1.189,-.694),(-.991,1.166,-.681),(-1.208,1.242,-.63),(-1.314,1.32,-.597)],
          [.124,.194,.226,.221,.173,.144,.115],
          lambda j,i:'SharkFoam' if i in (5,6,7,8,9) else 'SharkReef' if i in (1,2,3) else 'SharkSurf',
          lambda j:['Tail','Tail',{'Tail':.91,'Curl':.09},{'Tail':.56,'Curl':.44},
                    {'Tail':.17,'Curl':.83},'Curl','Curl'][j],10,.92)
for upper,profile in [
    (True,[(-1.213,1.231,-.64,.133,.119,0),(-1.294,1.36,-.603,.182,.103,.08),
           (-1.395,1.539,-.554,.176,.09,.41),(-1.509,1.762,-.505,.156,.064,.79),
           (-1.582,1.938,-.455,.105,.046,1),(-1.787,2.144,-.403,.014,.018,1)]),
    (False,[(-1.722,.856,-.524,.012,.014,0),(-1.557,.979,-.549,.136,.049,0),
            (-1.423,1.122,-.571,.155,.073,0),(-1.322,1.259,-.608,.149,.106,0),
            (-1.256,1.359,-.615,.127,.097,.04)])]:
    tail.loft([(y,w,d,z,x) for x,y,z,w,d,a in profile],
              lambda j,i:'SharkAbyss' if (j==4 if upper else j==0) else
                ('SharkSurf' if i in (0,1) else 'SharkHull' if i in (4,5) else 'SharkReef'),
              lambda j:{'Curl':1-profile[j][5],'Tip':profile[j][5]},n=8)
tail.finish()
