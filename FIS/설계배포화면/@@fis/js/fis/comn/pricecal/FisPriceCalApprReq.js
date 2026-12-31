var APPR_FUNC = {
		
	onApproval: function(param){
		
	},
	
	createApprPathPopup : function(){
	
		 if(!CELLO_POPUP.hasPopup('apprPathSearchPopup'))
		 {
		
			CELLO_POPUP.createPopup({
	                name  : 'apprPathSearchPopup',
	                url	  : '/cello/fis/html/fis/comn/pop/FisApprPathP01.html',               
	                title : 'Approval Path',
	                width : 700,
	                height: 460,
	                destroyCallback: function(result){
	                	console.log("destroy");
	                },
	                closeCallback: function(result){
	                	if(result.errorcode==1)
	                	{
							CelloMessage.alert(Cello.getResource({termId:"APPR_USE_PERSON_ID"}), result.message, CelloMessage.MESSAGE_TYPES.WARNING);
							return;
						}
	                	if(ADM_JAVA_UTIL.isNotEmptyObject(result))
	                	{
	                		console.log('ADM Appr Path Success');
	                	}
	                	else
	                	{
	                		console.log('ADM Appr Path Fail');
	                	}
	                    CELLO_POPUP.destroyPopup("apprPathSearchPopup");
	                }
	            });
		 }
	}
};

var APPR_REQ_POP = {	
		
		URL : {
			SRCH_APPR_CONTENT: "/cello/fis/integration/json/FIS_PRI_01_074",
			UPD_APPR_STD 	 : "/cello/fis/integration/json/FIS_PRI_01_073",
		},
		
		APPR_PARAM : {
			pricingObj : null,
			
		    apprObj    : {
		    	apprSubjNm :  'Exception Logistics Cost',// title,
				apprContent:  '',//contents,
				apprPath   :  [],
				sysCd	   :  "FIS",
				    //apprPathSeqNo: "999999", 	//결재선가져오기 서비스를 호출한다 (LSS, BLPYTO ID별로 가져오는 쿼리) -> 우선 143으로 하드코딩( 결재선이 안나오면 말씀하세요)
				apprOptVal1:  "", 	// apprJobCcd 결재업무구분코드 (101 : 마감, 301 : 이월)
				apprOptVal2:  "",   // apprJobSubCcd 결재세부업무구분(1: 생성, 2: 취소)
				apprOptVal3:  "",	//월번호(cfwdNo)는 상신 완료 후 call하는 서비스에서 생성됨, //closeNo or cfwdNo(BMS)
				linkSysCcd : 'KNOX',
				apprBtnCtr : {
				         paralYN	: "N" //Paralle enable Y/N
					    ,releasYN	: "N" // release enable Y/N
					    ,deleteYN	: "N" // delete enable Y/N
					    ,upYN		: "N" //up enable Y/N
					    ,downYN		: "N" //down enable Y/N
					    ,apprYN		: "N" // Approval enable Y/N
					    ,constYN	: "N" // Consent enable Y/N
					    ,notifYN	: "N" // Notification enable Y/N
					    ,pathSrchYN	: "Y" // Approval Path Search 버튼 비활성화 파라메터 [ Y: 활성화, N: 비활성화, default "Y"]
					    ,apprType	: "A" // 결재자 유형 라디오 선택 파라메터 [A: Approval / C: Consent / N: Notification, default "A"]
				}
				
//			        apprChgTcd : "02", // 결재 변경 유형 [01:Modifiable 02:Non-modifiable Approval Path 03:Non-modifiable Approval Contents 04:Non-Modifiable]
				   
			},
		},

		callReqApprPop : function(mainInputVo){
			
			//0. 기본 PARAM 세팅
			APPR_REQ_POP.APPR_PARAM.pricingObj = mainInputVo;
			if(null == APPR_REQ_POP.APPR_PARAM.pricingObj)
			{
				CelloMessage.alert('System Alert', 'Pricing Obj Data is empty', 'check');
				return null;
			}
			
			//1. ADM 에 넘길 PARAM 세팅
			$.requestTransaction({
		        url  	: APPR_REQ_POP.URL.SRCH_APPR_CONTENT,
		        data 	: {mainInputVo : APPR_REQ_POP.APPR_PARAM.pricingObj }, 
		        error	: function(response){
		        	CelloMessage.slidingAlert(response.message[0]);
		        },
		        success	: function(response){
		        	if (response.errorcode == -1) 
		        	{
		        		CelloMessage.alert('System Alert', response.errormsg, 'check');
		        		return null;
		        	}
		        	CelloMessage.hideLoading();
		        	
		        	if (response.apprLccList.length == 0) 
		        	{
		            	CelloMessage.alert('System Alert', 'LCC is empty', 'check');
		            	return null;
		        	}
//		        	APPR_FUNC.createApprPathPopup();
		        	var paramObj = APPR_REQ_POP.createApprPopContent(response);
		        	APPR_REQ_POP.openAdmApprPopup(paramObj);
		        }
		    });
		},
		
		createApprPopContent : function(response){
		
			var docId    = APPR_REQ_POP.APPR_PARAM.pricingObj.clrGrpId;
			var contents = 
    	    	"<p><span style='font-family: 굴림;'><span style='font-size: 10pt;'>□ Doc ID:" + docId + "</span></span></p>" + 
    	    	"<p><span style='font-family: 굴림;'><span style='font-size: 10pt;'>□ Approval Request contents</span></span></p>" +
    	      	"<p><span style='font-family: 굴림;'><span style='font-size: 10pt;'><br></span></span></p>" +
    	    
    	    	"<table style='border-collapse: collapse; word-break: break-all; border: 0px none; width: 689px;' class=''>"+
    	    		"<colgroup>"+
    	    			"<col style='width: 60px;'>"+
    	    			"<col style='width: 88px;'>"+
    	    			"<col style='width: 280px;'>"+
    	    			"<col style='width: 160px;'>"+
    	    			"<col style='width: 160px;'>"+
    	    		"</colgroup>"+
    	    		"<tbody>"+
    	    			"<tr>"+
    	    			"<td style='border-width: 1px; border-style: solid; border-color: rgb(0, 0, 0); height: 22px;'><p style='text-align: center;'>BLPY Ccd</p></td>"+
    	    			"<td style='border-width: 1px; border-style: solid; border-color: rgb(0, 0, 0); height: 22px;'><p style='text-align: center;'>LCC</p></td>"+
    	    			"<td style='border-width: 1px; border-style: solid; border-color: rgb(0, 0, 0); height: 22px;'><p style='text-align: center;'>LCC Name</p></td>"+
    	    			"<td style='border-width: 1px; border-style: solid; border-color: rgb(0, 0, 0); height: 22px;'><p style='text-align: center;'>Payment Amount</p></td>"+
    	    			"</tr>";
    	    
    	    for(var i=0; i<response.apprLccList.length;i++)
    	    {         		
        			var blpyCcd   = response.apprLccList[i].blpyCcd;
            		var lccCd     = response.apprLccList[i].lccCd;
            		var subLccCd  = response.apprLccList[i].subLccCd;
            		var lccNm 	  = response.apprLccList[i].lccNm;
            		var payAmt    = response.apprLccList[i].payAmt;
            		var payCurrCd = response.apprLccList[i].payCurrCd;

            		contents +=
            		"<tr>"+
            		"<td style='border-width: 1px; border-style: solid; border-color: rgb(0, 0, 0); height: 22px;'><p style='text-align: center;'>"+ blpyCcd +"</p></td>"+
	    			"<td style='border-width: 1px; border-style: solid; border-color: rgb(0, 0, 0); height: 22px;'><p style='text-align: center;'>"+ lccCd + " " + subLccCd + "</p></td>"+
	    			"<td style='border-width: 1px; border-style: solid; border-color: rgb(0, 0, 0); height: 22px;'><p style='text-align: left;'>" + lccNm +"</p></td>"+
	    			"<td style='border-width: 1px; border-style: solid; border-color: rgb(0, 0, 0); height: 22px;'><p style='text-align: right;'>" + payAmt + " " + payCurrCd + "</p></td>"+
	    			"</tr>";
            		//}
        	}	
    	    
    	    contents +=			
    	    		"</tbody>"+
    	    	"</table>";
    	    ;
    	    APPR_REQ_POP.APPR_PARAM.apprObj.apprContent = contents;
    		
    	    return APPR_REQ_POP.APPR_PARAM;
		},
		
		openAdmApprPopup: function(apprObj) {

			//2. ADM 결재 팝업 오픈
			AdmPopup.apprReqPopup(
					false 			  //fileAtchYn
				  , function(result){ //destroy
						
						if(result.apprSeqNo != undefined && result.apprSeqNo > 0 ){
							
							APPR_REQ_POP.APPR_PARAM.pricingObj.apprSeqNo= result.apprSeqNo; //ADM 결재 SEQ NO 
							
	    					$.requestTransaction({
	    				        url  	: APPR_REQ_POP.URL.UPD_APPR_STD,
	    				        data 	: {mainInputVo : APPR_REQ_POP.APPR_PARAM.pricingObj }, 
	    				        error	: function(response){
	    				        	 CelloMessage.alert("", response.errormsg, CelloMessage.MESSAGE_TYPES.WARNING);
	    				        },
	    				        success	: function(response){
	    				        	if(response.errorcode > -1)
	    				        	{
	    				        		  CelloMessage.slidingAlert(response.message[0]);
	    				        	}
	    				        },
	    				   });
						}
					}
					, 00 //atchFileGrpNo
					, APPR_REQ_POP.APPR_PARAM.apprObj
			); 
		},
		
		
};