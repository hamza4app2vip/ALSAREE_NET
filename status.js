/* Connection status page controller.
 * Preserves MikroTik 64-bit RADIUS traffic quota calculation (low 32-bit word + VSA 18 gigawords).
 * Theme switching is owned by js/portal-theme.js.
 */
(function(){
    'use strict';

    /*
     * WARNING: The default values below are captured from a live RouterOS snapshot.
     * In production RouterOS templates, populate window.STATUS_SESSION_DATA from authentic
     * Hotspot variables: $(remain-bytes-total), $(total-bytes), $(radius17), $(radius18),
     * $(bytes-in), and $(bytes-out).
     */
    var defaultSession={
        remainBytesTotal:'6411934314',
        totalBytes:'6413553103',
        radiusLowWord:'2118585807',
        radiusHighWord:'1',
        bytesIn:'346354',
        bytesOut:'1272435'
    };

    function formatBytes(b,d){
        d=d==null?2:d;
        if(!+b)return '0 بايت';
        var k=1024;
        var dm=d<0?0:d;
        var s=['بايت','كيلوبايت','ميجابايت','جيجابايت','تيرابايت'];
        var i=Math.floor(Math.log(b)/Math.log(k));
        return parseFloat((b/Math.pow(k,i)).toFixed(dm))+' '+s[i];
    }

    // RadiusOS traffic balance helpers begin
    function readCounter(value){
        value=String(value==null?'':value).replace(/^\s+|\s+$/g,'');
        if(!/^\d+$/.test(value))return NaN;
        var number=Number(value);
        return isFinite(number)&&number>=0?number:NaN;
    }

    function radiusTrafficBalance(lowValue,highValue,bytesInValue,bytesOutValue){
        var low=readCounter(lowValue);
        var high=readCounter(highValue);
        if(isNaN(low)||isNaN(high)||(low===0&&high===0))return null;
        var total=high*4294967296+low;
        if(!isFinite(total)||total<=0||total>9007199254740991)return null;
        var bytesIn=readCounter(bytesInValue);
        var bytesOut=readCounter(bytesOutValue);
        if(isNaN(bytesIn))bytesIn=0;
        if(isNaN(bytesOut))bytesOut=0;
        return{remaining:Math.max(0,total-bytesIn-bytesOut),total:total};
    }
    // RadiusOS traffic balance helpers end

    // Expose pure calculation helpers for local verification tests.
    window.StatusCalc={
        formatBytes:formatBytes,
        readCounter:readCounter,
        radiusTrafficBalance:radiusTrafficBalance
    };

    function renderNoData(container,iconClass,message,largeIcon){
        var box=document.createElement('div');
        var icon=document.createElement('i');
        box.className='no-data-box';
        icon.className='fas '+iconClass+' status-empty-icon'+(largeIcon?' status-empty-icon-lg':'');
        icon.setAttribute('aria-hidden','true');
        box.appendChild(icon);
        box.appendChild(document.createTextNode(message));
        container.textContent='';
        container.appendChild(box);
    }

    function renderBalance(){
        var pc=document.getElementById('progress-container');
        if(!pc)return;
        var data=window.STATUS_SESSION_DATA||defaultSession;
        // MikroTik carries quotas above 4 GiB as a 32-bit low word plus VSA 18
        // gigawords. Rebuild the 64-bit value and subtract this session's traffic;
        // otherwise a 6 GiB balance is displayed as only its 2 GiB low word.
        var radiusBalance=radiusTrafficBalance(data.radiusLowWord,data.radiusHighWord,data.bytesIn,data.bytesOut);
        var rem=radiusBalance?radiusBalance.remaining:readCounter(data.remainBytesTotal);
        var tot=radiusBalance?radiusBalance.total:readCounter(data.totalBytes);
        var usedCard=document.getElementById('data-used-card');
        var limitCard=document.getElementById('data-limit-card');

        if(!isNaN(rem)&&!isNaN(tot)){
            if(tot>0){
                if(usedCard)usedCard.style.display='block';
                if(limitCard)limitCard.style.display='block';
                var used=Math.max(0,tot-rem);
                var pct=Math.max(0,Math.min(100,(rem/tot)*100));
                pc.innerHTML='<div class="data-card"><div class="data-title"><i class="fas fa-database status-data-icon" aria-hidden="true"></i>البيانات المتبقية</div><div class="circle-wrap"><svg width="180" height="180" viewBox="0 0 180 180"><circle class="circle-track" cx="90" cy="90" r="80"></circle><circle id="circle-bar" class="circle-bar" cx="90" cy="90" r="80"></circle></svg><div class="circle-inner"><div class="circle-pct" id="circle-pct">0<span>%</span></div><div class="circle-sub" id="circle-sub">---</div></div></div></div>';

                var usedEl=document.getElementById('data-used');
                var limitEl=document.getElementById('data-limit');
                var subEl=document.getElementById('circle-sub');
                var bar=document.getElementById('circle-bar');
                if(usedEl)usedEl.textContent=formatBytes(used);
                if(limitEl)limitEl.textContent=formatBytes(tot);
                if(subEl)subEl.textContent=formatBytes(rem);

                if(bar){
                    var R=80;
                    var C=2*Math.PI*R;
                    bar.style.strokeDasharray=C+' '+C;
                    bar.style.strokeDashoffset=C;
                    setTimeout(function(){
                        bar.style.strokeDashoffset=C-(pct/100)*C;
                        var pctEl=document.getElementById('circle-pct');
                        if(pctEl){
                            pctEl.textContent=(rem<tot?Math.min(pct,99.9):pct).toFixed(1);
                            var unit=document.createElement('span');
                            unit.textContent='%';
                            pctEl.appendChild(unit);
                        }
                    },100);
                }
            }else{
                renderNoData(pc,'fa-infinity','باقة غير محدودة البيانات',true);
            }
        }else{
            renderNoData(pc,'fa-info-circle','لا توجد معلومات عن رصيد الباقة',false);
        }
    }

    function updateHeaderDate(){
        var hd=document.getElementById('hdr-date');
        if(!hd)return;
        var now=new Date();
        var day='';
        var hijri='';
        var daySpan=document.createElement('span');
        var dateStrong=document.createElement('strong');
        try{day=now.toLocaleDateString('ar-SA',{weekday:'long'});}
        catch(e){day=now.toLocaleDateString('ar',{weekday:'long'});}
        try{hijri=now.toLocaleDateString('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'});}
        catch(e){hijri=now.toLocaleDateString('ar-SA');}
        daySpan.textContent=day;
        dateStrong.textContent=hijri;
        hd.textContent='';
        hd.appendChild(daySpan);
        hd.appendChild(dateStrong);
    }

    function updateLastUpdated(){
        var updated=document.getElementById('last-updated');
        if(!updated)return;
        try{
            updated.textContent='آخر تحديث: '+new Date().toLocaleTimeString('ar-SA',{hour:'numeric',minute:'2-digit'});
        }catch(e){
            updated.textContent='تم تحديث البيانات الآن';
        }
    }

    function init(){
        renderBalance();
        updateHeaderDate();
        updateLastUpdated();
    }

    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
    else init();
})();
