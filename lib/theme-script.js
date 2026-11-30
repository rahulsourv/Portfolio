// Runs inline in <head> before first paint: applies a saved light theme so there's no flash.
// Dark is the default (no attribute). Kept out of the "use client" theme module so the
// server layout can read it as a plain string.
export const THEME_INIT_SCRIPT = `try{if(localStorage.getItem('theme')==='light'){document.documentElement.dataset.theme='light'}}catch(e){}`;
