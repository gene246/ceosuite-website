import test from 'node:test';
import assert from 'node:assert/strict';
import {atlasPinVisible,atlasSweepYaw,fitAtlasSweep,projectAtlasPoint} from '../shared/js/atlas-motion.js';
import {cities} from '../shared/js/office-globe-data.js';

const visible=(places,yaw,pitch,width,height)=>places.filter(({lat,lon})=>
  atlasPinVisible(projectAtlasPoint(lon,lat,yaw,pitch),width,height));

function verifySweep(places,width,height) {
  const sweep=fitAtlasSweep(places,width,height);
  assert.ok(sweep.maxYaw-sweep.minYaw<Math.PI);
  let previous=sweep.yaw,paused=0,longestPause=0;
  const directions=new Set();
  const counts=[];
  for(let elapsed=0;elapsed<=75000;elapsed+=40) {
    const yaw=atlasSweepYaw(sweep,elapsed);
    counts.push(visible(places,yaw,sweep.pitch,width,height).length);
    if(yaw===previous) {
      paused+=40;
      longestPause=Math.max(longestPause,paused);
    } else {
      directions.add(Math.sign(yaw-previous));
      paused=0;
    }
    previous=yaw;
  }
  assert.ok(counts.every(Boolean),'At least one pin stays visible through the sweep and pauses.');
  assert.deepEqual([...directions],[1,-1]);
  assert.ok(longestPause>=2000);
  return sweep;
}

test('automatic globe sweeps reverse and pause while keeping current pins in view',()=>{
  for(const [width,height] of [[860,533],[320,198]])verifySweep(cities,width,height);
});

test('globally distributed CMS pins favour the denser region without a blind sweep',()=>{
  const dense=[-15,-8,0].map(lon=>({lat:3,lon,offices:Array(5).fill(null)}));
  const sparse=[165,173,179].map(lon=>({lat:3,lon,offices:[null]}));
  const sweep=verifySweep([...dense,...sparse],320,198);
  assert.equal(visible(dense,sweep.yaw,sweep.pitch,320,198).length,dense.length);
  assert.equal(fitAtlasSweep([],320,198),null);
});
