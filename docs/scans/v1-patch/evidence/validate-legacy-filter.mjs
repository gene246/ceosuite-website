import fs from 'node:fs';import vm from 'node:vm';
const out='docs/scans/v1-patch/evidence/local-validation.json';const report=JSON.parse(fs.readFileSync(out,'utf8'));report.legacyServiceFilter=[];
for(const value of ['virtual-offices','not-a-service','constructor']){
 const node=()=>({innerHTML:'',children:[],classList:{toggle(){}},addEventListener(){}});const elements=Object.fromEntries(['f-city','f-service','grid','count'].map(k=>[k,node()]));
 const context={CEO:{esc:String,locations:()=>[{city:'Singapore',prices:[{service:'Virtual Office'}]}],qs:name=>name==='service'?value:null,cityOptions:()=>'',locationCard:()=>'<p>Office</p>'},CEO_SITE:{services:[]},document:{getElementById:k=>elements[k]}};
 try{vm.runInNewContext(fs.readFileSync('ceosuite/js/pages/locations.js','utf8'),context);report.legacyServiceFilter.push({input:value,error:null});}catch(error){report.legacyServiceFilter.push({input:value,error:error.name+': '+error.message});}
}
fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.legacyServiceFilter));
