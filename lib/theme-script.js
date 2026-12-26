// Runs inline in <head> before first paint: sets the season from the month in Kolkata (UTC+5:30) and
// applies a saved night theme and snowfall, so there's no flash. Kept out of the "use client" modules so
// the server layout can read it as a plain string. The month table matches SEASONS in lib/season.js.
const MONTHS = ["winter", "spring", "spring", "summer", "summer", "monsoon", "monsoon", "monsoon", "monsoon", "autumn", "autumn", "winter"];

export const THEME_INIT_SCRIPT = `try{var r=document.documentElement;r.dataset.season=${JSON.stringify(MONTHS)}[new Date(Date.now()+198e5).getUTCMonth()];if(localStorage.getItem('snow')==='on')r.dataset.snow='';if(localStorage.getItem('theme')==='dark')r.dataset.theme='dark'}catch(e){}`;
