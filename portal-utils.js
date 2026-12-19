/* Shared ES5-compatible utilities for captive portal webviews. */
(function(global){
    'use strict';

    function supportsCustomProperties(){
        try{
            return !!(global.CSS&&global.CSS.supports&&global.CSS.supports('color','var(--compat)'));
        }catch(e){
            return false;
        }
    }

    function toLatinDigits(value){
        if(value==null)return '';
        return String(value)
            .replace(/[\u0660-\u0669]/g,function(d){return String.fromCharCode(d.charCodeAt(0)-0x0660+48);})
            .replace(/[\u06F0-\u06F9]/g,function(d){return String.fromCharCode(d.charCodeAt(0)-0x06F0+48);});
    }

    function cleanDigits(value){
        return toLatinDigits(value||'').replace(/[^0-9]/g,'');
    }

    function getCookie(name){
        var prefix=name+'=';
        var parts=document.cookie?document.cookie.split(';'):[];
        var i;
        var part;
        for(i=0;i<parts.length;i++){
            part=parts[i].replace(/^\s+/,'');
            if(part.indexOf(prefix)===0){
                try{return decodeURIComponent(part.substring(prefix.length));}
                catch(e){return part.substring(prefix.length);}
            }
        }
        return '';
    }

    function setCookie(name,value,days){
        var expires='';
        var date;
        if(days){
            date=new Date();
            date.setTime(date.getTime()+(days*24*60*60*1000));
            expires='; expires='+date.toUTCString();
        }
        document.cookie=name+'='+encodeURIComponent(value)+expires+'; path=/; SameSite=Lax';
    }

    function storageGet(storage,key){
        try{return storage?storage.getItem(key):null;}catch(e){return null;}
    }

    function storageSet(storage,key,value){
        try{if(storage)storage.setItem(key,value);return true;}catch(e){return false;}
    }

    function storageRemove(storage,key){
        try{if(storage)storage.removeItem(key);return true;}catch(e){return false;}
    }

    function fallbackCopy(text,onSuccess,onError){
        var area=document.createElement('textarea');
        var copied=false;
        area.value=String(text||'');
        area.setAttribute('readonly','');
        area.style.position='fixed';
        area.style.opacity='0';
        area.style.top='-9999px';
        document.body.appendChild(area);
        area.select();
        try{copied=document.execCommand('copy');}catch(e){copied=false;}
        document.body.removeChild(area);
        if(copied){
            if(typeof onSuccess==='function')onSuccess();
        }else if(typeof onError==='function'){
            onError();
        }
    }

    function copyText(text,onSuccess,onError){
        var value=String(text||'');
        try{
            if(global.navigator&&global.navigator.clipboard&&global.navigator.clipboard.writeText){
                global.navigator.clipboard.writeText(value).then(function(){
                    if(typeof onSuccess==='function')onSuccess();
                }).catch(function(){
                    fallbackCopy(value,onSuccess,onError);
                });
                return;
            }
        }catch(e){}
        fallbackCopy(value,onSuccess,onError);
    }

    global.PortalUtils={
        supportsCustomProperties:supportsCustomProperties,
        toLatinDigits:toLatinDigits,
        cleanDigits:cleanDigits,
        getCookie:getCookie,
        setCookie:setCookie,
        storageGet:storageGet,
        storageSet:storageSet,
        storageRemove:storageRemove,
        copyText:copyText
    };
})(window);
