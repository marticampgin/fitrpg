"""Fitted accessories on the common skull. Coordinates are in the bind pose."""
from math import sin, cos, pi

HEAD = 'Skull'


def make_headwear(Part):
    names = []
    def make(name):
        names.append(name)
        return Part(name)

    def stripes(*colors):
        return lambda j, i: colors[j]

    # The band follows the narrower forehead to a broader nape. Model
    # the inside return too, so no disc passes through the exposed crown.
    def band(part, rows, colors):
        rings = []
        for y,w,d in rows:
            ring=[]
            for i in range(24):
                a = 2*pi*i/24
                ring.append(part.vert((w*sin(a), y+.026*cos(a), d*cos(a)-.008),HEAD))
            rings.append(ring)
        part.join(rings+[rings[0]],stripes(*colors),close=False,facets=True)

    sweat=make('Sunband')
    band(sweat,[(3.417,.63,.54),(3.417,.713,.626),(3.433,.726,.647),
         (3.475,.724,.644),(3.508,.712,.64),(3.56,.69,.604),(3.57,.65,.574),(3.558,.58,.497)],
         ['Ochre','Badge','Ochre','Tape','Badge','Ochre','Ochre','Ochre'])
    # An offset woven tag and the two folds of the tied fabric at the nape.
    sweat.tube([(.223,3.519,.596),(.296,3.516,.572),(.359,3.515,.537)],.055,'Night',HEAD,4,.54)
    sweat.tube([(.266,3.509,.613),(.291,3.545,.601),(.33,3.514,.582)],.01,'Tape',HEAD,4)
    for s in (-1,1):
        sweat.tube([(0,3.43,-.607),(.14*s,3.365,-.68),(.221*s,3.215+.06*s,-.694)],
                   [.063,.082,.046],'Ochre' if s<0 else 'Badge',HEAD,5,.37)
    sweat.finish()

    knit=make('Knit')
    knit.loft([(3.525,.665,.61),(3.706,.682,.614),(3.862,.571,.493),
               (3.967,.376,.327,-.035,-.028),(4.008,.109,.133,-.067,-.084)],
              stripes('Wine','Scarlet','Scarlet','Wine'),HEAD,n=16)
    band(knit,[(3.424,.619,.552),(3.43,.704,.638),(3.454,.735,.657),
               (3.615,.732,.647),(3.646,.703,.63),(3.642,.653,.572)],
               ['Wine','Wine','Scarlet','Scarlet','Wine','Wine'])
    # Rib columns are tangent to the roll, with reinforced edges.
    for i in range(48):
        a=2*pi*i/48
        inset=1 if i%2==0 else .9915
        knit.tube([(w*inset*sin(a),y+.026*cos(a),d*inset*cos(a)-.008)
                   for w,y,d in [(.735,3.46,.658),(.732,3.615,.647)]],
                  .0085,'Wine',HEAD,4)
    knit.tube([(-.115,3.552,.638),(0,3.557,.654),(.115,3.552,.638)],.075,'Canvas',HEAD,4,.38)
    knit.tube([(-.067,3.527,.681),(-.019,3.583,.687),(.017,3.545,.687),
               (.042,3.565,.685),(.067,3.527,.681)],.012,'Night',HEAD,5)
    knit.finish()

    # Boxier five-panel crown, a flat rear bill and a visible snap strap.
    # The arched front opening follows the fur rather than cutting the fringe.
    snap=make('Snap')
    crown=[]
    for y,w,d,z in [(3.5,.706,.63,0),(3.554,.726,.647,0),(3.83,.705,.629,-.024),
                    (3.976,.552,.488,-.037),(4.007,.145,.132,-.03)]:
        ring=[]
        for i in range(20):
            a=2*pi*i/20
            lift=.172*max(0,1-(sin(a)/.48)**2) if cos(a)>.8 and y<3.6 else 0
            ring.append(snap.vert((w*sin(a),y+lift,z+d*cos(a)),HEAD))
        crown.append(ring)
    snap.join(crown,lambda j,i: 'Tar' if not j else 'Shell' if j==3 else 'Night',False,True)
    snap.face(crown[-1],'Shell')
    snap.gem((0,4.008,-.03),(.065,.032,.066),'Tape',HEAD)
    snap.tube([(-.38,3.54,.532),(-.21,3.54,.608),(0,3.54,.648),
               (.21,3.54,.608),(.38,3.54,.532)],.059,'Shell',HEAD,4,.48)
    for i in range(-2,3):
        snap.gem((i*.078,3.54,.673-.006*i*i),(.019,.02,.014),'Tar',HEAD,6)
    for s in (-1,1):
        snap.tube([(s*.425,3.548,.516),(s*.392,3.825,.498),(s*.272,3.974,.382),
                   (s*.04,4.007,.091)],.006,'Fold',HEAD,4)
    def peak(i,f,h):
        q=i/6
        span=[.68,.707,.547][f]
        return (q*span,3.575-.037*q*q+[0,.033,.074][f]+h,[-.193,-.859,-1.052][f]+.072*q*q)
    for i in range(-6,6):
        for f in [0,1]:
            for h,c in [(0,'Night'),(.046,'Shell')]:
                snap.panel([peak(i,f,h),peak(i,f+1,h),peak(i+1,f+1,h),peak(i+1,f,h)],c,HEAD,h>0)
        snap.panel([peak(i,2,0),peak(i,2,.046),peak(i+1,2,.046),peak(i+1,2,0)],'Tape',HEAD)
    for i in (-6,6):
        for f in [0,1]:
            snap.panel([peak(i,f,0),peak(i,f,.046),peak(i,f+1,.046),peak(i,f+1,0)],'Tape',HEAD,i>0)
    snap.finish()

    visor=make('Club')
    band(visor,[(3.453,.581,.536),(3.451,.712,.645),(3.468,.715,.651),
                (3.589,.681,.605),(3.606,.671,.591),(3.602,.587,.503)],
                ['Raw','Tape','Wash','Pond','Raw','Raw'])
    # Bent sun visor with a contrasting laminated rim.
    arc=[]
    for i in range(-6,7):
        x=i/6
        arc.append([(.588*x,3.492-.071*x*x,.497-.243*x*x),
                    (.615*x,3.512-.085*x*x,.732-.295*x*x),
                    (.516*x,3.535-.125*x*x,.992-.242*x*x)])
    def bill(i,j,h):
        x,y,z=arc[i][j]
        return (x,y+h,z)
    for i in range(12):
        for j in range(2):
            for h,c in [(0,'Raw'),(.041,'Wash')]:
                visor.panel([bill(i,j,h),bill(i,j+1,h),bill(i+1,j+1,h),bill(i+1,j,h)],c,HEAD,h==0)
        visor.panel([bill(i,2,0),bill(i+1,2,0),bill(i+1,2,.041),bill(i,2,.041)],'Tape',HEAD)
    for i in (0,12):
        for j in range(2):
            visor.panel([bill(i,j,0),bill(i,j,.041),bill(i,j+1,.041),bill(i,j+1,0)],'Tape',HEAD,i==0)
    visor.tube([(-.128,3.541,.624),(-.055,3.6,.613),(.006,3.555,.637),
                (.067,3.59,.615),(.121,3.544,.622)],.016,'Tape',HEAD,4)
    visor.finish()

    # Pinch-front felt crown, leather sweatband, curled brim with two
    # slotted returns. Leave ear space between the crown and each curl.
    ranch=make('Ranch')
    ranch.loft([(3.51,.67,.614),(3.662,.662,.598),(3.908,.523,.519),
                (3.977,.428,.431),(3.95,.353,.389),(3.839,.143,.275)],
               stripes('Leather','Khaki','Khaki','Ochre','Leather'),HEAD,n=12)
    band(ranch,[(3.545,.594,.538),(3.551,.69,.634),(3.671,.674,.619),(3.682,.64,.568)],
                ['Rubber','Leather','Rubber','Leather'])
    rings=[]
    for edge,h in [(0,0),(.93,0),(1,.013),(1,.042),(.95,.053),(0,.053)]:
        row=[]
        for i in range(40):
            a=2*pi*i/40
            opening=max(0,min(1,(.58-abs(cos(a)))*5))
            x=(.585+.35*opening)*(1-edge)+1.052*edge
            z=(.516*(1-edge)+.882*edge)*cos(a)-.015
            row.append(ranch.vert((x*sin(a),3.49+.036*cos(a)+h+
                (.207*edge+.128*opening*(1-edge))*sin(a)**6,z),HEAD))
        rings.append(row[::-1])
    ranch.join(rings+[rings[0]],stripes('Leather','Leather','Rubber','Ochre','Khaki','Leather'),False,True)
    ranch.gem((0,3.64,.626),(.089,.078,.024),'Brass',HEAD,7)
    ranch.gem((0,3.64,.645),(.052,.05,.016),'Pond',HEAD,6)
    ranch.finish()

    bloom=make('Bloom')
    band(bloom,[(3.476,.613,.551),(3.48,.71,.64),(3.539,.704,.629),(3.554,.596,.526)],
               ['Fir','Moss','Fir','Fir'])
    # Folded petals, brass centers and leaves wrap around the garland.
    for i in range(12):
        a=i*pi/6
        if i in (3,9):continue
        def flower(u,v,fwd):
            return ((.695+fwd)*sin(a)+u*cos(a),3.512+.026*cos(a)+v,
                    (.629+fwd)*cos(a)-u*sin(a)-.008)
        scale=1 if i in (0,1,11) else .77
        for sign in (-1,1):
            bloom.tube([flower(u*sign,v,z) for u,v,z in
                       [(.017,.007,-.01),(.091,.039,.013),(.142,.067,.024),(.203,.089,.021)]],
                       [.018,.03,.044,.006],'Moss',HEAD,5,.59)
        for j in range(5):
            phi=j*2*pi/5+.31*i
            bloom.tube([flower(r*sin(phi),r*cos(phi),z) for r,z in
                       [(.012,.003),(.092*scale,.048),(.147*scale,.041)]],
                       [.031*scale,.061*scale,.017*scale], 'Tape' if i%2 else 'Peach',HEAD,6,.82)
        bloom.gem(flower(0,0,.066),(.054,.052,.049),'Ochre',HEAD,7)
    bloom.finish()

    # Brow bar and swept polycarbonate lenses sit on the same rake as the
    # face. The rim returns on the inside and the temple arms touch the skull.
    shades=make('Sunwear')
    for s in (-1,1):
        loop=[(-.237,.109),(-.208,-.059),(-.135,-.147),(-.014,-.181),
              (.113,-.165),(.211,-.108),(.263,.126),(.213,.179),(-.177,.172)]
        def lens(u,v,d):
            return (s*(.333+u),3.217+v,.674-.456*u-.201*v+d)
        rings=[]
        for scale,d in [(1,-.027),(1.044,.006),(1,.036),(.833,.039),(.826,.022),(.342,.03)]:
            rings.append([shades.vert(lens(u*scale,v*scale,d),HEAD) for u,v in loop[::s]])
        shades.join(rings,stripes('Tar','Night','Carbon','Tar','Indigo'),facets=True)
        for offset in (-.03,.026):
            shades.tube([lens(offset-.05,.033,.036),lens(offset+.015,.117,.031)],
                        .009,'Seam',HEAD,4)
        shades.tube([lens(.225,.117,0),(s*.672,3.295,.408),(s*.75,3.224,.139),
                     (s*.668,3.184,-.039)],[.044,.043,.028,.023],'Night',HEAD,6)
        shades.gem(lens(.233,.115,.036),(.018,.021,.015),'Brass',HEAD,6)
    shades.tube([(-.121,3.291,.744),(0,3.318,.766),(.121,3.291,.744)],.028,'Carbon',HEAD,6)
    shades.finish()
    return names
