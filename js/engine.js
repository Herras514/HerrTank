// Extracted from supplied Paper Reef client; local adapter below.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
let W=0,H=0,DPR=1; const fish=[], clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
const floorY=z=>H*(.91-.08*z), parShift=()=>({x:0,y:0});
const PHOTO=false, glowing=false,sparks=false,LITE=false,LITE2=false,LITE3=false,reduceMotion=false;
const renderPasses={count(){}}, creatureRect=()=>{},drawSpot=()=>{},drawNameTag=()=>{};
const EDGE_OUT = 0.4, EDGE_MAX = 0.6, EDGE_TURN_S = 1.6;   // how far past the glass a swimmer may go (fraction of its width), the hard limit, and how long a turn takes
// Turning is a manoeuvre, not a mirror. faceCur runs on a spring, so the body swings past the new heading and
// settles back into it instead of easing flat; the overshoot reverses, which whips the tail one way and then the
// other. whip (0..1) is how hard the fish is in the turn: the renderer uses it to bend the body and lean it over,
// and the fish loses a little speed through the turn the way a real one does.
function newBubble(x,y,r){return {x:x/W,y:y/H,r,v:rand(.02,.07)};}
