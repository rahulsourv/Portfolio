// Runs inline in <head> before first paint: marks that JS runs (so entrance start states may hide
// content without risking a blank page when it doesn't), and applies a saved light theme so
// there's no flash. Dark is the default (no attribute). Kept out of the "use client" theme module
// so the server layout can read it as a plain string.
export const THEME_INIT_SCRIPT = `document.documentElement.classList.add('js');try{if(localStorage.getItem('theme')==='light'){document.documentElement.dataset.theme='light';var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#ece6da')}}catch(e){}`;
