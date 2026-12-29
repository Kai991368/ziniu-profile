'use strict';
const speechLines=[
 [0.0, 2.23, "我们当听到人家说中国如此强大"],
 [2.23, 3.94, "如此科技，如此先进的时候"],
 [3.94, 5.79, "是不是我们作为一个国人很自豪？"],
 [5.88, 6.3, "（观众）是！"],
 [6.3, 8.64, "所以，我们作为一个民族企业"],
 [8.64, 11.66, "爱国一定是我们这个企业的基因"],
 [11.68, 14.17, "我们一定是去坚决拥护党，拥护祖国"],
 [14.24, 16.83, "第二，良知"],
 [17.2, 18.48, "良知"],
 [18.68, 20.89, "一定要做一个有良知的企业"],
 [21.177, 23.727, "我们永远要把学员的利益放在第一位"],
 [23.727, 25.937, "如何帮助学员提高盈利能力"],
 [26.097, 28.357, "永远把合伙人的利益放在第一位"],
 [28.357, 31.277, "如何让合伙人增加更多的盈利点"],
 [31.507, 34.467, "所以说，我们永远要做一个有良知的企业"],
 [34.467, 35.957, "在过去是这样子"],
 [35.957, 37.127, "现在是这样子"],
 [37.127, 38.497, "未来也是这样子"],
 [38.557, 41.187, "能够去感恩、奉献、敬业"],
 [41.187, 44.267, "整个生态永远秉承着利他的原则"]
];
function attachSpeechCaptions(video){
  if(!video.addTextTrack||!window.VTTCue)return;
  const track=video.addTextTrack('captions','简体中文','zh-CN');
  track.mode='showing';
  for(const [start,end,words] of speechLines) track.addCue(new VTTCue(start,end,words));
  return track;
}
if(typeof module!=='undefined'&&module.exports)module.exports=speechLines;
