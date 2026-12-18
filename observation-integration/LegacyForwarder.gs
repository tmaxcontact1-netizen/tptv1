
/** Keeps previously shared Studio URLs usable after the workspace moves. */
function doGet(event) {
  const values=event?.parameter||{};
  const query=[];
  const uuid=value=>typeof value==='string'&&/^[a-f0-9-]{36}$/i.test(value);
  if(uuid(values.shared))query.push('shared='+encodeURIComponent(values.shared));
  else if(uuid(values.visit))query.push('visit='+encodeURIComponent(values.visit));
  else {
    query.push('observations=1');
    if(typeof values.person==='string'&&/^[a-zA-Z0-9:_-]{1,150}$/.test(values.person)){
      query.push('person='+encodeURIComponent(values.person));
      if(/^20(?:26|27|28|29|30|31)$/.test(values.year||''))query.push('year='+encodeURIComponent(values.year));
    }
  }
  const url='https://script.google.com/a/macros/bayanschool.edu.bh/s/AKfycby6A2JE_rovzL2Kv2UNuQQNuJpauX9dCdqcFyHO2fI_g2k5o_w74AU0okIBmL22jhrR/exec?'+query.join('&amp;');
  return HtmlService.createHtmlOutput('<!doctype html><html><head><base target="_top"><meta name="viewport" content="width=device-width,initial-scale=1"></head>'+
    '<body style="font:16px system-ui;color:#173f34;margin:40px;background:#f8f7f2"><h1>Observation Studio has moved</h1>'+
    '<p>Continue to Observation Studio inside The Periodic Table.</p><p><a href="'+url+'">Open in The Periodic Table</a></p></body></html>')
    .setTitle('Observation Studio has moved');
}
