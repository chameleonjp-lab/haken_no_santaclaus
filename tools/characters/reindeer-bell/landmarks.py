# Explicit image correspondences used only as an initial scaffold and texture registration.
# Order is front three-quarter, left-facing, rear, right-facing. None means occluded.
def refs():
 a=[]
 def pair(name,side,xyz,*views):
  a.append((name+side,xyz,views))
 pair('Head','',(854,143,0),(306,149),(855,142),None,(1266,610))
 pair('Head','',(919,100,0),(344,99),(919,99),(420,558),(1202,563))
 for n,s in [('L',1),('R',-1)]:
  near=s==1
  def sym(base,p,tl,tr,bk,br=None):pair(base,n,(p[0],p[1],p[2]*s),tl,tr,bk,br)
  sym('Ear',(971,81,59),(413,85) if near else (290,86),(970,82) if near else None,(359,547) if near else (483,547),(1147,545) if not near else None)
  for part,p,tl,tr,bk,br in [
   ('Beam',(925,100,14),(365,103) if near else (332,101),(925,98),(405,560) if near else (435,560),(1196,563)),
   ('Beam',(947,68,34),(389,73) if near else (311,65),(946,70),(377,530) if near else (467,530),(1173,535)),
   ('Beam',(959,11,30),(393,16) if near else (332,16),(960,11),(393,481) if near else (450,481),(1163,472)),
   ('Brow',(905,49,15),(365,60) if near else (333,59),(904,50),(408,528) if near else (436,528),(1215,514)),
   ('Fork',(997,22,62),(425,28) if near else (288,37),(998,23),(355,493) if near else (485,493),(1127,480)),
   ('Tine',(939,28,48),(396,35) if near else (337,35),(940,28),(392,502) if near else (451,502),(1178,489)),
  ]:
   pair('Antler'+n+part,'',(p[0],p[1],p[2]*s),tl,tr if near else None,bk,br if not near else None)
  sym('Fore',(994,340,34),(399,340) if near else (360,340),(995,340) if near else (985,336),(394,801) if near else (445,800),(1124,817))
  sym('ForeHoof',(982,438,35),(393,441) if near else (350,438),(985,440) if near else (974,438),(397,914) if near else (442,914),(1146,929) if not near else (1132,925))
  sym('Hind',(1209 if near else 1165,324,32),(526,324) if near else (475,321),(1209,326) if near else (1168,326),(397,803) if near else (446,803),(900,800) if near else (934,805))
  sym('HindHoof',(1213 if near else 1165,437,34),(533,434) if near else (459,431),(1216,440) if near else (1163,436),(385,935) if near else (453,936),(891,927) if near else (942,922))
  pair('SideBell'+n,'',(990,246,57*s),(421,248) if near else (325,250),(995,247) if near else None,(356,710) if near else (485,710),(1137,714) if not near else None)
 pair('ChestBell','',(932,268,0),(354,273),(931,268),None,(1192,742))
 pair('Tail','',(1212,232,0),(531,217),(1218,228),(420,700),(899,695))
 return a
