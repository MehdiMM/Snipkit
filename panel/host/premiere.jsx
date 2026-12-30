// ExtendScript (ES3). Keep the original sequence and all of its source labels untouched.
$._snipkit = (function(){
  var ticks = 254016000000;
  function active(){
    var seq=app.project && app.project.activeSequence;
    if(!seq || !(Number(seq.end)>0))throw Error("noSeq");
    return seq;
  }
  function info(s){
    return [encodeURIComponent(s.name),s.sequenceID,Math.round(Number(s.end)*1000/ticks),ticks/Number(s.timebase),encodeURIComponent(String(app.path)),encodeURIComponent(String(app.project.path||""))].join("|");
  }
  function check(id){
    var s=active();
    if(info(s)!==id)throw Error("changed");
    return s;
  }
  function markers(s,rows){
    var list=s.markers,rate=ticks/Number(s.timebase),total=Math.round(Number(s.end)/Number(s.timebase));
    var known={},added=[],i,p,m,last=0;
    if(!rows.length||rows.length>30)throw Error("frameError");
    for(i=0;i<rows.length;i++){
      p=rows[i];
      if(!(p[0]>=last && p[1]>p[0] && p[1]<=total))throw Error("frameError");
      last=p[1];
    }
    for(m=list.getFirstMarker();m;m=list.getNextMarker(m)){
      if(String(m.comments).indexOf("[Snipkit]")===0)
        known[Math.round(m.start.seconds*rate)+"-"+Math.round(m.end.seconds*rate)]=true;
    }
    try{
      for(i=0;i<rows.length;i++){
        p=rows[i];if(known[p[0]+"-"+p[1]])continue;
        m=list.createMarker(p[0]/rate);
        if(!m)throw Error("markerError");
        added.push(m);
        m.name=p[2];
        m.comments="[Snipkit] "+p[2];
        var end=p[1]/rate;
        try{m.end=end;}catch(ignore){}
        if(!m.end||Math.round(m.end.seconds*rate)!==p[1]){
          var time=new Time();time.seconds=end;m.end=time;
        }
        if(Math.round(m.end.seconds*rate)!==p[1])throw Error("markerError");
        try{m.setColorByIndex([0,5,4,3,7,6][i%6]);}catch(ignored){}
      }
    }catch(error){
      for(i=added.length-1;i>=0;i--)try{list.deleteMarker(added[i]);}catch(ignoreDelete){}
      throw Error("markerError");
    }
    return added.length;
  }
  function captions(s,path){
    var project=app.project,root=project.rootItem,file=File(path);
    if(!file.exists)throw Error("captionError");
    var target=root.createBin("Snipkit SRT "+new Date().getTime());
    if(!target||!project.importFiles([file.fsName],true,target,false))throw Error("captionError");
    for(var retry=0;retry<30;retry++){
      if(target.children.numItems){
        var item=target.children[0];
        if(s.createCaptionTrack(item,0))return "added";
        break;
      }
      $.sleep(100);
    }
    throw Error("captionError");
  }
  function size(s){
    var o=s.getSettings();
    return [Number(o.videoFrameWidth),Number(o.videoFrameHeight),Number(o.previewFrameWidth)||0,Number(o.previewFrameHeight)||0].join("|");
  }
  // Release the host event loop after setSettings. CEP verifies on later calls.
  function resize(s,expected,w,h,pw,ph){
    if(size(s)!==expected)throw Error("sizeChanged");
    if(!(w>0&&h>0&&w<=32768&&h<=32768))throw Error("sizeError");
    var o=s.getSettings();
    try{
      o.videoFrameWidth=w;
      o.videoFrameHeight=h;
      if(pw>0&&ph>0&&pw<=w&&ph<=h){
        o.previewFrameWidth=pw;
        o.previewFrameHeight=ph;
      }
      var ok=s.setSettings(o);
      return ok===false?"rejected":"submitted";
    }catch(err){
      return "host: "+String(err.message||err).substring(0,160);
    }
  }
  return {run:function(method,args){
    try{
      var s;
      if(method==="info")return "ok:"+info(active());
      s=check(args[0]);
      if(method==="seek"){
        s.setPlayerPosition(String(Math.round(args[1]*ticks/1000)));
        return "ok:";
      }
      if(method==="audio"){
        if(!s.exportAsMediaDirect(args[1],args[2],0) && !File(args[1]).exists)throw Error("exportError");
        return "ok:";
      }
      if(method==="markers")return "ok:"+markers(s,args[1]);
      if(method==="captions")return "ok:"+captions(s,args[1]);
      if(method==="size")return "ok:"+size(s);
      if(method==="resize")return "ok:"+resize(s,args[1],args[2],args[3],args[4],args[5]);
      throw Error("bridgeError");
    }catch(e){return "err:"+e.message;}
  }};
}());
