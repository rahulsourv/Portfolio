// Runs inline in <head> before first paint and applies a saved night theme and snowfall, so there's no
// flash. Day without snow is the default (no attributes). Kept out of the "use client" theme module so
// the server layout can read it as a plain string.
export const THEME_INIT_SCRIPT = `try{var d=document,r=d.documentElement;if(localStorage.getItem('snow')==='on')r.dataset.snow='';if(localStorage.getItem('theme')==='dark'){r.dataset.theme='dark';var m=d.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#0c1433')}}catch(e){}`;
