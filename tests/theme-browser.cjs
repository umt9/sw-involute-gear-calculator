"use strict";
const assert = require("node:assert/strict");
module.exports = async ({base,device,cmd,evaluate,wait,sleep,screenshot}) => {
  await cmd("Page.navigate",{url:base+"#planet"});
  await wait('document.querySelector("#pg-art svg")');
  for (const width of [1440,390,320]) {
    await device(width,width===1440 ? 1050 : 850);
    for (const dark of [true,false]) {
      await evaluate('if(document.querySelector("#theme-toggle").checked!=='+dark+') document.querySelector("#theme-toggle").click()');
      let reference;
      for(const id of ["pair","planet","single"]) {
        await evaluate('location.hash="'+id+'"');
        await wait('!document.querySelector("#'+id+'").hidden');
        await sleep(150);
        const data = await evaluate(`(()=>{
          const page=document.querySelector("#${id}");
          const el=q=>page.querySelector(q);
          const style=q=>getComputedStyle(el(q));
          const play=el(".drawing-header button[id$='-play']");
          const btn=getComputedStyle(play);
          const board=style(".drawing, .pg-stage");
          const head=style(".drawing-header h2");
          const card=style(".drawing-panel, .pg-canvas");
          const bounds=play.getBoundingClientRect();
          el(".drawing-header").scrollIntoView({block:"nearest"});
          return {palette:[card.backgroundColor,card.borderColor,board.backgroundColor,board.backgroundImage,
            board.backgroundSize,head.color,head.fontSize,btn.color,btn.backgroundColor,btn.fontSize,btn.borderRadius],
            visible:bounds.width>0 && bounds.left>=0 && bounds.right<=innerWidth+1,
            overflow:document.documentElement.scrollWidth-innerWidth};
        })()`);
        assert.equal(data.visible,true,id+" play button");
        assert.ok(data.overflow<=1,id+" overflow "+data.overflow);
        assert.equal(data.palette[2],dark?"rgb(27, 31, 36)":"rgb(244, 247, 250)");
        if(reference) assert.deepEqual(data.palette,reference,id+" preview");
        reference=data.palette;
        if(width!==320){
          await evaluate('scrollTo(0,0)');
          await sleep(100);
          await screenshot(id+"-"+(dark?"dark":"light")+"-"+width);
        }
      }
      console.log("PASS",width,dark?"dark":"light","single, pair, planet");
    }
  }
};
