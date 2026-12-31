


/**
 * 		popup 		: 사용할 popup
 * 		popupInform : popup정보를 가지고 있는 object
 * 		param		: 검색에 사용될 parameter
 * 		 
 */

var POPUP;					
var POPUP_INFORM;
var PARAM = new Array();	

var C_FILEROOT = '/cello/adm/html/mdm/pop/pop/';		//popup 파일이 위치하는 경로
var	C_EXTENSION	= '.html';				//파일 확장자


/**
 * 
 * @param popupName
 * @param visible
 * 
 */
function gfn_popup(popupName, visible, multySelect, paramObj, fn_Callback) {
	var popupInfo = fn_Init(popupName, visible, multySelect, paramObj);
	var popup = createPopup(popupInfo, fn_Callback); 
	
	if(window.parent != window) {
		parent.POPUP_INFORM = popupInfo;
		parent.POPUP = popup;
	}
	
	POPUP_INFORM = popupInfo;
	POPUP = popup;
	
	
	if(visible)
	{
		popup.show();
	}
	
	//closeFun = fn_Callback;

}


/**
 * 
 * @param popupName
 * @param visible
 * @param param
 * @returns {___objPopup}
 */
function fn_Init(popupName, visible, multySelect, paramObj) {

	var name = popupName.substring(0,1).toUpperCase() + popupName.substring(1,popupName.length);
	var title = fn_getTitle(popupName);	
	var heightSize = fn_popHeightSize(popupName);
//	PARAM = param.split('|');
	if(paramObj == null)
	{
		var objPopup = {
				
				name : name,
				url : C_FILEROOT + name + C_EXTENSION,
				title : title,
				visible : visible,
				multySelect : multySelect,
				height: heightSize,
				parentCall : false	//부모창에서 호출됐는지 여부
		};
	}else
	{
		var objPopup = {
	
			name : name,
			url : C_FILEROOT + name + C_EXTENSION,
			title : title,
			visible : visible,
			multySelect : multySelect,
			height: heightSize,
			parentCall : true,	//부모창에서 호출됐는지 여부
			
			param : paramObj
		};
	}
	return objPopup;

}


/**
 * 
 * @param popupInform
 * @return
 */
function createPopup(popupInform, fn_Callback) {
	 //CELLO_POPUP.destroyPopup(popupInform.name);
	 var popup = CELLO_POPUP.createPopup({
		/* 필수영역 */
		name : popupInform.name, // 팝업고유명
		url : popupInform.url, // 팝업에 로드할 파일명
		title : popupInform.title,
		/* 옵션영역 */
//		width : 400,
		height : popupInform.height,
		closeCallback : fn_Callback, // 팝업이 닫힐 때 호출할 콜백함수
		destroyCallback : popupDestroyCallback,// 팝업이 사라질 때 호출할 콜백함수
		popupArgs : popupInform.param
					
	// 팝업 파라미터
	});

	return popup;
}


/**
 * 
 * 
 */
function popupCloseCallback(result) {	

	CELLO_POPUP.destroyPopup(POPUP_INFORM.name);	
	//closeFun(result);
}

/**
 * 
 * 
 * 
 */
function popupDestroyCallback(result) {
//	setResult();
	if(result.length > 0)
	{
		POPUP.saveResult(result);
	}else
	{
		POPUP.saveResult({});
	}	
}



/**
 * 	=============================================
 * 		결과 값 셋팅
 *	=============================================
 */
function setResult(result){	
	POPUP = null;	
}

function fn_popHeightSize(popName)
{
	/*if(popName == "MdmPopCarrRepCdSrchP01"){  return "660";   }                                                             
	else if(popName == "MdmPopCurrCdSrchP01"){  return "660";   }                                                                
	else if(popName == "MdmPopExrAplyDateCdSrchP01"){  return "660";   }                                                         
	else if(popName == "MdmPopHSCdSrchP01"){  return "660";   }                                                                  
	else if(popName == "MdmPopImdgUnloSrchP01"){  return "660";   }                                                              
	else if(popName == "MdmPopLaneSrchP01"){  return "660";   }                                                                  
	else if(popName == "MdmPopLangCdSrchP01"){  return "660";   } --                                                                
	else if(popName == "MdmPopLccSubLccSrchP01"){  return "660";   }                                                             
	else if(popName == "MdmPopPkgCaseUnitCdSrchP01"){  return "660";   }                                                         
	else if(popName == "MdmPopRouteLaneSrchP01"){  return "660";   }                                                             
	else if(popName == "MdmPopShprItemCdSrchP01"){  return "660";   }                                                            
	else if(popName == "MdmPopTaxTcdSrchP01"){  return "660";   }                                                                
	else if(popName == "MdmPopTrstPtnrCdSrchP01"){  return "660";   }                                                            
	else if(popName == "MdmPopULDCdSrchP01"){  return "660";   }                                                                 
	//else if(popName == "MdmPopUOMCdSrchP01"){  return "660";   }                                                                 
	//else if(popName == "MdmPopVslCdSrchP01"){  return "660";   }                                                                 
	else {
		return "600";                            
	}*/
	
	return "600";  

}

function fn_getTitle(popName)
{
	if(popName == "MdmPopShprSrchP01")
		return "Shipper Search";
	else if(popName == "MdmPopShprBizUnitSrchP01")
		return "Shipper's Business Unit Search";
	else if(popName == "MdmPopLspSrchP01")
		return "LSP Search";
	else if(popName == "MdmPopLssSrchP01")
		return "LSS Search";
	else if(popName == "MdmPopShprLspSrchP01")
		return "Shipper / LSP Search";
	else if(popName == "MdmPopLspLssShprSrchP01")
		return "LSP / LSS / Shipper Search";
	else if(popName == "MdmPopShprLssLspSrchP01")
		return "Shipper / LSS / LSP Search";
	else if(popName == "MdmPopBilltoSrchP01")
		return "Billto Search";
	else if(popName == "MdmPopPaytoSrchP01")
		return "Payto Search";
	else if(popName == "MdmPopBlpytoSrchP01")
		return "Billto / Payto Search";
	else if(popName == "MdmPopCneeSrchP01")
		return "Consignee Search";
	else if(popName == "MdmPopNtfySrchP01")
		return "Notify Search";
	else if(popName == "MdmPopCneeNtfySrchP01")
		return "Consignee Notify Search";
	else if(popName == "MdmPopIndcstLspSrchP01")
		return "Shipper's LSP / LSP Search";
	else if(popName == "MdmPopIndcstSrchP01")
		return "Indirect Customer Search";
	else if(popName == "MdmPopAttnSrchP01")
		return "Attendant Search";
	else if(popName == "MdmPopCtmsCdSrchP01")
		return "Customs Search";
	else if(popName == "MdmPopCtmsDeptCdSrchP01")
		return "Customs Department Search";
	else if(popName == "MdmPopNodeCdSrchP01")
		return "Node Search";
    else if(popName == "MdmPopShprFacSrchP01")
		return "Shipper's Factory Search";
    else if(popName == "MdmPopShprPlantSrchP01")
		return "Shipper's Plant Search";
    else if(popName == "MdmPopNationCdSrchP01")
		return "Nation Search";
    else if(popName == "MdmPopStatePrvCdSrchP01")
		return "State Search";
    else if(popName == "MdmPopCityCdSrchP01")
		return "Global City Search";
    else if(popName == "MdmPopPotCdSrchP01")
		return "Port Search";
    else if(popName == "MdmPopIATACdSrchP01")
		return "IATA Search";
    else if(popName == "MdmPopCityIATACdSrchP01")
		return "City / IATA Search";
    else if(popName == "MdmPopGlblRegionCdSrchP01")
		return "Global Region Search";
    else if(popName == "MdmPopZipSrchP01")
		return "Zip Search";
    else if(popName == "MdmPopZoneSrchP01")
		return "Zone Search";
    else if(popName == "MdmPopWhCdSrchP01")
		return "Warehouse Search";
    else if(popName == "MdmPopNodeTcdSrchP01")
		return "Node Type Search";
    else if(popName == "MdmPopRouteLaneSrchP01")
		return "Route / Lane Search";
    else if(popName == "MdmPopLaneSrchP01")
		return "Lane Search";
    else if(popName == "MdmPopLccCdSrchP01")
		return "LCC Search";
    else if(popName == "MdmPopLccSubLccSrchP01")
		return "LCC Detail Search";
    else if(popName == "MdmPopTaxTcdSrchP01")
		return "Tax Type Search";
    else if(popName == "MdmPopWithtaxCdSrchP01")
		return "Withholding Tax Search";
    else if(popName == "MdmPopShprItemCdSrchP01")
		return "Item Search";
    else if(popName == "MdmPopShprItemTcdSrchP01")
		return "Item Type Search";
    else if(popName == "MdmPopHSCdSrchP01")
		return "HS Search";
    else if(popName == "MdmPopImdgUnloSrchP01")
		return "IMDG UN No. Search";
    else if(popName == "MdmPopULDCdSrchP01")
		return "ULD CD Search";
    else if(popName == "MdmPopPkgCaseUnitCdSrchP01")
		return "Packaging Case Search";
    else if(popName == "MdmPopCurrCdSrchP01")
		return "Curr. Search";
    else if(popName == "MdmPopExrAplyDateCdSrchP01")
		return "Exchange Rate Apply Date Search";
    else if(popName == "MdmPopCarrRepCdSrchP01")
		return "Carrier Search";
    else if(popName == "MdmPopVslCdSrchP01")
		return "Vessel Search";
    else if(popName == "MdmPopRefEntyCdSrchP01")
		return "Reference Entity Search";
    else if(popName == "MdmPopSvcTcdSrchP01")
		return "Service Type Search";
    else if(popName == "MdmPopDetlSvcTcdSrchP01")
		return "Detail Service Type Search";
    else if(popName == "MdmPopIncoCdSrchP01")
		return "Incoterms Search";
    else if(popName == "MdmPopUOMCdSrchP01")
		return "UOM Search";
    else if(popName == "MdmPopWorkCalnCdSrchP01")
		return "Work Calendar Search";
    else if(popName == "MdmPopBizTcdSrchP01")
		return "Business Type Search";
    else if(popName == "MdmPopTrstPtnrCdSrchP01")
		return "TP Search";
    else if(popName == "MdmPopSvcCondCdSrchP01")
		return "Service Condition Search";
    else if(popName == "MdmPopLangCdSrchP01")
		return "Lang. Search";
    else if(popName == "MdmPopSvcDetlSvcIdSrchP01")
    	return "Service / Detail Service Search";
    else if(popName == "MdmPopRoutePortSrchP01")
    	return "Route Search (Port)";
    else if(popName == "MdmPopGlMstrSrchP01")
    	return "G/L Account Search";
    else if(popName == "MdmPopRepCompSrchP01")
    	return "Rep. Comp Search";
    else if(popName == "MdmPopLocSrchP01")
    	return "Location Search";
    else if(popName == "MdmPopExrTcdSrchP01")
    	return "Exchange Type Search";
    else if(popName == "MdmPopBodSrchP01")
    	return "BOD Search";
    else if(popName == "MdmPopRouteSrchP01")
    	return "Route Search";
    else if(popName == "MdmPopPrntNodeCdSrchP01")
    	return "Parent Node Code Search";
    else if(popName == "MdmPopNtalitySrchP01")
    	return "Nationality Search";
    else if(popName == "MdmPopLRCdSrchP01")
    	return " L.R. Code Search";
    else if(popName == "MdmPopUnloSubDivSrchP01")
    	return "UNLO Sub-Div Search";
    else if(popName == "MdmPopUldVhclKndSrchP01")
    	return "ULD Vehicle Kind Search";
    else if(popName == "MdmPopEntyIdtfyAttrMetaSrchP01")
    	return "Entity Identify Attr Meta Search";
    else if(popName == "MdmPopApprObjSrchP01")
    	return "Approval Object Search";
    else if(popName == "MdmPopExrSrcCdSrchP01")
    	return "Exr. Src. Code Search";
    else if(popName == "MdmPopTzSrchP01")
    	return "T.Z. Code Search";
    else if(popName == "MdmPopPatyPerCdSrchP01")
    	return "Party Per Cd Search";
    else if(popName == "MdmPopGrpCdSrchP01")
    	return "Group Code Search";	
    else if(popName == "MdmPopTzRulSrchP01")
    	return "Time Zone Rule Search";	
	else if(popName == "MdmPopStRulSrchP01")
        	return "Summer Time Rule Search";
	else if(popName == "MdmPopIbShprSrchP01")
    	return "Inbound Shipper Search";
	else if(popName == "MdmPopPayCondSrchP01")
		return "Pay Condition Code Search";
	else if(popName == "MdmPopPatyIdSrchP01")
		return "Party Search";
	else if(popName == "MdmPopLspRepCompSrchP01")
		return "LSP / Rep. Comp. Search";
	else if(popName == "MdmPopPjtMstrSrchP01")
		return "Project Search";
	else if(popName == "MdmPopComnCdSrchP01")
		return "Common Code Search";
	else if(popName == "MdmPopWbsCdSrchP01")
		return "WBS Code Search";
	else if (popName = "MdmPopTrstSancDetlP01")
		return "Sanction In Detail";
	return "Popup";
}

function onChkSeq(seqDocId){
	var result = "null";
	$.ajax({
	    async : false,
		data : JSON.stringify({
			seqDocId	: seqDocId
		}),
	   	url:  '/cello/mdm/integration/json/MDM_SEQ_01_001',
	   	type: 'post', 
	   	contentType: "application/json; charset=UTF-8",
	   	dataType: 'json',
	   	success: function(response) {
	   	    if(response.errorcode == 0)	{
                result = response.seqList.seqResult;
	   	    }	   		
	   	},
		fail : function() {				
		}
	});	
	return result;
};
