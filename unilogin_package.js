document.domain="4399.com";
function getScore(param){if(isIE()){document.getElementById("flashgame").submitscore(param);}else{document.getElementById("flashgame1").submitscore(param);}}
function setGameStatus(bool){parent.setGameStatus(bool);}
function Replay(){parent.Replay();}
function loginSuccess(){parent.loginSuccess();}
function logoutSuccess(){parent.logoutSuccess();}
function flash_return(str){parent.flash_return(str);}
function showkzbtn(){parent.showkzbtn();}
function get_max_day_score(){return parent.get_max_day_score();}
function get_pkid(){return parent.get_pkid();}
function getGameInfo(){return parent.getGameInfo();}
function getPauth(){return parent.getPauth();}
function closeLogRegWindow(){if(isIE()){try{document.getElementById("flashgame").closeLogRegWindow();}catch(e){}}else{try{document.getElementById("flashgame1").closeLogRegWindow();}catch(e){}}}
function cutshot(){if(isIE()){try{document.getElementById("flashgame").cutshot();}catch(e){}}else{try{document.getElementById("flashgame1").cutshot();}catch(e){}}}
function cutLShot(){if(isIE()){try{document.getElementById("flashgame").login_cutshot1();}catch(e){}}else{try{document.getElementById("flashgame1").login_cutshot1();}catch(e){}}}
function cutKShot(){if(isIE()){try{document.getElementById("flashgame").login_cutshot2();parent.killkzbtn();}catch(e){}}else{try{document.getElementById("flashgame1").login_cutshot2();parent.killkzbtn();}catch(e){}}}
function showcomment(commerid,picurl){parent.showcomment(commerid,picurl);}
function toggleSound(num){if(isIE()){try{return document.getElementById("flashgame").toggleSound(num);}catch(e){return 0;}}else{try{return document.getElementById("flashgame1").toggleSound(num);}catch(e){return 0;}}}
function toggleGame(bools){if(isIE()){try{return document.getElementById("flashgame").toggleGame(bools);}catch(e){}}else{try{return document.getElementById("flashgame1").toggleGame(bools);}catch(e){}}}
function rdscore(instant){parent.rdscore(instant);}
function isIE(){return 	!!window.ActiveXObject;}
function savenote(){if(isIE()){try {document.getElementById("flashgame").SaveGameData_v1();}catch(e){}}else{try {document.getElementById("flashgame1").SaveGameData_v1();}catch(e){}}}
function readnote(){if(isIE()){try {document.getElementById("flashgame").LoadGameData_v1();}catch(e){}}else{try {document.getElementById("flashgame1").LoadGameData_v1();}catch(e){}}}
function callbackinfo(info){parent.callbackinfo(info);}
function get4399id(){return parent.get4399id();}
function returnListData(param,data){parent.returnListData(param,data);}
function submitScore(str){parent.submitScore(str);}
function changeScore(instant){parent.changeScore(instant);}
function submitScoreFromJs(param){if(isIE()){document.getElementById("flashgame").submitScoreFromJs(param);}else{document.getElementById("flashgame1").submitScoreFromJs(param);}}
function closeFlashLogUi(){if(isIE()){try{document.getElementById("flashgame").closeFlashLogUi();}catch(e){}}else{try{document.getElementById("flashgame1").closeFlashLogUi();}catch(e){}}}
function restartGame(param){if(isIE()){try{document.getElementById("flashgame").restartGame(param);}catch(e){}}else{try{document.getElementById("flashgame1").restartGame(param);}catch(e){}}}
function loginCallback(){
	if(isIE()){
		try{document.getElementById("flashgame").loginCallback();}catch(e){}
	}else{
		try{document.getElementById("flashgame1").loginCallback();}catch(e){}
	}
	try{loginsuccessdo(UniLogin.getUid());}catch(e){}
}
function logoutCallback(){
	if(isIE()){
		try{document.getElementById("flashgame").logoutCallback();}catch(e){}
	}else{
		try{document.getElementById("flashgame1").logoutCallback();}catch(e){}
	}
	try{logoutsuccessdo();}catch(e){}
}
function isNeedWebLog(){return 1;}
if(openinpage == false){//在iframe中打开，适用于手工制作用iframe套进去的页面
	var uloginProp = {};
	uloginProp.divId = null;
	uloginProp.appId = "dev4399";
	uloginProp.layout = "vertical";
	uloginProp.layoutSelfAdapting = "false"; //可以不设置，缺省为"true"
	uloginProp.displayMode = "popup";
	uloginProp.qrLogin = "true";
	uloginProp.loginCallback = loginCallback; 
	uloginProp.logoutCallback = logoutCallback; 
	uloginProp.regCallback = loginCallback;
	uloginProp.regMode = "reg_auto";
	uloginProp.iframeStylePosition = "fixed";
	uloginProp.flashDisplayMode="hide";
	//原创游戏增加关闭回调函数通知flash登录框已经关闭
	uloginProp.postPopupShowFunction = closeLogRegWindow;
	uloginProp.css = "http://s4.img4399.com/flashUniLogin/css/style.css?v=20121016";
	uloginProp.verifyCss = "http://cdn.h5wan.4399sj.com/anti-indulge-frame/dist/drop/assets/dark.css";
	uloginProp.hide_bg=true;
	//设置登陆框相对于游戏上边框的偏移量
	uloginProp.getPopupUcenterTop = function(){return aPopupUcenterTop;}
	//设置注册框和游戏上边框的偏移量
	//uloginProp.regFrameOffset = aregFrameOffset;

	//增加登录框和注册框自适应上边距
	function resetLoginTop(type){
        if( type == "popup_login"){
            return aPopupUcenterTop;//页面上设置的登录框上边距
        }else{
			if(aregFrameOffset==0){
				return aregFrameOffset - 78;
			}else{
            	return aregFrameOffset;//页面上设置的注册框上边距
			}
        }
    }
    uloginProp.switchTabCallback = function(type){ 
        if(typeof(resetLoginTop) == 'function' ){ 
           resetLoginTop(type);
        } 
    }; 
	if("undefined" != typeof UniLogin){
		UniLogin.setUnionLoginProps(uloginProp);
	}
}else{//只有在3种游戏模板中才有这个模式
	//调用页面的登录
	if("undefined" != typeof UniLogin){
		var UniLogin = {
			showPopupLogin : function(p1,p2,p3) {parent.UniLogin.showPopupLogin(p1,p2,p3);},
			//调用页面的退出
			logout : function() {parent.UniLogin.logout();},
			//调用页面注册
			showPopupReg : function() {parent.UniLogin.showPopupReg();},
			//获取用户id
			getUid : function() {return parent.UniLogin.getUid();},
			//获取用户名
			getUname : function() {return parent.UniLogin.getUname();},
			//获取登陆方式
			getUserLoginType : function() {return parent.UniLogin.getUserLoginType();},
			//获取Domain
			getCrossDomainSig : function() {return parent.UniLogin.getCrossDomainSig();},
			//获取时间戳
			getTimestamp : function() {return parent.UniLogin.getTimestamp();},
			getDisplayName : function() {return parent.UniLogin.getDisplayName();},
			getDisplayNameText : function() {return parent.UniLogin.getDisplayNameText();}
		}
	}
}