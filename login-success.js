(function(){
    'use strict';
    if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) &&
        /(?:^|[?&])preview=speed(?:&|$)/.test(location.search)) return;
    var PENDING_KEY='pendingHotspotLogin';
    var RECENT_KEY='recentCards';
    try{
        var raw=sessionStorage.getItem(PENDING_KEY);
        if(!raw)return;
        var pending=JSON.parse(raw);
        sessionStorage.removeItem(PENDING_KEY);
        if(!pending||!pending.remember||!pending.username||!pending.createdAt||Date.now()-pending.createdAt>600000)return;
        localStorage.setItem('rememberLoginEnabled','1');
        localStorage.setItem('savedUsername',String(pending.username));
        if(pending.points)localStorage.setItem('pointsAccountLogin',String(pending.points));
        else localStorage.removeItem('pointsAccountLogin');
        var list=[];
        try{list=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]')}catch(e){list=[]}
        if(!Array.isArray(list))list=[];
        list=list.filter(function(card){return card!==pending.username});
        list.unshift(String(pending.username));
        localStorage.setItem(RECENT_KEY,JSON.stringify(list.slice(0,3)));
    }catch(e){
        try{sessionStorage.removeItem(PENDING_KEY)}catch(x){}
    }
})();
