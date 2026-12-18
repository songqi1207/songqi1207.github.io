function signal(type,value){if(parent!==window)parent.postMessage({parcel:true,type,value},location.origin)}
function onCommand(name,fn){window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.command===name)fn()})}
function getParcel(){try{return parent!==window?parent.parcelConfig:window.PARCEL_CONFIG}catch{return window.PARCEL_CONFIG}}
