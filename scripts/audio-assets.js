import {readFileSync} from "node:fs";
export function verifyAssets(manifest,read=readFileSync){
  const paths=Object.values(manifest);
  if(!paths.length)throw Error("Danh mục giọng đọc trống");
  for(const url of paths){
    if(!/^\/audio\/speaking\/[a-f0-9]{16}\.mp3$/.test(url))throw Error("Đường dẫn MP3 sai "+url);
    let data;
    try { data=read("public"+url) }
    catch { throw Error("Thiếu tệp giọng đọc "+url) }
    if(data.length<=512||data[0]!==255||(data[1]&224)!==224) throw Error("MP3 không hợp lệ "+url);
  }
  return paths.length;
}
export function audioAssets(){
  return {name:"check-voicevox",apply:"build",buildStart(){
    const count=verifyAssets(JSON.parse(readFileSync("src/data/speaking-audio.json","utf8")));
    console.log("Checked "+count+" VOICEVOX files");
  }};
}
