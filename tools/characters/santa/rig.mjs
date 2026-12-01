// Bone pivots use front X, image-row Y, and profile X so registrations can
// be inspected directly against both illustrations. Coordinates convert once.
import { centers, floor, scale, parts } from './shape.mjs';
export const toWorld = ([x,h,s]) => [(x-centers[0])*scale,(floor-h)*scale,(centers[1]-s)*scale];
export const joints = [];
function add(name,parent,front,row,profile) {
  joints.push({name,parent,point:[front,row,profile]});
}
add('Pelvis',null,205.5,515,570);
add('Spine','Pelvis',205.5,457,571);
add('Chest','Spine',205.5,371,579);
add('Neck','Chest',205.5,279,584);
add('Head','Neck',205.5,219,575);
add('Beard','Head',206,221,510);
add('BeardTip','Beard',208,277,487);
add('Hat','Head',224,92,618);
add('HatMid','Hat',258,116,644);
add('HatTip','HatMid',283,161,671);
add('Pompom','HatTip',310,198,693);
for(const [side,sign] of [['L',1],['R',-1]]) {
  const limb=(name,parent,x,h,s)=>add(name+'_'+side,parent,centers[0]+sign*(x-centers[0]),h,s);
  limb('Clavicle','Chest',231,284,585);
  limb('UpperArm','Clavicle_'+side,309,290,602);
  limb('Forearm','UpperArm_'+side,347,385,595);
  limb('Hand','Forearm_'+side,360,482,566);
  limb('Thigh','Pelvis',265,528,570);
  limb('Shin','Thigh_'+side,265,646,566);
  limb('Foot','Shin_'+side,265,739,583);
  limb('Toe','Foot_'+side,273,776,513);
  for(const p of parts.filter(p=>p.rig==='finger' && p.side===1)){
    let parent='Hand_'+side;
    for(const [i,j] of [0,2,p.rows.length-2].entries()){
      const [h,a,b,c,d]=p.rows[j];
      const name=p.digit+(i+1);
      limb(name,parent,(a+b)/2,h+(i===0?1.5:0),(c+d)/2);
      parent=name+'_'+side;
    }
  }
}
const limit = t=>Math.max(0,Math.min(t,1));
function blend(h,points) {
  if(h<=points[0][0]) return [[points[0][1],1]];
  for(let i=1;i<points.length;i++) {
    if(h<=points[i][0]){
      let t=limit((h-points[i-1][0])/(points[i][0]-points[i-1][0]));
      t=t*t*(3-2*t);
      return [[points[i-1][1],1-t],[points[i][1],t]].filter(([,w])=>w>0);
    }
  }
  return [[points.at(-1)[1],1]];
}
export function influences(part,h) {
  const s=part.side===1?'_L':'_R';
  switch(part.rig) {
    case 'head':return [['Head',1]];
    case 'collar':return blend(h,[[228,'Neck'],[280,'Chest']]);
    case 'beard':return blend(h,[[207,'Head'],[230,'Beard'],[265,'Beard'],[299,'BeardTip']]);
    case 'cap':return blend(h,[[85,'Hat'],[112,'HatMid'],[143,'HatMid'],[173,'HatTip']]);
    case 'pom':return [['Pompom',1]];
    case 'belt':return [['Spine',1]];
    case 'torso':return blend(h,[[285,'Chest'],[384,'Chest'],[428,'Spine'],[472,'Spine'],[505,'Pelvis']]);
    case 'arm':return blend(h,[[257,'Clavicle'+s],[280,'UpperArm'+s],[366,'UpperArm'+s],[404,'Forearm'+s]]);
    case 'cuff':return [['Forearm'+s,1]];
    case 'hand':return blend(h,[[469,'Forearm'+s],[490,'Hand'+s]]);
    case 'finger': {
      const rows=part.rows,n=part.digit;
      return blend(h,[[rows[0][0]-4,'Hand'+s],[rows[0][0]+2,n+'1'+s],[rows[2][0]+1,n+'2'+s],[rows.at(-2)[0],n+'3'+s]]);
    }
    case 'leg':return blend(h,[[520,'Thigh'+s],[630,'Thigh'+s],[664,'Shin'+s]]);
    case 'boot':return blend(h,[[711,'Shin'+s],[753,'Foot'+s]]);
    default:throw Error(part.rig);
  }
}
