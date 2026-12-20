const modes=['Classic','Widescreen','Fullscreen']
export const view={
 mode:Math.max(0,modes.indexOf(localStorage.getItem('riot.display')||'')),
 get name(){return modes[this.mode]},
 side:0,
 get zoom(){return this.mode===0?1:.9},
 get margin(){return Math.floor((480+this.side)/this.zoom-480)}
}
const screen=document.querySelector('canvas')!
export function fit(){
 const bounds=document.body.getBoundingClientRect(),css=getComputedStyle(document.body)
 const w=bounds.width-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)
 const h=bounds.height-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)
 view.side=view.mode===2?Math.min(300,Math.max(0,Math.floor(270*w/h-480))):0
 const width=960+2*view.side
 const scale=Math.min(w/width,h/540)
 if(screen.width!==width)screen.width=width
 screen.style.width=width*scale+'px'
 screen.style.height=540*scale+'px'
}
export function display(mode:number){
 view.mode=mode;localStorage.setItem('riot.display',view.name)
 fit()
 if(mode===2&&!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(fit)
 if(mode!==2&&document.fullscreenElement)document.exitFullscreen().catch(fit)
}
addEventListener('resize',fit)
visualViewport?.addEventListener('resize',fit)
document.addEventListener('fullscreenchange',()=>{
 if(!document.fullscreenElement&&view.mode===2){view.mode=0;localStorage.setItem('riot.display',view.name)}
 fit()
})
fit()
