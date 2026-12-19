(function(){
    'use strict';

    /*
     * التحكم في ظهور إعلانات الصفحة الرئيسية:
     * true  = إظهار الإعلان
     * false = إخفاء الإعلان
     *
     * showAllOffers يغلق أو يشغّل جميع الإعلانات دفعة واحدة.
     * ويمكن إبقاؤه true ثم التحكم في كل إعلان بشكل مستقل.
     */
    var offerVisibility={
        showAllOffers:false,
        showNewPackageOffer:false,
        showHomeDeliveryOffer:false
    };

    var packageAppearances={
        featured:'pkg--featured',
        emerald:'pkg--emerald',
        'metallic-gold':'pkg--metallic-gold'
    };
    var packageIconPaths={
        'fa-wifi':'M3 9a14 14 0 0 1 18 0M6 12a9.5 9.5 0 0 1 12 0m-9 3a4.8 4.8 0 0 1 6 0m-3 3h.01',
        'fa-rocket':'M4 8h15m-4-4 4 4-4 4m5 4H5m4-4-4 4 4 4',
        'fa-tags':'m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10m-4-16 8 4',
        'fa-gem':'M3 9l4-5h10l4 5-9 11zM3 9h18m-4-5-2 5-3 11L9 9 7 4',
        'fa-crown':'m3 7 4.5 4L12 5l4.5 6L21 7l-2.5 10h-13zM6 20h12',
        'fa-database':'M20 6c0 1.7-3.6 3-8 3S4 7.7 4 6s3.6-3 8-3 8 1.3 8 3ZM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
        'fa-calendar':'M7 3v4m10-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
        'fa-clock':'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5v5l3 2'
    };

    function text(value,fallback){
        return value==null||value===''?(fallback||''):String(value);
    }

    function replaceNameTemplate(value,name){
        return text(value).replace(/\{name\}/g,name);
    }

    function setTextForSelector(selector,value){
        var nodes=document.querySelectorAll(selector);
        var i;
        for(i=0;i<nodes.length;i++)nodes[i].textContent=value;
    }

    function setHrefForSelector(selector,value){
        var nodes=document.querySelectorAll(selector);
        var i;
        if(!value)return;
        for(i=0;i<nodes.length;i++)nodes[i].setAttribute('href',value);
    }

    function setOfferVisible(selector,visible){
        var nodes=document.querySelectorAll(selector);
        var i;
        for(i=0;i<nodes.length;i++){
            if(visible){
                nodes[i].removeAttribute('hidden');
                nodes[i].removeAttribute('aria-hidden');
            }else{
                nodes[i].setAttribute('hidden','hidden');
                nodes[i].setAttribute('aria-hidden','true');
            }
        }
    }

    function applyOfferVisibility(config){
        var showAll=offerVisibility.showAllOffers!==false;
        var showKuraimi=!!(config&&config.features&&config.features.kuraimiPurchase===true);
        setOfferVisible('.limited-package-offer',showAll&&offerVisibility.showNewPackageOffer!==false);
        setOfferVisible('.home-ad-card',showAll&&offerVisibility.showHomeDeliveryOffer!==false);
        setOfferVisible('[data-kuraimi-only]',showKuraimi);
        setOfferVisible('[data-kuraimi-disabled-notice]',!showKuraimi);
        var showPoints=!!(config&&config.features&&config.features.pointsSystem===true);
        setOfferVisible('[data-points-only]',showPoints);
    }

    function setPhoneForSelector(selector,value,replaceText){
        var nodes=document.querySelectorAll(selector);
        var phone=text(value).replace(/[^0-9+]/g,'');
        var i;
        if(!phone)return;
        for(i=0;i<nodes.length;i++){
            if(nodes[i].tagName&&nodes[i].tagName.toLowerCase()==='a')nodes[i].setAttribute('href','tel:'+phone);
            if(replaceText)nodes[i].textContent=text(value);
        }
    }

    function applyTemplates(name){
        var nodes=document.querySelectorAll('[data-network-name-template]');
        var i;
        for(i=0;i<nodes.length;i++)nodes[i].textContent=replaceNameTemplate(nodes[i].getAttribute('data-network-name-template'),name);
    }

    function setImage(image,source,fallback,name){
        if(!image||!source)return;
        image.setAttribute('src',source);
        image.setAttribute('alt',name);
        image.setAttribute('data-network-fallback',fallback||'');
        image.onerror=function(){
            var next=this.getAttribute('data-network-fallback');
            this.onerror=null;
            if(next)this.src=next;
        };
    }

    function applyImages(config,name){
        var logos=config.logos||{};
        var wide=document.querySelectorAll('[data-network-logo-wide]');
        var square=document.querySelectorAll('[data-network-logo-square]');
        var i;
        for(i=0;i<wide.length;i++)setImage(wide[i],logos.wide,logos.wideFallback,name);
        for(i=0;i<square.length;i++)setImage(square[i],logos.square,logos.squareFallback,name);
    }

    function safeCssUrl(value){
        return 'url("'+text(value).replace(/["\\\n\r]/g,'')+'")';
    }

    function applyHeaderImages(config){
        var images=config.headerImages||{};
        var headers=document.querySelectorAll('[data-network-header]');
        var color=(config.colors&&config.colors.header)||'#082b49';
        var i;
        if(!images.modern&&!images.fallback)return;
        for(i=0;i<headers.length;i++){
            headers[i].style.backgroundColor=color;
            headers[i].style.backgroundImage='linear-gradient(180deg,rgba(3,19,35,.1),rgba(3,19,35,.58)),'+safeCssUrl(images.modern||images.fallback)+','+safeCssUrl(images.fallback||images.modern);
            headers[i].style.backgroundPosition='center,center,center';
            headers[i].style.backgroundSize='auto,cover,cover';
            headers[i].style.backgroundRepeat='no-repeat,no-repeat,no-repeat';
        }
    }

    function applyColors(config){
        var colors=config.colors||{};
        var root=document.documentElement;
        if(!root.style||typeof root.style.setProperty!=='function')return;
        if(colors.brand)root.style.setProperty('--brand',colors.brand);
        if(colors.brandStrong)root.style.setProperty('--brand-strong',colors.brandStrong);
        if(colors.gold)root.style.setProperty('--gold',colors.gold);
    }

    function applyContactsAndLinks(config){
        var contacts=config.contacts||{};
        var links=config.links||{};
        setPhoneForSelector('[data-network-phone-primary]',contacts.supportPrimary,true);
        setPhoneForSelector('[data-network-phone-primary-link]',contacts.supportPrimary,false);
        setPhoneForSelector('[data-network-phone-secondary]',contacts.supportSecondary,true);
        setPhoneForSelector('[data-network-phone-secondary-link]',contacts.supportSecondary,false);
        setOfferVisible('[data-network-phone-secondary-link]',!!String(contacts.supportSecondary||'').replace(/[^0-9]/g,''));
        setPhoneForSelector('[data-network-phone-sales]',contacts.sales,true);
        setPhoneForSelector('[data-network-phone-sales-link]',contacts.sales,false);
        setHrefForSelector('[data-network-whatsapp]',links.whatsapp);
        setHrefForSelector('[data-network-support-whatsapp]',links.supportWhatsapp);
        setHrefForSelector('[data-network-points-portal]',links.pointsPortal);
        if(links.pointsPortal)setTextForSelector('[data-network-points-text]',links.pointsPortal);
        var copyButtons=document.querySelectorAll('[data-network-points-copy]');
        var i;
        if(links.pointsPortal){
            for(i=0;i<copyButtons.length;i++)copyButtons[i].setAttribute('data-copy-text',links.pointsPortal);
        }
        var liveStream=config.liveStream||{};
        if(liveStream.url){
            setHrefForSelector('[data-network-live-link]',liveStream.url);
            setTextForSelector('[data-network-live-url]',liveStream.url);
        }
        setOfferVisible('[data-live-stream-only]',liveStream.enabled!==false&&!!liveStream.url);
        var kuraimi=config.kuraimi||{};
        if(kuraimi.hasibAccount){
            setTextForSelector('[data-network-kuraimi-account]',kuraimi.hasibAccount);
            var kuraimiCopyButtons=document.querySelectorAll('[data-network-kuraimi-copy]');
            for(i=0;i<kuraimiCopyButtons.length;i++){
                kuraimiCopyButtons[i].setAttribute('data-copy-value',kuraimi.hasibAccount);
            }
        }
    }

    function createPackageIcon(name,fallback){
        var namespace='http://www.w3.org/2000/svg';
        var svg=document.createElementNS(namespace,'svg');
        var path=document.createElementNS(namespace,'path');
        var knownIcon=Object.prototype.hasOwnProperty.call(packageIconPaths,name);
        svg.setAttribute('viewBox','0 0 24 24');
        svg.setAttribute('aria-hidden','true');
        svg.setAttribute('focusable','false');
        path.setAttribute('d',packageIconPaths[knownIcon?name:fallback]);
        svg.appendChild(path);
        return svg;
    }

    function setAllowance(heading,value){
        var parts=value.match(/^([0-9٠-٩۰-۹]+(?:[.,٫][0-9٠-٩۰-۹]+)?)\s+(.+)$/);
        if(!parts){
            heading.textContent=value;
            return;
        }
        var amount=document.createElement('bdi');
        var unit=document.createElement('span');
        amount.dir='ltr';
        amount.textContent=parts[1];
        unit.className='pkg-unit';
        unit.textContent=parts[2];
        heading.appendChild(amount);
        heading.appendChild(document.createTextNode(' '));
        heading.appendChild(unit);
    }

    function createPackage(item){
        var li=document.createElement('li');
        var summary=document.createElement('div');
        var icon=document.createElement('span');
        var allowance=document.createElement('div');
        var label=document.createElement('span');
        var heading=document.createElement('h2');
        var details=document.createElement('ul');
        var cost=document.createElement('div');
        var price=document.createElement('bdi');
        var currency=document.createElement('span');
        var list=Array.isArray(item.details)?item.details:[];
        var allowanceIndex=-1;
        var i;

        for(i=0;i<list.length;i++){
            if(list[i]&&list[i].icon==='fa-database'){
                allowanceIndex=i;
                break;
            }
        }
        if(allowanceIndex===-1&&list.length&&list[0]&&!list[0].icon)allowanceIndex=0;

        li.className='pkg';
        if(Object.prototype.hasOwnProperty.call(packageAppearances,item.appearance)){
            li.classList.add(packageAppearances[item.appearance]);
        }
        summary.className='pkg-summary';
        icon.className='pkg-mark';
        icon.appendChild(createPackageIcon(item.icon,'fa-wifi'));
        allowance.className='pkg-allowance';
        label.className='pkg-caption';
        label.textContent=allowanceIndex===-1?'':'سعة الباقة';
        heading.className='pkg-data';
        setAllowance(heading,allowanceIndex===-1?'باقة الإنترنت':text(list[allowanceIndex].text));
        allowance.appendChild(label);
        allowance.appendChild(heading);
        cost.className='pkg-cost';
        price.className='pkg-price';
        price.dir='ltr';
        price.textContent=text(item.price);
        currency.className='pkg-cur';
        currency.textContent=text(item.currency,'ريال');
        cost.appendChild(price);
        cost.appendChild(currency);
        summary.appendChild(cost);
        summary.appendChild(allowance);
        summary.appendChild(icon);
        li.appendChild(summary);

        details.className='pkg-meta';
        details.setAttribute('role','list');
        for(i=0;i<list.length;i++){
            if(i===allowanceIndex||!list[i])continue;
            var detail=document.createElement('li');
            var detailText=document.createElement('span');
            detail.appendChild(createPackageIcon(list[i].icon,'fa-database'));
            detailText.textContent=text(list[i].text);
            detail.appendChild(detailText);
            details.appendChild(detail);
        }
        if(details.firstChild)li.appendChild(details);

        if(item.badge){
            var badge=document.createElement('p');
            badge.className='pkg-badge';
            badge.textContent=text(item.badge);
            li.appendChild(badge);
        }
        return li;
    }

    function renderPackages(config){
        var container=document.getElementById('packages-list');
        var description=document.getElementById('packages-description');
        var packages=config.packages;
        var fragment;
        var i;
        if(description&&config.packagesDescription)description.textContent=text(config.packagesDescription);
        if(!container||Object.prototype.toString.call(packages)!=='[object Array]')return;
        fragment=document.createDocumentFragment();
        for(i=0;i<packages.length;i++)fragment.appendChild(createPackage(packages[i]||{}));
        while(container.firstChild)container.removeChild(container.firstChild);
        container.appendChild(fragment);
    }

    function pageTitle(page,name){
        var titles={
            login:'تسجيل الدخول - '+name,
            packages:'باقات الإنترنت - '+name,
            services:'الخدمات - '+name,
            kuraimi:'شراء الكرت من الكريمي - '+name,
            guide:'دليل نظام النقاط - '+name,
            status:'حالة الاتصال - '+name,
            success:'تم تسجيل الدخول - '+name,
            logout:'تم تسجيل الخروج - '+name,
            mac:'إيقاف الماك العشوائي - '+name,
            instructions:'تعليمات البث - '+name,
            block:'تنبيه الحظر - '+name,
            advice:'نصائح - '+name
        };
        return titles[page]||name;
    }

    function apply(){
        var config=window.NETWORK_CONFIG||{};
        var name=text(config.name,'اسم الشبكة');
        var shortName=text(config.shortName,name);
        var page=document.body?document.body.getAttribute('data-network-page'):'';
        document.title=pageTitle(page,name);
        setTextForSelector('[data-network-name]',name);
        setTextForSelector('[data-network-short-name]',shortName);
        applyTemplates(name);
        applyImages(config,name);
        applyHeaderImages(config);
        applyColors(config);
        applyContactsAndLinks(config);
        applyOfferVisibility(config);
        renderPackages(config);
    }

    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);
    else apply();
})();
