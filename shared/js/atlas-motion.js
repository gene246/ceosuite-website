const rad=Math.PI/180;
const step=rad/2;
const endPause=2400;
const sweepDegreesPerSecond=3;
const wrap=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));

export function projectAtlasPoint(lon,lat,yaw,pitch) {
  const cl=Math.cos(lat*rad),x=cl*Math.cos(lon*rad),y=Math.sin(lat*rad),z=cl*Math.sin(lon*rad);
  const forward=x*Math.cos(yaw)+z*Math.sin(yaw);
  return [.5+.47*(z*Math.cos(yaw)-x*Math.sin(yaw)),.5-.47*(y*Math.cos(pitch)-forward*Math.sin(pitch)),forward*Math.cos(pitch)+y*Math.sin(pitch)];
}

export function atlasPinVisible([,v,depth],width,height) {
  return depth>.03&&v*width<=height-12;
}

export function fitAtlasSweep(places,width,height) {
  if(!width||!height||!places.length)return null;
  function assess(yaw,pitch,clearance=0) {
    let count=0,weight=0,sum=0,across=Infinity,down=Infinity,limb=Infinity;
    for(const place of places) {
      const [u,v,depth]=projectAtlasPoint(place.lon,place.lat,yaw,pitch);
      const sides=Math.min(u,1-u)*width;
      const vertical=Math.min(v*width,height-12-v*width);
      const horizon=(depth-.25)*width;
      const margin=Math.min(sides,vertical,horizon);
      if(margin<clearance)continue;
      count++;
      weight+=place.offices?.length||1;
      sum+=margin;
      across=Math.min(across,sides);
      down=Math.min(down,vertical);
      limb=Math.min(limb,horizon);
    }
    const worst=count?Math.min(across,down,limb):0;
    const score=count?worst+.15*(across+down)+.1*sum/count:0;
    return {yaw,pitch,count,weight,worst,score};
  }

  const centre=Math.atan2(
    places.reduce((sum,{lon,lat})=>sum+Math.cos(lat*rad)*Math.sin(lon*rad),0),
    places.reduce((sum,{lon,lat})=>sum+Math.cos(lat*rad)*Math.cos(lon*rad),0)
  );
  let best=assess(centre,0);
  function search(minYaw,maxYaw,minPitch,maxPitch,increment) {
    for(let yaw=minYaw;yaw<=maxYaw;yaw+=increment)for(let pitch=minPitch;pitch<=maxPitch;pitch+=increment) {
      const pose=assess(yaw,pitch);
      if(pose.count>best.count||pose.count===best.count&&
        (pose.weight>best.weight||pose.weight===best.weight&&pose.score>best.score))best=pose;
    }
  }
  search(centre-50*rad,centre+50*rad,-65*rad,65*rad,2*rad);
  if(best.count<places.length)search(centre-Math.PI,centre+Math.PI,-90*rad,90*rad,3*rad);
  search(best.yaw-2*rad,best.yaw+2*rad,best.pitch-2*rad,best.pitch+2*rad,.25*rad);

  const {yaw,pitch}=best;
  const visible=places.filter(point=>atlasPinVisible(projectAtlasPoint(point.lon,point.lat,yaw,pitch),width,height));
  if(!visible.length) {
    // A narrow crop still has a fallback pose centred on a real office.
    const point=places.reduce((a,b)=>(a.offices?.length||1)>=(b.offices?.length||1)?a:b);
    const turn=point.lon*rad, tilt=point.lat*rad-20*rad;
    return {yaw:turn,pitch:tilt,minYaw:turn,maxYaw:turn};
  }
  const offsets=visible.map(({lon})=>wrap(lon*rad-yaw));
  const preserve=best.count===places.length?best.count:Math.max(1,Math.ceil(best.count*.75));
  const margin=Math.min(best.worst*.4,Math.max(step*width,18));
  function limit(direction) {
    const extent=Math.max(0,...offsets.map(angle=>angle*direction));
    const maximum=Math.min(55*rad,extent+12*rad);
    let turn=yaw;
    for(let distance=step;distance<=maximum;distance+=step) {
      const candidate=yaw+direction*distance;
      if(assess(candidate,pitch,margin).count<preserve)break;
      turn=candidate;
    }
    return turn;
  }
  return {yaw,pitch,minYaw:limit(-1),maxYaw:limit(1)};
}

function travelTime(from,to) {
  return Math.max(2400,Math.abs(to-from)/(sweepDegreesPerSecond*rad)*1000);
}

function glide(from,to,elapsed,duration) {
  const progress=elapsed/duration;
  return from+(to-from)*progress*progress*(3-2*progress);
}

export function atlasSweepYaw({yaw,minYaw,maxYaw},elapsed) {
  if(minYaw===maxYaw)return yaw;
  const opening=travelTime(yaw,maxYaw);
  if(elapsed<opening)return glide(yaw,maxYaw,elapsed,opening);
  const pass=travelTime(minYaw,maxYaw);
  const leg=pass+endPause;
  const clock=(elapsed-opening)%(2*leg);
  const leftward=clock>=leg;
  const progress=clock%leg-endPause;
  const from=leftward?minYaw:maxYaw,to=leftward?maxYaw:minYaw;
  return progress<=0?from:glide(from,to,progress,pass);
}
