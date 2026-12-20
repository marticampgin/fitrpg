"""Capuchin with a swept forelock, folded ears and a prehensile tail."""
from eyes import expression_keys, jaw, skull_half, sockets

for pigment,tone in {
        'MonkeyCoffee':'39232c','MonkeyShade':'271a27','MonkeyToast':'613634',
        'MonkeyCocoa':'7c4236','MonkeyMaple':'a95432','MonkeyCaramel':'c5724d',
        'MonkeyBlush':'e59869','MonkeyApricot':'ffc38a','MonkeyCream':'ffd8a1',
        'MonkeyRose':'aa5145','MonkeyChestnut':'873f36','MonkeyMint':'67d5b5',
        'MonkeyJade':'24736b','MonkeyVelvet':'391c25'}.items():
    fabric(pigment,tone,.3 if pigment=='MonkeyJade' else .79)

eyes=sockets(Part,keyed_part,'Monkey',mask='MonkeyBlush',brow='MonkeyCoffee',
             iris='MonkeyJade',limbus='MonkeyShade',accent='MonkeyMint',
             rim='MonkeyChestnut',lid='MonkeyCaramel',lower='MonkeyApricot',
             width=.176,mid=3.213,pitch=.031,top=.131,bottom=.101,
             color=(.098,.109),pupil=(.073,.086),neutral=.075,drop=.083,
             gaze=.016,xbias=.007,lidWidth=.025,
             bridge=['MonkeyApricot','MonkeyApricot','MonkeyBlush','MonkeyBlush',
                     'MonkeyBlush','MonkeyApricot','MonkeyCream','MonkeyApricot'],
             points=[(.148,3.35,.61),(.223,3.421,.585),(.29,3.445,.555),
                     (.411,3.442,.462),(.483,3.393,.383),(.408,3.407,.481),
                     (.298,3.393,.576),(.24,3.377,.59)])

head=Part('Monkey')
ears=Part('MonkeyEars')
outline=[
    [(0,2.658,.306),(.135,2.665,.242),(.242,2.679,.156),(.282,2.704,.018),(.25,2.715,-.163),(.189,2.723,-.264),(.103,2.739,-.311),(0,2.751,-.332)],
    [(0,2.737,.621),(.173,2.75,.589),(.342,2.779,.471),(.454,2.854,.245),(.458,2.862,-.103),(.36,2.854,-.321),(.221,2.86,-.425),(0,2.882,-.499)],
    [(0,3.024,.741),(.186,3.035,.689),(.401,3.027,.511),(.563,2.986,.274),(.582,2.984,-.14),(.474,2.991,-.386),(.268,3.005,-.51),(0,3.018,-.567)],
    [(0,3.122,.657),(.102,3.076,.65),(.397,3.059,.519),(.556,3.1,.327),(.639,3.137,-.111),(.541,3.142,-.363),(.276,3.148,-.542),(0,3.141,-.591)],
    [(0,3.231,.625),(.084,3.255,.632),(.376,3.232,.526),(.548,3.248,.343),(.664,3.246,-.119),(.535,3.257,-.401),(.296,3.25,-.544),(0,3.275,-.615)],
    [(0,3.391,.559),(.134,3.482,.551),(.39,3.501,.441),(.529,3.365,.298),(.617,3.385,-.087),(.495,3.443,-.353),(.302,3.457,-.491),(0,3.468,-.558)],
    [(0,3.59,.474),(.18,3.575,.455),(.362,3.566,.369),(.513,3.533,.189),(.531,3.549,-.103),(.418,3.568,-.312),(.24,3.591,-.425),(0,3.608,-.494)],
    [(0,3.757,.151),(.088,3.746,.11),(.17,3.742,.074),(.209,3.736,.006),(.218,3.727,-.096),(.163,3.739,-.179),(.078,3.753,-.221),(0,3.754,-.255)]]
surface=[
    ['Apricot','Blush','Toast','Coffee','Coffee','Coffee','Coffee'],
    ['Apricot','Blush','Caramel','Coffee','Toast','Coffee','Coffee'],
    ['Blush','Apricot','Blush','Toast','Coffee','Toast','Coffee'],
    ['Apricot','Blush','Blush','Coffee','Toast','Toast','Toast'],
    ['Blush','Apricot','Blush','Toast','Toast','Coffee','Toast'],
    ['Coffee','Coffee','Coffee','Toast','Cocoa','Toast','Toast'],
    ['Toast','Toast','Cocoa','Cocoa','Toast','Toast','Toast']]
for s,k in sides:
    rows=skull_half(head,s,outline,surface)
    eyes(head,s,k,rows)

    # Helix and antihelix are sculpted as returns of the same concave
    # shell. Keep the root buried in the temple across ear rotations.
    edge=[(.493,3.204,.008),(.536,3.083,.042),(.629,3.001,.042),
          (.758,2.987,.046),(.873,3.039,.033),(.945,3.126,.013),
          (.958,3.241,-.006),(.932,3.327,-.006),(.857,3.406,-.018),
          (.751,3.439,-.012),(.625,3.402,-.011),(.544,3.33,-.011)]
    loops=[]
    for r,depth,shift in [(.17,-.193,0),(.71,-.147,0),(.96,-.074,0),
                          (1,.008,0),(.93,.062,0),(.79,.092,0),(.675,.089,.009),
                          (.526,.051,.016),(.35,.023,.019),(.09,.011,.016)]:
        ring=[]
        for x,y,z in edge[::s]:
            ring.append(ears.vert((s*(.749+(x-.736)*r+shift),3.207+(y-3.207)*r,
                                   z*r+depth+(x-.736)*.22+.011),'Ear'+k))
        loops.append(ring)
    colors=['Toast','Cocoa','Toast','Coffee','Caramel','Apricot','Blush','Rose','Chestnut']
    ears.join(loops,lambda j,i:'Monkey'+colors[j],facets=True)
    ears.tube(sidepoints([(.61,3.113,.036),(.66,3.145,.077),(.694,3.163,.086),
                          (.774,3.154,.093),(.823,3.191,.083),(.806,3.224,.064)],s),
              [.034,.034,.027,.022,.015,.003],'MonkeyBlush','Ear'+k,n=7)

    # A short, tapered temple lock runs into the cheek in front of the ear.
    for j in (2,3):
        arc=[rows[j][3],rows[j][4],rows[j+1][4],rows[j+1][3]]
        tip=head.vert((s*(.588 if j==2 else .62),2.951 if j==2 else 3.052,
                       .193 if j==2 else .183),sk)
        for i in range(4):
            col='MonkeyCoffee' if i in (0,1) else 'MonkeyToast' if j==2 else 'MonkeyCocoa'
            head.face([arc[i],arc[(i+1)%4],tip][::s],col)
ears.finish()

# The slanted, paired nostrils sit on the nose bridge. Their depth returns
# below the muzzle instead of leaving open edges when viewed in profile.
head.loft([(2.968,.061,.048,.686),(3.008,.122,.079,.689),
           (3.061,.112,.087,.665),(3.117,.063,.045,.628)],
          lambda j,i:['MonkeyCaramel','MonkeyBlush','MonkeyApricot'][j],sk,n=12)
for s,k in sides:
    rings=[]
    for r,z in [(.71,.719),(1,.766),(.81,.769)]:
        ring=[]
        for i in range(9):
            a=i*2*pi/9
            x=.048+r*(.019*cos(a)-.003*sin(a))
            y=3.021+r*(.016*cos(a)+.012*sin(a))
            ring.append(head.vert((s*x,y,z-.29*(x-.048)-.31*(y-3.021)),sk))
        rings.append(ring[::s])
    head.join(rings,lambda j,i:'MonkeyChestnut' if j==0 else 'MonkeyShade')

expression_keys(head,chin=.043,cheek=.043,width=.407)


def smile(Open=0,Smirk=0,Purse=0):
    part=Part('MonkeySmile')
    def lip(t,a,depth=0):
        u=abs(t)
        x=t*(.241+.014*Smirk-.087*Purse)
        arc=(1-t*t)**1.37
        y=2.885+.009*Open+.022*Purse+.009*max(0,1-u*2.7)
        y+=(.088+.036*Smirk-.065*Purse)*u*u*(1 if t<0 else .646)
        y-=a*(.026+.113*Open+.014*Smirk)*arc
        z=.756+.023*Purse-1.446*x*x-.085*abs(x)+depth
        z-=a*arc*(.018+.099*Open)
        return V((x,y,z))
    jaw(part,outline,lip,'MonkeyApricot','MonkeyVelvet','MonkeyApricot','MonkeyBlush')
    for i in range(-5,5):
        a=i/10
        b=(i+1)/10
        def tongue(t,a):
            return lip(t,a,-.005+.012*Open)
        part.panel([tongue(a,.951),tongue(b,.951),tongue(b,.537+1.489*b*b),
                    tongue(a,.537+1.489*a*a)],'Tongue',sk)
        # A glint of the upper incisors when he breaks into a smile.
        def teeth(t,f):
            return lip(t,f,-.003+.009*Open+.003*Smirk)
        part.panel([teeth(a,.238-.42*a*a),teeth(b,.238-.42*b*b),
                    teeth(b,.021),teeth(a,.021)],'Light',sk)
    return part


keyed_part(smile,['Open','Smirk','Purse'])

# Three locks share the same swept-back silhouette. They tuck away under
# fitted caps while a short, dark widow's peak remains part of the skull.
crest=Part('MonkeyCrest')
for row in [
        [(3.482,.078,.054,.478,-.029),(3.592,.25,.18,.38,-.021),
         (3.69,.294,.244,.319,.022),(3.814,.229,.255,.198,.111),
         (3.903,.156,.189,.094,.181),(3.964,.066,.094,.035,.267),
         (3.992,.013,.018,-.033,.344)],
        [(3.521,.069,.072,.401,-.231),(3.641,.145,.171,.319,-.217),
         (3.752,.153,.206,.222,-.176),(3.824,.092,.146,.136,-.139),
         (3.878,.053,.065,.054,-.168),(3.902,.013,.016,-.016,-.222)],
        [(3.522,.048,.053,.346,.312),(3.658,.103,.173,.252,.315),
         (3.762,.111,.154,.179,.332),(3.827,.059,.074,.14,.395),
         (3.832,.011,.019,.074,.473)]]:
    crest.loft(row,lambda j,i:'MonkeyCoffee' if j==0 or i in (4,5) else
               'MonkeyCocoa' if i in (0,1,7) else 'MonkeyToast',sk,n=8)
crest.finish()

tail=Part('MonkeyTail')
path=[(0,1.52,-.213),(-.097,1.413,-.43),(-.337,1.292,-.569),
      (-.558,1.141,-.589),(-.863,.968,-.573),(-1.138,.87,-.514),
      (-1.409,.93,-.478),(-1.596,1.126,-.449),(-1.673,1.368,-.437),
      (-1.65,1.593,-.428),(-1.535,1.794,-.409),(-1.336,1.893,-.409),
      (-1.13,1.862,-.419),(-.996,1.739,-.44),(-.97,1.588,-.451),
      (-1.036,1.46,-.455),(-1.154,1.402,-.451),(-1.237,1.418,-.433),
      (-1.269,1.466,-.422)]
weights=['Tail','Tail',{'Tail':.91,'Curl':.09},{'Tail':.73,'Curl':.27},
         {'Tail':.43,'Curl':.57},{'Tail':.16,'Curl':.84},'Curl',
         {'Curl':.86,'Tip':.14},{'Curl':.63,'Tip':.37},{'Curl':.35,'Tip':.65},
         {'Curl':.11,'Tip':.89}]
radii=[.084,.126,.118,.112,.104,.099,.098,.095,.093,.092,.091,.092,.091,
       .088,.085,.081,.074,.053,.014]
tail.tube(path,radii,lambda j,i:('MonkeyApricot' if j>=14 else 'MonkeyCaramel' if j==13 else
          'MonkeyCoffee' if i in (5,6,7) else 'MonkeyCocoa' if i in (1,2) else 'MonkeyToast'),
          lambda j:weights[j] if j<len(weights) else 'Tip',n=9)
tail.finish()
