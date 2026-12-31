// Thin outlined symbols, with larger tap targets provided by the controls.
const icon = (()=>{
 const paths = {
 sound:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5V4Zm4.5 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5V4Zm5 5 6 6m0-6-6 6"/>',
 help:'<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .5-1.5 1-1.5 2.2m0 3.2v.1"/>',
 gear:'<path d="m10 2-.6 2.5-2.1 1.2L4.9 5l-2.1 3.6 1.8 1.9v3l-1.8 1.9L5 19l2.3-.7 2.1 1.2L10 22h4l.6-2.5 2.1-1.2 2.4.7 2.1-3.6-1.8-1.9v-3l1.8-1.9L19.1 5l-2.4.7-2.1-1.2L14 2z"/><circle cx="12" cy="12" r="3.25"/>',
 sliders:'<path d="M3 6h5m4 0h9M3 18h9m4 0h5M3 12h11m4 0h3"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
 people:'<circle cx="9" cy="8" r="3.6"/><path d="M2 20v-1.5c0-6 14-6 14 0V20M16 4.5a3.65 3.65 0 0 1 0 7M18 14.7c2 .6 4 1.5 4 4V20"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1c0-7 16-7 16 0v1"/>',
 bot:'<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 3v4m-2-4h2M2 12v3m20-3v3M9 12v2m6-2v2"/>',
 plug:'<path d="M7 12 4 9m11 11-3-3M9 9l6 6-3 3a4.25 4.25 0 1 1-6-6l3-3Zm-3 9-4 4M21 3l-4 4m-4-2 6 6m-7 0 2-2m-1 4 2-2"/>',
 link:'<path d="m10 13 4-4M8 9l4-4a5 5 0 1 1 7 7l-3 3m0-1-4 4a5 5 0 1 1-7-7l3-3"/>',
 edit:'<path d="m14 5 5 5m-16 11 5-1L21 7a2.4 2.4 0 0 0 0-3l-1-1a2.4 2.4 0 0 0-3 0L4 16Z"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 4a2 2 0 0 1 3-1.7l13 8a2 2 0 0 1 0 3.4L8 21.6A2 2 0 0 1 5 20Z"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 minus:'<path d="M5 12h14"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',
 stack:'<path d="m12 3 10 5-10 5L2 8zm10 9-10 5-10-5m20 4-10 5-10-5"/>',
 cards:'<rect x="9" y="5" width="12" height="16" rx="2"/><path d="m6 18-3-1a2 2 0 0 1-1-2L5 4c.2-1.1 1-1.9 2.4-1.6L15 4.5M13 9h4m-4 4h2"/>',
 clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 7v6l3.5 2"/>',
 history:'<path d="M3.5 10a8.8 8.8 0 1 1 1 7M3 5v5h5m4-3v6l3 2"/>',
 replay:'<path d="M20.7 9A9 9 0 0 0 4.4 7L3 10m0-6v6h6m-5.7 5a9 9 0 0 0 16.3 2l1.4-3m0 6v-6h-6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 local:'<rect x="2.5" y="4" width="19" height="13.5" rx="2"/><path d="M8 21h8m-4-3v3"/>',
 mic:'<rect x="8.5" y="2" width="7" height="13" rx="3.5"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
 trophy:'<path d="M6 3h12v6c0 9-12 9-12 0V3Zm0 2H2v2c0 3 2 5 5 5m11-7h4v2c0 3-2 5-5 5M12 16v5m-5 0h10"/>',
 medal:'<path d="m7 15-2 7 7-3 7 3-2-7"/><circle cx="12" cy="9" r="7"/>',
 more:'<path d="M5 12h.1m7 0h.1m7 0h.1" stroke-width="4"/>',
 trash:'<path d="M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
 spark:'<path d="m13 2-9 12h7l-1 8 10-13h-8l1-7Z"/>',
 settings:'<path d="M2 7h4m5 0h11M2 17h11m5 0h4"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 info:'<circle cx="12" cy="12" r="9.4"/><path d="M12 11v5m0-9v.1"/>',
 file:'<path d="M6 2h7l5 5v15H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm6 0v6h6m-9 5h5m-5 4h5"/>'
 };
 return (name,size=20)=>'<svg class="icon" width="'+size+'" height="'+size+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true">'+paths[name]+'</svg>';
})();
