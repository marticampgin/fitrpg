"""Fit the street rig's eyelids, gaze and jaw to faceted companion heads.

The ring order, gaze plane and lid controls match the two original heads.
Each artist controls the eyebrow, canthi, lid weight and surrounding colours.
"""
from math import cos, sin, pi
from mathutils import Vector as V, geometry
from construction import fit_stitches


def skull_half(face, side, outline, swatches, facets=None):
    """Bridge a half skull, reserving two openings for the eyes and muzzle."""
    start=len(face.faces)
    rows=[[face.vert((side*x,y,z),'Skull') for x,y,z in row] for row in outline]
    for j in range(len(rows)-1):
        for i in range(len(rows[j])-1):
            if (j==1 and i<2) or (j in (3,4) and i in (1,2)):
                continue
            q=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]][::side]
            if (i+j)%2:
                q=q[1:]+q[:1]
            paint=face.name+swatches[j][i]
            face.face(q[:3],paint)
            face.face([q[2],q[3],q[0]],paint)
    face.face(rows[0][::-side],face.name+swatches[0][0])
    face.face(rows[-1][::side],face.name+swatches[-1][-1])
    if facets is not None:
        for polygon in face.faces[start:]:
            for i in range(1,len(polygon)-1):
                ids=[polygon[0],polygon[i],polygon[i+1]]
                points=[]
                for idx in ids:
                    x,d,y=face.points[idx]
                    points.append(V((x,y,-d)))
                facets.append((ids,points))
    return rows


def clip(poly,direction,limit):
    """Keep the part of a polygon inside a half-space, in either 2D or 3D."""
    clipped=[]
    for p,q in zip(poly,poly[1:]+poly[:1]):
        a=p.dot(direction)-limit
        b=q.dot(direction)-limit
        if a<=0:
            clipped.append(p)
        if (a>0)!=(b>0):
            clipped.append(p.lerp(q,a/(a-b)))
    return clipped


def marking(face,facets,normal,outline,paint):
    """Project a convex marking onto adjacent facets and pin its corners."""
    normal=V(normal)
    border=[V(v) for v in outline]
    center=sum(border,V((0,0,0)))/len(border)
    bounds=[]
    for p,q in zip(border,border[1:]+border[:1]):
        axis=(q-p).cross(normal).normalized()
        if axis.dot(center-p)>0:
            axis=-axis
        bounds.append((axis,axis.dot(p)))
    for ids,triangle in facets:
        if max(p.dot(normal) for p in triangle)<center.dot(normal)-.24:
            continue
        poly=triangle
        for axis,limit in bounds:
            poly=clip(poly,axis,limit)
            if len(poly)<3:
                break
        if len(poly)<3:
            continue
        patch=[]
        for p in poly:
            i=face.vert(p+normal*.0027,'Skull')
            weights=geometry.barycentric_transform(p,*triangle,V((1,0,0)),V((0,1,0)),V((0,0,1)))
            face.pins[i]=list(zip(ids,weights))
            patch.append(i)
        face.face(patch,paint)


def expression_keys(face, *, chin, cheek, width):
    """Lift cheeks and dip the chin. Pin the socket and jaw boundaries."""
    mesh=face.finish()
    mesh.shape_key_add(name='Basis')
    for name in ['Chin','Cheek']:
        key=mesh.shape_key_add(name=name,from_mix=False)
        for i,p in enumerate(key.data):
            if face.weights[i]!={'Skull':1.}:
                continue
            x,d,y=p.co
            if name=='Chin' and y<2.727:
                p.co.z-=chin*min(1,(2.727-y)/.063)
            if name=='Cheek' and d<0 and 2.826<y<3.12:
                lift=max(0,1-abs(y-3.02)/.21)*max(0,min(1,(abs(x)-width)/.135))
                p.co.z+=cheek*lift
        fit_stitches(face,key)


def jaw(part, outline, lip, upper, lining, lower, corner, steps=10):
    """Fill the muzzle opening with a continuous strip from cheek to cheek.

    The outer seams interpolate the same skull edges across all three keys.
    Each species supplies its own beak or lip profile and interior details.
    """
    def seam(j,t):
        i=0 if abs(t)<.5 else 1
        a,b=outline[j][i:i+2]
        u=abs(t)*2-i
        x,y,z=[p+(q-p)*u for p,q in zip(a,b)]
        return part.vert((x if t>=0 else -x,y,z),'Skull')

    columns=[]
    for i in range(-steps,steps+1):
        t=i/steps
        top=part.vert(lip(t,0),'Skull')
        bottom=top if abs(i)==steps else part.vert(lip(t,1),'Skull')
        columns.append([seam(1,t),bottom,top,seam(2,t)])
    for left,right in zip(columns,columns[1:]):
        for i,paint in enumerate((lower,lining,upper)):
            strip=list(dict.fromkeys([left[i],right[i],right[i+1],left[i+1]]))
            part.face(strip,paint)
    for row,s in ((columns[0],-1),(columns[-1],1)):
        part.face([row[0],row[3],row[1]][::s],corner)


def sockets(Part, keyed_part, species, *, mask, iris, brow, rim=None, bridge=None,
            lid=None, lower=None, width=.173, mid=3.211, pitch=.026, top=.118,
            bottom=.091, neutral=.059, drop=.075, pupil=(.076,.081),
            color=(.093,.098), xbias=.011, gaze=.021, lidWidth=.021, points=None,
            accent=None, white='Light', limbus=None):
    center=.311
    steps=16
    surround=bridge or mask
    if isinstance(surround,str):
        surround=[surround]*8
    assert len(surround)==8
    arch=points or [
        (.147,3.332,.622),(.236,3.425,.586),(.344,3.465,.527),
        (.471,3.419,.415),(.354,3.407,.543),(.246,3.379,.596)]

    def edge(i,upper):
        u=i*2/steps-1
        curve=max(0,1-u*u)**.695
        return center+width*u,mid+pitch*u+(top if upper else -bottom)*curve,u,curve

    def fit(face,s,k,rows):
        def lens(x,y,d=0):
            return s*x,y,.563-.447*(x-center)-.324*(y-mid)+d

        # A fan in each segment connects the skull itself to the eyelid.
        border=[edge(i,False) for i in range(steps)]+[edge(i,True) for i in range(steps,0,-1)]
        corners=[rows[4][1],rows[3][1],rows[3][2],rows[3][3],rows[4][3],
                 rows[5][3],rows[5][2],rows[5][1],rows[4][1]]
        cuts=[0,3,11,15,16,19,23,29,32]
        socket=[]
        for size,depth in [(1.072,.026),(1,.0155),(.99,-.007)]:
            socket.append([face.vert(lens(center+(x-center)*size,mid+(y-mid)*size,depth),'Skull')
                           for x,y,u,c in border])
        outer=socket[0]
        for n,(a,b) in enumerate(zip(cuts,cuts[1:])):
            pivot=(a+b)//2
            for i in range(a,b):
                corner=corners[n if i<pivot else n+1]
                face.face([corner,outer[(i+1)%len(border)],outer[i]][::s],surround[n])
            face.face([corners[n],corners[n+1],outer[pivot]][::s],surround[n])
        face.join([ring[::-s] for ring in socket],lambda j,i:(rim or mask) if j==0 else 'Lash',close=False)
        face.panel([lens(x,y) for x,y,u,c in border[::s]],white,'Skull')

        # The entire iris assembly travels along the gaze plane, between
        # sclera and eyelids. Keep the two highlights on the same light axis.
        x0=center-xbias-s*gaze
        y0=mid+.008
        rings=[
                (*color,iris,.003,0,0),(*pupil,'Coal',.006,0,.006),
                (.018,.018,'Spark',.008,-s*.032,.018),(.007,.007,'Oat',.008,s*.031,-.032)]
        if limbus:
            rings.insert(0,(color[0]+.012,color[1]+.012,limbus,.0015,0,0))
        for radius,height,paint,depth,dx,dy in rings:
            face.panel([lens(x0+dx+radius*cos(i*pi/10),y0+dy+height*sin(i*pi/10),depth)
                        for i in range(20)][::s],paint,'Gaze'+k)
        if accent:
            arc=[pi*(1.15+.7*i/8) for i in range(9)]
            band=[lens(x0+color[0]*cos(a)*r,y0+color[1]*sin(a)*r,.0045)
                  for r,angles in [(.94,arc),(.76,arc[::-1])] for a in angles]
            face.panel(band[::s],accent,'Gaze'+k)

        def lids(Blink=0,Widen=0,Joy=0):
            eye=Part(species+'Lids'+k)
            for upper in (True,False):
                contour=[]
                for i in range(steps+1):
                    x,border,u,c=edge(i,upper)
                    axis=mid+pitch*u
                    closed=axis-c*(.033+.43*pitch*u)
                    rest=axis+c*(neutral+.009*u if upper else -drop)
                    meet=closed+(-.003 if upper else .005)*c
                    y=rest+Blink*(meet-rest)+Widen*(.029 if upper else -.006)*c+Joy*c*.076
                    if i in (0,steps):
                        tip=eye.vert(lens(x,border,.0155),'Lid'+k)
                        contour.append([tip]*3)
                        continue
                    line=(lidWidth if upper else .007)*c
                    contour.append([eye.vert(lens(x,h,z),'Lid'+k) for h,z in [
                        (border,.0155),(y+(.72 if upper else -.72)*line,.015 if upper else .012),
                        (y+(-.46 if upper else .46)*line,.016 if upper else .0125)]])
                for left,right in zip(contour,contour[1:]):
                    for j in range(2):
                        strip=list(dict.fromkeys([left[j],right[j],right[j+1],left[j+1]]))
                        paint='Lash' if j and upper else (lid or mask) if upper else (lower or mask)
                        eye.face(strip[::-s if upper else s],paint)
            return eye
        keyed_part(lids,['Blink','Widen','Joy'])
        face.join([[face.vert((s*x,y,z+offset),'Brow'+k) for x,y,z in arch[::-s]]
                   for offset in (-.106,.013)],brow)

    return fit
