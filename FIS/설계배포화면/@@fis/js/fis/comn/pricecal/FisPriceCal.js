/*************************************************************
 * 0. Dataset Define
 *************************************************************/
var PRICE_CONSTANTS = {
    MENU_ID : {
        FISOBHBLENTRY   : "FisObHBLEntry",
        FISOBMBLENTRY   : "FisObMblEntry"
    },
    USE_GCD : "",
    HBL_ENTRY_TAB_ALIAS : "",
    SPLIT_SVC_YN : "N",
    INGT_YN : "N"		// Grid Data Integration Y/N
};

var PRICE_COMMON = {
    createDropDownEditor : function (grdNm, row, cellvalue, editor) {
        var src = [];
        var valueMemberNm = 'cd';
        var displayMemberNm = 'cdNm';

        if ( grdNm == "GRD_PRICE_CAL_OBJ_LIST" ) {
            switch (this.datafield) {
            case "arPriceCalNoneYn" :
            case "apPriceCalNoneYn" :
                var cdYnArr = CommonCode.mdm.cdYn;
                var modifiedArr = $.grep(cdYnArr, function( n, i ) {
                  return ( i > 0 );
                });

                src = modifiedArr;
                break;
			case "arPriceCalNoneReason" :
			case "apPriceCalNoneReason" :
				var cdYnArr = CommonCode.mdm.arApNoPrcReason;
                var modifiedArr = $.grep(cdYnArr, function( n, i ) {
                  return ( i > 0 );
                });

                src = modifiedArr;
                break;
            }
			
        }

        editor.jqxDropDownList({source : src, valueMember: valueMemberNm, displayMember: displayMemberNm, autoDropDownHeight: true, dropDownWidth: 70});
    },

    getCdLabel : function (cdList, cdPropNm, cdLabelPropNm, cdValue) {

        if ( !cdList ) {
            return "";
        }

        if ( Array.isArray(cdList) ) {

            for ( var i = 0, length = cdList.length; i < length; ++i ) {
                var cdObj = cdList[i];

                if ( cdObj[cdPropNm] == cdValue) {
                    return cdObj[cdLabelPropNm];
                }
            }
        }

        return "";
    },

    initObjLssIdList : function () {

        var deferred = $.Deferred();
        var objLssIdList = [];

        $.requestTransaction({
            data: {},
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_049",
            success: function(response){
                if ( response.errorcode > -1 ) {

                    objLssIdList = [{patyId: "", patyEngNm:"", patyAbbrNm: ""}].concat(response.fisPtPatyListVo);
                }
                else {

                    CelloMessage.alert('', response.errormsg, 'warning');
                }

                deferred.resolve(objLssIdList);
            },
            fail : function(response){
                if(response.errormsg != undefined){
                    CelloMessage.alert('System Message', response.errormsg, 'check');
                }
                return [];
            },
            async : true
        });

        return deferred.promise();
    },

    getLinkDataFieldsNm : function (grdObjNm) {

        var linkDataFieldsNm = [];

        switch (grdObjNm) {
            case "GRD_AR_PATY" :
            case "GRD_AP_PATY" :
                linkDataFieldsNm = ["orderNo", "hblNo"];
                break;
        }

        return linkDataFieldsNm;
    },

    getNotEditableCellClass : function (rowIdx, datafield, cellValue) {
        return CelloGrid.editedCellRemark(this._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx)) + gfnFisGrid.getLinkClassNameStr(datafield, PRICE_COMMON.getLinkDataFieldsNm(this._name));
    },

    getEditableCellClass : function(rowIdx, datafield, cellValue) {
        return CelloGrid.editedCellRemark(this._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx), 'edit') + gfnFisGrid.getLinkClassNameStr(datafield, PRICE_COMMON.getLinkDataFieldsNm(this._name));
    },

    hasNotGrid : function(gridId) {
        return !$(gridId).hasClass('jqx-grid');
    },

    calSum : function (rowIndexes, attr) {

        var length = rowIndexes.length;
        var rowData = this._grid.jqxGrid('getrowdata', rowIndexes[0]);
        var data = rowData[attr] == undefined ? new Number(0) : new Number(rowData[attr]);

        if ( length == 1 ) {

            return data;
        }
        else {


            return data + PRICE_COMMON.calSum.call(this, rowIndexes.slice(1), attr);
        }
    },

    formattedSum : function(format, rowIndexes, attr) {

        var sum = PRICE_COMMON.calSum.call(this, rowIndexes, attr);

        return $.jqx.dataFormat.formatnumber(sum, format);
    },

    gridSelectrow : function ( isSelectFn ) {

    	if ( $.type(isSelectFn) != "function" ) {

    		return;
    	}

    	var rows = this._grid.jqxGrid('getrows');
    	var length = rows.length;

    	for ( var i=0; i < length; i++ ) {

    		if ( isSelectFn(rows[i]) ) {

    			this._grid.jqxGrid('selectrow', i);
    		}
    	}
    },

    setGridClassNameForLcc : function ( columns, validateFunc, validateLcc ) {

    	var me = this;

    	var addObj = {},
    		validateFunc = validateFunc || true;

		var classfunction =  function ( row, column, value ) {

			var lccClass = validateLcc.call(me, row, column);

			if ( gfnFisStr.isNotBlank(lccClass))
			{
				return lccClass;
			}

			if ( validateFunc.call(me, row, column) )
			{
				return me.getEditableCellClass(row, column);
			}
			else {
				return me.getNotEditableCellClass(row, column) ;
			}
		};

    	$.each(columns, function (idx, column) {

    		if(column != 'orderCcd')
    		{
    			column.cellclassname = classfunction;
    		}

    	});
    },

    setUseGcdAndTabAlias : function() {
        var celloObj = Cello.getParam();

        if (celloObj == undefined || celloObj.useGcd == undefined) {
        	PRICE_CONSTANTS.USE_GCD = window.CelloSession.getUseGcd();
        }
        else {
        	PRICE_CONSTANTS.USE_GCD = celloObj.useGcd;
        }

        if (celloObj != undefined && celloObj.splitSvcYn != undefined) {
        	PRICE_CONSTANTS.SPLIT_SVC_YN = celloObj.splitSvcYn;
        }

        PRICE_CONSTANTS.HBL_ENTRY_TAB_ALIAS	= (PRICE_CONSTANTS.USE_GCD == "INT") ? "FIS_OB_HBL_ENTRY"	: "FIS_OB_PORTAL_HBL_ENTRY";

        // 진짜 포털 메뉴와 내부에서 포탈 메뉴가 달라서 이렇게 처리
		if ( ! $.isEmptyObject(CelloSession) && "EXT" == CelloSession.getUseGcd() ) {
			PRICE_CONSTANTS.HBL_ENTRY_TAB_ALIAS	= "FIS_OB_PORTAL_EXT_HBL_ENTRY";
		}
		
		if (celloObj != undefined && celloObj.ingtYn != undefined) {
        	PRICE_CONSTANTS.INGT_YN = celloObj.ingtYn;
        }
    },

    addTabHblDtl : function ( e ) {

    	if ( gfnFisStr.isBlank(e.args.value) ) {

            return;
        }

    	var row = e.args.rowindex;
        var blNo = this._grid.jqxGrid('getcellvalue', row, 'hblNo'),
        	blId = this._grid.jqxGrid('getcellvalue', row, 'blId');

        var param = {menuId : FISCONSTANTS.MENU_ID.FISPRICECAL
    			, action : "search"
    			, hblNo : blNo
    			, blId : blId
    			//, rfwdYn : 'Y'
    			, useGcd : PRICE_CONSTANTS.USE_GCD
		};

	    var preOpenTabFunc = function(tabWindow) {
	    	return function() {
	    		tabWindow.MenuService.doProcess(param);
	    		tabWindow.AuthManager.loadAuth(param);
	    		tabWindow.AuthManager.execute();
	    	};
	    };

	    gfnFisTab.addTabByAlias(PRICE_CONSTANTS.HBL_ENTRY_TAB_ALIAS, param, preOpenTabFunc);
    },

    calSumByGroup : function ( rows, attrArr, groupArr, currGroupArr ) {
    	// null포인트 회피
        if ( PRICE_COMMON.calSumByGroup.cache == undefined ) {

        	PRICE_COMMON.calSumByGroup.cache = {};
        }

    	if ( !Array.isArray(attrArr) || !Array.isArray(groupArr) ) {

    		return {};
    	}

    	//var summedObj = {
    	//	key : valueSet
    	//};

    	var summedObj = {};
    	var totalRowObj = {};
    	//currency 별 sum을 구하기 위해 추가
    	var subSummedObj = {};
    	var subTotalRowObj = {};
        var length = rows.length;

        for ( var rowindex=0; rowindex < length; rowindex++ ) {

        	var rowData = rows[rowindex];

        	var key = "";
        	var groupValSet = {};
        	for ( var i=0; i < groupArr.length; i++ ) {

        		var groupAttrNm = groupArr[i];
        		groupValSet[groupAttrNm] = rowData[groupAttrNm];

        		key = key.concat("_").concat(rowData[groupAttrNm]);

    			totalRowObj[groupAttrNm] = 'Total';
        	}

        	var subKey = "";
        	var subGroupValSet = {};

        	for ( var i=0; i < currGroupArr.length; i++ ) {

        		var currGroupArrNm = currGroupArr[i];

        		subGroupValSet[currGroupArrNm] = rowData[currGroupArrNm];
        		subKey = subKey.concat("_").concat(rowData[currGroupArrNm]);
        	}

        	var keyValueSet = {};
        	for ( var i=0; i < attrArr.length; i++ ) {

        		var attrNm = attrArr[i];
        		var data = rowData[attrNm] == undefined ? new Number(0) : new Number(rowData[attrNm]);

        		// rowData Setting
        		keyValueSet[attrNm] = data + 0;

        		// total sum setting
    			var newTotalData = keyValueSet[attrNm] == undefined ? new Number(0) : new Number(keyValueSet[attrNm]);
    			var oldTotalData = totalRowObj[attrNm] == undefined ? new Number(0) : new Number(totalRowObj[attrNm]);

    			totalRowObj[attrNm] = newTotalData + oldTotalData + 0;
        	}

        	// sub sum setting
    		var oldKeyValueSet = summedObj[key] || {};
    		var subOldKeyValueSet = subSummedObj[subKey] || {};

    		for ( var i=0; i < attrArr.length; i++ ) {

    			var attrNm = attrArr[i];
    			var newData = keyValueSet[attrNm] == undefined ? new Number(0) : new Number(keyValueSet[attrNm]);
    			var oldData = oldKeyValueSet[attrNm] == undefined ? new Number(0) : new Number(oldKeyValueSet[attrNm]);
    			var subOldData = subOldKeyValueSet[attrNm] == undefined ? new Number(0) : new Number(subOldKeyValueSet[attrNm]);
    			//currency, bill-payto 별 sum
    			oldKeyValueSet[attrNm] = newData + oldData + 0;
    			//currency 별 sum을 구하기 위해 추가
    			subOldKeyValueSet[attrNm] = newData + subOldData + 0;
    		}


    		// key Set
    		$.extend(true, oldKeyValueSet, groupValSet);
    		summedObj[key] = oldKeyValueSet;
    		$.extend(true, subOldKeyValueSet, subGroupValSet);
    		subSummedObj[subKey] = subOldKeyValueSet;

        }

       // summedObj['Total'] = totalRowObj;

    	var copiedSummedObj = $.extend(true, {}, summedObj, subSummedObj);

    	var cacheNm = this._datasetName + 'alreadySummed';
    	PRICE_COMMON.calSumByGroup.cache[cacheNm] = copiedSummedObj;

        return copiedSummedObj;
    },

    rendererAggregates : function ( datafield, format, isAmt ) {

		if ( PRICE_COMMON.calSumByGroup.cache == undefined ) {

			return "";
		}

		PRICE_COMMON.calSumByGroup.cache['renderstring'] = {};
		var renderstring = PRICE_COMMON.calSumByGroup.cache['renderstring'][datafield] || "";

		if ( gfnFisStr.isNotBlank(renderstring) ) {

			return renderstring;
		}

		var cacheNm = this._datasetName + 'alreadySummed';
		var copiedSummedObj = PRICE_COMMON.calSumByGroup.cache[cacheNm];

    	if ( copiedSummedObj == undefined ) {

    		return renderstring;
    	}

    	var totalRow = 0;
    	for ( var key in copiedSummedObj ) {

    		if ( !Object.prototype.hasOwnProperty.call(copiedSummedObj, key) ) {

    			continue;
    		}

    		var style = '"text-align : left; margin-left: 8px;"';
    		var value = copiedSummedObj[key][datafield];

    		if ( isAmt ) {

    			value = $.jqx.dataFormat.formatnumber(value, format);
    			style = '"text-align : right;"';
    		}
    		//currency 별 total을 구하미 위해 value를 다시 정의함.
    		if( copiedSummedObj[key][datafield]== undefined  ){
    			value='Total'+key;
    		}

    		renderstring += '</br> <p style = ' + style +'> ' + value + ' </p>';
    		totalRow++;
    	}

    	this._grid.jqxGrid({showstatusbar:true, statusbarheight: 30 * totalRow});

        PRICE_COMMON.calSumByGroup.cache['renderstring'][datafield] = renderstring;

        return renderstring;
	},

	getDeleteVariableNm : function( gridObj ) {

		var datasetNm = gridObj._datasetName;
        var deleteStr = "delete";
        var firstStr  = datasetNm.substr(0, 1).toUpperCase();
        var lastStr   = datasetNm.substr(1, datasetNm.length);
        var fullAttrStr = deleteStr + firstStr + lastStr;

        return fullAttrStr;
	},
	setEleToGridIconBox : function ( gridobj, eleToAppend ) {

		var prevEle = gridobj.parent().prev("div");
        var icoEle = prevEle.children(".icorightbox");


        if ( icoEle.length > 0 ) {

            icoEle.append(eleToAppend);
        }
        else {

            var div = '<div class="icorightbox">' + eleToAppend + '</div>';
            prevEle.append(div);
        }
	},
	onLccAplyPop : function ( validFn, datafields ) {

		var  grdObj = this
		   , datfieldsLen = datafields.length
		   , rowIndexes = grdObj._grid.jqxGrid("cello_getCheckedRowIndexes");

    	var rowIndexLen = rowIndexes.length;;

        if ( rowIndexes == null || rowIndexes.length == 0 ) {

        	CelloMessage.alert("", Cello.getResource({termId:"M000095"}), CelloMessage.MESSAGE_TYPES.CHECK); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        for ( var i = 0; i < rowIndexLen; i++ ) {

        	for ( var fieldIdx = 0; fieldIdx < datfieldsLen; fieldIdx++ ) {

        		if ( !validFn(rowIndexes[i], datafields[fieldIdx]) ) {

        			var msg = Cello.getResource({termId : "UPD"}) + " " + Cello.getResource({termId : "POSBL"}) + " " + Cello.getResource({termId : "ROW"});
        			CelloMessage.alert("", Cello.getResource({termId : gfnContants.termId_13, args:[ msg ]}), CelloMessage.MESSAGE_TYPES.CHECK); // 그리드에 체크된 건이 존재하지 않습니다.
        			return;
        		}
        	}
        }

        var POPUP = CELLO_POPUP.createPopup({
            title : 'LCC Apply Popup',
            name : 'FisPriceCalLccAplyPop', // 팝업고유명
            url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalLccAplyPop.html', // 팝업에 로드할 파일명
            width : 700,
            height : 250,
            closeCallback : function () {
            	CELLO_POPUP.destroyPopup("FisPriceCalLccAplyPop");
            },
            destroyCallback : function ( result ) {

            	if ( !result || result.saveYn != "Y" ) {

            		return;
            	}

        		for ( var i = 0; i < rowIndexLen; ++i ) {

                	for ( var fieldIdx = 0; fieldIdx < datfieldsLen; fieldIdx++ ) {

                		if ( !validFn(rowIndexes[i], datafields[fieldIdx]) ) {

                			continue;
                		}

                		grdObj._grid.jqxGrid('setcellvalue', rowIndexes[i], datafields[fieldIdx], CelloUtil.convertLocalTimeToServer(result[datafields[fieldIdx]]));
                	}
                }
            },
            popupArgs : {}
        });

        POPUP.show();
    },

    onCheckArApLccMpgYn : function(GRD_ID, GRD_OBJ, blpyCcd){

    	var returnVal = true;
    	if(undefined == blpyCcd)
     	{
     		blpyCcd = GRD_ID.indexOf('ar') != -1 ? 'AR' : 'AP';
     	}

    	var priceCalNoneYn  = '';

    	if(GRD_ID.indexOf('Lcc') != -1)
    	{
    		var mainRowIndex    = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
    		var rows = GRD_OBJ._grid.jqxGrid("cello_getCheckedRowIndexes");
    		if(rows.length == 0)
    	    {
    			rows = GRD_OBJ._grid.jqxGrid('getrows');
    		}

    		for(var index = 0; index < rows.length ; index++)
    		{
    			var bmsTrmtYn  = GRD_OBJ._grid.jqxGrid('getcellvalue', rows[index], 'bmsTrmtYn');
    			var mpgYn 	   = GRD_OBJ._grid.jqxGrid('getcellvalue', rows[index], 'mpgYn');  //이미 BMS Send 된 건이면 MDM ARAP Mapping Y/N Skip
    			if(bmsTrmtYn == 'N' && mpgYn == null)
    			{
    				returnVal = false; //불가능!
    				break;
    			}
    		}
    	}
    	else //Main 그리드 체크
    	{
    		var mainRows 	 = GRD_OBJ._grid.jqxGrid("cello_getCheckedRowIndexes");
    		var arapLccMpgYn = '';
    		for(var index = 0; index < mainRows.length ; index++)
    		{
    			if(blpyCcd == 'AR')
        		{
        			arapLccMpgYn   = GRD_OBJ._grid.jqxGrid("getcellvalue", mainRows[index], 'arLccMpgYn');
        		}
        		else
        		{
        			arapLccMpgYn   = GRD_OBJ._grid.jqxGrid("getcellvalue", mainRows[index], 'apLccMpgYn');
        		}

    			if(arapLccMpgYn == 'N')
        		{
    				returnVal = false; //불가능!
    				break;
        		}
    		}
    	}
    	return returnVal;
    },
    
    onLoadChangeNewOriginal : function(){
		if(PRICE_CONSTANTS.INGT_YN === 'Y')
		{
			$("#title01").text(window.CelloSession.getRscNm());
	        
	        $(ENV.ID_BTN_CHANGE_NEW_ORIGIN).on('click', function() {
				if(PRICE_CONSTANTS.INGT_YN === 'Y'){
					PRICE_CONSTANTS.INGT_YN = 'N';
					$(ENV.ID_BTN_CHANGE_NEW_ORIGIN).text("New");
					$("#title01").text("Pricing Management");
					$(ENV.ID_BTN_SHOW_LCC_FILTER).hide();
					$(ENV.ID_DIV_LCC_FILTER).hide();
				}else{
					PRICE_CONSTANTS.INGT_YN = 'Y';
					$(ENV.ID_BTN_CHANGE_NEW_ORIGIN).text("Original");
					$("#title01").text(window.CelloSession.getRscNm());
					$(ENV.ID_BTN_SHOW_LCC_FILTER).show();
				}
				GRD_PRICE_CAL_OBJ_LIST.onGridClear();
			});
			
			$(ENV.ID_BTN_SHOW_LCC_FILTER).on('click', function() {
				$(ENV.ID_DIV_LCC_FILTER).toggle();
			});

			$(ENV.ID_IPT_FILTER_HBL_NO).jqxInput({ width : '150px', height : '17px'});
			$(ENV.ID_IPT_FILTER_HBL_NO).on('change', function(){
				PRICE_COMMON.onApplyLccFilter();
			});
        	$(ENV.ID_BTN_FILTER_HBL_NO).on('click', CelloComponent.openMultiInputWindow);
        	$(ENV.ID_IPT_FILTER_ORDER_DOC_NO).jqxInput({ width : '150px', height : '17px'});
        	$(ENV.ID_IPT_FILTER_ORDER_DOC_NO).on('change', function(){
				PRICE_COMMON.onApplyLccFilter();
			});
        	$(ENV.ID_BTN_FILTER_ORDER_DOC_NO).on('click', CelloComponent.openMultiInputWindow);
			$(ENV.ID_BTN_LCC_FILTER_APPLY).on('click', function() {
				PRICE_COMMON.onApplyLccFilter();
			});
			
			$(ENV.ID_BTN_LCC_FILTER_RESET).on('click', function() {
				PRICE_COMMON.onResetLccFilter();
			});
			
		}else{
			$(ENV.ID_BTN_CHANGE_NEW_ORIGIN).hide();
			$(ENV.ID_BTN_SHOW_LCC_FILTER).hide();
		}
	},
    
    onApplyLccFilter: function(){
		var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');
        var grdPatyObj = null, grdLccObj = null;
        if (selectedItem === 0) { // AR
            grdPatyObj = GRD_AR_PATY;
            grdLccObj = GRD_AR_LCC;
        } else if (selectedItem === 1) { // AP
            grdPatyObj = GRD_AP_PATY;
            grdLccObj = GRD_AP_LCC;
        } else {
            return;
        }
        
        grdPatyObj._grid.jqxGrid('clearselection');
		grdPatyObj._grid.jqxGrid('clearfilters');
		grdLccObj._grid.jqxGrid('clearselection');
		grdLccObj._grid.jqxGrid('clearfilters');
        
        var filtergroup1 = new $.jqx.filter();
        filtergroup1.operator = 'or';
		var filterValue, filter;
		
        var arrFilterHblNoVal = $(ENV.ID_IPT_FILTER_HBL_NO).val().split(",");
        var arrFilterOrderDocNoVal = $(ENV.ID_IPT_FILTER_ORDER_DOC_NO).val().split(",");

		if( $(ENV.ID_IPT_FILTER_HBL_NO).val() !== '' && arrFilterHblNoVal.length > 0 ){
			for(var i = 0 ; i < arrFilterHblNoVal.length ; i++){
				filterValue = arrFilterHblNoVal[i];
				filter = filtergroup1.createfilter("stringfilter", filterValue, "equal_case_sensitive");
				filtergroup1.addfilter('or', filter);
			}
			
			grdPatyObj._grid.jqxGrid('addfilter', "hblNo", filtergroup1);
		}
		
		var filtergroup2 = new $.jqx.filter();
		filtergroup2.operator = 'or';
		if( $(ENV.ID_IPT_FILTER_ORDER_DOC_NO).val() !== '' && arrFilterOrderDocNoVal.length > 0 ){
			for(var i = 0 ; i < arrFilterOrderDocNoVal.length ; i++){
				filterValue = arrFilterOrderDocNoVal[i];
				filter = filtergroup2.createfilter("stringfilter", filterValue, "equal_case_sensitive");
				filtergroup2.addfilter('or', filter);
			}
			
			grdPatyObj._grid.jqxGrid('addfilter', "orderDocNo", filtergroup2);
		}
		
		if(filtergroup1.getfilters().length > 0 || filtergroup2.getfilters().length > 0){
			grdPatyObj._grid.jqxGrid('applyfilters');
			grdPatyObj._grid.jqxGrid('selectallrows');
		}
		
		PRICE_COMMON.onChangePatyLccGridRowCount();
    },
    
    onCheckArApLccFilter : function(GRD_PATY_OBJ, GRD_LCC_OBJ){
		// 2022-07-06 LCC Filter Added            
        if(PRICE_CONSTANTS.INGT_YN === 'Y') {
			GRD_LCC_OBJ._grid.jqxGrid('clearselection');
			GRD_LCC_OBJ._grid.jqxGrid('clearfilters');
	
//			var allRows = GRD_PATY_OBJ._grid.jqxGrid('getrows');
//			var allRowsLength = allRows.length;
			var allRowsLength = GRD_PATY_OBJ._dataset.getRowCount();
			var checkedRows = GRD_PATY_OBJ._grid.jqxGrid("cello_getCheckedRowIndexes");
			var checkedRowsLength = checkedRows.length;

			var filtergroup = new $.jqx.filter();
			var filterValue, filter;			
			if(allRowsLength !== 0 && checkedRowsLength === 0 && ($(ENV.ID_IPT_FILTER_HBL_NO).val() !== '' || $(ENV.ID_IPT_FILTER_ORDER_DOC_NO).val() !== '')) {
				filter = filtergroup.createfilter("stringfilter", 'NONE', "equal_case_sensitive");
				filtergroup.addfilter('or', filter);
				GRD_LCC_OBJ._grid.jqxGrid('addfilter', "refEntyNo", filtergroup);
				GRD_LCC_OBJ._grid.jqxGrid('applyfilters');
			} else if(checkedRowsLength !== 0) {
				var filtergroup = new $.jqx.filter();
				var filterValue, filter;
				
				// LCC Ref. Entity No. - filter 기준
				// 1. Pricing Group ID
				var mainInput = new CreateDataMainInput();
				filterValue = mainInput.clrGrpId;
				filter = filtergroup.createfilter("stringfilter", filterValue, "equal_case_sensitive");
				filtergroup.addfilter('or', filter);

				// 2. HBL No.
				// 3. Ord. Doc No.
				for(var i = 0 ; i < checkedRowsLength ; i++){
					filterValue = GRD_PATY_OBJ._grid.jqxGrid('getcellvalue', checkedRows[i], 'hblNo');
					filter = filtergroup.createfilter("stringfilter", filterValue, "equal_case_sensitive");
					filtergroup.addfilter('or', filter);
					
					filterValue = GRD_PATY_OBJ._grid.jqxGrid('getcellvalue', checkedRows[i], 'orderDocNo');
					filter = filtergroup.createfilter("stringfilter", filterValue, "equal_case_sensitive");
					filtergroup.addfilter('or', filter);
				}
			
				if(allRowsLength > 1 && allRowsLength !== checkedRowsLength){
					GRD_LCC_OBJ._grid.jqxGrid('addfilter', "refEntyNo", filtergroup);
					GRD_LCC_OBJ._grid.jqxGrid('applyfilters');
				}
			}
			
			PRICE_COMMON.onChangePatyLccGridRowCount();
		}
	},
	
	onResetLccFilter: function() {
		$(ENV.ID_IPT_FILTER_HBL_NO).val('');
		$(ENV.ID_IPT_FILTER_ORDER_DOC_NO).val('');
		
		var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');
        if (selectedItem === 0) { // AR
            GRD_AR_PATY._grid.jqxGrid('clearselection');
			GRD_AR_PATY._grid.jqxGrid('clearfilters');
			
			GRD_AR_LCC._grid.jqxGrid('clearselection');
			GRD_AR_LCC._grid.jqxGrid('clearfilters');
        } else if (selectedItem === 1) { // AP
            GRD_AP_PATY._grid.jqxGrid('clearselection');
			GRD_AP_PATY._grid.jqxGrid('clearfilters');
			
			GRD_AP_LCC._grid.jqxGrid('clearselection');
			GRD_AP_LCC._grid.jqxGrid('clearfilters');
        } else {
            return;
        }
        
        PRICE_COMMON.onChangePatyLccGridRowCount();
	},
	
	onChangePatyLccGridRowCount: function() {
		var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');
        if (selectedItem === 0) { // AR
            $(ENV.ID_TOTAL2_AR_PATY).text(GRD_AR_PATY._grid.jqxGrid('getdisplayrows').length);
			$(ENV.ID_TOTAL3_AR_PATY).text(GRD_AR_PATY._grid.jqxGrid('getdisplayrows').length);
						
			$(ENV.ID_TOTAL2_AR_LCC).text(GRD_AR_LCC._grid.jqxGrid('getdisplayrows').length);
			$(ENV.ID_TOTAL3_AR_LCC).text(GRD_AR_LCC._grid.jqxGrid('getdisplayrows').length);
        } else if (selectedItem === 1) { // AP
			$(ENV.ID_TOTAL2_AP_PATY).text(GRD_AP_PATY._grid.jqxGrid('getdisplayrows').length);
			$(ENV.ID_TOTAL3_AP_PATY).text(GRD_AP_PATY._grid.jqxGrid('getdisplayrows').length);
						
			$(ENV.ID_TOTAL2_AP_LCC).text(GRD_AP_LCC._grid.jqxGrid('getdisplayrows').length);
			$(ENV.ID_TOTAL3_AP_LCC).text(GRD_AP_LCC._grid.jqxGrid('getdisplayrows').length);
        } else {
            return;
        }
	},
	
};

// 공통코드 변수 선언
var CommonCode =
{
    // MDM 공통코드
    mdm : {
        cdYn				 : [],
        cdBizTcd			 : [],
        cdBizTcdSrch		 : [{cd:"", cdNm:""}],
        cdOrderCcd			 : [],
        cdOrderCcdSrch		 : [],
        cdPriceCalUnitTcd	 : [],
        cdPriceCalAplyDateTcd: [],
        cdPriceCalMthdCd	 : [],
        cdOrderIobCcd		 : [],
        cdOrderIobCcdSrch	 : [],
        cdClrJobCcd			 : [],
        cdClrJobCcdSrch	     : [],
        cdIncoCd			 : [],
        cdBlpyCcd 			 : [],
        cdBmsScd 			 : [],
        cdBilltoTcd 		 : [],
        cdTrffNorCcd 		 : [],
        cdExrAplyDateCd 	 : [],
        cdTaxTcd 			 : [],
        cdVatCalCcd 		 : [],
        cdEdiScd	 		 : [],
        cdFrtChrgCondCd 	 : [],
        cdDlvryLaneCd 		 : [],
        cdApprPrgsScd		 : [],
		arApNoPrcReason		 : [],
        mappingTcdInfo : [
                           {variable :"cdYn", tcd :"YN"}
                          ,{variable :"cdOrderIobCcd", tcd :"IOB_CCD"}
                          ,{variable :"cdBizTcd", tcd :"BIZ_TCD"}
                          ,{variable :"cdBizTcdSrch", tcd :"BIZ_TCD"}
                          ,{variable :"cdOrderCcd", tcd :"ORDER_CCD"}
                          ,{variable :"cdOrderCcdSrch", tcd :"ORDER_CCD"}
                          ,{variable :"cdPriceCalUnitTcd", tcd :"PRICE_CAL_UNIT_TCD"}
                          ,{variable :"cdPriceCalAplyDateTcd", tcd :"PRICE_CAL_APLY_DATE_TCD"}
                          ,{variable :"cdPriceCalMthdCd", tcd :"PRICE_CAL_MTHD_CD"}
                          ,{variable :"cdOrderIobCcdSrch", tcd :"IOB_CCD"}
                          ,{variable :"cdClrJobCcd", tcd :"CLR_JOB_CCD"}
                          ,{variable :"cdClrJobCcdSrch", tcd :"CLR_JOB_CCD"}
                          ,{variable :"cdIncoCd", tcd :"INCO_CD"}
                          ,{variable :"cdBlpyCcd", tcd :"BLPY_CCD"}
                          ,{variable :"cdBmsScd", tcd :"BMS_SCD"}
                          ,{variable :"cdBilltoTcd", tcd :"BILLTO_TCD"}
                          ,{variable :"cdTrffNorCcd", tcd :"TRFF_NOR_CCD"}
                          ,{variable :"cdExrAplyDateCd", tcd :"EXR_APLY_DATE_CD"}
//                          ,{variable :"cdTaxTcd", tcd :"TAX_TCD"}
                          ,{variable :"cdVatCalCcd", tcd :"VAT_CAL_CCD"}
                          ,{variable :"cdEdiScd", tcd :"EDI_SCD"}
                          ,{variable :"cdFrtChrgCondCd", tcd :"FRT_CHRG_COND_CD"}
                          ,{variable :"cdDlvryLaneCd", tcd :"DLVRY_LANE_CD"}
                          ,{variable :"cdApprPrgsScd", tcd :"APPR_SCD"}
						  ,{variable :"arApNoPrcReason", tcd :"PRICE_NONE_REASON_CD"} 
                         ]
    },
    // FIS 공통코드
    cdCustIdSrch: [],
    cdShprBizUnitIdAll: [],
    cdSvcId: [],
    cdDetlSvcIdAll: [],
    cdSvcIdSrch: [],
    cdArScd: [],
    cdApScd: [],
    cdBmsScdSrch: [],
    cdYnSrch: [],
    cdObjLssId: [],

    // 공통코드 초기화
    initCommonCode: function(){

        //Mdm code
        var when = $.when(
                gfnFisMDMsCodeAsync.getCommonCode(CommonCode.mdm),
                gfnFisMDMsCodeAsync.getShprBizUnitId(),
                gfnFisMDMsCodeAsync.getSvcId(),
                gfnFisMDMsCodeAsync.getDetlSvcId(),
                PRICE_COMMON.initObjLssIdList()
        ).done ( function ( mdmList, shprBizUnitIdList, svcIdList, detlSvcIdList, objLssIdList )//, custIdList
        	{			
            // OrderIobCcd 필요 데이터만 필터링
            CommonCode.mdm.cdOrderIobCcd =
                gfnFisUtil.arrayFilter(CommonCode.mdm.cdOrderIobCcd, [{key: 'cd', value: "OB"}, {key: 'cd', value: "IB"}, {key: 'cd', value: "OM"}], "OR");

            CommonCode.mdm.cdOrderIobCcdSrch =
                gfnFisUtil.arrayFilter(CommonCode.mdm.cdOrderIobCcdSrch, [{key: 'cd', value: "OB"}, {key: 'cd', value: "IB"}, {key: 'cd', value: "OM"}], "OR");
            CommonCode.mdm.cdOrderIobCcdSrch.unshift({cd:"", cdNm:""});
			CommonCode.mdm.arApNoPrcReason.unshift({cd:"", cdNm:""});

            // OrderCcd 필요 데이터만 필터링
            CommonCode.mdm.cdOrderCcd =
                gfnFisUtil.arrayFilter(CommonCode.mdm.cdOrderCcd, [ {key: 'cd', value: "SRO"}
                                                                   ,{key: 'cd', value: "ODO"}
                                                                   ,{key: 'cd', value: "CRO"}
                                                                   ,{key: 'cd', value: "DRO"}
                                                                   ,{key: 'cd', value: "ANO"}
                                                                   ,{key: 'cd', value: "IDO"}
                                                                   ,{key: 'cd', value: "CCO"}
                                                                   ,{key: 'cd', value: "IVO"}
                                                                   ,{key: 'cd', value: "MBO"}
                                                                   ,{key: 'cd', value: "SHO"}
                                                                   ,{key: 'cd', value: "PBO"}
                                                                   ,{key: 'cd', value: "ASN"}
                                                                  ], "OR");

            CommonCode.mdm.cdOrderCcdSrch =
                gfnFisUtil.arrayFilter(CommonCode.mdm.cdOrderCcdSrch, [ {key: 'cd', value: "SRO"}
                                                                       ,{key: 'cd', value: "ODO"}
                                                                       ,{key: 'cd', value: "CRO"}
                                                                       ,{key: 'cd', value: "DRO"}
                                                                       ,{key: 'cd', value: "ANO"}
                                                                       ,{key: 'cd', value: "IDO"}
                                                                       ,{key: 'cd', value: "CCO"}
                                                                       ,{key: 'cd', value: "IVO"}
                                                                       ,{key: 'cd', value: "MBO"}
                                                                       ,{key: 'cd', value: "SHO"}
                                                                       ,{key: 'cd', value: "PBO"}
                                                                       ,{key: 'cd', value: "ASN"}
                                                                      ], "OR");
            CommonCode.mdm.cdOrderCcdSrch.unshift({cd:"", cdNm:""});

            CommonCode.cdShprBizUnitIdAll = shprBizUnitIdList;

            CommonCode.cdSvcId = [{svcId:"*", svcNm:"*"}].concat(svcIdList);

            CommonCode.cdDetlSvcIdAll = detlSvcIdList;
            CommonCode.cdDetlSvcIdAll.unshift({detlSvcId:"*", detlSvcNm:"*", svcId:"XX", svcNm:"XX"});

            CommonCode.cdSvcIdSrch = svcIdList;

            CommonCode.arapScd = [{cd : "R", cdNm :"Impossible"}, {cd : "Y", cdNm :"Not Pricing"}, {cd : "G", cdNm :"Complete"}, {cd : "YNP", cdNm :"No Pricing "}];
            CommonCode.cdBmsScdSrch = [{cd : "NS", cdNm :"(Not Send)"}].concat(CommonCode.mdm.cdBmsScd);
                //gfnFisUtil.arrayFilter(CommonCode.mdm.cdBmsScd, [{key: 'cd', value: "N"}, {key: 'cd', value: "Y"},{key: 'cd', value: "X"}, {key: 'cd', value: "I"},{key: 'cd', value: "R"}], "OR");

            CommonCode.cdYnSrch = CommonCode.mdm.cdYn;
            CommonCode.cdYnSrch.unshift({cd:"", cdNm:""});

            CommonCode.cdObjLssId = objLssIdList;

            CommonCode.depntArScd = [{cd : "Y", cdNm :"Not Applied"}, {cd : "S", cdNm :"Accepted"}];
            CommonCode.depntApScd = [{cd : "NA", cdNm :"Not Applied"}, {cd : "Y", cdNm :"Successfully Uploaded"}, {cd : "S", cdNm :"Accepted"}, {cd : "D", cdNm :"Denied"}, {cd : "E", cdNm :"Fail to upload"}];

            CommonCode.cdApEvtPriceCalScd 	 =  [{cd : "Y" , cdNm :"Not Applied"}, {cd : "P" , cdNm :"Pending"}, {cd : "A", cdNm :"Accepted"}, {cd : "D", cdNm :"Rejected"}];

            CommonCode.cdApPriceCalLspCnfmYn =  [{cd:"", cdNm:""}, {cd : "Y", cdNm :"Confirmed"  }, {cd : "N", cdNm :"Not Confirmed"}];
            //CommonCode.cdApprPrgsScd		 =  [{cd : "NA", cdNm :"Not Applied"},{cd : "P" , cdNm :"Pending"},{cd : "A", cdNm :"Approval"}, {cd : "Y", cdNm :""}] ;

            LayoutViewModel.lazyInit();

            var gridArr = [
                   ENV.ID_GRD_PRICE_CAL_OBJ_LIST
                 , [ENV.ID_GRD_AR_PATY, 1]
                 , [ENV.ID_GRD_AP_PATY, 1]
                 , [ENV.ID_GRD_AR_LCC, 1]
                 , [ENV.ID_GRD_AP_LCC, 1]
                 , [ENV.ID_GRD_PRICE_CAL_AR_LCC_SUMRY, 1]
                 , [ENV.ID_GRD_PRICE_CAL_AP_LCC_SUMRY, 1]
                 ];

            gfnFisGrid.enableChangingGridHeight(gridArr);
        });
    }
};

var fn_searchPopup = {
		// Order Paty
		orderPaty : function(e) {

			var isPopupOpen = true;
	        if(e.type === 'click'){
				isPopupOpen = true;
			}else if(e.type === 'blur' || (e.type === 'keydown' && e.keyCode == 13)){
				isPopupOpen = false;
				if( gfnFisStr.isEmpty($(targetId).val()) ){
					return
				}
			}else{
				return;
			}

			var inputId 		   = ENV.ID_IPT_ORDER_PATY_ID,
			    popupId 		   = "MdmPopShprSrchP01",
			    passingObj 		   = {patyId:''},
			    returnNum  		   = 0;
			    isMultiSelectPopup = true;

			gfnPopup.fnOnSearchPopup(inputId, popupId, passingObj, returnNum, isPopupOpen, isMultiSelectPopup);

		},
        // Fowarder
        forwarder : function() {
            gfn_popup("MdmPopLspSrchP01", true, false, {patyId : $(ENV.ID_IPT_FWDR_ID_CD).val()}, function(result){
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_FWDR_ID_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_FWDR_ID_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopLspSrchP01");
            });
        },
        // Partner
        partner : function() {
            gfn_popup("MdmPopLspSrchP01", true, false, {patyId : $(ENV.ID_IPT_PTNR_ID_CD).val()}, function(result){
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_PTNR_ID_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_PTNR_ID_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopLspSrchP01");
            });
        },
        // carrier
        carrier : function() {
            gfn_popup("MdmPopLspSrchP01", true, false, {patyId : $(ENV.ID_IPT_CARR_ID_CD).val()}, function(result){
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_CARR_ID_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_CARR_ID_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopLspSrchP01");
            });
        },
        // customsBroker
        customsBroker : function() {
            gfn_popup("MdmPopLspSrchP01", true, false, {patyId : $(ENV.ID_IPT_CB_ID_CD).val()}, function(result){
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_CB_ID_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_CB_ID_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopLspSrchP01");
            });
        },
        // trucker
        trucker : function() {
            gfn_popup("MdmPopLspSrchP01", true, false, {patyId : $(ENV.ID_IPT_TRUCKER_ID_CD).val()}, function(result){
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_TRUCKER_ID_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_TRUCKER_ID_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopLspSrchP01");
            });
        },
        // pol
        pol : function() {
            gfn_popup("MdmPopPotCdSrchP01", true, false, {locId : $(ENV.ID_IPT_POL_NODE_CD_CD).val()}, function(result) {
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_POL_NODE_CD_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_POL_NODE_CD_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopPotCdSrchP01");
            });
        },
        // pod
        pod : function() {
            gfn_popup("MdmPopPotCdSrchP01", true, false, {locId : $(ENV.ID_IPT_PODIS_NODE_CD_CD).val()}, function(result) {
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_PODIS_NODE_CD_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_PODIS_NODE_CD_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopPotCdSrchP01");
            });
        },
        // finalDestNodeId
        finalDestNodeId : function() {
            gfn_popup("MdmPopCityIATACdSrchP01", true, false, {locId : $(ENV.ID_IPT_FINAL_ARRP_CD_CD).val()}, function(result) {
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_FINAL_ARRP_CD_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_FINAL_ARRP_CD_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopCityIATACdSrchP01");
            });
        },
        // cneeId
        cneeId : function() {
            gfn_popup("MdmPopCneeSrchP01", true, false, {id : $(ENV.ID_IPT_CNEE_ID_CD).val()}, function(result) {
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_CNEE_ID_CD).val(result.popResult[0][0]);
                }else{
                    $(ENV.ID_IPT_CNEE_ID_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopCneeSrchP01");
            });
        },
        // plant
        plant : function() {
            gfn_popup("MdmPopShprPlantSrchP01", true, false, {locId : $(ENV.ID_IPT_PLANT_CD_CD).val()}, function(result) {
                if (!$.isEmptyObject(result.popResult)) {
                    $(ENV.ID_IPT_PLANT_CD_CD).val(result.popResult[0][2]);
                }else{
                    $(ENV.ID_IPT_PLANT_CD_CD).val("");
                }
                CELLO_POPUP.destroyPopup("MdmPopShprPlantSrchP01");
            });
        },

        eventTrff : function(param){
        	CelloMessage.showLoading();
            var POPUP = CELLO_POPUP.createPopup({
                title 			: 'Event LCC',
                name 			: 'FisPriceCalEvtLccPop', // 팝업고유명
                url  			: '/cello/fis/html/fis/comn/pricecal/FisPriceCalEvtLccPop.html', // 팝업에 로드할 파일명
                width 			: 1270,
                height 			: 600,
                popupArgs 		: param,
                closeCallback 	: function(){
                },
                destroyCallback : function(){

                    if( $(ENV.ID_GRD_AR_LCC).hasClass('jqx-grid') ) {
                        GRD_AR_LCC.onSearch();
                    }
                    if( $(ENV.ID_GRD_AP_LCC).hasClass('jqx-grid') ) {
                        GRD_AP_LCC.onSearch();
                    }
                },

            });
            CelloMessage.showLoading();
            POPUP.show();
        },

        simulTrff : function(param){
        	CelloMessage.showLoading();
            var POPUP = CELLO_POPUP.createPopup({
                title 			: 'Pricing LCC Simul.',
                name 			: 'FisPriceCalLccSimulPop', // 팝업고유명
                url  			: '/cello/fis/html/fis/comn/pricecal/FisPriceCalLccSimulPop.html', // 팝업에 로드할 파일명
                width 			: 1200,
                height 			: 500,
                popupArgs 		: param,
                closeCallback 	: function(){
                },
                destroyCallback : function(){
                },

            });
            CelloMessage.showLoading();
            POPUP.show();
        },

        priceCalObjAdjstPop : function(){
            var POPUP = CELLO_POPUP.createPopup({
                title : 'Pricing Object Adjust',
                name : 'FisPriceCalObjAdjstPop', // 팝업고유명
                url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalObjAdjstPop.html', // 팝업에 로드할 파일명
                width : 1200,
                height: 800,
                closeCallback : function(){
                    CELLO_POPUP.destroyPopup("FisPriceCalObjAdjstPop");
                },
                destroyCallback : function(){

                },
                popupArgs : null
            });
            POPUP.show();
        },
        
        chkDivideList : function(param) {
			var POPUP = CELLO_POPUP.createPopup({
				title: 'Check Divided List',
				name: 'FisPriceCalDivideFactorPop', // íŒì—…ê³ ìœ ëª…
				url: '/cello/fis/html/fis/comn/pricecal/FisPriceCalDivideFactorPop.html', // íŒì—…ì— ë¡œë“œí•  íŒŒì¼ëª…
				width: 1000,
				height: 500,
				closeCallback: function() {
					CELLO_POPUP.destroyPopup("FisPriceCalDivideFactorPop");
				},
				destroyCallback: function() {

				},
				popupArgs: param,
			});
			POPUP.show();
		},

        priceCalDistributionPop : function () {

            var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');
            var rowIndexes = null;
            var grdObj = null;

            if (selectedItem === 0) { // AR
                rowIndexes = GRD_AR_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
                grdObj = GRD_AR_LCC;
            }
            else if (selectedItem === 1) { // AP
                rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
                grdObj = GRD_AP_LCC;
            }
            else {
                return;
            }

            if ( rowIndexes == null || rowIndexes.length == 0 ) {
                CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
                return;
            }

            if ( rowIndexes.length > 1 ) {
                CelloMessage.alert("", Cello.getResource({termId:gfnContants.termId_13, args:[ "Only One Row" ]}), "check"); //
                return;
            }

            var objListRowIndex = GRD_PRICE_CAL_OBJ_LIST._dataset.getCurrentRowIndex();
            var objListRowData = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getrowdata', objListRowIndex);
            var rowData = grdObj._grid.jqxGrid('getrowdata', rowIndexes[0]);

            if ( rowData.refEntyCd == "631" || rowData.refEntyCd == "648" || rowData.refEntyCd == "733" || rowData.refEntyCd == "640" ) {

                var POPUP = CELLO_POPUP.createPopup({
                    title : 'Distribution Amt.',
                    name : 'FisPriceCalDistAmtPop', // 팝업고유명
                    url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalDistAmtPop.html', // 팝업에 로드할 파일명
                    width : 800,
                    height: 800,
                    closeCallback : function(){
                        CELLO_POPUP.destroyPopup("FisPriceCalDistAmtPop");
                    },
                    destroyCallback : function(result){
                        if ( result != null && result != "" ) {
                            if ( result.saveYn == "Y" ) {
                                grdObj.onSearch();
                            }
                        }
                    },
                    popupArgs : {
                        objBlpyCcd : objListRowData.objBlpyCcd,
                        fisPriceCalLccCntrlVo : rowData
                    }
                });
                POPUP.show();

            } else {
                CelloMessage.alert("", Cello.getResource({termId:gfnContants.termId_5, args:[ "Ref. Entity : 631, 648, 733, 640" ]}), "check");
            }
        },
        orderDetlPop : function (value, rowBoundIndex) {

            var useGcd        = window.CelloSession.getUseGcd();
            var orderCcd      = this._grid.jqxGrid("getcellvalue", rowBoundIndex, "orderCcd");
            var orderPrcssScd = this._grid.jqxGrid('getcellvalue', rowBoundIndex, "orderPrcssScd");
            var trnsScd       = this._grid.jqxGrid('getcellvalue', rowBoundIndex, "trnsScd");
            var itrNo         = this._grid.jqxGrid('getcellvalue', rowBoundIndex, "itrNo");
            var dirPrgsYn     = this._grid.jqxGrid('getcellvalue', rowBoundIndex, "dirPrgsYn");
            var consolNo      = this._grid.jqxGrid('getcellvalue', rowBoundIndex, "consolNo");

            switch ( orderCcd ) {

                case "ANO" :
                    var anoPop = CELLO_POPUP.createPopup({
                        name : 'FisIbAnOrderP01',
                        url : '/cello/fis/html/fis/ib/arrcntrl/FisIbAnOrderP01.html',
                        title : 'Arrival Notice Order',
                        width : 1000,
                        height: 600,
                        popupArgs : {
                            orderNo : value,
                            useGcd : useGcd,
                            anoGcd : "ANO",
                            anoScd : orderPrcssScd
                        },
                        closeCallback : function(result) {
                                CELLO_POPUP.destroyPopup("FisIbAnOrderP01");
                        },
                        destroyCallback : function(result) {
                        }
                    });

                    anoPop.show();
                    break;

                case "IDO" :
                    var idoPop = CELLO_POPUP.createPopup({
                        name: 'FisIbIdoP01',
                        url: '/cello/fis/html/fis/ib/intrnscntrl/FisIbIdoP01.html',
                        title: 'Inbound Delivery Order',
                        width: '1000',
                        popupArgs: {
                            orderNo : value,
                            useGcd : useGcd,
                            orderPrcssScd : orderPrcssScd,
                            dataGcd: 'orderNo'
                        },
                        closeCallback: function(result){
                            CELLO_POPUP.destroyPopup('FisIbIdoP01');
                        },
                        destroyCallback: function(result){
                        }
                    });

                    idoPop.show();
                    break;

                case "ODO" :
                case "SHO" :
                    var odoPopup = CELLO_POPUP.createPopup({
                        name: 'FisObOdrDetailPop01',
                        url: '/cello/fis/html/fis/ob/intranscntrl/FisObOdrDetailPop01.html',
                        title: 'ODO Detail',
                        width: '1000',
                        popupArgs: {
                            orderNo : value,
                            orderPrcssScd : orderPrcssScd,
                            useGcd : useGcd ,
                            trnsScd : trnsScd,
                        },
                        closeCallback: function(result){
                            CELLO_POPUP.destroyPopup('FisObOdrDetailPop01');
                        },
                        destroyCallback: function(result){
                        }
                    });

                    odoPopup.show();
                    break;

                case "SRO" :
                case "PBO" :
                case "IVO" :
                    var sroIvoPop = CELLO_POPUP.createPopup({
                        name: 'FisObSrDetailP01',
                        url: "/cello/fis/html/fis/ob/shpngcntrl/FisObSrDetailP01.html",
                        title: 'SR DETAIL',
                        width: '1000',
                        popupArgs: {
                            orderNo : value,
                            itrNo : itrNo,
                            orderPrcssScd : status,
                            dirPrgsYn : dirPrgsYn,
                            consolNo : consolNo,

                        },
                        closeCallback: function(result){
                            CELLO_POPUP.destroyPopup('FisObSrDetailP01');
                        },
                        destroyCallback: function(result){

                        }

                    });

                    sroIvoPop.show();
                    break;
                default  : break;
            }
        }
};

var CreateDataMainInput = function() {
    // 함수가 생성자로 호출되도록 보장한다.
    if (!(this instanceof CreateDataMainInput)) {
        return new CreateDataMainInput();
    }
 
    var _obj = GRD_PRICE_CAL_OBJ_LIST;

    this.lssId          = _obj.selectedCellValue("lssId");
    this.clrJobCcd      = _obj.selectedCellValue("clrJobCcd");
    this.clrGrpCcd      = _obj.selectedCellValue("clrGrpCcd");
    this.clrGrpId       = _obj.selectedCellValue("clrGrpId");
    this.svcId          = _obj.selectedCellValue("svcId");
    this.detlSvcId      = _obj.selectedCellValue("detlSvcId");
    this.orderIobCcd    = _obj.selectedCellValue("orderIobCcd");
    this.bizTcd         = _obj.selectedCellValue("bizTcd");
    this.orderPatyId    = _obj.selectedCellValue("orderPatyId");
    this.shprBizUnitId  = _obj.selectedCellValue("shprBizUnitId");
    this.incoCd         = _obj.selectedCellValue("incoCd");
    this.objBlpyCcd     = _obj.selectedCellValue("objBlpyCcd");
    this.itrNo          = _obj.selectedCellValue("itrNo");
    this.mulClrGrpObjYn = _obj.selectedCellValue("mulClrGrpObjYn");
    this.orderCcd		= _obj.selectedCellValue("orderCcd");
    this.trffNorCcd = _obj.selectedCellValue("trffNorCcd");
};

var CreateDataMainInputList = function(rowindex) {
    // 함수가 생성자로 호출되도록 보장한다.
    if (!(this instanceof CreateDataMainInputList)) {
        return new CreateDataMainInputList();
    }

    var _obj = GRD_PRICE_CAL_OBJ_LIST;

    this.lssId          = _obj.selectedCellValues(rowindex,"lssId");
    this.clrJobCcd      = _obj.selectedCellValues(rowindex,"clrJobCcd");
    this.clrGrpCcd      = _obj.selectedCellValues(rowindex,"clrGrpCcd");
    this.clrGrpId       = _obj.selectedCellValues(rowindex,"clrGrpId");
    this.svcId          = _obj.selectedCellValues(rowindex,"svcId");
    this.detlSvcId      = _obj.selectedCellValues(rowindex,"detlSvcId");
    this.orderIobCcd    = _obj.selectedCellValues(rowindex,"orderIobCcd");
    this.bizTcd         = _obj.selectedCellValues(rowindex,"bizTcd");
    this.orderPatyId    = _obj.selectedCellValues(rowindex,"orderPatyId");
    this.shprBizUnitId  = _obj.selectedCellValues(rowindex,"shprBizUnitId");
    this.incoCd         = _obj.selectedCellValues(rowindex,"incoCd");
    this.objBlpyCcd     = _obj.selectedCellValues(rowindex,"objBlpyCcd");
    this.itrNo          = _obj.selectedCellValues(rowindex,"itrNo");
    this.mulClrGrpObjYn = _obj.selectedCellValues(rowindex,"mulClrGrpObjYn");
    this.orderCcd		= _obj.selectedCellValues(rowindex,"orderCcd");
};

var CreateDataPriceCalEvt = function(rowindex) {
	// 함수가 생성자로 호출되도록 보장한다.
	if (!(this instanceof CreateDataPriceCalEvt)) {
		return new CreateDataPriceCalEvt();
	}
	
	var _obj = GRD_PRICE_CAL_OBJ_LIST;
	this.lccCd = _obj.selectedCellValues(rowindex, "lccCd");
	this.subLccCd = _obj.selectedCellValues(rowindex, "subLccCd");
	this.refEntyCd = _obj.selectedCellValues(rowindex, "refEntyCd");
	
};

var APPR_MANAGER = {
	/*	주문상태
	 * 	 {cd:"PRGS", cdNm:"Progress"},	//결재중
	 * 	 {cd:"APPR", cdNm:"Approval"},	//승인
	 * 	 {cd:"REJT", cdNm:"Reject"},	//반려
	 * 	 {cd:"WIDR", cdNm:"Withdrawn"}	//상신취소
	 */
	//수정가능 상태
	_apprScdForEdit : ['REJT', 'WIDR'],//+빈값

	//결재조회상태
	_apprScdForShowStatus : ['PRGS', 'APPR', 'REJT'],

	//결재완료 상태
	_apprScdForAppr : ['APPR'],

	isValidApprScdForPricingAndDel: function(rowindex){

		var rowdata = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getrowdata", rowindex);

		if('PBO' == rowdata.orderCcd && 'Y' == rowdata.accruYn
				&& !gfnFisStr.isEmpty(rowdata.apprPrgsScd)
				&& !gfnFisStr.isEqualOneofAll(rowdata.apprPrgsScd, APPR_MANAGER._apprScdForEdit))
		return false;

		return true;
	},

	isValidApprScdForSndToBMS: function(rowindex){
		var rowdata = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getrowdata", rowindex);

		if('PBO' == rowdata.orderCcd && 'Y' == rowdata.accruYn
				&& !gfnFisStr.isEqualOneofAll(rowdata.apprPrgsScd, APPR_MANAGER._apprScdForAppr) )
			return false;

		return true;

	},

	isValidApprScdForCancel : function(rowindex){
		var rowdata = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getrowdata", rowindex);

		var arBmsScd  = '';
		var apBmsScd  = '';
		if(undefined != rowdata.arBmsScd || undefined != rowdata.apBmsScd){
			arBmsScd = rowdata.arBmsScd;
			apBmsScd = rowdata.apBmsScd;
		}

		if('PBO' == rowdata.orderCcd && 'Y' == rowdata.accruYn
				&& ('X' == arBmsScd || 'X' == apBmsScd))
			return false;

		return true;
	}


}
/*************************************************************
 * 0. Dataset Event
 *************************************************************/


/*************************************************************
 * 1. 화면 각 이벤트 처리를 위한 사용자 정의 object
 *************************************************************/

var GRD_PRICE_CAL_OBJ_LIST = {

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _dataset	 : null,
    _datasetName : "fisPriceCalObjMainList",
    _grid		 : null,
    _columns	 : null,
    _columnsExl	 : null,
    _columnGroups: null,
    _gridSource  : null,
    URL 		 : {
        SEARCH 					: "/cello/fis/integration/json/FIS_PRI_01_001",
        multiArSend 			: "/cello/fis/integration/json/FIS_PRI_01_007",
        multiApSend 			: "/cello/fis/integration/json/FIS_PRI_01_045", //사용안함
        arApSndToBms 			: "/cello/fis/integration/json/FIS_PRI_01_008",
        multiPricing 			: "/cello/fis/integration/json/FIS_PRI_01_005",
        multiPricingBef      	: "/cello/fis/integration/json/FIS_PRI_01_005_01",
        multiPricingCms      	: "/cello/fis/integration/json/FIS_PRI_01_005_02",
        multiPricingAft      	: "/cello/fis/integration/json/FIS_PRI_01_005_03",
        savePriceCalNoneYn 		: "/cello/fis/integration/json/FIS_PRI_01_046",
        refreshBmsScd 		 	: "/cello/fis/integration/json/FIS_PRI_01_058",
        updateTotvsLccMapping	: "/cello/fis/integration/json/FIS_PRI_01_059",
    	depntMultiPricing 		: "/cello/fis/integration/json/FIS_PRI_01_061",
    	updateMultiLcc 			: "/cello/fis/integration/json/FIS_PRI_01_063",
    	updateMultiApPatyAdd 	: "/cello/fis/integration/json/FIS_PRI_01_064",
        onMultiDepntLccEmailSnd : "/cello/fis/integration/json/FIS_PRI_01_065",
        onMultiPriceCalEvt 		: "/cello/fis/integration/json/FIS_PRI_01_067",
        UPDATE_LSP_EVT_LCC  	: "/cello/fis/integration/json/FIS_PRI_01_069",
        UPDATE_MUL_EXR_REF_LSP	: "/cello/fis/integration/json/FIS_PRI_01_072",
        multiBmsSndArApChk		: "/cello/fis/integration/json/FIS_PRI_01_088",
        POP_MULTI_LCC_DEL 		: "/cello/fis/html/fis/comn/pricecal/FisPriceCalMultiLccDelPop.html",
        POP_MULTI_PRICECAL_EVT  : "/cello/fis/html/fis/comn/pricecal/FisPriceCalMulPriceCalEvtPop.html",
        POP_ETC_FUNC			: "/cello/fis/html/fis/comn/pricecal/FisPriceCalEtcFuncPop.html",
        POP_MULTI_AR_PATY_ADD  	: "/cello/fis/html/fis/comn/pricecal/FisPriceCalMulArPatyAddPop.html",
        POP_MULTI_AP_PATY_ADD  	: "/cello/fis/html/fis/comn/pricecal/FisPriceCalMulApPatyAddPop.html",
        lccUnsettle     		: "/cello/fis/integration/json/FIS_PRI_01_089",
        LE_MPG_LCC				: "/cello/fis/integration/json/FIS_PRI_01_090",
        accepted       		    : "/cello/fis/integration/json/FIS_PRI_01_091",
        DEL_MDM_MPG_LCC		    : "/cello/fis/integration/json/FIS_PRI_01_093",

    },

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function(){
        this._gridSource ={
                datatype: 'dataset',
                datafields: [
                    { name: 'lssId'						, type: 'string'},
                    { name: 'arScd'						, type: 'string'},
                    { name: 'apScd'						, type: 'string'},
                    { name: 'arBmsScd'					, type: 'string'},
                    { name: 'arBmsScdNm'				, type: 'string', value : 'arBmsScd', values: { source: CommonCode.mdm.cdBmsScd, value: 'cd', name: 'cdNm' } },
                    { name: 'apBmsScd'					, type: 'string'},
                    { name: 'apBmsScdNm'				, type: 'string', value : 'apBmsScd', values: { source: CommonCode.mdm.cdBmsScd, value: 'cd', name: 'cdNm' } },
                    { name: 'arBmsErrContent'			, type: 'string'},
                    { name: 'apBmsErrContent'			, type: 'string'},
                    { name: 'daFile'					, type: 'string'},
                    { name: 'clrJobCcd'					, type: 'string'},
                    { name: 'clrJobCcdNm'				, type: 'string', value : 'clrJobCcd', values: { source: CommonCode.mdm.cdClrJobCcd, value: 'cd', name: 'cdNm' }},
                    { name: 'clrGrpCcd'					, type: 'string'},
                    { name: 'clrGrpCcdNm'				, type: 'string', value : 'clrGrpCcd', values: { source: CommonCode.mdm.cdPriceCalUnitTcd, value: 'cd', name: 'cdNm' } },
                    { name: 'clrGrpId'					, type: 'string'},
                    { name: 'orderNo'					, type: 'string'},
                    { name: 'bizTcd'					, type: 'string'},
                    { name: 'bizTcdNm'					, type: 'string', value: 'bizTcd', values: { source:CommonCode.mdm.cdBizTcd, value: 'cd', name: 'cdNm' }},
                    { name: 'orderIobCcd'				, type: 'string'},
                    { name: 'orderIobCcdNm'				, type: 'string', value: 'orderIobCcd', values: { source:CommonCode.mdm.cdOrderIobCcd, value: 'cd', name: 'cdNm' }},
                    { name: 'svcId'						, type: 'string'},
                    { name: 'svcIdNm'					, type: 'string', value: 'svcId', values: { source:CommonCode.cdSvcId, value: 'svcId', name: 'svcNm' }},
                    { name: 'detlSvcId'					, type: 'string'},
                    { name: 'detlSvcNm'					, type: 'string', value: 'detlSvcId', values: { source:CommonCode.cdDetlSvcIdAll, value: 'detlSvcId', name: 'detlSvcNm' } },
                    { name: 'incoCd'					, type: 'string'},
                    { name: 'polNodeId'					, type: 'string'},
                    { name: 'podisNodeId'				, type: 'string'},
                    { name: 'plantCd'					, type: 'string'},
                    { name: 'divCd'						, type: 'string'},
                    { name: 'vndrId'					, type: 'string'},
                    { name: 'vndrNm'					, type: 'string'},
                    { name: 'orderPatyId'				, type: 'string'},
                    { name: 'orderPatyNm'				, type: 'string'},
                    { name: 'shprBizUnitId'				, type: 'string'},
                    { name: 'shprBizUnitNm'				, type: 'string'},
                    { name: 'ptnrId'					, type: 'string'},
                    { name: 'ptnrNm'					, type: 'string'},
                    { name: 'fwdrId'					, type: 'string'},
                    { name: 'fwdrNm'					, type: 'string'},
                    { name: 'carrId'					, type: 'string'},
                    { name: 'carrNm'					, type: 'string'},
                    { name: 'cbId'						, type: 'string'},
                    { name: 'cbNm'						, type: 'string'},
                    { name: 'truckerId'					, type: 'string'},
                    { name: 'truckerNm'					, type: 'string'},
                    { name: 'orderDocNo'				, type: 'string'},
                    { name: 'hblNo'						, type: 'string'},
                    { name: 'consolNo'					, type: 'string'},
                    { name: 'mblNo'						, type: 'string'},
                    { name: 'itrNo'						, type: 'string'},
                    { name: 'invNo'						, type: 'string'},
                    { name: 'cceAcptNo'					, type: 'string'},
                    { name: 'orderCreDtm'				, type: 'date' },
                    { name: 'onbdDtm'					, type: 'date' },
                    { name: 'actPodDtm'					, type: 'date' },
                    { name: 'ataDtm'					, type: 'date' },
                    { name: 'actGrDtm'					, type: 'date' },
                    { name: 'arAutoPriceCalYn'			, type: 'string'},
                    { name: 'arAutoPriceCalYnNm'		, type: 'string', value : 'arAutoPriceCalYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                    { name: 'apAutoPriceCalYn'			, type: 'string'},
                    { name: 'apAutoPriceCalYnNm'		, type: 'string', value : 'apAutoPriceCalYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                    { name: 'apEvtPriceCalScd'			, type: 'string'},
                    { name: 'apEvtPriceCalScdNm'		, type: 'string', value : 'apEvtPriceCalScd', values: { source: CommonCode.cdApEvtPriceCalScd, value: 'cd', name: 'cdNm' }},
                    { name: 'rowcount'					, type: 'string'},
                    { name: 'arBmsScdImg'				, type: 'string'},
                    { name: 'apBmsScdImg'				, type: 'string'},
                    { name: 'objBlpyCcd'				, type: 'string'},
                    { name: 'arPriceCalNoneYn'			, type: 'string'},
                    { name: 'arPriceCalNoneYnNm'		, type: 'string', value : 'arPriceCalNoneYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                    { name: 'apPriceCalNoneYn'			, type: 'string'},
                    { name: 'apPriceCalNoneYnNm'		, type: 'string', value : 'apPriceCalNoneYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                    { name: 'arPriceCalNoneReason'		, type: 'string'},
					{ name: 'arPriceCalNoneReasonNm'	, type: 'string', value : 'arPriceCalNoneReason', values: { source: CommonCode.mdm.arApNoPrcReason, value: 'cd', name: 'cdNm' } },
					{ name: 'apPriceCalNoneReason'		, type: 'string'},
					{ name: 'apPriceCalNoneReasonNm'	, type: 'string', value : 'apPriceCalNoneReason', values: { source: CommonCode.mdm.arApNoPrcReason, value: 'cd', name: 'cdNm' } },
					{ name: 'cneeId'					, type: 'string'},
                    { name: 'etdDtm'					, type: 'date'},
                    { name: 'etaDtm'					, type: 'date'},
                    { name: 'objLssId'					, type: 'string'},
                    { name: 'finalDestNodeId'			, type: 'string'},
                    { name: 'trnsObjTcd'				, type: 'string'},
                    { name: 'aCargoCcd'					, type: 'string'},
                    { name: 'reFwdrId'					, type: 'string'},
                    { name: 'cntrConsolNo'				, type: 'string'},
                    { name: 'rem'						, type: 'string'},
                    { name: 'uldNo'						, type: 'string'},
                    { name: 'lccChrgCondCd'				, type: 'string'},
                    { name: 'lccChrgCondCdNm'			, type: 'string', value : 'lccChrgCondCd', values: { source: CommonCode.mdm.cdFrtChrgCondCd, value: 'cd', name: 'cdNm' } },
                    { name: 'cceAcptDtm'				, type: 'date' },
                    { name: 'dirPrgsYn'					, type: 'string'},
                    { name: 'dirPrgsYnNm'				, type: 'string',value : 'dirPrgsYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' }  },
                    { name: 'depntArPriceCalScd'		, type: 'string'},
                    { name: 'depntArPriceCalScdNm'		, type: 'string', value : 'depntArPriceCalScd', values: { source: CommonCode.depntArScd, value: 'cd', name: 'cdNm' } },
                    { name: 'depntApPriceCalScd'		, type: 'string'},
                    { name: 'depntApPriceCalScdNm'		, type: 'string', value : 'depntApPriceCalScd', values: { source: CommonCode.depntApScd, value: 'cd', name: 'cdNm' } },
                    { name: 'apEvtPriceCalScd'			, type: 'string'},
                    { name: 'apEvtPriceCalScdNm'		, type: 'string', value : 'apEvtPriceCalScd', values: { source: CommonCode.cdApEvtPriceCalScd, value: 'cd', name: 'cdNm' }},
                    { name: 'strgLocCd'					, type: 'string'},
                    { name: 'excptClrRefNo'				, type: 'string'},
                    { name: 'uldArCnt'					, type: 'string'},
                    { name: 'uldApCnt'					, type: 'string'},
                    { name: 'prtySelYn'					, type: 'string'},
                    { name: 'prtySelYnNm'				, type: 'string',value : 'prtySelYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' }  },
                    { name: 'doorChgYn'					, type: 'string'},
                    { name: 'doorChgYnNm'				, type: 'string',value : 'doorChgYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' }  },
                    { name: 'dlvryLaneCd'				, type: 'string'},
                    { name: 'dlvryLaneCdNm'				, type: 'string',value : 'dlvryLaneCd', values: { source: CommonCode.mdm.cdDlvryLaneCd, value: 'cd', name: 'cdNm' }  },
                    { name: 'taxPpYn'					, type: 'string'},
                    { name: 'taxPpYnNm'					, type: 'string',value : 'taxPpYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' }  },
                    { name: 'mulClrGrpObjYn'			, type: 'string'},
                    { name: 'hubConsolYn'				, type: 'string'},
                    { name: 'hubConsolYnNm'				, type: 'string',value : 'hubConsolYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' }  },
                    { name: 'apPriceCalLspCnfmYn'		, type: 'string'},
                    { name: 'apPriceCalLspCnfmYn'		, type: 'string'},
                    { name: 'apPriceCalLspCnfmYnNm'		, type: 'string',value : 'apPriceCalLspCnfmYn', values: { source: CommonCode.cdApPriceCalLspCnfmYn, value: 'cd', name: 'cdNm' }  },
                    { name: 'apPriceCalLspCnfmPersonId'	, type: 'string'},
                    { name: 'apPriceCalLspCnfmDtm'		, type: 'date'  },
                    { name: 'arApGap'   				, type: 'string'},
                    { name: 'orderCcd'  				, type: 'string'},
                    { name: 'blTcd'     				, type: 'string'},
                    { name: 'apprSeqNo'  	   			, type: 'number'},
                    { name: 'apprPrgsScd'  	   			, type: 'string'},
                    { name: 'apprPrgsScdNm'  	   		, type: 'string',value : 'apprPrgsScd', values: { source: CommonCode.mdm.cdApprPrgsScd, value: 'cd', name: 'cdNm' }},
                    { name: 'arLccMpgYn'  	   			, type: 'string'},
                    { name: 'apLccMpgYn'  	   			, type: 'string'},
                    { name: 'verifScd'  	   			, type: 'string'},
                    { name: 'ataDtm'  	   				, type: 'date'  },
                    { name: 'accruYn'     				, type: 'string'},
                    { name: 'ntYn'     					, type: 'string'},
                    { name: 'trnsMnsNm'					, type: 'string'},
                    { name: 'trnsMnsNo'					, type: 'string'},
                    { name: 'blpytoChk'					, type: 'string'},
                    { name: 'blpytoChkReason'			, type: 'string'},
                    { name: 'poNo'						, type: 'string'}
                    ],
                localdata: null,
                setLocaldata: function(data) {
                    this.localdata = data;
                }
            };
    },

    /*******************************************************************************
     * 1-2. createGrid : grid 환경설정 및 생성
     *******************************************************************************/
    createGrid : function() {
        //이벤트 핸들러에서 this를 클래스처럼 사용할 때만 proxy 처리
        this.onSearch   		= $.proxy(this.onSearch			 ,	this);
        this.onMultiSndToBms    = $.proxy(this.onMultiSndToBms	 ,	this);
        this.onMultiGenTariff	= $.proxy(this.onMultiGenTariff	 ,  this);

        //Grid Data, Columns setting
        this._makeGridSource();
        this._makeDataset();
        this._makeColumns();

        this._makeColumnGroups();

        //Grid Source binding
        this._gridSource.setLocaldata(this._dataset);

        this._grid = $(ENV.ID_GRD_PRICE_CAL_OBJ_LIST).jqxGrid({
            enablePersonalize:true,            // 개인화사용여부
            lswKey: 'fisPriceCal_obj_list_01', // LocalStorage 저장시 키값
            lswRequestParam : {
                prsnCcd: 'GRID',
                rscId: window.CelloSession.getRscId(),                   //ResourceId : 화면ID
                scrnCmpntId: ENV.ID_GRD_PRICE_CAL_OBJ_LIST.substring(1), //화면컴포넌트Id : 그리드 DIV Id
                insPersonId: window.CelloSession.getUserId(),            //등록자ID : UserId
                prsnObjId: window.CelloSession.getUserId(),              //개인화대상ID : 개인-UserId/거점-LssId/조직-OrgId
                prsnObjCcd: 'PRS'                                        //개인화대상구분코드 : 개인-PRS/거점-LSS/조직-ORG
            },
            width: '100%',
            height: gfnFisGrid.getLocalStorageGridHeight(ENV.ID_GRD_PRICE_CAL_OBJ_LIST, '150'),
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: false,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            selectionmode: 'checkboxextended',
            columns: this._columns,
            columngroups: this._columnGroups,
            source: this._gridSource,
            useDynamicMode: true,
            enhancedRendering: true
        });

        this._grid.jqxGrid("cello_enableRowSelector");
    },
    /*******************************************************************************
     * 2-1. onAddRow : grid 행 추가 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-2. onSave : grid 저장 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-3. onDelRow : grid 행 삭제 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-4. onRefresh : grid 재조회 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-5. onSearch : grid 검색 이벤트 핸들러
     *******************************************************************************/
    createSrchVo : function(){
        var srchObjLssId = window.CelloSession.getLssId();
        if ( $(ENV.ID_CMB_CLR_JOB_CCD).val() == "RFWD" ){
            srchObjLssId = $(ENV.ID_CMB_OBJ_LSS_ID).val();
        }

        var searchVo = {
            lssId           : window.CelloSession.getLssId(),
            clrJobCcd       : $(ENV.ID_CMB_CLR_JOB_CCD).val(),
            orderIobCcd     : $(ENV.ID_CMB_ORDER_IOB_CCD).val(),
            orderPatyId     : $(ENV.ID_IPT_ORDER_PATY_ID).val().toString().split(","),
            shprBizUnitId   : $(ENV.ID_CMB_SHPR_BIZ_UNIT_ID).val().toString().split(","),
            svcId           : $(ENV.ID_CMB_SVC_ID).val().toString().split(","),
            detlSvcId       : $(ENV.ID_CMB_DETL_SVC_ID).val().toString().split(","),
            orderCreDtmFrom : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar("getFromDate")),
            orderCreDtmTo   : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar("getToDate")),
            orderDocNo      : $(ENV.ID_IPT_ORDER_DOC_NO).val().toString().split(","),
            hblNo           : $(ENV.ID_IPT_HBL_NO).val().toString().split(","),
            consolNo        : $(ENV.ID_IPT_CONSOL_NO).val().toString().split(","),
            mblNo           : $(ENV.ID_IPT_MBL_NO).val().toString().split(","),
            arScd           : $(ENV.ID_CMB_AR_SCD).val().toString().split(","),
            apScd           : $(ENV.ID_CMB_AP_SCD).val().toString().split(","),
            onbdDtmFrom     : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ONBD_DATE).jqxDoubleCalendar("getFromDate")),
            onbdDtmTo       : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ONBD_DATE).jqxDoubleCalendar("getToDate")),
            arBmsScd        : $(ENV.ID_CMB_AR_BMS_SCD).val().toString().split(","),
            apBmsScd        : $(ENV.ID_CMB_AP_BMS_SCD).val().toString().split(","),
            actPodDtmFrom   : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_POD_DATE).jqxDoubleCalendar("getFromDate")),
            actPodDtmTo     : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_POD_DATE).jqxDoubleCalendar("getToDate")),
            fwdrId          : $(ENV.ID_IPT_FWDR_ID_CD).val(),
            carrId          : $(ENV.ID_IPT_CARR_ID_CD).val(),
            cbId            : $(ENV.ID_IPT_CB_ID_CD).val(),
            truckerId       : $(ENV.ID_IPT_TRUCKER_ID_CD).val(),
            incoCd          : $(ENV.ID_CMB_INCO_CD).val().toString().split(","),
            polNodeCd       : $(ENV.ID_IPT_POL_NODE_CD_CD).val(),
            podisNodeCd     : $(ENV.ID_IPT_PODIS_NODE_CD_CD).val(),
            plantCd         : $(ENV.ID_IPT_PLANT_CD_CD).val(),
            itrNo           : $(ENV.ID_IPT_ITR_NO).val().toString().split(","),
            clrGrpId        : $(ENV.ID_IPT_CLR_GRP_ID).val().toString().split(","),
            objLssId        : srchObjLssId,
            etdDtmFrom      : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ETD_DATE).jqxDoubleCalendar("getFromDate")),
            etdDtmTo        : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ETD_DATE).jqxDoubleCalendar("getToDate")),
            etaDtmFrom      : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ETA_DATE).jqxDoubleCalendar("getFromDate")),
            etaDtmTo        : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ETA_DATE).jqxDoubleCalendar("getToDate")),
            finalDestNodeId : $(ENV.ID_IPT_FINAL_ARRP_CD_CD).val(),
            cneeId          : $(ENV.ID_IPT_CNEE_ID_CD).val(),
            cntrConsolNo    : $(ENV.ID_IPT_CNTR_CONSOL_NO).val().toString().split(","),
            invNo           : $(ENV.ID_IPT_INV_NO).val().toString().split(","),
            uldNo           : $(ENV.ID_IPT_ULD_NO).val().toString().split(","),
            lccChrgCondCd      : $(ENV.ID_CMB_LCC_CHRG_COND_CD).val().toString().split(","),
            cceAcptDtmFrom     : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_CCE_ACPT_DTM).jqxDoubleCalendar("getFromDate")),
            cceAcptDtmTo       : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_CCE_ACPT_DTM).jqxDoubleCalendar("getToDate")),
            orderCcd           : $(ENV.ID_CMB_ORDER_CCD).val().toString().split(","),
            dirPrgsYn          : $(ENV.ID_CMB_DIR_PRGS_YN).val(),
            rfwdYn         	   : $(ENV.ID_CMB_RFWD_YN).val(),
            strgLocCd          : $(ENV.ID_IPT_STRG_LOC_CD).val().toString().split(","),
            trnsObjTcd         : $(ENV.ID_IPT_TRNS_OBJ_TCD).val().toString().split(","),
            prtySelYn          : $(ENV.ID_CMB_PRTY_SEL_YN).val(),
            depntArPriceCalScd : $(ENV.ID_CMB_DEPNT_AR_PRICE_CAL_SCD).val().toString().split(","),
            depntApPriceCalScd : $(ENV.ID_CMB_DEPNT_AP_PRICE_CAL_SCD).val().toString().split(","),
            ptnrId             : $(ENV.ID_IPT_PTNR_ID_CD).val(),
            doorChgYn          : $(ENV.ID_CMB_DOOR_CHG_YN).val(),
            dlvryLaneCd        : $(ENV.ID_CMB_DLVRY_LANE_CD).val().toString().split(","),
            taxPpYn            : $(ENV.ID_CMB_TAX_PP_YN).val(),
            dlvryConsolNo      : $(ENV.ID_IPT_DLVRY_CONSOL_NO).val().toString().split(","),
            apEvtPriceCalScd   : $(ENV.ID_CMB_AP_EVT_PRICE_CAL_SCD).val().toString().split(","),
            actGrDtmFrom       : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_GR_DATE).jqxDoubleCalendar("getFromDate")),
            actGrDtmTo         : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_GR_DATE).jqxDoubleCalendar("getToDate")),
            hubConsolYn	       : $(ENV.ID_CMB_HUB_CONSOL_YN).val(),
            apPriceCalLspCnfmYn: $(ENV.ID_CMB_AP_PRICE_CAL_LSP_CNFM_YN).val(),
            arLccMpgYn	       : $(ENV.ID_CMB_AR_LCC_MPG_YN).val(),
            apLccMpgYn	       : $(ENV.ID_CMB_AP_LCC_MPG_YN).val(),
            ataDtmFrom         : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ATA_DATE).jqxDoubleCalendar("getFromDate")),
            ataDtmTo           : CelloUtil.convertLocalTimeToServer($(ENV.ID_DAP_ATA_DATE).jqxDoubleCalendar("getToDate")),
            ingtYn			: PRICE_CONSTANTS.INGT_YN,
			noPricingReasonCds	: $(ENV.ID_CMB_NO_PRICE_REASON).val().toString().split(",")
            };
        return searchVo;
    },

    onSearch : function(){
    	if(CelloUtil.isTrxExists()) {
			CelloMessage.alert('Info.', 'processing service request.....', 'warning');
	        return;
	    }

    	var arrSearchArea = $(".search_area"),
            bValidator    = false;

        $.each(arrSearchArea, function(idx, entry){
            if(!$(entry).jqxValidator("validate")){
                $(entry).show();
                $(entry).jqxValidator("validate");
                bValidator = true;
                return false;
            }
        });

        if(bValidator){
            CelloMessage.alert("", Cello.getResource({termId:"C70141"}), "check");
            return;
        }

        GRD_PRICE_CAL_OBJ_LIST.onGridClear();

        GRD_PRICE_CAL_OBJ_LIST._dataset.requestTransaction({
            data : GRD_PRICE_CAL_OBJ_LIST.createSrchVo(),
            url: GRD_PRICE_CAL_OBJ_LIST.URL.SEARCH
//          readtype: AUI.DS_READTYPE.READALL
        });
    },
    onGridClear : function()
    {
        GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_initGridConfig");
        GRD_PRICE_CAL_OBJ_LIST._dataset.reset();
        $(ENV.ID_TOTAL1_PRICE_CAL_OBJ_LIST).text("0");
        $(ENV.ID_TOTAL2_PRICE_CAL_OBJ_LIST).text("0");
        $(ENV.ID_TOTAL3_PRICE_CAL_OBJ_LIST).text("0");

        if( $(ENV.ID_GRD_AR_PATY).hasClass('jqx-grid') && GRD_AR_PATY._grid.jqxGrid('getrows').length > 0)
        {
            GRD_AR_PATY.onGridClear();
        }
        if( $(ENV.ID_GRD_AR_LCC).hasClass('jqx-grid') && GRD_AR_LCC._grid.jqxGrid('getrows').length > 0)
        {
            GRD_AR_LCC.onGridClear();
        }
        if( $(ENV.ID_GRD_AP_PATY).hasClass('jqx-grid') && GRD_AP_PATY._grid.jqxGrid('getrows').length > 0)
        {
            GRD_AP_PATY.onGridClear();
        }
        if( $(ENV.ID_GRD_AP_LCC).hasClass('jqx-grid') && GRD_AP_LCC._grid.jqxGrid('getrows').length > 0)
        {
            GRD_AP_LCC.onGridClear();
        }

        if( $(ENV.ID_GRD_PRICE_CAL_AR_LCC_SUMRY).hasClass('jqx-grid') && GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid('getrows').length > 0)
        {
            GRD_PRICE_CAL_AR_LCC_SUMRY.onGridClear();
        }
        if( $(ENV.ID_GRD_PRICE_CAL_AP_LCC_SUMRY).hasClass('jqx-grid') && GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid('getrows').length > 0)
        {
            GRD_PRICE_CAL_AP_LCC_SUMRY.onGridClear();
        }
    },

    /*******************************************************************************
     * 2-6. onMultiArSndToBms : grid 인터페이스 이벤트 핸들러
     *******************************************************************************/
    onBeChkMultiSndToBms : function(param){

    	var $this		 = GRD_PRICE_CAL_OBJ_LIST;
        var rowIndexes 	 = $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        var selectedItem 	= null;
        var sndPaytoId 		= null;
        var sndBilltoId 	= null;
        if ( ! $.isEmptyObject(param))
    	{
        	selectedItem = param.selectedItem;
        	sndPaytoId	 = param.sndPaytoId;
        	sndBilltoId  = param.sndBilltoId;
    	}

        if(rowIndexes == null || rowIndexes.length ==0)
        {
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        //전자/비전자 500개 이상시 제한
	    if(rowIndexes.length > 500)
	    {
        	CelloMessage.alert("", Cello.getResource({termId:"C70021", args:["500 rows"]}), "check"); // It must be less than {0}.
            return;
        }

        selectedItem = selectedItem || $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');
        if(selectedItem == 2)
        {
    		CelloMessage.alert("", Cello.getResource({termId:"M000070", args: ["AR LCC", "AP LCC"]}), "check");
    		return;
    	}

        var blpyCcd		 = "";
        if		(selectedItem == 0){ 	blpyCcd		 = "AR";	}
        else if	(selectedItem == 1){	blpyCcd		 = "AP";	}

	    var arNoPricingYn =  $this.selectedCellValue("arPriceCalNoneYn");
	    if("Y" != arNoPricingYn && "AP" == blpyCcd)
	    {
        	var orderCcd = GRD_AP_PATY._grid.jqxGrid("getcellvalue", 0, "orderCcd");
        	if("PBO" == orderCcd && GRD_AR_LCC._grid.jqxGrid('getrows').length < 1)
        	{
        		CelloMessage.alert("Info.", "If PBO order an AP LCC sending to BMS, system check whether AR LCC exists.", "warning");
                return;
            }
	    }

    	var msgArr ="";
	    for(var i =0; i <rowIndexes.length; i++)
	    {
	    	var rowindex 	 		= rowIndexes[i];
	    	if(!APPR_MANAGER.isValidApprScdForSndToBMS(rowindex))
	    	{
	    		CelloMessage.alert("Info.", "PBO for Accrual must be Approval complete status in Post Billing Order.", "warning");
                return;
	    	}
	    	if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
	        {
	   	 		CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
	   	 		return;
	        }

	        var sApEvtPriceCalScd 	= $this._grid.jqxGrid("getcellvalue", rowindex, "apEvtPriceCalScd");
            if("AP" == blpyCcd && ("P" == sApEvtPriceCalScd || "D" == sApEvtPriceCalScd))
            {
                CelloMessage.alert("", Cello.getResource({termId:gfnContants.termId_5, args:[Cello.getResource({termId:"LSP Event Pricing"}) + " is Accepted"]}), "check");
                return;
            }

            var isChkArApMpgYn =  PRICE_COMMON.onCheckArApLccMpgYn(ENV.ID_GRD_PRICE_CAL_OBJ_LIST, GRD_PRICE_CAL_OBJ_LIST, blpyCcd);
            if(!isChkArApMpgYn)
            {
            	CelloMessage.alert("", "Please register AR/AP LCC Mapping in MDM.", "check");
                return;
            }

	        var sArApAmtChkId 		= $this._grid.jqxGrid("getcellvalue", rowindex, "arApGap");
	    	if(sArApAmtChkId != null && sArApAmtChkId !="")
	    	{
	    		if(i != 0){
	    			msgArr = msgArr +"<br>Pricing Group Id: "+sArApAmtChkId;
	    		}else{
	    			msgArr = msgArr +    "Pricing Group Id: "+sArApAmtChkId;
	    		}
	    	}
	    }

	    if(msgArr != null && msgArr != "" )
	    {
	    	var msg = "Please check negative margin list.<br>Would you like to ignore warning message?<br>"+msgArr;

	    	CelloMessage.confirm("", msg, function ( result ){
				if ( !result ) {
					return;
				}
				$this.onMultiSndToBms(blpyCcd, sndPaytoId, sndBilltoId);
			});
	    }
	    else
	    {
	    	$this.onMultiSndToBms(blpyCcd, sndPaytoId, sndBilltoId);
	    }
	},

    onMultiSndToBms : function(blpyCcd, sndPaytoId, sndBilltoId){
    	var $this		 	  = GRD_PRICE_CAL_OBJ_LIST;

    	var mainInputArr	  = new Array();
    	var rowIndexes   	  = $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        //선택된 행들 PUSH
        for(var i = 1; i <= rowIndexes.length; i++)
        {
            var rowindex 	 = rowIndexes[i-1];

            var obj 		 = new CreateDataMainInputList(rowindex);
            	obj.blpyCcd  = blpyCcd;
            	obj.sndPaytoId = sndPaytoId;
            	obj.sndBilltoId = sndBilltoId;
            mainInputArr.push(obj);
        }

        CelloMessage.confirm(Cello.getResource({termId:"MUL_SND_TO_BMS" , index:2}), Cello.getResource({termId:"C00055"}), "", confirmCallback); // Do you want to proceed?

        function confirmCallback(result){
            if(!result){
                return;
            }
            if(gfnRequestSplit.disableRequestSplit()){

	            //$this.doMultiFunc(mainInputArrTotal, $this.URL.multiArSend);
	            CelloMessage.showLoading();

	            $this._dataset.requestTransaction({
	                url        	: $this.URL.multiArSend,
	                readtype	: AUI.DS_READTYPE.READ_NONE,
	                data    	: {fisPriceCalMainInputSvoList : mainInputArr},
	                async    	: false

	            });
            }else{

  	    	  var requestSplitCnt	= gfnRequestSplit.getRequestSplitCount();
  	    	  RequestSplitter.call($this.URL.multiArSend, {}, {fisPriceCalMainInputSvoList : mainInputArr}
  	    	  	, requestSplitCnt.ajaxCount, requestSplitCnt.blockCount, true
  	    	  	, function(responseArr){

  	    	  		var response = gfnRequestSplit.getMsgAndErrorList(responseArr);

  	    	  		if (response.errorlist.length == "0") {
  	    	  			CelloMessage.slidingAlert(response.message);
  	    	  		} else {
  	    	  			var errorStr = gfnFisUtil.getErrlist(response.errorlist);
  	    	  			CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
  	    	  		}
  	    	  		Cello.trxEnd = true;
	    	  		GRD_PRICE_CAL_OBJ_LIST.onSearch();
  	    	  });

            }
        };
    },

    onMultiGenTariff : function(){
    	var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');

    	if(selectedItem != 0 && selectedItem != 1)
    	{
    		CelloMessage.alert("", Cello.getResource({termId:"M000070", args: ["AR LCC", "AP LCC"]}), "check");
    		return;
    	}
    	if	   (selectedItem == 0)  this.onMultiArGenTariff();
    	else if(selectedItem == 1)	this.onMultiApGenTariff();
    },

    onChkValidMultiGenTariff : function(){
    	var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");
        if(rowIndexes == null || rowIndexes.length ==0)
        {
        	CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return false;
        }

        if(CelloSession.getLssId() == "T419") {
        	if(rowIndexes.length > 1000) {
            	CelloMessage.alert("", Cello.getResource({termId:"C70021", args:["1000 rows"]}), "check"); // It must be less than {0}.
                return;
    	    }
        }
        else {
        	if(rowIndexes.length > 500) {
            	CelloMessage.alert("", Cello.getResource({termId:"C70021", args:["500 rows"]}), "check"); // It must be less than {0}.
                return;
    	    }
        }

 		return true;
    },

    doMultiFunc : function(mainInputArrTotal, requestUrl){
    	var deferreds  = [];

    	CelloMessage.showLoading();

    	$.each(mainInputArrTotal, function(index, mainInputArrObj){
        	var deferred = GRD_PRICE_CAL_OBJ_LIST.doMultiFuncByOne(mainInputArrObj, requestUrl);
        	deferreds.push(deferred);
    	});

    	var errorTotalArr	= [];
    	var messageStr 		= '';
    	var total 			= 0;
    	var success 		= 0;

    	$.when.apply($, deferreds).then(function(){

    		for(var index = 0 ; index < arguments.length; index++){
    			var data = arguments[index];

    			if(!data)
    			{
    				continue;
    			}
    			if(data.errorlist.length > 0)
    			{
    				errorTotalArr = errorTotalArr.concat(data.errorlist);
    			}
    			var message = data.message[0];
    			total      += Number(message.split(" ")[0].split("/")[0]);
    			success    += Number(message.split(" ")[0].split("/")[1]);
    			messageStr  = message.split(" ")[1];
    		}
    	});

    	messageStr = total + "/" + success + " " + messageStr;
    	if(errorTotalArr.length > 0)
    	{
    		var errorTotalStr = gfnFisUtil.getErrlist(errorTotalArr);
    		CelloMessage.alert("", messageStr, CelloMessage.MESSAGE_TYPES.DETAIL, errorTotalStr);
    	}
    	else
    	{
    		CelloMessage.slidingAlert(messageStr);
    	}
    	CelloMessage.hideLoading();

    	GRD_PRICE_CAL_OBJ_LIST.onSearch();
    },

    doMultiFuncByOne : function(mainInputArr, requestUrl){
    	var deferred = $.Deferred();

     	$.requestTransaction({
    		url		: requestUrl,
       	 	data	: mainInputArr,
            async	: false,
            success	: function(response){
            	deferred.resolve(response);
            }
    	});
     	return deferred.promise();
    },

    onMultiArGenTariff :function(){
        var $this        = GRD_PRICE_CAL_OBJ_LIST;
        if(!$this.onChkValidMultiGenTariff())
        {
            return;
        }

        var mainInputArr      = new Array();
        var rowIndexes        = $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        for(var i = 1; i <= rowIndexes.length; i++)
        {
            var rowindex        = rowIndexes[i-1];

            var accruYn         = $this._grid.jqxGrid('getcellvalue',rowindex,'accruYn');
            var apprPrgsScd     = $this._grid.jqxGrid('getcellvalue',rowindex,'apprPrgsScd');
            var arBmsScd        = $this._grid.jqxGrid('getcellvalue',rowindex,'arBmsScd');

            if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
            {
            	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
                 return;
            }
            if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
            {
            	 CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
                 return;
            }
            var obj             = new CreateDataMainInputList(rowindex);
                obj.blpyCcd     = "AR";
                obj.trffNorCcd  = "G";
                obj.multiTrffYn = "Y";

            mainInputArr.push(obj);
        }

        CelloMessage.confirm(Cello.getResource({termId:"MUL_AR_PRICE_CAL" , index:2}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

    	function confirmCallback(result){
    		if(!result){
    			return;
    		}

    		if(PRICE_CONSTANTS.SPLIT_SVC_YN != "Y"){ 
    			if(gfnRequestSplit.disableRequestSplit()){
        			CelloMessage.showLoading();

        			$this._dataset.requestTransaction({
        				url        	: $this.URL.multiPricing,
        				readtype	: AUI.DS_READTYPE.READ_NONE,
        				data : {
        					fisPriceCalMainInputSvoList : mainInputArr
        				},
        				async    	: true
        			});
        		}else{
        			var requestSplitCnt	= gfnRequestSplit.getRequestSplitCount();
                    let lengthArr = mainInputArr.length;
                    if(lengthArr >= 2) {
                        let mainInputArrFilterDuplicate = [];
                        mainInputArrFilterDuplicate.push(mainInputArr[0]);
                        for (let i = 0; i < lengthArr; i++) {
                            let countDuplicate = 0;
                            let obj1 = mainInputArr[i];
                            for (let j = 0; j < mainInputArrFilterDuplicate.length; j++) {
                                let obj2 = mainInputArrFilterDuplicate[j];
                                if(obj1.clrGrpCcd === obj2.clrGrpCcd && obj1.clrGrpId===obj2.clrGrpId){
                                    countDuplicate ++;
                                }
                            }
                            if (countDuplicate == 0) {
                                mainInputArrFilterDuplicate.push(obj1);
                            }
                        }
                        mainInputArr = [];
                        mainInputArr = mainInputArrFilterDuplicate;
                    }
        			
        			RequestSplitter.call($this.URL.multiPricing, {}, { fisPriceCalMainInputSvoList : mainInputArr}
        			, requestSplitCnt.ajaxCount, requestSplitCnt.blockCount, true
        			, function(responseArr){

        				var response = gfnRequestSplit.getMsgAndErrorList(responseArr);

        				if (response.errorlist.length == "0") {
        					CelloMessage.slidingAlert(response.message);
        				} else {
        					var errorStr = gfnFisUtil.getErrlist(response.errorlist);
        					CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
        				}
        				Cello.trxEnd = true;
        				GRD_PRICE_CAL_OBJ_LIST.onSearch();
        			});
        		}
    		}else{
    			// Pricing SVC 분리
    			GRD_PRICE_CAL_OBJ_LIST.onMultiPricing(mainInputArr);
    		}
    	};
    },

    onMultiApGenTariff : function(){
    	 var $this 	   = GRD_PRICE_CAL_OBJ_LIST;

         if(!$this.onChkValidMultiGenTariff())
         {
         	return;
         }

        var mainInputArr 	  	  = new Array();
        var rowIndexes 		  	  = $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        for(var i = 1; i <= rowIndexes.length; i++)
        {
            var rowindex 		= rowIndexes[i-1];
            if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
            {
            	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
                 return;
            }
            if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
            {
            	 CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
                 return;
            }
            var obj 			= new CreateDataMainInputList(rowindex);
                obj.blpyCcd     = "AP";
                obj.trffNorCcd  = "G";
                obj.multiTrffYn = "Y";

            mainInputArr.push(obj);
        }
       //Multi AP Pricing시 LSP를 선택할건지 alert 메세지가 우선 호출되도록 변경
       var lspId 		 = "";
       CelloMessage.confirm(Cello.getResource({termId:"LSP_SEL" , index:2}), Cello.getResource({termId: "C00050", args:[ "Gen tariff for selected LSP" ]}), "", callLspPopup); // Do you want to proceed?

       function callLspPopup(result){

        	 if(result){
        		 //gfnLoading.showLoading();
                 gfn_popup("MdmPopShprLssLspSrchP01", false, false, {patyId : ""},
                     function (result){
                         if($.isEmptyObject(result) || $.isEmptyObject(result.popResult)){

                         } else{
                         	lspId = result.popResult[0][0];
                         }

                         CELLO_POPUP.destroyPopup("MdmPopShprLssLspSrchP01");
                         //gfnLoading.hideLoading();
                         CelloMessage.confirm(Cello.getResource({termId:"MUL_AP_PRICE_CAL" , index:2}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

                    	 function confirmCallback(result){

                    		 if(!result){
                    			 return;
                    		 }

                    		 if(PRICE_CONSTANTS.SPLIT_SVC_YN != "Y"){
                        		 if(gfnRequestSplit.disableRequestSplit()){
                        			 CelloMessage.showLoading();

                        			 $this._dataset.requestTransaction({
                        				 //save service url
                        				 url		: $this.URL.multiPricing
                        				 ,readtype	: AUI.DS_READTYPE.READ_NONE
                        				 ,data 		: {
                        					 fisPriceCalMainInputSvoList : mainInputArr,
                        					 lspId : lspId
                        				 }
                        			 ,async 	: true
                        			 });
                        		 }else{
                        			 var requestSplitCnt	= gfnRequestSplit.getRequestSplitCount();
                        			 RequestSplitter.call($this.URL.multiPricing, {lspId : lspId}, { fisPriceCalMainInputSvoList : mainInputArr}
                        			 , requestSplitCnt.ajaxCount, requestSplitCnt.blockCount, true
                        			 , function(responseArr){

                        				 var response = gfnRequestSplit.getMsgAndErrorList(responseArr);

                        				 if (response.errorlist.length == "0") {
                        					 CelloMessage.slidingAlert(response.message);
                        				 } else {
                        					 var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                        					 CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                        				 }
                        				 Cello.trxEnd = true;
                        				 GRD_PRICE_CAL_OBJ_LIST.onSearch();
                        			 });
                        		 }
                    		 }else{
                    			// Pricing SVC 분리
                    			 GRD_PRICE_CAL_OBJ_LIST.onMultiPricing(mainInputArr);
                    		 }
                    	 };
                     }
                 );
        	 }else {
        		 CelloMessage.confirm(Cello.getResource({termId:"MUL_AP_PRICE_CAL" , index:2}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

    			 function confirmCallback(result){
	                 if(!result){
	                     return;
	                 }
	                 if(PRICE_CONSTANTS.SPLIT_SVC_YN != "Y"){
	                	 if(gfnRequestSplit.disableRequestSplit()){
			                 CelloMessage.showLoading();

			                 $this._dataset.requestTransaction({
			                     url        : $this.URL.multiPricing,
			                     readtype	: AUI.DS_READTYPE.READ_NONE,
			                     data : {
		        					 fisPriceCalMainInputSvoList : mainInputArr
		        				 },
			                     async    	: true
			                 });
			                 // $this.doMultiFunc(mainInputArrTotal, $this.URL.multiPricing);
		                 }else{
                	    	  var requestSplitCnt	= gfnRequestSplit.getRequestSplitCount();
                 	    	  RequestSplitter.call($this.URL.multiPricing, {}, { fisPriceCalMainInputSvoList : mainInputArr}
                 	    	  	, requestSplitCnt.ajaxCount, requestSplitCnt.blockCount, true
                 	    	  	, function(responseArr){

                 	    	  		var response = gfnRequestSplit.getMsgAndErrorList(responseArr);

                 	    	  		if (response.errorlist.length == "0") {
                 	    	  			CelloMessage.slidingAlert(response.message);
                 	    	  		} else {
                 	    	  			var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                 	    	  			CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                 	    	  		}
                 	    	  		Cello.trxEnd = true;
                 	    	  		GRD_PRICE_CAL_OBJ_LIST.onSearch();
                 	    	  });
		                 }
	                 }else{
	                	// Pricing SVC 분리
	                	 GRD_PRICE_CAL_OBJ_LIST.onMultiPricing(mainInputArr);
	                 }
	            };
        	 }
        };
    },
    onMultiPricing : function(mainInputArr) {
		var fisPriceCalList = null;
		var priceCalErrorList = null;
		var totalSize = 0;
		var successSize = 0;
		var befFlag = false;
		var cmsFlag = false;

		// Before sendToCMS
		$.requestTransaction({
  			url : GRD_PRICE_CAL_OBJ_LIST.URL.multiPricingBef,
  			data : {
  				fisPriceCalMainInputSvoList : mainInputArr
  			},
  			success : function(response) {
  				if (response.errocode != "-1" && response.errorlist.length == "0" && response.successSize > 0) {
  					befFlag = true;
  					fisPriceCalList = response.fisPriceCalList;
  					totalSize = response.totalSize;
      				successSize = response.successSize;
      				priceCalErrorList = response.priceCalErrorList;
  				}else{
  					var errorStr = "";

					for(var i=1; i<response.message.length; i++){
						errorStr = errorStr + response.message[i] + "<br>";
					}

					CelloMessage.alert("", response.message[0], "detail", errorStr);

					Cello.trxEnd = true;
                    GRD_PRICE_CAL_OBJ_LIST.onSearch();
  				}
  			},
  			error : function(reponse){
  				var errorStr = gfnFisUtil.getErrlist(response.errorlist);
  				CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
  				return;
  			},
  			async : false
  		});


		if(befFlag){
			// sendToCMS
			$.requestTransaction({
				url : GRD_PRICE_CAL_OBJ_LIST.URL.multiPricingCms,
				data : {
					fisPriceCalList : fisPriceCalList,
					priceCalErrorList : priceCalErrorList,
					totalSize : totalSize,
					successSize : successSize
				},
				success : function(response) {
					if (response.errocode != "-1" && response.errorlist.length == "0" && response.successSize > 0) {
						cmsFlag = true;
						fisPriceCalList = response.fisPriceCalList;
          				successSize = response.successSize;
          				priceCalErrorList = response.priceCalErrorList;
					}else{
						var errorStr = "";

						for(var i=1; i<response.message.length; i++){
							errorStr = errorStr + response.message[i] + "<br>";
						}

						CelloMessage.alert("", response.message[0], "detail", errorStr);

						Cello.trxEnd = true;
	                    GRD_PRICE_CAL_OBJ_LIST.onSearch();
					}
				},
				error : function(reponse){
					CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
					return;
				},
				async : false
			});
		}

		if(befFlag && cmsFlag){
			// After sendToCMS
			$.requestTransaction({
				url : GRD_PRICE_CAL_OBJ_LIST.URL.multiPricingAft,
				data : {
					fisPriceCalList : fisPriceCalList,
					priceCalErrorList : priceCalErrorList,
					totalSize : totalSize,
					successSize : successSize
				},
				success : function(response) {
					/*
					 * Message Lenght가 1 초과일 경우 에러내용이 포함되어 온것임.
					 * 길이에 따라서 보여지는 alert창이 달라짐.
					 */
					if (response.errocode != "-1" && response.errorlist.length == "0" && response.successSize > 0) {
						CelloMessage.slidingAlert(response.message[0]);
					}else{
						var errorStr = "";
						for(var i=1; i<response.message.length; i++){
							errorStr = errorStr + response.message[i] + "<br>";
						}

						CelloMessage.alert("", response.message[0], "detail", errorStr);
					}

					Cello.trxEnd = true;
					GRD_PRICE_CAL_OBJ_LIST.onSearch();
				},
				error : function(reponse){
					CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
					return;
				},
				async : false
			});
		}
    },
    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        var me = this;
        this._dataset = AUI.createModule("dataset",
        //Dataset options
        {
            //Dataset ID: 서버 SVO의 접두사를 제외한 변수명과 일치해야 함.
            id: "fisPriceCalObjMainList",
            localmode : false,
            // 이벤트 등록
            events: [{
                ename: AUI.DS_EVENT.LOADCOMPLETE,                   //event name
                efunc: function(response) {
                    this._dataset.setCurrentRowIndex(-1);
                    $(ENV.ID_TOTAL2_PRICE_CAL_OBJ_LIST).text(GRD_PRICE_CAL_OBJ_LIST._dataset.getDynamicRowCount());
                    $(ENV.ID_TOTAL3_PRICE_CAL_OBJ_LIST).text(response.rowcount);
                    window.event.data = { varReadindex : response.readindex };
                },
                econtext: this
            },
            {
                //트랜잭션 성공 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_RESPONSE,
                efunc: function(response){
                    if (   this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.arApSndToBms
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.multiArSend
                        || this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.multiApSend
                        || this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.multiPricing
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.depntMultiPricing
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.updateMultiLcc
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.updateMultiApPatyAdd
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.onMultiPriceCalEvt
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.UPDATE_LSP_EVT_LCC
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.UPDATE_MUL_EXR_REF_LSP
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.LE_MPG_LCC
                    	|| this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.DEL_MDM_MPG_LCC	)
                    {

                        /*
                         * Message Lenght가 1 초과일 경우 에러내용이 포함되어 온것임.
                         * 길이에 따라서 보여지는 alert창이 달라짐.
                         */
                        if ( response.errorlist.length == "0" ) {

                            CelloMessage.slidingAlert(response.message[0]);
                        }
                        else {

                            var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                            CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                        }

                        CelloMessage.hideLoading();
                        Cello.trxEnd = true;

                        GRD_PRICE_CAL_OBJ_LIST.onSearch();
                    }
                    else if ( this.url() == GRD_PRICE_CAL_OBJ_LIST.URL.updateTotvsLccMapping ) {

                    	var messageLength = response.message.length;
                        /*
                         * Message Lenght가 1 초과일 경우 에러내용이 포함되어 온것임.
                         * 길이에 따라서 보여지는 alert창이 달라짐.
                         */
                        if(messageLength == 1){
                            CelloMessage.slidingAlert(response.message[0]);
                        }else{
                            var errorStr = "";
                            for(var i=1; i<messageLength; i++){
                                errorStr = errorStr + response.message[i] + "<br>";
                            }
                            CelloMessage.alert("",response.message[0], "detail", errorStr);
                        }

                        CelloMessage.hideLoading();
                        Cello.trxEnd = true;

                        GRD_PRICE_CAL_OBJ_LIST.onSearch();
                    }
                }
            },
            {
                //트랜잭션 실패 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_ERROR,
                efunc: function(response){
                    if(response.errormsg != undefined){
                        CelloMessage.alert('', response.errormsg, 'warning');
                    }
                }
            }],

            dynamicmode: AUI.DS_DYNAMICTYPE.DYNAMIC_APPEND,
            defaultreadcount: 100,
        });
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function() {
        this._columns = [
            { text: 'AR', datafield: 'arScd', cellsalign: 'center', editable : false, metaID: 'AR#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, pinned: true,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.scd(value);
                }
            },
            { text: 'AP', datafield: 'apScd', cellsalign: 'center', editable : false, metaID: 'AP#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, pinned: true,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.scd(value);
                }
            },
            { text: 'AR', datafield: 'arBmsScdImg', cellsalign: 'center', editable : false, metaID: 'AR#1', align: 'center', columngroup: 'bms01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    var bmsScd = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue',row,'arBmsScd');
                    return GRD_CellRendererImage.bmsScd(bmsScd);
                }
            },
            { text: 'Scd', datafield: 'arBmsScd', displayfield : 'arBmsScdNm', cellsalign: 'left', editable: false, metaID: 'SCD#1', align: 'center', columngroup: 'bms01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width: 100,
            	cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
            		var funcStr = 'GRD_PRICE_CAL_OBJ_LIST.onRefreshBmsScd(&quot;AR&quot;,' + row + ')';
            		return GRD_CellRendererImage.bmsScdRefreshBtn(funcStr, value);
            	}
            },
            { text: 'AP', datafield: 'apBmsScdImg', cellsalign: 'center', editable : false, metaID: 'AP#1', align: 'center', columngroup: 'bms01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    var bmsScd = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue',row,'apBmsScd');
                    return GRD_CellRendererImage.bmsScd(bmsScd);
                }
            },
            { text: 'Scd', datafield: 'apBmsScd', displayfield : 'apBmsScdNm', cellsalign: 'left', editable: false, metaID: 'SCD#1', align: 'center', columngroup: 'bms01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width: 100,
            	cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
            		var funcStr = 'GRD_PRICE_CAL_OBJ_LIST.onRefreshBmsScd(&quot;AP&quot;,' + row + ')';
            		return GRD_CellRendererImage.bmsScdRefreshBtn(funcStr, value);
            	}
            },
            { text: 'AR', datafield: 'arPriceCalNoneYn', displayfield : 'arPriceCalNoneYnNm', cellsalign: 'center', editable: true, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getEditableCellClass, metaID: 'AR#1', align: 'center', columngroup: 'excldYn01', width : 40, columntype: 'dropdownlist', createeditor : GRD_PRICE_CAL_OBJ_LIST.createDropDownEditor},
            { text: 'AP', datafield: 'apPriceCalNoneYn', displayfield : 'apPriceCalNoneYnNm', cellsalign: 'center', editable: true, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getEditableCellClass, metaID: 'AP#1', align: 'center', columngroup: 'excldYn01', width : 40, columntype: 'dropdownlist', createeditor : GRD_PRICE_CAL_OBJ_LIST.createDropDownEditor},

            { text: 'AR', datafield: 'arLccMpgYn', cellsalign: 'center', editable : false, metaID: 'AR#1', align: 'center', columngroup: 'arapMpg01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.arapMpgScd(value);
                }
            },
            { text: 'AP', datafield: 'apLccMpgYn', cellsalign: 'center', editable : false, metaID: 'AP#1', align: 'center', columngroup: 'arapMpg01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.arapMpgScd(value);
                }
            },

            { text: 'File', datafield: 'daFile', cellsalign: 'center', editable: false, metaID: 'FILE#1', align: 'center', width : 35, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.file();
                }
            },
            { text: 'HBL No.', datafield: 'hblNo', cellsalign: 'left', editable: false, metaID: 'HBL_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 130 },
            { text: 'Job Cd', datafield: 'clrJobCcd', displayfield : 'clrJobCcdNm', cellsalign: 'left', editable: false, metaID: 'JOB_CD#1', align: 'center', columngroup: 'priceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'Gcd', datafield: 'clrGrpCcd', displayfield : 'clrGrpCcdNm', cellsalign: 'left', editable: false, metaID: 'GCD#1', align: 'center', columngroup: 'priceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'Group ID', datafield: 'clrGrpId', cellsalign: 'left', editable: false, metaID: 'GRP_ID#2', align: 'center', columngroup: 'priceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 150, editable : false },
            { text: 'Order', datafield: 'order', cellsalign: 'center', editable : false, metaID: 'ORDER#1', align: 'center', columngroup: 'pop01', width : 70, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    var funcStr = 'GRD_PRICE_CAL_OBJ_LIST.onGridPopup.call(GRD_PRICE_CAL_OBJ_LIST,&quot;order&quot;)';
                    return GRD_CellRendererImage.srchBtn.call(GRD_PRICE_CAL_OBJ_LIST, 'order', funcStr, row, columnfield, value, defaulthtml, columnproperties);
                }
            },
            { text: 'Measurement Factor', datafield: 'msrFctr', cellsalign: 'center', editable : false, metaID: 'MSR_FCTR#1', align: 'center', columngroup: 'pop01', width : 70, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    var funcStr = 'GRD_PRICE_CAL_OBJ_LIST.onGridPopup.call(GRD_PRICE_CAL_OBJ_LIST,&quot;msrFctr&quot;)';
                    return GRD_CellRendererImage.srchBtn.call(GRD_PRICE_CAL_OBJ_LIST, 'msrFctr', funcStr, row, columnfield, value, defaulthtml, columnproperties);
                }
            },
            { text: 'Ord. In/Out Code', datafield: 'orderIobCcd', displayfield : 'orderIobCcdNm', cellsalign: 'left', editable: false, metaID: 'ORDER_IOB_CCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Biz Tcd', datafield: 'bizTcd', displayfield : 'bizTcdNm', cellsalign: 'left', editable: false, metaID: 'BIZ_TCD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Verif Scd', datafield: 'verifScd', cellsalign: 'center', editable : false, metaID: 'VERIF_SCD#1', cellsalign: 'center', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 50 ,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.bmsScd(value);
                }
            },
            { text: 'Service', datafield: 'svcId', displayfield : 'svcIdNm', cellsalign: 'left', editable: false, metaID: 'SVC#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'D.S.T.', datafield: 'detlSvcId', displayfield : 'detlSvcNm', cellsalign: 'left', editable: false, metaID: 'DETL_SVC_TCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Incoterms', datafield: 'incoCd', cellsalign: 'left', editable: false, metaID: 'INCO_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Freight Term', datafield: 'lccChrgCondCd', displayfield : 'lccChrgCondCdNm', cellsalign: 'left', editable: false, metaID: 'LCC_CHRG_COND_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'POL', datafield: 'polNodeId', cellsalign: 'left', editable: false, metaID: 'POL#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'POD', datafield: 'podisNodeId', cellsalign: 'left', editable: false, metaID: 'POD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Final Dest. Node ID', datafield: 'finalDestNodeId', cellsalign: 'left', editable: false, metaID: 'FINAL_DEST_NODE_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Plant Code', datafield: 'plantCd', cellsalign: 'left', editable: false, metaID: 'PLANT_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Division Code', datafield: 'divCd', cellsalign: 'left', editable: false, metaID: 'DIV_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Vendor ID', datafield: 'vndrId', cellsalign: 'left', editable: false, metaID: 'VNDR_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Order Party ID', datafield: 'orderPatyId', cellsalign: 'left', editable: false, metaID: 'ORDER_PATY_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Shpr. Biz. Unit ID', datafield: 'shprBizUnitId', cellsalign: 'left', editable: false, metaID: 'SHPR_BIZ_UNIT_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Consignee ID', datafield: 'cneeId', cellsalign: 'left', editable: false, metaID: 'CNEE_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Partner ID', datafield: 'ptnrId', cellsalign: 'left', editable: false, metaID: 'PTNR_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Forwarder ID', datafield: 'fwdrId', cellsalign: 'left', editable: false, metaID: 'FWDR_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Re Forwarder ID', datafield: 'reFwdrId', cellsalign: 'center', editable: false, metaID: 'RE_FWDR_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass },
            { text: 'Carrier ID', datafield: 'carrId', cellsalign: 'left', editable: false, metaID: 'CARR_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Customs Brokers ID', datafield: 'cbId', cellsalign: 'left', editable: false, metaID: 'CB_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Trucker ID', datafield: 'truckerId', cellsalign: 'left', editable: false, metaID: 'TRUCKER_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Ord. Doc. No.', datafield: 'orderDocNo', cellsalign: 'left', editable: false, metaID: 'ORDER_DOC_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Consol No.', datafield: 'consolNo', cellsalign: 'left', editable: false, metaID: 'CONSOL_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'MBL No.', datafield: 'mblNo', cellsalign: 'left', editable: false, metaID: 'MBL_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Itr No.', datafield: 'itrNo', cellsalign: 'left', editable: false, metaID: 'ITR_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 120 },
            { text: 'Invoice No.', datafield: 'invNo', cellsalign: 'left', editable: false, metaID: 'INV_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'CC Accept No.', datafield: 'cceAcptNo', cellsalign: 'left', editable: false, metaID: 'CCE_ACPT_NO#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Cntr. Consol No.', datafield: 'cntrConsolNo', cellsalign: 'left', editable: false, metaID: 'CNTR_CONSOL_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'ULD No.', datafield: 'uldNo', cellsalign: 'left', editable: false, metaID: 'ULD_NO#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Order Date', datafield: 'orderCreDtm', cellsalign: 'center', editable: false, metaID: 'ORDER_DATE#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'Onbd. Date', datafield: 'onbdDtm', cellsalign: 'center', editable: false, metaID: 'ONBD_DATE#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'POD Date', datafield: 'actPodDtm', cellsalign: 'center', editable: false, metaID: 'POD_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'ETD Date', datafield: 'etdDtm', cellsalign: 'center', editable: false, metaID: 'ETD_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'ETA Date', datafield: 'etaDtm', cellsalign: 'center', editable: false, metaID: 'ETA_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'ATA Date', datafield: 'ataDtm', cellsalign: 'center', editable: false, metaID: 'ATA_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'GR Date', datafield: 'actGrDtm', cellsalign: 'center', editable: false, metaID: 'GR_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'CCE Acpt. Date', datafield: 'cceAcptDtm', cellsalign: 'center', editable: false, metaID: 'CCE_ACPT_DTM#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'AR', datafield: 'arAutoPriceCalYn', displayfield : 'arAutoPriceCalYnNm', cellsalign: 'center', editable: false, metaID: 'AR#1', align: 'center', columngroup: 'autoPriceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'AP', datafield: 'apAutoPriceCalYn', displayfield : 'apAutoPriceCalYnNm', cellsalign: 'center', editable: false, metaID: 'AP#1', align: 'center', columngroup: 'autoPriceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'At Cost AR Price Calc Scd', datafield: 'depntArPriceCalScd', displayfield : 'depntArPriceCalScdNm', cellsalign: 'center', editable: false, metaID: 'AR#1', align: 'center', columngroup: 'depntPriceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'At Cost AP Price Calc Scd', datafield: 'depntApPriceCalScd', displayfield : 'depntApPriceCalScdNm', cellsalign: 'center', editable: false, metaID: 'AP#1', align: 'center', columngroup: 'depntPriceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'LSP AP Event Price Calc Scd', datafield: 'apEvtPriceCalScd', displayfield : 'apEvtPriceCalScdNm', cellsalign: 'center', editable: false, metaID: '', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Confirmed by LSP', datafield: 'apPriceCalLspCnfmYn', displayfield : 'apPriceCalLspCnfmYnNm',  cellsalign: 'center', editable: false, metaID: '', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100
            	,cellsrenderer : function(row, columnfield, value, defaulthtml, columnproperties) {
            		var personId = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue', row, 'apPriceCalLspCnfmPersonId');
            		var dtm 	 = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcelltext' , row, 'apPriceCalLspCnfmDtm');
            		var msg 	 = "";

            		if(personId != null && dtm !=null){
            			msg = dtm + " " + personId;
            			return '<div style="overflow: hidden; text-overflow: ellipsis; padding-bottom: 2px; text-align: center; margin-right: 2px; margin-left: 4px; margin-top: 4.5px;" title="'+msg+'">' + value + '</div>';
            		}
            		return defaulthtml;
            	}
            },
            { text: 'Confirmed by LSP', datafield: 'apPriceCalLspCnfmDtm',  cellsalign: 'center', editable: false, metaID: '', hidden: true, align: 'center', width : 100,
            	cellsformat: CelloSession.getDateTimeFormatToHHMMSS(), cellsrenderer : CelloGrid.renderToLocalTime
            },
            { text: 'Exp. Cost Approval ', datafield: 'apprPrgsScd', displayfield : 'apprPrgsScdNm', cellsalign: 'center', editable: false, metaID: 'APPR_PRGS_SCD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Obj. LSS ID', datafield: 'objLssId', cellsalign: 'left', editable: false, metaID: 'OBJ_LSS_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Hub Consol Y/N', datafield: 'hubConsolYn', displayfield : 'hubConsolYnNm', cellsalign: 'center', editable: false, metaID: 'HUB_CONSOL_YN#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Dir. Prgs. Y/N', datafield: 'dirPrgsYn', displayfield : 'dirPrgsYnNm', cellsalign: 'center', editable: false, metaID: 'DIR_PRGS_YN#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Shipment Attr.', datafield: 'trnsObjTcd', cellsalign: 'left', editable: false, metaID: 'TRNS_OBJ_TCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Air Cargo Ccd', datafield: 'aCargoCcd', cellsalign: 'left', editable: false, metaID: 'A_CARGO_CCD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Remark', datafield: 'rem', cellsalign: 'left', editable: false, metaID: 'REM#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 150 },
            { text: 'Storage Loc Cd', datafield: 'strgLocCd', cellsalign: 'left', editable: false, metaID: 'STRG_LOC_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 130 },
            { text: 'Exceptional Ref No', datafield: 'excptClrRefNo', cellsalign: 'left', editable: false, metaID: 'EXCPT_CLR_REF_NO#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 130 },
            { text: 'Priority Sel Yn', datafield: 'prtySelYn', displayfield : 'prtySelYnNm', cellsalign: 'center', editable: false, metaID: 'PRTY_SEL_YN#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'AR', datafield: 'uldArCnt',  cellsalign: 'right', editable: false, metaID: 'AR#1', align: 'center', columngroup: 'uldInHbl01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'AP', datafield: 'uldApCnt',  cellsalign: 'right', editable: false, metaID: 'AP#1', align: 'center', columngroup: 'uldInHbl01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Door To Door', datafield: 'doorChgYn', displayfield : 'doorChgYnNm', cellsalign: 'center', editable: false, metaID: 'DOOR_CHG_YN#4', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Delivery Range', datafield: 'dlvryLaneCd', displayfield : 'dlvryLaneCdNm', cellsalign: 'left', editable: false, metaID: 'DLVRY_LANE_CD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 120 },
            { text: 'Duty Prepaid Y/N', datafield: 'taxPpYn', displayfield : 'taxPpYnNm', cellsalign: 'center', editable: false, metaID: 'TAX_PP_YN#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Billto-Payto Chk', datafield: 'blpytoChk', cellsalign: 'center', editable: false, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, metaID: 'BLPYTO_CHK#1', align: 'center',  width : 80},
        	
			{ text: 'AR', datafield: 'arPriceCalNoneReason', displayfield : 'arPriceCalNoneReasonNm', cellsalign: 'center', editable: true, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getEditableCellClass, align: 'center', columngroup: 'noPrcReason', width : 160, columntype: 'dropdownlist', createeditor : GRD_PRICE_CAL_OBJ_LIST.createDropDownEditor},
            { text: 'AP', datafield: 'apPriceCalNoneReason', displayfield : 'apPriceCalNoneReasonNm', cellsalign: 'center', editable: true, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getEditableCellClass, align: 'center', columngroup: 'noPrcReason', width : 160, columntype: 'dropdownlist', createeditor : GRD_PRICE_CAL_OBJ_LIST.createDropDownEditor}
		];
        
        this._columnsExl = [
            { text: 'AR', datafield: 'arScd', cellsalign: 'center', editable : false, metaID: 'AR#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, pinned: true,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.scd(value);
                }
            },
            { text: 'AP', datafield: 'apScd', cellsalign: 'center', editable : false, metaID: 'AP#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, pinned: true,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.scd(value);
                }
            },
            { text: 'AR', datafield: 'arBmsScdImg', cellsalign: 'center', editable : false, metaID: 'AR#1', align: 'center', columngroup: 'bms01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    var bmsScd = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue',row,'arBmsScd');
                    return GRD_CellRendererImage.bmsScd(bmsScd);
                }
            },
            { text: 'Scd', datafield: 'arBmsScd', displayfield : 'arBmsScdNm', cellsalign: 'left', editable: false, metaID: 'SCD#1', align: 'center', columngroup: 'bms01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width: 100,
            	cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
            		var funcStr = 'GRD_PRICE_CAL_OBJ_LIST.onRefreshBmsScd(&quot;AR&quot;,' + row + ')';
            		return GRD_CellRendererImage.bmsScdRefreshBtn(funcStr, value);
            	}
            },
            { text: 'AP', datafield: 'apBmsScdImg', cellsalign: 'center', editable : false, metaID: 'AP#1', align: 'center', columngroup: 'bms01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    var bmsScd = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue',row,'apBmsScd');
                    return GRD_CellRendererImage.bmsScd(bmsScd);
                }
            },
            { text: 'Scd', datafield: 'apBmsScd', displayfield : 'apBmsScdNm', cellsalign: 'left', editable: false, metaID: 'SCD#1', align: 'center', columngroup: 'bms01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width: 100,
            	cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
            		var funcStr = 'GRD_PRICE_CAL_OBJ_LIST.onRefreshBmsScd(&quot;AP&quot;,' + row + ')';
            		return GRD_CellRendererImage.bmsScdRefreshBtn(funcStr, value);
            	}
            },
            { text: 'AR', datafield: 'arPriceCalNoneYn', displayfield : 'arPriceCalNoneYnNm', cellsalign: 'center', editable: true, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getEditableCellClass, metaID: 'AR#1', align: 'center', columngroup: 'excldYn01', width : 40, columntype: 'dropdownlist', createeditor : GRD_PRICE_CAL_OBJ_LIST.createDropDownEditor},
            { text: 'AP', datafield: 'apPriceCalNoneYn', displayfield : 'apPriceCalNoneYnNm', cellsalign: 'center', editable: true, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getEditableCellClass, metaID: 'AP#1', align: 'center', columngroup: 'excldYn01', width : 40, columntype: 'dropdownlist', createeditor : GRD_PRICE_CAL_OBJ_LIST.createDropDownEditor},

            { text: 'AR', datafield: 'arLccMpgYn', cellsalign: 'center', editable : false, metaID: 'AR#1', align: 'center', columngroup: 'arapMpg01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.arapMpgScd(value);
                }
            },
            { text: 'AP', datafield: 'apLccMpgYn', cellsalign: 'center', editable : false, metaID: 'AP#1', align: 'center', columngroup: 'arapMpg01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.arapMpgScd(value);
                }
            },

            { text: 'File', datafield: 'daFile', cellsalign: 'center', editable: false, metaID: 'FILE#1', align: 'center', width : 35, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.file();
                }
            },
            { text: 'HBL No.', datafield: 'hblNo', cellsalign: 'left', editable: false, metaID: 'HBL_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 130 },
            { text: 'Job Cd', datafield: 'clrJobCcd', displayfield : 'clrJobCcdNm', cellsalign: 'left', editable: false, metaID: 'JOB_CD#1', align: 'center', columngroup: 'priceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'Gcd', datafield: 'clrGrpCcd', displayfield : 'clrGrpCcdNm', cellsalign: 'left', editable: false, metaID: 'GCD#1', align: 'center', columngroup: 'priceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'Group ID', datafield: 'clrGrpId', cellsalign: 'left', editable: false, metaID: 'GRP_ID#2', align: 'center', columngroup: 'priceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 150, editable : false },
            { text: 'Order', datafield: 'order', cellsalign: 'center', editable : false, metaID: 'ORDER#1', align: 'center', columngroup: 'pop01', width : 70, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    var funcStr = 'GRD_PRICE_CAL_OBJ_LIST.onGridPopup.call(GRD_PRICE_CAL_OBJ_LIST,&quot;order&quot;)';
                    return GRD_CellRendererImage.srchBtn.call(GRD_PRICE_CAL_OBJ_LIST, 'order', funcStr, row, columnfield, value, defaulthtml, columnproperties);
                }
            },
            { text: 'Measurement Factor', datafield: 'msrFctr', cellsalign: 'center', editable : false, metaID: 'MSR_FCTR#1', align: 'center', columngroup: 'pop01', width : 70, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    var funcStr = 'GRD_PRICE_CAL_OBJ_LIST.onGridPopup.call(GRD_PRICE_CAL_OBJ_LIST,&quot;msrFctr&quot;)';
                    return GRD_CellRendererImage.srchBtn.call(GRD_PRICE_CAL_OBJ_LIST, 'msrFctr', funcStr, row, columnfield, value, defaulthtml, columnproperties);
                }
            },
            { text: 'Ord. In/Out Code', datafield: 'orderIobCcd', displayfield : 'orderIobCcdNm', cellsalign: 'left', editable: false, metaID: 'ORDER_IOB_CCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Biz Tcd', datafield: 'bizTcd', displayfield : 'bizTcdNm', cellsalign: 'left', editable: false, metaID: 'BIZ_TCD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Verif Scd', datafield: 'verifScd', cellsalign: 'center', editable : false, metaID: 'VERIF_SCD#1', cellsalign: 'center', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 50 ,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.bmsScd(value);
                }
            },
            { text: 'Service', datafield: 'svcId', displayfield : 'svcIdNm', cellsalign: 'left', editable: false, metaID: 'SVC#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'D.S.T.', datafield: 'detlSvcId', displayfield : 'detlSvcNm', cellsalign: 'left', editable: false, metaID: 'DETL_SVC_TCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Incoterms', datafield: 'incoCd', cellsalign: 'left', editable: false, metaID: 'INCO_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Freight Term', datafield: 'lccChrgCondCd', displayfield : 'lccChrgCondCdNm', cellsalign: 'left', editable: false, metaID: 'LCC_CHRG_COND_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'POL', datafield: 'polNodeId', cellsalign: 'left', editable: false, metaID: 'POL#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'POD', datafield: 'podisNodeId', cellsalign: 'left', editable: false, metaID: 'POD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Final Dest. Node ID', datafield: 'finalDestNodeId', cellsalign: 'left', editable: false, metaID: 'FINAL_DEST_NODE_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Plant Code', datafield: 'plantCd', cellsalign: 'left', editable: false, metaID: 'PLANT_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Division Code', datafield: 'divCd', cellsalign: 'left', editable: false, metaID: 'DIV_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Vendor ID', datafield: 'vndrId', cellsalign: 'left', editable: false, metaID: 'VNDR_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Order Party ID', datafield: 'orderPatyId', cellsalign: 'left', editable: false, metaID: 'ORDER_PATY_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Shpr. Biz. Unit ID', datafield: 'shprBizUnitId', cellsalign: 'left', editable: false, metaID: 'SHPR_BIZ_UNIT_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Consignee ID', datafield: 'cneeId', cellsalign: 'left', editable: false, metaID: 'CNEE_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Partner ID', datafield: 'ptnrId', cellsalign: 'left', editable: false, metaID: 'PTNR_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Forwarder ID', datafield: 'fwdrId', cellsalign: 'left', editable: false, metaID: 'FWDR_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Re Forwarder ID', datafield: 'reFwdrId', cellsalign: 'center', editable: false, metaID: 'RE_FWDR_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass },
            { text: 'Carrier ID', datafield: 'carrId', cellsalign: 'left', editable: false, metaID: 'CARR_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Carrier Name', datafield: 'carrNm', cellsalign: 'left', editable: false, metaID: '', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 300},
            { text: 'Trans. Nm', datafield: 'trnsMnsNm', cellsalign: 'left', editable: false, metaID: '', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 150},
            { text: 'Trans. No.', datafield: 'trnsMnsNo', cellsalign: 'left', editable: false, metaID: '', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'Customs Brokers ID', datafield: 'cbId', cellsalign: 'left', editable: false, metaID: 'CB_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 150 },
            { text: 'Trucker ID', datafield: 'truckerId', cellsalign: 'left', editable: false, metaID: 'TRUCKER_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Ord. Doc. No.', datafield: 'orderDocNo', cellsalign: 'left', editable: false, metaID: 'ORDER_DOC_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Consol No.', datafield: 'consolNo', cellsalign: 'left', editable: false, metaID: 'CONSOL_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'MBL No.', datafield: 'mblNo', cellsalign: 'left', editable: false, metaID: 'MBL_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Itr No.', datafield: 'itrNo', cellsalign: 'left', editable: false, metaID: 'ITR_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 120 },
            { text: 'Invoice No.', datafield: 'invNo', cellsalign: 'left', editable: false, metaID: 'INV_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'CC Accept No.', datafield: 'cceAcptNo', cellsalign: 'left', editable: false, metaID: 'CCE_ACPT_NO#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Cntr. Consol No.', datafield: 'cntrConsolNo', cellsalign: 'left', editable: false, metaID: 'CNTR_CONSOL_NO#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'ULD No.', datafield: 'uldNo', cellsalign: 'left', editable: false, metaID: 'ULD_NO#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Order Date', datafield: 'orderCreDtm', cellsalign: 'center', editable: false, metaID: 'ORDER_DATE#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'Onbd. Date', datafield: 'onbdDtm', cellsalign: 'center', editable: false, metaID: 'ONBD_DATE#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'POD Date', datafield: 'actPodDtm', cellsalign: 'center', editable: false, metaID: 'POD_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'ETD Date', datafield: 'etdDtm', cellsalign: 'center', editable: false, metaID: 'ETD_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'ETA Date', datafield: 'etaDtm', cellsalign: 'center', editable: false, metaID: 'ETA_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'ATA Date', datafield: 'ataDtm', cellsalign: 'center', editable: false, metaID: 'ATA_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'GR Date', datafield: 'actGrDtm', cellsalign: 'center', editable: false, metaID: 'GR_DATE#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'CCE Acpt. Date', datafield: 'cceAcptDtm', cellsalign: 'center', editable: false, metaID: 'CCE_ACPT_DTM#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'AR', datafield: 'arAutoPriceCalYn', displayfield : 'arAutoPriceCalYnNm', cellsalign: 'center', editable: false, metaID: 'AR#1', align: 'center', columngroup: 'autoPriceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'AP', datafield: 'apAutoPriceCalYn', displayfield : 'apAutoPriceCalYnNm', cellsalign: 'center', editable: false, metaID: 'AP#1', align: 'center', columngroup: 'autoPriceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'At Cost AR Price Calc Scd', datafield: 'depntArPriceCalScd', displayfield : 'depntArPriceCalScdNm', cellsalign: 'center', editable: false, metaID: 'AR#1', align: 'center', columngroup: 'depntPriceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'At Cost AP Price Calc Scd', datafield: 'depntApPriceCalScd', displayfield : 'depntApPriceCalScdNm', cellsalign: 'center', editable: false, metaID: 'AP#1', align: 'center', columngroup: 'depntPriceCal01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100},
            { text: 'LSP AP Event Price Calc Scd', datafield: 'apEvtPriceCalScd', displayfield : 'apEvtPriceCalScdNm', cellsalign: 'center', editable: false, metaID: '', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Confirmed by LSP', datafield: 'apPriceCalLspCnfmYn', displayfield : 'apPriceCalLspCnfmYnNm',  cellsalign: 'center', editable: false, metaID: '', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100
            	,cellsrenderer : function(row, columnfield, value, defaulthtml, columnproperties) {
            		var personId = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue', row, 'apPriceCalLspCnfmPersonId');
            		var dtm 	 = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcelltext' , row, 'apPriceCalLspCnfmDtm');
            		var msg 	 = "";

            		if(personId != null && dtm !=null){
            			msg = dtm + " " + personId;
            			return '<div style="overflow: hidden; text-overflow: ellipsis; padding-bottom: 2px; text-align: center; margin-right: 2px; margin-left: 4px; margin-top: 4.5px;" title="'+msg+'">' + value + '</div>';
            		}
            		return defaulthtml;
            	}
            },
            { text: 'Confirmed by LSP', datafield: 'apPriceCalLspCnfmDtm',  cellsalign: 'center', editable: false, metaID: '', hidden: true, align: 'center', width : 100,
            	cellsformat: CelloSession.getDateTimeFormatToHHMMSS(), cellsrenderer : CelloGrid.renderToLocalTime
            },
            { text: 'Exp. Cost Approval ', datafield: 'apprPrgsScd', displayfield : 'apprPrgsScdNm', cellsalign: 'center', editable: false, metaID: 'APPR_PRGS_SCD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Obj. LSS ID', datafield: 'objLssId', cellsalign: 'left', editable: false, metaID: 'OBJ_LSS_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Hub Consol Y/N', datafield: 'hubConsolYn', displayfield : 'hubConsolYnNm', cellsalign: 'center', editable: false, metaID: 'HUB_CONSOL_YN#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Dir. Prgs. Y/N', datafield: 'dirPrgsYn', displayfield : 'dirPrgsYnNm', cellsalign: 'center', editable: false, metaID: 'DIR_PRGS_YN#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Shipment Attr.', datafield: 'trnsObjTcd', cellsalign: 'left', editable: false, metaID: 'TRNS_OBJ_TCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Air Cargo Ccd', datafield: 'aCargoCcd', cellsalign: 'left', editable: false, metaID: 'A_CARGO_CCD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 100 },
            { text: 'Remark', datafield: 'rem', cellsalign: 'left', editable: false, metaID: 'REM#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 150 },
            { text: 'Storage Loc Cd', datafield: 'strgLocCd', cellsalign: 'left', editable: false, metaID: 'STRG_LOC_CD#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 130 },
            { text: 'Exceptional Ref No', datafield: 'excptClrRefNo', cellsalign: 'left', editable: false, metaID: 'EXCPT_CLR_REF_NO#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 130 },
            { text: 'Priority Sel Yn', datafield: 'prtySelYn', displayfield : 'prtySelYnNm', cellsalign: 'center', editable: false, metaID: 'PRTY_SEL_YN#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'AR', datafield: 'uldArCnt',  cellsalign: 'right', editable: false, metaID: 'AR#1', align: 'center', columngroup: 'uldInHbl01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'AP', datafield: 'uldApCnt',  cellsalign: 'right', editable: false, metaID: 'AP#1', align: 'center', columngroup: 'uldInHbl01', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Door To Door', datafield: 'doorChgYn', displayfield : 'doorChgYnNm', cellsalign: 'center', editable: false, metaID: 'DOOR_CHG_YN#4', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Delivery Range', datafield: 'dlvryLaneCd', displayfield : 'dlvryLaneCdNm', cellsalign: 'left', editable: false, metaID: 'DLVRY_LANE_CD#1', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 120 },
            { text: 'Duty Prepaid Y/N', datafield: 'taxPpYn', displayfield : 'taxPpYnNm', cellsalign: 'center', editable: false, metaID: 'TAX_PP_YN#2', align: 'center', cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, width : 80 },
            { text: 'Billto-Payto Chk', datafield: 'blpytoChk',  cellsalign: 'center', editable: false, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getNotEditableCellClass, metaID: 'BLPYTO_CHK#2', align: 'center',  width : 80},
            
			{ text: 'AR', datafield: 'arPriceCalNoneReason', displayfield : 'arPriceCalNoneReasonNm', cellsalign: 'center', editable: true, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getEditableCellClass, align: 'center', columngroup: 'noPrcReason', width : 40, columntype: 'dropdownlist', createeditor : GRD_PRICE_CAL_OBJ_LIST.createDropDownEditor},
            { text: 'AP', datafield: 'apPriceCalNoneReason', displayfield : 'apPriceCalNoneReasonNm', cellsalign: 'center', editable: true, cellclassname: GRD_PRICE_CAL_OBJ_LIST.getEditableCellClass, align: 'center', columngroup: 'noPrcReason', width : 40, columntype: 'dropdownlist', createeditor : GRD_PRICE_CAL_OBJ_LIST.createDropDownEditor}
			];

        window.CC.setGrid(this._columns);

    },
    _makeColumnGroups: function() {
        this._columnGroups = [
            { text: 'BMS', align: 'center', name: 'bms01', metaID: 'BMS#1', align: 'center' },
            { text: 'No Pricing', align: 'center', name: 'excldYn01', metaID: 'PRICE_CAL_NONE#2', align: 'center' },
			{ text: 'No Pricing Reason', align: 'center', name: 'noPrcReason', align: 'center' },
            { text: 'Pricing', align: 'center', name: 'priceCal01', metaID: 'PRICE_CAL#2', align: 'center' },
            { text: 'Popup', align: 'center', name: 'pop01', metaID: 'POP#1', align: 'center' },
            { text: 'Org. Info.', align: 'center', name: 'orgInfo01', metaID: 'ORG_INFO#2', align: 'center' },
            { text: 'Doc Info.', align: 'center', name: 'docInfo01', metaID: 'DOC_INFO#2', align: 'center' },
            { text: 'Auto Pricing', align: 'center', name: 'autoPriceCal01', metaID: 'AUTO_PRICE_CAL#1', align: 'center' },
            { text: 'At Cost Pricing', align: 'center', name: 'depntPriceCal01', align: 'center' },
            { text: 'ULD in HBL', align: 'center', name: 'uldInHbl01',  align: 'center' },
            { text: 'Mapping', align: 'center', name: 'arapMpg01',  align: 'center' }
        ];

        window.CC.setGrid(this._columnGroups);

    },
    /*******************************************************************************
     * 4-1. custom validator : 사용자 정의 메서드(ex: 유효성 검사, etc)
     *******************************************************************************/
    checkRowSelected : function(){
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check");
            return;
        }
    },
    selectedRowIndex : function(){
        return this._dataset.getCurrentRowIndex();
    },
    selectedCellValue : function(datafield){
        return GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue', GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex(), datafield);
    },
    selectedCellValues : function(rowindex, datafield){
        return GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue', rowindex, datafield);
    },
    onExcelDownloadMain : function(e){

        var arrSearchArea = $(".search_area"),
        bValidator    = false;

        $.each(arrSearchArea, function(idx, entry){
            if(!$(entry).jqxValidator("validate")){
                $(entry).show();
                $(entry).jqxValidator("validate");
                bValidator = true;
                return false;
            }
        });

        if(bValidator){
            CelloMessage.alert("", Cello.getResource({termId:"C70141"}), "check");
            return;
        }


        e.preventDefault();
        gfnExcel.onDownloadGroup(
              "FIS_PRI_01_002",
               GRD_PRICE_CAL_OBJ_LIST.createSrchVo(),
               GRD_PRICE_CAL_OBJ_LIST._datasetName,
//               GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('columns').records ,
               GRD_PRICE_CAL_OBJ_LIST._columnsExl,
               'sheet1',
               'FisPriceCal',
               GRD_PRICE_CAL_OBJ_LIST._columnGroups,
               {targetId : ENV.ID_BTN_PRICE_CAL_OBJ_EXL_DOWN, targetFn : GRD_PRICE_CAL_OBJ_LIST.onExcelDownloadMain}
        );
    },
    onExcelDownloadLcc : function(e){

        var arrSearchArea = $(".search_area"),
        bValidator    = false;

        $.each(arrSearchArea, function(idx, entry){
            if(!$(entry).jqxValidator("validate")){
                $(entry).show();
                $(entry).jqxValidator("validate");
                bValidator = true;
                return false;
            }
        });

        if ( bValidator ) {
            CelloMessage.alert("", Cello.getResource({termId:"C70141"}), "check");
            return;
        }

        e.preventDefault();

        var lccExcelDatasetNames = "fisPriceCalExcelList";
        var lccExcelColumns = [
            { text: 'Pricing Job Cd', datafield: 'clrJobCcd', cellsalign: 'center', editable: false, metaID: 'CLR_JOB_CCD#3', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'Pricing Group Ccd', datafield: 'clrGrpCcd', cellsalign: 'center', editable: false, metaID: 'CLR_GRP_CCD#2', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'Pricing Group ID', datafield: 'clrGrpId', cellsalign: 'center', editable: false, metaID: 'CLR_GRP_ID#2', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'HBL No.', datafield: 'hblNo', cellsalign: 'center', editable: false, metaID: 'HBL_NO#2', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'MBL No.', datafield: 'mblNo', cellsalign: 'center', editable: false, metaID: 'MBL_NO#2', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'Consol No.', datafield: 'consolNo', cellsalign: 'center', editable: false, metaID: 'CONSOL_NO#2', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'Invoice No.', datafield: 'invNo', cellsalign: 'center', editable: false, metaID: 'INV_NO#2', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'Ord. Doc No.', datafield: 'orderDocNo', cellsalign: 'center', editable: false, metaID: 'ORDER_DOC_NO#2', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'AR Lane Cd', datafield: 'arLaneCd', cellsalign: 'center', editable: false, metaID: 'AR_LANE_CD#1', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'AP Lane Cd', datafield: 'apLaneCd', cellsalign: 'center', editable: false, metaID: 'AP_LANE_CD#1', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'POL', datafield: 'polNodeId', cellsalign: 'center', editable: false, metaID: 'POL#1', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'POD', datafield: 'podNodeId', cellsalign: 'center', editable: false, metaID: 'POD#1', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'ULD No.', datafield: 'uldNo', cellsalign: 'center', editable: false, metaID: 'ULD_NO#1', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'Vehicle No.', datafield: 'trnsMnsNo', cellsalign: 'center', editable: false, metaID: 'VHCL_NO#1', align: 'center', columngroup: 'priceCalLccExcelComn01' },
            { text: 'PO No.', datafield: 'poNo', cellsalign: 'center', editable: false, metaID: 'PO_NO#1', align: 'center', columngroup: 'priceCalLccExcelComn01' },

            { text: 'BMS Transmit Y/N', datafield: 'arBmsTrmtYn', cellsalign: 'center', editable: false, metaID: 'BMS_TRMT_YN#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'BMS Scd', datafield: 'arBmsScdNm', cellsalign: 'center', editable: false, metaID: 'BMS_SCD#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Bill-To ID', datafield: 'arBilltoId', cellsalign: 'center', editable: false, metaID: 'BILLTO_ID#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Billto Biz Unit ID', datafield: 'arBilltoBizUnitId', cellsalign: 'center', editable: false, metaID: 'BILLTO_BIZ_UNIT_ID#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'LCC Cd', datafield: 'arLccCd', cellsalign: 'center', editable: false, metaID: 'LCC_CD#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Sub LCC', datafield: 'arSubLccCd', cellsalign: 'center', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'LCC Name', datafield: 'arLccNm', cellsalign: 'center', editable: false, metaID: 'LCC_NM#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Cntrt Amt.', datafield: 'arCntrtAmt', cellsalign: 'center', editable: false, metaID: 'CNTRT_AMT#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Curr. Code', datafield: 'arCntrtCurrCd', cellsalign: 'center', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Pay Amt.', datafield: 'arPayAmt', cellsalign: 'center', editable: false, metaID: 'PAY_AMT#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Tax Amt.', datafield: 'arPayTaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'TAX_AMT#1', align: 'center', columngroup: 'priceCalLccExcelAr01', width : 100 },
            { text: 'Tax Tcd', datafield: 'arTaxTcd', cellsalign: 'left', editable: false, metaID: 'TAX_TCD#1', align: 'center', columngroup: 'priceCalLccExcelAr01', width : 150},
            { text: 'Pay Exr.', datafield: 'arPayExr', cellsalign: 'right', cellsformat: 'f5' , editable: false, metaID: 'PAY_EXR#1', align: 'center', columngroup: 'priceCalLccExcelAr01', width : 100 },
            { text: 'Curr. Code', datafield: 'arPayCurrCd', cellsalign: 'center', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Ref. Entity', datafield: 'arRefEntyCd', cellsalign: 'center', editable: false, metaID: 'REF_ENTY_CD#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Ref. Entity No.', datafield: 'arRefEntyNo', cellsalign: 'center', editable: false, metaID: 'REF_ENTY_NO#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'P/L Conn. Y/N', datafield: 'arPnlConnYn', cellsalign: 'center', editable: false, metaID: 'PNL_CONN_YN#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Mpg. LCC Cd.', datafield: 'arSoffLccCd', cellsalign: 'center', editable: false, metaID: 'SOFF_LCC_CD#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Mpg. Sub LCC Cd.', datafield: 'arSoffSubLccCd', cellsalign: 'center', editable: false, metaID: 'SOFF_SUB_LCC_CD#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Mpg. LCC Desc.', datafield: 'arSoffLccNm', cellsalign: 'center', editable: false, metaID: 'SOFF_LCC_NM#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Tariff Qty.', datafield: 'arTrffQty', cellsalign: 'center', editable: false, metaID: 'TRFF_QTY#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Unit Price', datafield: 'arUnitPrice', cellsalign: 'center', editable: false, metaID: 'UNIT_PRICE#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Tariff Gen. Ccd', datafield: 'arTrffNorCcd', cellsalign: 'center', editable: false, metaID: 'TRFF_NOR_CCD#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Tariff Factor Nm', datafield: 'arTrffFctrNm', cellsalign: 'center', editable: false, metaID: 'TRFF_FCTR_NM#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'ULD No', datafield: 'arUldNo', cellsalign: 'center', editable: false, metaID: 'ULD_NO#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'ULD Cd.', datafield: 'arUldCd', cellsalign: 'center', editable: false, metaID: 'ULD_CD#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'ITR No', datafield: 'arItrNo', cellsalign: 'center', editable: false, metaID: 'ITR_NO#1', align: 'center', columngroup: 'priceCalLccExcelAr01' },
            { text: 'Apply Date', datafield: 'aplyDate', cellsalign: 'center', editable: false, metaID: 'APLY_DATE#1', align: 'center', columngroup: 'priceCalLccExcelAr01',cellsformat: CelloSession.getDateTimeFormat() },
            { text: 'Gen. Tariff Date', datafield: 'arLccInsDtm', cellsalign: 'center', editable: false, metaID: 'GEN_TRFF_DATE#1', align: 'center', columngroup: 'priceCalLccExcelAr01', width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'Gen. Tariff Person Nm', datafield: 'arInsPersonId', cellsalign: 'center', editable: false, metaID: 'GEN_TRFF_PERSON_NM#2', align: 'center', columngroup: 'priceCalLccExcelAr01' },

            { text: 'BMS Transmit Y/N', datafield: 'apBmsTrmtYn', cellsalign: 'center', editable: false, metaID: 'BMS_TRMT_YN#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'BMS Scd', datafield: 'apBmsScdNm', cellsalign: 'center', editable: false, metaID: 'BMS_SCD#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Payto ID', datafield: 'apPaytoId', cellsalign: 'center', editable: false, metaID: 'PAYTO_ID#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'LCC Cd', datafield: 'apLccCd', cellsalign: 'center', editable: false, metaID: 'LCC_CD#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Sub LCC', datafield: 'apSubLccCd', cellsalign: 'center', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'LCC Name', datafield: 'apLccNm', cellsalign: 'center', editable: false, metaID: 'LCC_NM#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Cntrt Amt.', datafield: 'apCntrtAmt', cellsalign: 'center', editable: false, metaID: 'CNTRT_AMT#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Curr. Code', datafield: 'apCntrtCurrCd', cellsalign: 'center', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Pay Amt.', datafield: 'apPayAmt', cellsalign: 'center', editable: false, metaID: 'PAY_AMT#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Tax Amt.', datafield: 'apPayTaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'TAX_AMT#1', align: 'center', columngroup: 'priceCalLccExcelAp01', width : 100 },
            { text: 'Tax Tcd', datafield: 'apTaxTcd', cellsalign: 'left', editable: false, metaID: 'TAX_TCD#1', align: 'center', columngroup: 'priceCalLccExcelAp01', width : 150},
            { text: 'Pay Exr.', datafield: 'apPayExr', cellsalign: 'right', cellsformat: 'f5' , editable: false, metaID: 'PAY_EXR#1', align: 'center', columngroup: 'priceCalLccExcelAp01', width : 100 },
            { text: 'Curr. Code', datafield: 'apPayCurrCd', cellsalign: 'center', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Ref. Entity', datafield: 'apRefEntyCd', cellsalign: 'center', editable: false, metaID: 'REF_ENTY_CD#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Ref. Entity No.', datafield: 'apRefEntyNo', cellsalign: 'center', editable: false, metaID: 'REF_ENTY_NO#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'P/L Conn. Y/N', datafield: 'apPnlConnYn', cellsalign: 'center', editable: false, metaID: 'PNL_CONN_YN#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Mpg. LCC Cd.', datafield: 'apSoffLccCd', cellsalign: 'center', editable: false, metaID: 'SOFF_LCC_CD#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Mpg. Sub LCC Cd.', datafield: 'apSoffSubLccCd', cellsalign: 'center', editable: false, metaID: 'SOFF_SUB_LCC_CD#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Mpg. LCC Desc.', datafield: 'apSoffLccNm', cellsalign: 'center', editable: false, metaID: 'SOFF_LCC_NM#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Tariff Qty.', datafield: 'apTrffQty', cellsalign: 'center', editable: false, metaID: 'TRFF_QTY#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Unit Price', datafield: 'apUnitPrice', cellsalign: 'center', editable: false, metaID: 'UNIT_PRICE#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Tariff Gen. Ccd', datafield: 'apTrffNorCcd', cellsalign: 'center', editable: false, metaID: 'TRFF_NOR_CCD#2', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Tariff Factor Nm', datafield: 'apTrffFctrNm', cellsalign: 'center', editable: false, metaID: 'TRFF_FCTR_NM#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'ULD No', datafield: 'apUldNo', cellsalign: 'center', editable: false, metaID: 'ULD_NO#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'ULD Cd.', datafield: 'apUldCd', cellsalign: 'center', editable: false, metaID: 'ULD_CD#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'ITR No', datafield: 'apItrNo', cellsalign: 'center', editable: false, metaID: 'ITR_NO#1', align: 'center', columngroup: 'priceCalLccExcelAp01' },
            { text: 'Apply Date', datafield: 'apAplyDate', cellsalign: 'center', editable: false, metaID: 'APLY_DATE#1', align: 'center', columngroup: 'priceCalLccExcelAp01',cellsformat: CelloSession.getDateTimeFormat() },
            { text: 'Gen. Tariff Date', datafield: 'apLccInsDtm', cellsalign: 'center', editable: false, metaID: 'GEN_TRFF_DATE#1', align: 'center', columngroup: 'priceCalLccExcelAp01', width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'Gen. Tariff Person Nm', datafield: 'apInsPersonId', cellsalign: 'center', editable: false, metaID: 'GEN_TRFF_PERSON_NM#2', align: 'center', columngroup: 'priceCalLccExcelAp01' }
        ];
        
        var jsonParamObj = GRD_PRICE_CAL_OBJ_LIST.createSrchVo();
		jsonParamObj["extension"] 	= "xlsx";
		
       // gfnExcel.onDownload(
        gfnExcel.onDownloadSheet(
        	jsonParamObj,
            'FisPriceCal_Lcc',
            [{ svcId: "FIS_PRI_01_019", datasetName: lccExcelDatasetNames, sheetName:'sheet1', columninfo:lccExcelColumns
             , groupinfo: [{ text: 'Common', align: 'center', name: 'priceCalLccExcelComn01', align: 'center' },
       			           { text: 'AR', align: 'center', name: 'priceCalLccExcelAr01', align: 'center' },
    			           { text: 'AP', align: 'center', name: 'priceCalLccExcelAp01', align: 'center' }]
            }],
            {targetId : ENV.ID_BTN_PRICE_CAL_LCC_EXL_DOWN, targetFn : GRD_PRICE_CAL_OBJ_LIST.onExcelDownloadLcc}
        );
    },
    getLccAmtZeroExcelColumns : function() {

    	var lccExcelColumns = [
    	                       { text: 'LCC Seq. No.', datafield: 'lccSeqNo', cellsalign: 'center', editable: false, metaID: 'LCC_SEQ_NO#1', align: 'center' },
    	                       { text: 'Billto-Payto ID', datafield: 'blpytoId', cellsalign: 'center', editable: false, metaID: 'BLPYTO_ID#2', align: 'center' },
    	                       { text: 'Shpr Biz Unit ID', datafield: 'shprBizUnitId', cellsalign: 'center', editable: false, metaID: 'SHPR_BIZ_UNIT_ID#1', align: 'center' },
    	                       { text: 'LSP ID', datafield: 'lspId', cellsalign: 'center', editable: false, metaID: 'LSP_ID#1', align: 'center' },
    	                       { text: 'Bill/Pay Ccd', datafield: 'blpyCcd', cellsalign: 'center', editable: false, metaID: 'BLPY_CCD#2', align: 'center' },
    	                       { text: 'Ref. Entity', datafield: 'refEntyCd', cellsalign: 'center', editable: false, metaID: 'REF_ENTY_CD#2', align: 'center' },
    	                       { text: 'Ref. Entity No.', datafield: 'refEntyNo', cellsalign: 'center', editable: false, metaID: 'REF_ENTY_NO#1', align: 'center' },
    	                       { text: 'Tariff Gen. CCD', datafield: 'trffNorCcd', cellsalign: 'center', editable: false, metaID: 'TRFF_NOR_CCD#2', align: 'center' },
    	                       { text: 'LCC Cd', datafield: 'lccCd', cellsalign: 'center', editable: false, metaID: 'LCC_CD#1', align: 'center' },
    	                       { text: 'Sub LCC', datafield: 'subLccCd', cellsalign: 'center', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center' },
    	                       { text: 'Cntrt Amt.', datafield: 'cntrtAmt', cellsalign: 'center', editable: false, metaID: 'CNTRT_AMT#2', align: 'center' },
    	                       { text: 'Pay Amt.', datafield: 'payAmt', cellsalign: 'center', editable: false, metaID: 'PAY_AMT#1', align: 'center' }
    	                       ];

    	return lccExcelColumns;
    },
    onExcelDownloadLccAmtZero : function(e){

    	if(CelloUtil.isTrxExists()) {
			CelloMessage.alert('Info.', 'processing service request.....', 'warning');
	        return;
	    }

    	var arrSearchArea = $(".search_area"),
    	bValidator    = false;

    	$.each(arrSearchArea, function(idx, entry){
    		if(!$(entry).jqxValidator("validate")){
    			$(entry).show();
    			$(entry).jqxValidator("validate");
    			bValidator = true;
    			return false;
    		}
    	});

    	if ( bValidator ) {
    		CelloMessage.alert("", Cello.getResource({termId:"C70141"}), "check");
    		return;
    	}

    	e.preventDefault();

    	var lccExcelDatasetNames = "fisPriceCalLccAmtZeroExcelList";
    	var lccExcelColumns = GRD_PRICE_CAL_OBJ_LIST.getLccAmtZeroExcelColumns();

    	//gfnExcel.onDownload(
    	   gfnExcel.onDownloadGroup(
    			"FIS_PRI_01_056",
    			GRD_PRICE_CAL_OBJ_LIST.createSrchVo(),
    			lccExcelDatasetNames,
    			lccExcelColumns,
    			'sheet1',
    			'FisPriceCal_Lcc_AmtZero',
                GRD_PRICE_CAL_OBJ_LIST._columnGroups,
                {targetId : ENV.ID_BTN_LCC_EXL_TMPLT_DOWN, targetFn : GRD_PRICE_CAL_OBJ_LIST.onExcelDownloadLccAmtZero}

    	);
    },
    onExcelUploadLccAmtZero : function(e) {
    	FILE_UPLOAD.openPopup({
            docCtgryAlias	: 'FIS.EXCEL'
            , uploadCnt		: 1
            , callbackFunction		: 'GRD_PRICE_CAL_OBJ_LIST.onExcelUploadLccAmtZeroCallback'
            , callbackFunctionParam	: {}
            , closePopup		: 'Y'
        });
    },
    onExcelUploadLccAmtZeroCallback : function(param) {
		var resultList = parent.FILE_UPLOAD_RESULT.jsonList();

        //[, ] 를 붙여주지를 않으면 JSON 배열 형식이 아니라 Object형으로 참조가 불가능하다.
        resultList = "[" + resultList.toString() + "]";
        resultList = $.parseJSON(resultList);

        var forExcelOnlyStr = Cello.getResource({termId:"C00052", args:[ ".xls, .xlsx format" ]}); // {0}에 경우에만 가능합니다.
	    for(var i = 0; i < resultList.length; i++){
	    	var extention = resultList[i].extention;

	    	if(extention == "xls" || extention == "xlsx"){
	    		continue;
	    	}
	    	else if(extention == "csv"){
	    		CelloMessage.alert(forExcelOnlyStr, forExcelOnlyStr, "warning");
	    		return;
	    	}
	    	else{
	    		CelloMessage.alert(forExcelOnlyStr, forExcelOnlyStr, "warning");
	    		return;
	    	}
	    }

	    if (resultList.length != 0) {
	    	// gfnExcel내부에서는 url을 -> "/cello/fis/integration/json/" + serviceId 형식으로 만듬.
	    	gfnExcel.onUpload(resultList, "FIS_PRI_01_057", {columnsInfo : GRD_PRICE_CAL_OBJ_LIST.getLccAmtZeroExcelColumns()}, GRD_PRICE_CAL_OBJ_LIST.onSuccessExcelUploadLccAmtZeroCallback, true);
	    }
	},
	onSuccessExcelUploadLccAmtZeroCallback : function() {
		Cello.trxEnd = true;

		GRD_PRICE_CAL_OBJ_LIST.onSearch();
	},
    onCellDoubleClick: function(e)
    {
        var datafield   = e.args.datafield;
        var rowIdx      = e.args.rowindex;
        switch (datafield)
        {
            case "daFile" :
                var rowid   = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getrowid", rowIdx);
                var rowdata = GRD_PRICE_CAL_OBJ_LIST._dataset.getRowObject(rowid);

                DA_UPDOWN_POP.openPopup({
                    daUseYN : 'Y',
                    sysCd   : 'FIS',
                    basicKeys : JSON.stringify({
                        "LSS_ID" 	   : rowdata.objLssId
                       ,"HBL_NO" 	   : rowdata.hblNo
                       //,"AREA_SVR_CCD" : gfnFisUtil.getAreaSvrCcdForDA(rowdata.orderPatyId)
                    }),
                    callback : function(){
                    },
                });
                break;

            case "arBmsScdImg" :
            case "apBmsScdImg" :

                var rowid   = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getrowid", rowIdx);
                var rowdata = GRD_PRICE_CAL_OBJ_LIST._dataset.getRowObject(rowid);

                var errorStr = "";
                if ( datafield == "arBmsScdImg" ) {
                    errorStr = rowdata.arBmsErrContent || "";
                } else if ( datafield == "apBmsScdImg" ) {
                    errorStr = rowdata.apBmsErrContent || "";
                }

                var msg = Cello.getResource({termId:gfnContants.MESSAGE.CHECK.termId, args:[Cello.getResource({termId:"DETL"})]});
                CelloMessage.alert("", msg, "detail", errorStr);
                break;

            default : break;
        }
    },
    onGridPopup : function(columnfield){

        switch (columnfield)
        {
            case "order" :
                var pop = CELLO_POPUP.createPopup({
                    name	 	 : 'FisPriceCalOrderInfoPop',
                    url		 	 : '/cello/fis/html/fis/comn/pricecal/FisPriceCalOrderInfoPop.html',
                    title	 	 : 'Order Info.',
                    width	 	 : '1200',
                    height	 	 : '800',
                    popupArgs	 : new CreateDataMainInput(),
                    closeCallback: function(result) {
                        CELLO_POPUP.destroyPopup("FisPriceCalOrderInfoPop");
                    },
                    destroyCallback: function(result){
                        if ( result != null && result != "" ) {
                            if ( result.saveYn == "Y" ) {
                            	Cello.trxEnd = true;

                                GRD_PRICE_CAL_OBJ_LIST.onSearch();
                            }
                        }
                    }
                });

                pop.show();
                break;
            case "msrFctr" :
                var pop = CELLO_POPUP.createPopup({
                    name: 'FisPriceCalMstrFctrPop',
                    url: '/cello/fis/html/fis/comn/pricecal/FisPriceCalMstrFctrPop.html',
                    title: 'Measurement Factor',
                    width: '1200',
                    height: '550',
                    popupArgs: new CreateDataMainInput(),
                    closeCallback: function(result){
                        CELLO_POPUP.destroyPopup("FisPriceCalMstrFctrPop");
                    },
                    destroyCallback: function(result){
                    }
                });

                pop.show();
                break;
            default : break;
        }
    },
    editValidFunc : function( row, column, value) {
        return true;
    },
    createDropDownEditor : function (row, cellvalue, editor, celltext, cellwidth, cellheight) {
        return PRICE_COMMON.createDropDownEditor.call(this, "GRD_PRICE_CAL_OBJ_LIST", row, cellvalue, editor);
    },
    onPriceCalNone : function (e) {

        var idStr = e.target.id || "";
        var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( rowIndexes == null || rowIndexes.length ==0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        CelloMessage.confirm("", Cello.getResource({termId:gfnContants.termId_2}), "", confirmCallback);

        function confirmCallback ( result ) {

            if ( !result ) {
                return;
            }

            var fisPriceNoPricingListVo = [];

            for(var i = 0; i < rowIndexes.length; ++i)
            {
                var row = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getrowdata', rowIndexes[i]);

                var fisPriceNoPricingVo = {
                    clrJobCcd  : row.clrJobCcd,
                    clrGrpCcd  : row.clrGrpCcd,
                    clrGrpId   : row.clrGrpId,
                    lssId      : row.lssId,
                    objBlpyCcd : row.objBlpyCcd,
                    orderIobCcd : row.orderIobCcd
                };

                if ( idStr.indexOf("arPriceCalNone") > -1 ) {

                    fisPriceNoPricingVo.blpyCcd = "AR";
                } else {

                    fisPriceNoPricingVo.blpyCcd = "AP";
                }

                if ( idStr.indexOf("Cancl") > -1 ) {

                    fisPriceNoPricingVo.arPriceCalNoneYn = "N";
                    fisPriceNoPricingVo.apPriceCalNoneYn = "N";
                } else {

                    fisPriceNoPricingVo.arPriceCalNoneYn = "Y";
                    fisPriceNoPricingVo.apPriceCalNoneYn = "Y";
                }

                fisPriceNoPricingListVo.push(fisPriceNoPricingVo);
            }

            $.requestTransaction({
                url : GRD_PRICE_CAL_OBJ_LIST.URL.savePriceCalNoneYn,
                data : {
                    fisPriceNoPricingListVo : fisPriceNoPricingListVo
                },
                success : function(response) {

                    if ( response.errorlist.length == "0" ) {

                        CelloMessage.slidingAlert(response.message[0], null,3000);

                    } else {

                        var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                        CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                    }
                    Cello.trxEnd = true;

                    GRD_PRICE_CAL_OBJ_LIST.onSearch();
                    CelloMessage.hideLoading();
                },
                error : function(response) {
                	CelloMessage.alert("", response.errormsg, CelloMessage.MESSAGE_TYPES.WARNING);
                },
                async : false
            });
        }
    },

    onSave : function(e) {

        var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");
		
        if(rowIndexes == null || rowIndexes.length == 0 ){
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }


        for(var i = 0; i < rowIndexes.length; ++i)
        {
            var row = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getrowdata', rowIndexes[i]);

			if(row.arPriceCalNoneYn == 'Y' && gfnFisStr.isEmpty(row.arPriceCalNoneReason) && (window.CelloSession.getLssId()=='T613' || window.CelloSession.getLssId()=='T611')){
				CelloMessage.alert("", Cello.getResource({termId:"C00015", args:["AR No Pricing Reason"]}), "check");
	            return;
    		}

			if(row.apPriceCalNoneYn == 'Y' && gfnFisStr.isEmpty(row.apPriceCalNoneReason) && (window.CelloSession.getLssId()=='T613' || window.CelloSession.getLssId()=='T611')){
				CelloMessage.alert("", Cello.getResource({termId:"C00015", args:["AP No Pricing Reason"]}), "check");
	            return;
    		}
		}

        CelloMessage.confirm(Cello.getResource({termId:"APLY" , index:2}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

        function confirmCallback ( result ) {

            if ( !result ) {
                return;
            }

            var fisPriceNoPricingListVo = [];

            for(var i = 0; i < rowIndexes.length; ++i)
            {
                var row = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getrowdata', rowIndexes[i]);
				
                var fisPriceNoPricingVo = {
                    clrJobCcd  : row.clrJobCcd,
                    clrGrpCcd  : row.clrGrpCcd,
                    clrGrpId   : row.clrGrpId,
                    lssId      : row.lssId,
                    objBlpyCcd : row.objBlpyCcd,
                    orderIobCcd : row.orderIobCcd,
                    arPriceCalNoneYn : row.arPriceCalNoneYn,
                    apPriceCalNoneYn : row.apPriceCalNoneYn,
					arPriceCalNoneReason : row.arPriceCalNoneReason,
					apPriceCalNoneReason : row.apPriceCalNoneReason
                };

                fisPriceNoPricingListVo.push(fisPriceNoPricingVo);
            }

            $.requestTransaction({
                url : GRD_PRICE_CAL_OBJ_LIST.URL.savePriceCalNoneYn,
                data : {
                    fisPriceNoPricingListVo : fisPriceNoPricingListVo
                },
                success : function(response) {

                    if ( response.errorlist.length == "0" ) {

                        CelloMessage.slidingAlert(response.message[0], null,3000);

                    } else {

                        var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                        CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                    }
                    Cello.trxEnd = true;

                    GRD_PRICE_CAL_OBJ_LIST.onSearch();
                    CelloMessage.hideLoading();
                },
                error : function(response) {
                    CelloMessage.alert("", response.errormsg, CelloMessage.MESSAGE_TYPES.WARNING);
                },
                async : false
            });
        }
    },

    onApply : function(e) {

        var cmbArPriceCalNoneYn = $(ENV.ID_CMB_AR_PRICE_CAL_NONE).val();
        var cmbArPriceCalNoneYnNm = $(ENV.ID_CMB_AR_PRICE_CAL_NONE).text();
        var cmbApPriceCalNoneYn = $(ENV.ID_CMB_AP_PRICE_CAL_NONE).val();
        var cmbApPriceCalNoneYnNm = $(ENV.ID_CMB_AP_PRICE_CAL_NONE).text();
		
		var cmbApPriceCalNoneReason = $(ENV.ID_CMB_AP_PRICE_CAL_NONE_REASON).val();
        var cmbApPriceCalNoneReasonNm = $(ENV.ID_CMB_AP_PRICE_CAL_NONE_REASON).text();
		var cmbArPriceCalNoneReason = $(ENV.ID_CMB_AR_PRICE_CAL_NONE_REASON).val();
        var cmbArPriceCalNoneReasonNm = $(ENV.ID_CMB_AR_PRICE_CAL_NONE_REASON).text();

        if ( gfnFisStr.isBlank(cmbArPriceCalNoneYn) && gfnFisStr.isBlank(cmbApPriceCalNoneYn) && gfnFisStr.isBlank(cmbArPriceCalNoneReason) && gfnFisStr.isBlank(cmbApPriceCalNoneReason)) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AR / AP Combo"})]}), "check");
            return;
        }

        var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length == 0 ){
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var fisPriceNoPricingListVo = [];
        var pricingLength = rowIndexes.length;
        for(var i = 0; i < pricingLength ; ++i)
        {

            if ( gfnFisStr.isNotBlank(cmbArPriceCalNoneYn) ) {

                GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowIndexes[i], "arPriceCalNoneYn", cmbArPriceCalNoneYn);
                GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowIndexes[i], "arPriceCalNoneYnNm", cmbArPriceCalNoneYnNm);
            }

            if ( gfnFisStr.isNotBlank(cmbApPriceCalNoneYn) ) {

                GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowIndexes[i], "apPriceCalNoneYn", cmbApPriceCalNoneYn);
                GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowIndexes[i], "apPriceCalNoneYnNm", cmbApPriceCalNoneYnNm);
            }

            if ( gfnFisStr.isNotBlank(cmbArPriceCalNoneReason) ) {

                GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowIndexes[i], "arPriceCalNoneReason", cmbArPriceCalNoneReason);
                GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowIndexes[i], "arPriceCalNoneReasonNm", cmbArPriceCalNoneReasonNm);
            }

            if ( gfnFisStr.isNotBlank(cmbApPriceCalNoneReason) ) {

                GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowIndexes[i], "apPriceCalNoneReason", cmbApPriceCalNoneReason);
                GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowIndexes[i], "apPriceCalNoneReasonNm", cmbApPriceCalNoneReasonNm);
            }
        }
    },
    // BMS상태 동기화
    onRefreshBmsScd : function(blpyCcd, row){

    	var mainInput = new CreateDataMainInput();
        mainInput.blpyCcd = blpyCcd;

        $.requestTransaction({
            url : GRD_PRICE_CAL_OBJ_LIST.URL.refreshBmsScd,
            data : {
            	fisPriceCalMainInputVo : mainInput
            },
            success : function(response) {
            	if(response.errorcode > -1){
            		var rcvBmsScd = response.message[0];

            		var bmsScd = "";

            		if(blpyCcd == "AR"){
            			bmsScd = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getcellvalue", row, "arBmsScd");
            		} else {
            			bmsScd = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getcellvalue", row, "apBmsScd");
            		}

            		if(bmsScd == null){
            			bmsScd = "";
            		}

            		if(rcvBmsScd == bmsScd){
            			CelloMessage.slidingAlert("BMS Scd is not changed");
            		} else {
            			CelloMessage.alert('', 'BMS Scd is changed. Please search again', 'warning');
            		}

                }else{
                    CelloMessage.hideLoading();
                    var type = $.type(response.errormsg);
                    if(type === "string"){
                        CelloMessage.alert('', response.errormsg, 'warning');
                    }else if(type === "array"){
                        var returnStr = "";
                        for(var i = 0 ; i < response.errormsg.length; i++){
                            returnStr = returnStr.concat(response.errormsg[i]);
                            if( i != response.errormsg.length -1 ){
                                returnStr = returnStr.concat("<br/>");
                            }
                        }
                        CelloMessage.alert('', returnStr, 'warning');
                    }

                    return;
                }

            },
            fail : function(response) {
                CelloMessage.alert("", response.errormsg, CelloMessage.MESSAGE_TYPES.WARNING);
            },
            async : false
        });
    },

    onEtcFunc : function(){
    	var $this = GRD_PRICE_CAL_OBJ_LIST;
    	var blpytoChkReason = $(ENV.ID_GRD_PRICE_CAL_OBJ_LIST).jqxGrid('getcellvalue', 0, 'blpytoChkReason');

    	var popup = CELLO_POPUP.createPopup({
        	 name 			: 'FisPriceCalEtcFuncPop',
        	 url  			: $this.URL.POP_ETC_FUNC, // 팝업에 로드할 파일명
        	 title			: 'Etc.',
             width  		: 300,
             height 		: 440,
             popupArgs 		: null,
             closeCallback	: function(result){},
             destroyCallback: function(result){

            	 if ( result != null && result != "" )
            	 {
            		 if(result.type == "updateTotvsLccMapping")
            		 {
            			 $this.updateTotvsLccMapping();
            		 }
            		 else if(result.type == "onMultiLccDelete")
            		 {
            			 $this.onMultiLccDelete();
            		 }
            		 else if(result.type == "onMultiArPatyAdd")
            		 {
            			 $this.onMultiArPatyAdd();
            		 }
            		 else if(result.type == "onMultiApPatyAdd")
            		 {
            			 $this.onMultiApPatyAdd();
            		 }
            		 else if(result.type == "onMultiPriceCalEvt")
            		 {
            			 $this.onMultiPriceCalEvt();
            		 }
            		 else if(result.type == "onMultiExrRefLspAdd")
            		 {
            			 $this.onMultiExrRefLspAdd();
            		 }
            		 else if(result.type == "onReMpgLcc")
            		 {
            			 $this.onReMpgLcc();
            		 }
            		 else if(result.type == "onDelMdmMpgLcc")
             		 {
             			 $this.onDelMdmMpgLcc();
             		 }
            		 else if(result.type == "onSaveLspEvtLccAcpt")
            		 {
            			 $this.onSaveLspEvtLcc("A", result.text);
            		 }
            		 else if(result.type == "onSaveLspEvtLccReject")
            		 {
            			 $this.onSaveLspEvtLcc("D", result.text);
            		 }
            		 else if(result.type == "onAccepted")
            		 {
            			 $this.onAccepted();
            		 }
            		 else if(result.type == "onSndToBmsByLsp")
            		 {
            			 $this.onSndToBmsByLsp();
            		 }
            		 else if(result.type == "onSndToBmsByShip")
            		 {
            			 $this.onSndToBmsByShip();
            		 }
            		 else if(result.type == "onBlPyYn")
            		 {
            			 $this.onBlPyYn(blpytoChkReason);
            		 } 
            	 }
             }
        });
        popup.show();
    },

    // CTE TOTVS Lcc Mapping
    updateTotvsLccMapping : function(){
        var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length ==0){
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var mainInputArr = new Array();

        for(var i = 0; i < rowIndexes.length; ++i)
        {
            var rowindex = rowIndexes[i];
            var obj = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getrowdata', rowindex);

            mainInputArr.push(obj);
        }

        CelloMessage.confirm(Cello.getResource({termId:"MPG_TOTVS" , index:2}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

        var that = this;
        function confirmCallback(result){

            if(!result){
                return;
            }

            CelloMessage.showLoading();

            GRD_PRICE_CAL_OBJ_LIST._dataset.requestTransaction({
            //save service url
                 url:  GRD_PRICE_CAL_OBJ_LIST.URL.updateTotvsLccMapping
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data : {
                	fisPriceCalObjMainList : mainInputArr
                }
                ,async : true
            });
        };
    },

    getNotEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getNotEditableCellClass.call(GRD_PRICE_CAL_OBJ_LIST, rowIdx, datafield, cellValue);
    },

    getEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getEditableCellClass.call(GRD_PRICE_CAL_OBJ_LIST, rowIdx, datafield, cellValue);
    },

    onRowClick : function ( rowindex ) {
		GRD_PRICE_CAL_OBJ_LIST._dataset.setCurrentRowIndex(rowindex);
		fn_selectDetlForTabIndex();
    },

    onMultiArDepntGenTariff : function () {

        var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( rowIndexes == null || rowIndexes.length ==0 ) {

            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var mainInputArr = new Array();

        for(var i = 0; i < rowIndexes.length; ++i)
        {
            var rowindex = rowIndexes[i];
            var obj = new CreateDataMainInputList(rowindex);
                obj.blpyCcd         = "AR";
                obj.trffNorCcd      = "D";
                obj.multiTrffYn     = "Y";

            mainInputArr.push(obj);
        }

        var depntStr = Cello.getResource({termId:"DEPNT"}) || "";
        var mulArPriceCal = Cello.getResource({termId:"MUL_AR_PRICE_CAL" , index:2}) || "";
        CelloMessage.confirm(depntStr.concat(" ").concat(mulArPriceCal), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

        function confirmCallback(result){

            if ( !result ) {

                return;
            }

            CelloMessage.showLoading();

            GRD_PRICE_CAL_OBJ_LIST._dataset.requestTransaction({
                 url:  GRD_PRICE_CAL_OBJ_LIST.URL.depntMultiPricing
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data : {
                    fisPriceCalMainInputSvoList : mainInputArr
                }
                ,async : true
            });
        };
    },

    onMultiLccDelete : function (){
    	var $this = GRD_PRICE_CAL_OBJ_LIST;

        var rowIndexes = $this._grid.jqxGrid("cello_getCheckedRowIndexes");
        if ( null == rowIndexes || rowIndexes.length ==0 )
        {
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        for(var index in rowIndexes)
        {
        	var rowindex    =  rowIndexes[index];
        	if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
        	{
        		CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
                return;
        	}
        	if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
            {
            	 CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
                 return;
            }
        }

        var popup = CELLO_POPUP.createPopup({
        	 name 			: 'FisPriceCalMultiLccDelPop',
        	 url  			: $this.URL.POP_MULTI_LCC_DEL, // 팝업에 로드할 파일명
        	 title			: 'Multi. LCC Delete',
             width  		: 500,
             height 		: 300,
             popupArgs 		: null,
             closeCallback	: function(result){
             },
             destroyCallback: function(result){
                 if(!result.isAllDel && null == result.lccList){
                	 return;
                 }
            	 var mainInputArr = new Array();

            	 for(var i in rowIndexes){
            		 var obj  = new CreateDataMainInputList(rowIndexes[i]);
            		 if(null != result.lccList){
            			 obj.fisPriceCalLccCntrlListVo = result.lccList;
            		 }
            		 mainInputArr.push(obj);
            	 }

            	 $this._dataset.requestTransaction({
            		 url	 : $this.URL.updateMultiLcc
            		,readtype: AUI.DS_READTYPE.READ_NONE
            		,data 	 : {fisPriceCalMainInputSvoList : mainInputArr}
            	 	,async 	 : true
            	 });
             }
        });
        popup.show();
    },

    onMultiArPatyAdd : function(){
    	var $this 		= GRD_PRICE_CAL_OBJ_LIST;
    	var rowIndexes  = $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length ==0)
        {
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var mainInputArr = new Array();
        for(var i in rowIndexes)
        {
        	var obj	= $this._grid.jqxGrid('getrowdata', rowIndexes[i]);
            mainInputArr.push(obj);
        }

        var popup = CELLO_POPUP.createPopup({
	       	name 			: 'FisPriceCalMulArPatyAddPop',
	        url  			: $this.URL.POP_MULTI_AR_PATY_ADD, // 팝업에 로드할 파일명
	       	title			: 'Multi. AR Paty Add',
	        width  			: 400,
	        height 			: 300,
	        popupArgs 		: { mainInputArr : mainInputArr},
	        closeCallback	: function(result){},
	        destroyCallback: function(result){
	        	if(null != result && result.isSuccess)
	        	{
	        		$this.onSearch();
	        	}
	        }
	        });
        popup.show();
    },

    onMultiApPatyAdd : function () {
    	var $this 		= GRD_PRICE_CAL_OBJ_LIST;
        var rowIndexes  = $this._grid.jqxGrid("cello_getCheckedRowIndexes");
        if ( rowIndexes == null || rowIndexes.length == 0 )
        {
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var mainInputArr = new Array();
        for(var i = 0; i < rowIndexes.length; ++i)
        {
             var obj	= $this._grid.jqxGrid('getrowdata', rowIndexes[i]);
             mainInputArr.push(obj);
        }
       //gfn_popup("MdmPopShprLssLspSrchP01", false, false, {patyId : ""}, $this.onMultiApPatyAddCallback);
        var popup = CELLO_POPUP.createPopup({
	       	name 			: 'FisPriceCalMulApPatyAddPop',
	        url  			: $this.URL.POP_MULTI_AP_PATY_ADD, // 팝업에 로드할 파일명
	       	title			: 'Multi. AP Paty Add',
	        width  			: 444,
	        height 			: 270,
	        popupArgs 		: { mainInputArr : mainInputArr},
	        closeCallback	: function(result){},
	        destroyCallback: function(result){
	        	if(null != result && result.isSuccess)
	        	{
	        		$this.onSearch();
	        	}
	        	if(null != result && result.isCancel)
	        	{
	        		return;
	        	}
	        }
	    });
        popup.show();
    },

    onMultiApPatyAddCallback : function(callbakResult){
    	var $this = GRD_PRICE_CAL_OBJ_LIST;
    	var lspId = '';
    	if(!$.isEmptyObject(callbakResult) && !$.isEmptyObject(callbakResult.popResult))
    	{
    		lspId = callbakResult.popResult[0][0];
    	}
    	CELLO_POPUP.destroyPopup("MdmPopShprLssLspSrchP01");

    	var rowIndexes   = $this._grid.jqxGrid("cello_getCheckedRowIndexes");
        var mainInputArr = new Array();
        for(var i = 0; i < rowIndexes.length; ++i)
        {
             var obj	= $this._grid.jqxGrid('getrowdata', rowIndexes[i]);
             mainInputArr.push(obj);
        }
        
        var popup = CELLO_POPUP.createPopup({
	       	name 			: 'FisPriceCalMulApPatyAddPop',
	        url  			: $this.URL.POP_MULTI_AP_PATY_ADD, // 팝업에 로드할 파일명
	       	title			: 'Multi. AP Paty Add',
	        width  			: 444,
	        height 			: 225,
	        popupArgs 		: { mainInputArr : mainInputArr, lspId	: lspId},
	        closeCallback	: function(result){},
	        destroyCallback: function(result){
	        	if(null != result && result.isSuccess)
	        	{
	        		$this.onSearch();
	        	}
	        	if(null != result && result.isCancel)
	        	{
	        		return;
	        	}
	        }
	    });
        popup.show();
        
//    	CelloMessage.confirm(Cello.getResource({termId:"MUL_AP_PRICE_CAL" , index:2}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?
//
//    	function confirmCallback(result)
//    	{
//    		if(!result)
//    		{
//    			return;
// 			}
//
// 			CelloMessage.showLoading();
// 			$this._dataset.requestTransaction({
// 				url		: $this.URL.updateMultiApPatyAdd
// 			   ,readtype: AUI.DS_READTYPE.READ_NONE
// 			   ,data	: {	fisPriceCalMainInputSvoList : mainInputArr,	lspId	: lspId	}
// 			   ,async	: true
// 			 });
// 		 };
    },

    onMultiPriceCalEvt : function() {
    	var $this 		= GRD_PRICE_CAL_OBJ_LIST;
    	var rowIndexes 	= $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( null == rowIndexes || rowIndexes.length == 0 )
        {
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }
        //전자/비전자 500개 이상시 제한
        if(CelloSession.getLssId() == "T419") {
        	if(rowIndexes.length > 1000) {
            	CelloMessage.alert("", Cello.getResource({termId:"C70021", args:["1000 rows"]}), "check"); // It must be less than {0}.
                return;
    	    }
        }
        else {
        	if(rowIndexes.length > 500) {
            	CelloMessage.alert("", Cello.getResource({termId:"C70021", args:["500 rows"]}), "check"); // It must be less than {0}.
                return;
    	    }
        }

        var orderNoArr = new Array();
   	 	for(var index  in rowIndexes)
   	 	{
   	 		var rowindex = rowIndexes[index];
	   	 	if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
	        {
	        	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
	             return;
	        }
	   	 	if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
	        {
	   	 		CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
	   	 		return;
	        }
   	 		var sOrderNo = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue', rowindex, "orderNo");
   	 		orderNoArr.push(sOrderNo);
   	 	}

    	var POPUP = CELLO_POPUP.createPopup({
    		name 	  		: 'FisPriceCalMulPriceCalEvtPop', 	// 팝업고유명
            url  	  		: $this.URL.POP_MULTI_PRICECAL_EVT, // 팝업에 로드할 파일명
            title 	  		: 'Multi. Pricing(E)',
            width 	  		: 500,
            height 	  		: 400,
            popupArgs 		: {orderNoArr : orderNoArr},
            closeCallback 	: function(result){},
            destroyCallback : function(result){
            	var sBlpyCcd  = result.blpyCcd;

            	if(null == sBlpyCcd)
            	{
            		return;
            	}

            	var mainInputArr = new Array();
            	var mulEvtLccArr = new Array();

            	 for(var index  in rowIndexes){
                 	var rowindex = rowIndexes[index];

                 	mulEvtLccArr = result.lccList;

            		if(sBlpyCcd == "ARAP")
            		{
            			var arObj = new CreateDataMainInputList(rowindex);
                		arObj.blpyCcd         = "AR";
                		arObj.trffNorCcd      = "E";
                		arObj.multiTrffYn     = "Y";

                        mainInputArr.push(arObj);

                        var apObj = new CreateDataMainInputList(rowindex);
                        apObj.blpyCcd         = "AP";
                        apObj.trffNorCcd      = "E";
                        apObj.multiTrffYn     = "Y";

                        mainInputArr.push(apObj);
            		}
            		else if(sBlpyCcd == "AR")
            		{
            			var arObj = new CreateDataMainInputList(rowindex);
                		arObj.blpyCcd         = "AR";
                		arObj.trffNorCcd      = "E";
                		arObj.multiTrffYn     = "Y";

                        mainInputArr.push(arObj);
            		}
            		else if(sBlpyCcd == "AP")
            		{
            			var apObj = new CreateDataMainInputList(rowindex);
                        apObj.blpyCcd         = "AP";
                        apObj.trffNorCcd      = "E";
                        apObj.multiTrffYn     = "Y";

                        mainInputArr.push(apObj);
            		}
                }
            if(gfnRequestSplit.disableRequestSplit()){
                CelloMessage.showLoading();

                $this._dataset.requestTransaction({
                    //save service url
                	url		: $this.URL.onMultiPriceCalEvt
                   ,readtype: AUI.DS_READTYPE.READ_NONE
                   ,data 	: {
                	   fisPriceCalMainInputSvoList : mainInputArr,
                       mulPriceCalEvtLccList 	   : mulEvtLccArr
                       //fisPriceCalMulPriceCalEvtVo : {lccCd : sLccCd, subLccCd : sSubLccCd}
                   }
                   ,async : true
                });
       		  }else{

    	    	  var requestSplitCnt	= gfnRequestSplit.getRequestSplitCount();
                    let lengthArr = mainInputArr.length;
                    if(lengthArr >= 2) {
                        let mainInputArrFilterDuplicate = [];
                        mainInputArrFilterDuplicate.push(mainInputArr[0]);
                        for (let i = 0; i < lengthArr; i++) {
                            let countDuplicate = 0;
                            let obj1 = mainInputArr[i];
                            for (let j = 0; j < mainInputArrFilterDuplicate.length; j++) {
                                let obj2 = mainInputArrFilterDuplicate[j];
                                if(obj1.clrGrpCcd === obj2.clrGrpCcd && obj1.clrGrpId===obj2.clrGrpId && obj1.blpyCcd===obj2.blpyCcd){
                                    countDuplicate ++;
                                }
                            }
                            if (countDuplicate == 0) {
                                mainInputArrFilterDuplicate.push(obj1);
                            }
                        }
                        mainInputArr = [];
                        mainInputArr = mainInputArrFilterDuplicate;
                    }
    	    	  RequestSplitter.call($this.URL.onMultiPriceCalEvt, {mulPriceCalEvtLccList: mulEvtLccArr }, { fisPriceCalMainInputSvoList: mainInputArr}
    	    	  	, requestSplitCnt.ajaxCount, requestSplitCnt.blockCount, true
    	    	  	, function(responseArr){

    	    	  		var response = gfnRequestSplit.getMsgAndErrorList(responseArr);

    	    	  		if ( response.errorlist.length == "0" ) {

    	    	  			CelloMessage.slidingAlert(response.message);
                         }
                         else {

                             var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                             CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                         }
    	    	  		Cello.trxEnd = true;
    	    	  		GRD_PRICE_CAL_OBJ_LIST.onSearch();
    	    	  	});

       		  }
            }
        });

        POPUP.show();
    },

    onMultiExrRefLspAdd : function(){
    	var $this		 = GRD_PRICE_CAL_OBJ_LIST;
    	var rowIndexes   = $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( rowIndexes == null || rowIndexes.length == 0 )
        {
        	CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

    	var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');
    	if (selectedItem != 0 && selectedItem != 1) // AR
    	{
    		CelloMessage.alert("", Cello.getResource({termId:"M000070", args: ["AR LCC", "AP LCC"]}), "check");
    		return;
    	}
        gfn_popup("MdmPopLspSrchP01", false, false, {patyId : ""}, $this.onMultiExrRefLspAddCallback);
    },

    onMultiExrRefLspAddCallback : function(callbakResult){
    	var $this = GRD_PRICE_CAL_OBJ_LIST;
    	var lspId = '';
    	if(!$.isEmptyObject(callbakResult) && !$.isEmptyObject(callbakResult.popResult))
    	{
    		lspId = callbakResult.popResult[0][0];
    	}

    	CELLO_POPUP.destroyPopup("MdmPopLspSrchP01");

    	var rowIndexes   = $this._grid.jqxGrid("cello_getCheckedRowIndexes");
    	var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');
    	var blpyCcd		 = selectedItem == 0 ? "AR" : "AP";

        var mainInputArr = new Array();
        for(var i = 0; i < rowIndexes.length; ++i)
        {
             var obj	= $this._grid.jqxGrid('getrowdata', rowIndexes[i]);
             obj.blpyCcd= blpyCcd;

             mainInputArr.push(obj);
        }

    	CelloMessage.confirm(Cello.getResource({termId:"Multi Exr. Ref. LSP ID"}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

    	function confirmCallback(result)
    	{
    		if(!result)
    		{
    			return;
 			}

 			CelloMessage.showLoading();
 			$this._dataset.requestTransaction({
 				url		: $this.URL.UPDATE_MUL_EXR_REF_LSP
 			   ,readtype: AUI.DS_READTYPE.READ_NONE
 			   ,data	: {	fisPriceCalMainInputSvoList : mainInputArr,	lspId	: lspId	}
 			   ,async	: true
 			 });
 		 };
    },

    onReMpgLcc : function(){
    	var $this		 = GRD_PRICE_CAL_OBJ_LIST;
    	var rowIndexes   = $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( rowIndexes == null || rowIndexes.length == 0 )
        {
        	CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var mainInputArr = new Array();
        for(var i = 0; i < rowIndexes.length; ++i)
        {
            var obj = new CreateDataMainInputList(rowIndexes[i]);
            mainInputArr.push(obj);
        }

        CelloMessage.confirm(Cello.getResource({termId:"Re Mapping LCC"}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

        function confirmCallback(result){

            if(!result){
                return;
            }
            if(gfnRequestSplit.disableRequestSplit()){
	            CelloMessage.showLoading();

	            $this._dataset.requestTransaction({
	            //save service url
	                 url	 :  $this.URL.LE_MPG_LCC
	                ,readtype: AUI.DS_READTYPE.READ_NONE
	                ,data	 : {fisPriceCalMainInputSvoList : mainInputArr}
	                ,async : true
	            });

	//          gfnLoading.hideLoading();
  		  }else{

	    	  var requestSplitCnt	= gfnRequestSplit.getRequestSplitCount();
	    	  RequestSplitter.call($this.URL.LE_MPG_LCC, {}, {fisPriceCalMainInputSvoList : mainInputArr}
	    	  	, requestSplitCnt.ajaxCount, requestSplitCnt.blockCount, true
	    	  	, function(responseArr){

	    	  		var response = gfnRequestSplit.getMsgAndErrorList(responseArr);

	    	  		if (response.errorlist.length == "0") {
	    	  			CelloMessage.slidingAlert(response.message);
	    	  		} else {
	    	  			var errorStr = gfnFisUtil.getErrlist(response.errorlist);
	    	  			CelloMessage.alert("", response.message, CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
	    	  		}
	    	  		Cello.trxEnd = true;
                    GRD_PRICE_CAL_OBJ_LIST.onSearch();
	    	  });

  		  }
        };
    },

    onDelMdmMpgLcc : function(){
    	var $this		 = GRD_PRICE_CAL_OBJ_LIST;
    	var rowIndexes   = $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( rowIndexes == null || rowIndexes.length == 0 )
        {
        	CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var mainInputArr = new Array();
        for(var i = 0; i < rowIndexes.length; ++i)
        {
            var obj = new CreateDataMainInputList(rowIndexes[i]);
            mainInputArr.push(obj);
        }

        CelloMessage.confirm(Cello.getResource({termId:"Delete No Mapping LCC"}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

        function confirmCallback(result){

            if(!result){
                return;
            }

            CelloMessage.showLoading();

            $this._dataset.requestTransaction({
            //save service url
                 url	 :  $this.URL.DEL_MDM_MPG_LCC
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data	 : {fisPriceCalMainInputSvoList : mainInputArr}
                ,async : true
            });

//          gfnLoading.hideLoading();

        };
    },
    onSelectedArDepntGenTariff : function () {

        var rowMainIndexes = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        var rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( rowIndexes == null || rowIndexes.length ==0 ) {

            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var lccList=[];
        for(var i = 0; i < rowIndexes.length; ++i)
        {
        	var rowindex = rowIndexes[i];
        	var lccVo={
        		lccCd           :GRD_AP_LCC._grid.jqxGrid("getcellvalue", rowindex, "lccCd"),
                subLccCd        :GRD_AP_LCC._grid.jqxGrid("getcellvalue", rowindex, "subLccCd")
        	};
        	lccList.push(lccVo);
        }

        var mainInputArr = new Array();
        var obj = new CreateDataMainInputList(rowMainIndexes);
        obj.blpyCcd         = "AR";
        obj.trffNorCcd      = "D";
        obj.fisPriceCalLccCntrlListVo = lccList;
        mainInputArr.push(obj);

        var depntStr = Cello.getResource({termId:"DEPNT"}) || "";
        var mulArPriceCal = Cello.getResource({termId:"MUL_AR_PRICE_CAL" , index:2}) || "";
        CelloMessage.confirm(depntStr.concat(" ").concat(mulArPriceCal), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

        function confirmCallback(result){

            if ( !result ) {

                return;
            }

            CelloMessage.showLoading();

            GRD_PRICE_CAL_OBJ_LIST._dataset.requestTransaction({
                 url:  GRD_PRICE_CAL_OBJ_LIST.URL.depntMultiPricing
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data : {
                    fisPriceCalMainInputSvoList : mainInputArr
                }
                ,async : true
            });
        };
    }

    ,onMultiDepntLccEmailSnd: function(){
    	var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");

    	if(rowIndexes == null || rowIndexes.length ==0){
             CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
             return;
        }

    	var mainInputArr = new Array();

        for(var i = 0; i < rowIndexes.length; ++i)
        {
        	 var rowindex = rowIndexes[i];
             var obj = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getrowdata', rowindex);

             mainInputArr.push(obj);
        }


    	//process Email Send
    	CelloMessage.confirm($(ENV.ID_BTN_DEPNT_LCC_EMAIL_SND).text(), Cello.getResource({termId:gfnContants.termId_11}), "", function(result){
    		if( !result ){
    			return;
    		}

    		var POPUP = CELLO_POPUP.createPopup({
                title : 'At Cost LCC denied Popup',
                name : 'FisPriceCalAtCostLccDeniedPop', // 팝업고유명
                url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalAtCostLccDeniedPop.html', // 팝업에 로드할 파일명
                width : 500,
                height : 250,
                closeCallback : function () {
                	CELLO_POPUP.destroyPopup("FisPriceCalAtCostLccDeniedPop");
                },
                destroyCallback : function ( result ) {

                	if ( !result)
                	{
                		return;
                	}
                	if(result.reasonCode != undefined){
                		GRD_PRICE_CAL_OBJ_LIST.processMultiEmailSnd(mainInputArr,result.reasonCode);
                	}

                }
            });

            POPUP.show();
    	});
    },

    processMultiEmailSnd : function(mainInputArr, reasonCode){

    	if( reasonCode == "" ){
			return;
		}

    	//에러코드 세팅
    	mainInputArr.errMsgContent = reasonCode;

    	CelloMessage.showLoading();

		$.requestTransaction({
//			readtype: AUI.DS_READTYPE.READ_NONE,
			url: GRD_PRICE_CAL_OBJ_LIST.URL.onMultiDepntLccEmailSnd,
			data : {
            	fisPriceCalMainInputSvoList : mainInputArr,
            	errMsgContent : reasonCode

            }
            ,async : true
			,success: function(response){

				 if ( response.errorlist.length == "0" ) {
            		CelloMessage.slidingAlert(response.message[0]);

				 }else {
					 var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                     CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);

                 }
				 CelloMessage.hideLoading();
				 Cello.trxEnd = true;

                 GRD_PRICE_CAL_OBJ_LIST.onSearch();
			},
			fail: function(response){
				if(response.errormsg != undefined){
                    CelloMessage.alert('System Message', response.errormsg, 'check');
                }
			}
		});
    },

    onSaveLspEvtLcc: function(sApEvtPriceCalScd, sBtnName){
    	var $this 		= GRD_PRICE_CAL_OBJ_LIST;
    	var rowIndexes 	= $this._grid.jqxGrid("cello_getCheckedRowIndexes");

        if( null == rowIndexes || rowIndexes.length == 0 ){
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var mainInputArr = new Array();
    	for(var index=0; index< rowIndexes.length; index++){
    		var rowIndex= rowIndexes[index];
    		var rowData	= $this._grid.jqxGrid('getrowdata',rowIndex);

    		if("Y" == rowData.apEvtPriceCalScd){ //Not Applied 상태
    			CelloMessage.alert("", Cello.getResource({termId:"C00095", args:[Cello.getResource({termId:"AP_EVT_PRICE_CAL_SCD"}), rowData.apEvtPriceCalScdNm]}) + "<br>" +
    								   Cello.getResource({termId:"C00087", args:[Cello.getResource({termId:sBtnName})]}), "check"); // When {0} is "{1}". {0} is impossible to proceed.
    			return;
    		}

    		var obj = new CreateDataMainInputList(rowIndex);
    		obj.blpyCcd    		= "AP";
    		obj.trffNorCcd		= "E";
    		obj.apEvtPriceCalScd= sApEvtPriceCalScd;

    		mainInputArr.push(obj);
    	}

        $this._dataset.requestTransaction({
                url	   : $this.URL.UPDATE_LSP_EVT_LCC,
                readtype : AUI.DS_READTYPE.READ_NONE,
                data	   :{fisPriceCalMainInputSvoList : mainInputArr},
                async	   : true
        });
    },

    onUnsettle : function(e) {

        var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length == 0 ){
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        CelloMessage.confirm(Cello.getResource({termId:"Unsettle" , index:2}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

        function confirmCallback ( result ) {

            if ( !result ) {
                return;
            }
            var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');
             var grdObj = null;

            if (selectedItem === 0) { // AR
             //   rowIndexes = GRD_AR_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
                grdObj = "AR";
            }
            else if (selectedItem === 1) { // AP
            //    rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
                grdObj = "AP";
            }
            var fisPriceListVo = [];

            for(var i = 0; i < rowIndexes.length; ++i)
            {
                var row = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getrowdata', rowIndexes[i]);

                var fisPricePricingVo = {
                    clrJobCcd  : row.clrJobCcd,
                    clrGrpCcd  : row.clrGrpCcd,
                    clrGrpId   : row.clrGrpId,
                    lssId      : row.lssId,
                    objBlpyCcd : row.objBlpyCcd,
                    orderIobCcd : row.orderIobCcd,
                    paytoId     : row.paytoId,
                    blpyCcd     : grdObj

                };

                fisPriceListVo.push(fisPricePricingVo);
            }

            $.requestTransaction({
                url : GRD_PRICE_CAL_OBJ_LIST.URL.lccUnsettle,
                data : {
                	fisPriceUnsettlePricingListVo : fisPriceListVo
                },
                success : function(response) {
                	if(response.errorcode != 0){
                		if(response.errorcode == -1) // (CelloException발생시에 발생)
    					{
    						var title   = "" + "<br<br>";
    		    			var message = title + response.errormsg;
    		    			var type    = "warning";
    		    			
    		    			CelloMessage.alert(title, message, type);
    					}
                	} else {

                    if ( response.errorlist.length == "0" ) {

                        CelloMessage.slidingAlert(response.message[0], null,3000);

                    } else {

                        var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                        CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                    }
                    Cello.trxEnd = true;

                    GRD_PRICE_CAL_OBJ_LIST.onSearch();
                    CelloMessage.hideLoading();
                	}
                },
                error : function(response) {
                    CelloMessage.alert("", response.errormsg, CelloMessage.MESSAGE_TYPES.WARNING);
                },
                async : false
            });
        }
    },

    onAccepted : function(e) {

        var rowIndexes = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length == 0 ){
            CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }

        var grdObj = "AP";

        var fisPriceListVo = [];

        for(var i = 0; i < rowIndexes.length; ++i)
        {
            var row = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getrowdata', rowIndexes[i]);

                var fisPricePricingVo = {
                    clrJobCcd  : row.clrJobCcd,
                    clrGrpCcd  : row.clrGrpCcd,
                    clrGrpId   : row.clrGrpId,
                    lssId      : row.lssId,
                    objBlpyCcd : row.objBlpyCcd,
                    orderIobCcd : row.orderIobCcd,

                    blpyCcd     : grdObj,
                    detlSvcId   : row.detlSvcId,
                    bizTcd      : row.bizTcd

                };

                fisPriceListVo.push(fisPricePricingVo);
            }

            $.requestTransaction({
                url : GRD_PRICE_CAL_OBJ_LIST.URL.accepted,
                data : {
                	fisPriceCalMainInputSvoList : fisPriceListVo
                },
                success : function(response) {

                    if ( response.errorlist.length == "0" ) {

                    CelloMessage.slidingAlert(response.message[0], null,3000);

                } else {

                    var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                    CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                }
                Cello.trxEnd = true;

                GRD_PRICE_CAL_OBJ_LIST.onSearch();
                CelloMessage.hideLoading();
            },
            error : function(response) {
                CelloMessage.alert("", response.errormsg, CelloMessage.MESSAGE_TYPES.WARNING);
            },
            async : false
        });
    },

    onSndToBmsByLsp : function() {

		var POPUP = CELLO_POPUP.createPopup({
            title : 'Send To BMS by LSP',
            name : 'FisPriceCalSndToBMSByLSPPop', // 팝업고유명
            url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalSndToBMSByLSPPop.html', // 팝업에 로드할 파일명
            width : 500,
            height : 180,
            popupArgs : {},
            closeCallback : function () {
            	CELLO_POPUP.destroyPopup("FisPriceCalSndToBMSByLSPPop");
            },
            destroyCallback : function ( result ) {

            	if ( !result)
            	{
            		return;
            	}

            	if ( $.isEmptyObject(result.sndPaytoId))
        		{
            		return;
        		}

            	var param = {};
            	param.sndPaytoId 	= result.sndPaytoId;
            	param.selectedItem 	= 1;
        		GRD_PRICE_CAL_OBJ_LIST.onBeChkMultiSndToBms(param);
            }
        });

        POPUP.show();
    },
    onSndToBmsByShip : function() {

		var POPUP = CELLO_POPUP.createPopup({
            title : 'Send To BMS by Shipper',
            name : 'FisPriceCalSndToBMSByShipPop', // 팝업고유명
            url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalSndToBMSByShipPop.html', // 팝업에 로드할 파일명
            width : 500,
            height : 180,
            popupArgs : {},
            closeCallback : function () {
            	CELLO_POPUP.destroyPopup("FisPriceCalSndToBMSByShipPop");
            },
            destroyCallback : function ( result ) {

            	if ( !result)
            	{
            		return;
            	}

            	if ( $.isEmptyObject(result.sndBilltoId))
        		{
            		return;
        		}

            	var param = {};
            	param.sndBilltoId 	= result.sndBilltoId;
            	param.selectedItem 	= 1;
        		GRD_PRICE_CAL_OBJ_LIST.onBeChkMultiSndToBms(param);
            }
        });

        POPUP.show();
    },
    onBlPyYn : function(reason) {

    	var $this		 = GRD_PRICE_CAL_OBJ_LIST;
    	var rowIndexes   = $this._grid.jqxGrid("cello_getCheckedRowIndexes");
        if ( rowIndexes == null || rowIndexes.length == 0 )
        {
        	CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
            return;
        }
        var mainInputArr = new Array();
        for(var i = 0; i < rowIndexes.length; ++i)
        {
            var obj = new CreateDataMainInputList(rowIndexes[i]);
            mainInputArr.push(obj);
        }

		var POPUP = CELLO_POPUP.createPopup({
	        title : 'Billto-Payto Exception',
	        name : 'FisPriceCalBlPyYnPop', // 팝업고유명
	        url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalBlPyYnPop.html', // 팝업에 로드할 파일명
	        width : 400,
	        height : 230,
	        popupArgs 		: { 
	        	mainInputArr : mainInputArr,
	        	reason 		 : reason		
	        },
	        closeCallback : function () {
	        	CELLO_POPUP.destroyPopup("FisPriceCalBlPyYnPop");
	        },
	        destroyCallback: function(result){
	        	if(null != result && result.isSuccess)
	        	{
	        		return;
	        		$this.onSearch();
	        	}
	        	if(null != result && result.isCancel)
	        	{
	        		return;
	    		}
	        },
	       // popupArgs : mainInputArr
	    });

	    POPUP.show();
    },

    onMultiEvtExcelTmpltDownload: function() {
        FILE_DOWNLOAD.callDownloadAliasName("FIS.MULTI_PRICE_CAL_EVT_TEMPLATE");
    },

    onMultiEvtExcelUpload: function() {
    	FILE_UPLOAD.openPopup({
            docCtgryAlias	: 'FIS.EXCEL'
            , uploadCnt		: 1
            , callbackFunction		: 'GRD_PRICE_CAL_OBJ_LIST.onMultiEvtExcelUploadCallback'
            , callbackFunctionParam	: {}
            , closePopup		: 'Y'
        });
    },

    onMultiEvtExcelUploadCallback: function(param) {
		var resultList = parent.FILE_UPLOAD_RESULT.jsonList();

        //[, ] 를 붙여주지를 않으면 JSON 배열 형식이 아니라 Object형으로 참조가 불가능하다.
        resultList = "[" + resultList.toString() + "]";
        resultList = $.parseJSON(resultList);

        var forExcelOnlyStr = Cello.getResource({termId:"C00052", args:[ ".xls, .xlsx format" ]}); // {0}에 경우에만 가능합니다.
	    for(var i = 0; i < resultList.length; i++){
	    	var extention = resultList[i].extention;

	    	if(extention == "xls" || extention == "xlsx"){
	    		continue;
	    	}
	    	else if(extention == "csv"){
	    		CelloMessage.alert(forExcelOnlyStr, forExcelOnlyStr, "warning");	
	    		return;
            }
	    	else {
	    		CelloMessage.alert(forExcelOnlyStr, forExcelOnlyStr, "warning");
	    		return;
	    	}
	    }

	    if (resultList.length != 0) {
	    	// gfnExcel내부에서는 url을 -> "/cello/fis/integration/json/" + serviceId 형식으로 만듬.
	    	gfnExcel.onUpload(resultList, "FIS_PRI_01_075", {columnsInfo : GRD_PRICE_CAL_OBJ_LIST.getMultiEvtDataParam()}, GRD_PRICE_CAL_OBJ_LIST.onMultiEvtSuccessExcelUpload, true);
	    }
    },

    onMultiEvtSuccessExcelUpload: function() {
        Cello.trxEnd = true;
        GRD_PRICE_CAL_OBJ_LIST.onSearch();
    },

    getMultiEvtDataParam: function() {
    	var lccExcelColumns = [
            { text: 'Clear Job Cd', datafield: 'clrJobCcd' },
            { text: 'Clear Grouping Code', datafield: 'clrGrpCcd' },
            { text: 'Clear Grouping Id', datafield: 'clrGrpId' },
            { text: 'Bill/Pay Ccd', datafield: 'blpyCcd' },
            { text: 'LCC', datafield: 'lccCd' },
            { text: 'Sub LCC', datafield: 'subLccCd' },
            { text: 'Contract Amount', datafield: 'cntrtAmt' }
        ];
    	return lccExcelColumns;
    }
};

var GRD_AR_PATY = {

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _name		: "GRD_AR_PATY",
    _dataset	: null,
    _datasetName: "fisPriceCalObjArPaty",
    _grid		: null,
    _columns	: null,
    _gridSource	: null,

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function(){
        this._gridSource = {
            datatype: 'dataset',
            datafields: [
                { name: 'clrJobCcd'			, type: 'string' },
                { name: 'clrGrpCcd'			, type: 'string' },
                { name: 'clrGrpId'			, type: 'string' },
                { name: 'arClrPosblYn'		, type: 'string' },
                { name: 'arClrPosblYnNm'	, type: 'string',value : 'arClrPosblYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' }  },
                { name: 'lssId'				, type: 'string' },
                { name: 'blpyCcd'			, type: 'string' },
                { name: 'seqNo'				, type: 'string' },
                { name: 'dataCreSrcCcd'		, type: 'string' },
                { name: 'vtlLaneYn'			, type: 'string' },
                { name: 'billtoTcd'			, type: 'string' },
                { name: 'billtoTcdNm'		, type: 'string', value : 'billtoTcd', values: { source: CommonCode.mdm.cdBilltoTcd, value: 'cd', name: 'cdNm' } },
                { name: 'billtoId'			, type: 'string' },
                { name: 'billtoNm'			, type: 'string' },
                { name: 'billtoBizUnitId'	, type: 'string'},
                { name: 'billtoBizUnitNm'	, type: 'string', value : 'billtoBizUnitId', values: { source: CommonCode.cdShprBizUnitIdAll, value: 'shprBizUnitId', name: 'shprBizUnitNm' } },
                { name: 'arPriceCalNoneYn'	, type: 'string' },
                { name: 'arPriceCalNoneYnNm', type: 'string', value : 'arPriceCalNoneYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                { name: 'depNodeId'			, type: 'string' },
                { name: 'arrNodeId'			, type: 'string' },
                { name: 'laneCd'			, type: 'string' },
                { name: 'orderNo'			, type: 'string' },
                { name: 'orderCcd'			, type: 'string'},
                { name: 'orderCcdNm'		, type: 'string', value : 'orderCcd', values: { source: CommonCode.mdm.cdOrderCcd, value: 'cd', name: 'cdNm' } },
                { name: 'orderPrcssScd'		, type: 'string'},
                { name: 'trnsScd'			, type: 'string'},
                { name: 'itrNo'				, type: 'string'},
                { name: 'dirPrgsYn'			, type: 'string'},
                { name: 'consolNo'			, type: 'string'},
                { name: 'orderDocNo'		, type: 'string'},
                { name: 'hblNo'				, type: 'string'},
                { name: 'depNodeNm'			, type: 'string'},
                { name: 'arrNodeNm'			, type: 'string'},
                { name: 'blId'				, type: 'string'},
                { name: 'laneCcd'			, type: 'string'},
                { name: 'orderDocCcd'		, type: 'string'},
                { name: 'bizTcd'			, type: 'string'}
            ],
            localdata: null,
            setLocaldata: function(data) {
                this.localdata = data;
            }
        };
    },

    /*******************************************************************************
     * 1-2. createGrid : grid 환경설정 및 생성
     *******************************************************************************/
    createGrid : function() {
        //이벤트 핸들러에서 this를 클래스처럼 사용할 때만 proxy 처리
        this.onSearch   	= $.proxy(this.onSearch,    this);
        this.onDelPaty   	= $.proxy(this.onDelPaty,  this);
        this.onExclude      = $.proxy(this.onExclude,   this);
        this.onExcludeCancel= $.proxy(this.onExcludeCancel,     this);
        //Grid Data, Columns setting
        this._makeGridSource();
        this._makeDataset();
        this._makeColumns();

        //Grid Source binding
        this._gridSource.setLocaldata(this._dataset);

        this._grid = $(ENV.ID_GRD_AR_PATY).jqxGrid({
            width: '100%',
            height: gfnFisGrid.getLocalStorageGridHeight(ENV.ID_GRD_AR_PATY, '75'),
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: false,
            enhancedRendering: true,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            selectionmode: 'checkboxextended',
            columns: this._columns,
            source: this._gridSource
        });

        this._grid.jqxGrid("cello_enableRowSelector");
    },
    /*******************************************************************************
     * 2-1. onAddRow : grid 행 추가 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-2. onSave : grid 저장 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-3. onDelRow : grid 행 삭제 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-4. onRefresh : grid 재조회 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-5. onSearch : grid 검색 이벤트 핸들러
     *******************************************************************************/
    onSearch : function(){

        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
        var orderPatyId =  GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue',rowindex,'orderPatyId');

        if ( rowindex < 0 ) {
            return;
        }

        GRD_AR_PATY.onGridClear();
        var mainInput = new CreateDataMainInput();
        mainInput.blpyCcd = "AR";

        GRD_AR_PATY._dataset.requestTransaction({
            data: mainInput,
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_015",
            readtype: AUI.DS_READTYPE.READALL,
            async : true
        });
    },
    onGridClear : function()
    {
        if(GRD_AR_PATY._grid.jqxGrid('getrows').length > 0)
        {
            GRD_AR_PATY._grid.jqxGrid("cello_initGridConfig");
            GRD_AR_PATY._dataset.reset();
        }
        $(ENV.ID_TOTAL1_AR_PATY).text("0");
        $(ENV.ID_TOTAL2_AR_PATY).text("0");
        $(ENV.ID_TOTAL3_AR_PATY).text("0");
    },
    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        this._dataset = AUI.createModule("dataset",
        //Dataset options
        {
            //Dataset ID: 서버 SVO의 접두사를 제외한 변수명과 일치해야 함.
            id: "fisPriceCalObjArPaty",
            localmode : false,
            // 이벤트 등록
            events: [
            {
                ename: AUI.DS_EVENT.LOADCOMPLETE,                   //event name
                efunc: function() {
                    $(ENV.ID_TOTAL2_AR_PATY).text(GRD_AR_PATY._dataset.getRowCount());
                    $(ENV.ID_TOTAL3_AR_PATY).text(GRD_AR_PATY._dataset.getRowCount());
                },
                econtext: this
            },
            {
                //트랜잭션 성공 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_RESPONSE,
                efunc: function(response){
                    if(response.message[0] !=undefined){
                        CelloMessage.slidingAlert(response.message[0]);
                        GRD_AR_PATY.onSearch();
                    }
                }
            },
            {
                //트랜잭션 실패 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_ERROR,
                efunc: function(response){
                    if(response.errormsg != undefined){
                        var type = $.type(response.errormsg);
                        if(type === "string"){
                            CelloMessage.alert('', response.errormsg, 'warning');
                        }else if(type === "array"){
                            var returnStr = "";
                            for(var i = 0 ; i < response.errormsg.length; i++){
                                returnStr = returnStr.concat(response.errormsg[i]);
                                if( i != response.errormsg.length -1 ){
                                    returnStr = returnStr.concat("<br/>");
                                }

                            }
                            CelloMessage.alert('', returnStr, 'warning');
                        }
                    }
                }
            }
            ]
        });
    },
    gridCellPopupEdit : function(rowIndex, datafield)
    {
    	var sBilltoTcd = GRD_AR_PATY._grid.jqxGrid('getcellvalue',rowIndex,'billtoTcd');

        var paramObj = {
                patyId : GRD_AR_PATY._grid.jqxGrid('getcellvalue',rowIndex,'billtoId')
        };

        if("ORDER_PATY" === sBilltoTcd){
            var popup = gfn_popup("MdmPopShprSrchP01", true, false, paramObj, function(result){
                if($.isEmptyObject(result.popResult)){
                    GRD_AR_PATY._grid.jqxGrid('setcellvalue', rowIndex, "billtoId", "");
                    GRD_AR_PATY._grid.jqxGrid('setcellvalue', rowIndex, "billtoBizUnitId", "");
                }else{
                    GRD_AR_PATY._grid.jqxGrid('setcellvalue', rowIndex, "billtoId", result.popResult[0][0]);
                    GRD_AR_PATY._grid.jqxGrid('setcellvalue', rowIndex, "billtoBizUnitId", "");
                }
                CELLO_POPUP.destroyPopup("MdmPopShprSrchP01");
            });
        }else{
            var popup = gfn_popup("MdmPopLssSrchP01", true, false, paramObj, function(result){
                if($.isEmptyObject(result.popResult)){
                    GRD_AR_PATY._grid.jqxGrid('setcellvalue', rowIndex, "billtoId", "");
                    GRD_AR_PATY._grid.jqxGrid('setcellvalue', rowIndex, "billtoBizUnitId", "");
                }else{
                    GRD_AR_PATY._grid.jqxGrid('setcellvalue', rowIndex, "billtoId", result.popResult[0][0]);
                    GRD_AR_PATY._grid.jqxGrid('setcellvalue', rowIndex, "billtoBizUnitId", "");
                }
                CELLO_POPUP.destroyPopup("MdmPopLssSrchP01");
            });
        }

        return false;
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function()
    {
        this._columns = [
            { text: 'Clear Possible Y/N', datafield: 'arClrPosblYn', displayfield : 'arClrPosblYnNm', cellsalign: 'center', metaID: 'CLR_POSBL_YN#1', align: 'center', editable: false, width : 60, pinned: true},
            { text: 'HBL No.', datafield: 'hblNo', cellsalign: 'left', editable: false, metaID: 'HBL_NO#1', align: 'center', editable: false, width : 130 },
            { text: 'Billto Tcd', datafield: 'billtoTcd', displayfield : 'billtoTcdNm', cellsalign: 'left', editable: false, metaID: 'BILLTO_TCD#1', align: 'center', classname: 'essential_grid', width : 80},
            { text: 'Billto ID', datafield: 'billtoId', cellsalign: 'left', metaID: 'BILLTO_ID#1', align: 'center', classname: 'essential_grid',editable: false, width : 60},
            { text: 'Billto Biz Unit ID', datafield: 'billtoBizUnitId', cellsalign: 'left', editable: false, metaID: 'BILLTO_BIZ_UNIT_ID#1', align: 'center', width : 80},
            { text: 'No Pricing', datafield: 'arPriceCalNoneYn', displayfield : 'arPriceCalNoneYnNm', cellsalign: 'center', editable: false, metaID: 'PRICE_CAL_NONE#2', align: 'center', editable: false, width : 60},
            { text: 'From Node ID', datafield: 'depNodeId', cellsalign: 'left', editable: false, metaID: 'DEP_NODE_ID#2', align: 'center', editable: false, width : 80},
            { text: 'From Node NM', datafield: 'depNodeNm', cellsalign: 'left', editable: false, metaID: 'DEP_NODE_NM#2', align: 'center', editable: false},
            { text: 'To Node ID', datafield: 'arrNodeId', cellsalign: 'left', editable: false, metaID: 'ARR_NODE_ID#2', align: 'center', editable: false, width : 80},
            { text: 'To Node Nm', datafield: 'arrNodeNm', cellsalign: 'left', editable: false, metaID: 'ARR_NODE_NM#2', align: 'center', editable: false},
            { text: 'Lane Code', datafield: 'laneCd', cellsalign: 'left', editable: false, metaID: 'LANE_CD#2', align: 'center', editable: false, width : 130},
            { text: 'Order Ccd', datafield: 'orderCcd', displayfield : 'orderCcdNm', cellsalign: 'left', editable: false, metaID: 'ORDER_CCD#1', align: 'center', editable: false, width : 60},
            { text: 'Ord. Doc No.', datafield: 'orderDocNo', cellsalign: 'left', editable: false, metaID: 'ORDER_DOC_NO#2', align: 'center', editable: false, width : 200 },
            { text: 'Order No.', datafield: 'orderNo', cellsalign: 'left', editable: false, metaID: 'ORDER_NO#1', align: 'center', editable: false, width : 150 }
        ];
        window.CC.setGrid(this._columns);

        gfnFisValidation.makeGrdMandatory(this._columns, ["billtoTcd","billtoId", "billtoNm"]);

        var datafieldArrToCompare = ["orderNo", "hblNo"];
        var fnGetCellClass = function(rowIdx, datafield, cellValue) {

            var gridObj = GRD_AR_PATY;
            var orderCcd = gridObj._grid.jqxGrid("getcellvalue", rowIdx, "orderCcd");

            switch ( datafield ) {

	        	case "orderNo" :

	        		if ( orderCcd != "CCO" ) {

	                    return gridObj.getNotEditableCellClass(rowIdx, datafield, cellValue);

	                } else {

	                    return CelloGrid.editedCellRemark(gridObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx));
	                }

	        		break;

	        	case "hblNo" :

	        		if ( orderCcd == "SRO" ) {

	        			return gridObj.getNotEditableCellClass(rowIdx, datafield, cellValue);
	        		}
	        		else {

	        			return CelloGrid.editedCellRemark(gridObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx));
	        		}

	        		break;

	        	default :
	        		break;
	        }
        };

        gfnFisGrid.setLinkClassName(this._columns, datafieldArrToCompare, fnGetCellClass);
    },
    /*******************************************************************************
     * 4-1. custom validator : 사용자 정의 메서드(ex: 유효성 검사, etc)
     *******************************************************************************/
    onAddPatyPopup : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var mainInput = new CreateDataMainInput();
        mainInput.blpyCcd = "AR";

        var POPUP = CELLO_POPUP.createPopup({
            title : 'AR Party',
            name : 'FisPriceCalObjArPatyAddPop', // 팝업고유명
            url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalObjArPatyAddPop.html', // 팝업에 로드할 파일명
            width : 700,
            height : 550,
            closeCallback : function(){
            },
            destroyCallback : function(){
                GRD_AR_PATY.onSearch();
            },
            popupArgs : mainInput
        });

        POPUP.show();
    },
    onDelPaty : function()
    {
        var rowIndexes = GRD_AR_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length ==0)
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        CelloMessage.confirm('', Cello.getResource({termId: "C00005"}), "", function() {

            if ( !arguments[0] ) {

                return;
            }

            var gridObj = GRD_AR_PATY;
        	var delRows = [];
            for ( var i = 0; i < rowIndexes.length; ++i ) {

                var rowindex = rowIndexes[i];
                var rowObj = gridObj._dataset.getRowObject(rowindex);

                delRows.push(rowObj);
            }

            var sendData = {};
            var fullAttrStr = PRICE_COMMON.getDeleteVariableNm(gridObj);
            sendData[fullAttrStr] = delRows;

            GRD_AR_PATY._dataset.requestTransaction({
                //read service url
                url: "/cello/fis/integration/json/FIS_PRI_01_060",
                readtype: AUI.DS_READTYPE.READ_NONE,
                data:sendData,
                async : false
            });
        });
    },
    isCellRenderer : function( row, column, value)
    {
        var dataCreSrcCcd =  GRD_AR_PATY._grid.jqxGrid('getcellvalue',row,'dataCreSrcCcd');

        if(dataCreSrcCcd == "P"){
             return true;
        }else{
             return false;
        }
    },
    getNotEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getNotEditableCellClass.call(GRD_AR_PATY, rowIdx, datafield, cellValue);
    },
    getEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getEditableCellClass.call(GRD_AR_PATY, rowIdx, datafield, cellValue);
    },
    onCellClick : function (event) {
        // event arguments.
        var args = event.args;
        var rowBoundIndex = args.rowindex;
        var dataField = args.datafield;
        var value = args.value;

        if ( dataField == "orderNo" ) {

            fn_searchPopup.orderDetlPop.call(GRD_AR_PATY, value, rowBoundIndex);
        }
    },
    onCellDbClick : function (event) {
    	// event arguments.
        var args = event.args;
        var rowBoundIndex = args.rowindex;
        var dataField = args.datafield;
        var value = args.value;

        var orderCcd =  GRD_AR_PATY._grid.jqxGrid('getcellvalue', rowBoundIndex, 'orderCcd');

        if ( dataField == "hblNo" && orderCcd == "SRO" ) {

        	PRICE_COMMON.addTabHblDtl.call(GRD_AR_PATY, event);
        }
    },
    onReAplyArPaty : function () {

        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var text = " " + Cello.getResource({termId:'RE'}) + " " + Cello.getResource({termId:'APLY'}) + " " + Cello.getResource({termId:'AR_PATY'});
        CelloMessage.confirm("Refresh", Cello.getResource({termId:"C00050", args:[text]}), "", function () {

            if ( !arguments[0] ) {

                return;
            }

            var obj = new CreateDataMainInputList(rowindex);
                obj.blpyCcd         = "AR";

            GRD_AR_PATY._dataset.requestTransaction({
                //read service url
                url: "/cello/fis/integration/json/FIS_PRI_01_055",
                readtype: AUI.DS_READTYPE.READ_NONE,
                data: obj,
                async : false
            });
        });
    }
};

var GRD_AR_LCC = {

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _dataset: null,
    _datasetName: "fisPriceCalArLccList",
    _grid: null,
    _columns: null,
    _columnGroups: null,
    _gridSource: null,
    URL : {
        sndToBms : "/cello/fis/integration/json/FIS_PRI_01_035"
    },

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function(){
            this._gridSource ={
            datatype: 'dataset',
            datafields: [
                { name: 'clrJobCcd', type: 'string' },
                { name: 'clrGrpCcd', type: 'string' },
                { name: 'clrGrpId', type: 'string' },
                { name: 'lssId', type: 'string' },
                { name: 'blpyCcd', type: 'string' },
                { name: 'lccSeqNo', type: 'string' },
                { name: 'bmsTrmtYn', type: 'string' },
                { name: 'bmsTrmtYnNm', type: 'string', value : 'bmsTrmtYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                { name: 'billtoTcd', type: 'string' },
                { name: 'billtoTcdNm', type: 'string', value : 'billtoTcd', values: { source: CommonCode.mdm.cdBilltoTcd, value: 'cd', name: 'cdNm' } },
                { name: 'billtoId', type: 'string' },
                { name: 'billtoBizUnitId', type: 'string' },
                { name: 'billtoBizUnitNm', type: 'string', value : 'billtoBizUnitId', values: { source: CommonCode.cdShprBizUnitIdAll, value: 'shprBizUnitId', name: 'shprBizUnitNm' } },
                { name: 'paytoId', type: 'string' },
                { name: 'refEntyCd', type: 'string' },
                { name: 'refEntyNo', type: 'string' },
                { name: 'lccCd', type: 'string' },
                { name: 'subLccCd', type: 'string' },
                { name: 'lccNm', type: 'string' },
                { name: 'trffFctrNm', type: 'string' },
                { name: 'trffQty', type: 'string' },
                { name: 'cntrtAmt', type: 'number' },
                { name: 'cntrtCurrCd', type: 'string' },
                { name: 'cntrtTaxAmt', type: 'number' },
                { name: 'cntrtWithtaxAmt', type: 'number' },
                { name: 'payAmt', type: 'number' },
                { name: 'payCurrCd', type: 'string' },
                { name: 'payTaxAmt', type: 'number' },
                { name: 'payWithtaxAmt', type: 'number' },
                { name: 'orgnAmt', type: 'number' },
                { name: 'laneCd', type: 'string' },
                { name: 'trffNorCcd', type: 'string' },
                { name: 'trffNorCcdNm', type: 'string', value : 'trffNorCcd', values: { source: CommonCode.mdm.cdTrffNorCcd, value: 'cd', name: 'cdNm' } },
                { name: 'calMthdCd', type: 'string' },
                { name: 'uldCd', type: 'string' },
                { name: 'uldNo', type: 'string' },
                { name: 'payExr', type: 'number' },
                { name: 'payExrAplyDateCd', type: 'string' },
                { name: 'payExrAplyDateCdNm', type: 'string', value : 'payExrAplyDateCd', values: { source: CommonCode.mdm.cdExrAplyDateCd, value: 'cd', name: 'cdNm' } },
                { name: 'payExrAplyDate', type: 'date' },
                { name: 'vatCalCcd', type: 'string' },
                { name: 'vatCalCcdNm', type: 'string', value : 'vatCalCcd', values: { source: CommonCode.mdm.cdVatCalCcd, value: 'cd', name: 'cdNm' } },
                { name: 'taxTcd', type: 'string' },
                { name: 'taxTcdNm', type: 'string', value : 'taxTcdNm' /*, values: { source: CommonCode.mdm.cdTaxTcd, value: 'cd', name: 'cdNm' }*/ },
                { name: 'taxRate', type: 'number' },
                { name: 'withtaxTcd', type: 'string' },
                { name: 'withtaxCd', type: 'string' },
                { name: 'withtaxRate', type: 'number' },
                { name: 'cntrtId', type: 'string' },
                { name: 'trffId', type: 'string' },
                { name: 'lccMdtrSeqId', type: 'string' },
                { name: 'aplyDate', type: 'date' },
                { name: 'ifId', type: 'string' },
                { name: 'ifScd', type: 'string' },
                { name: 'ifScdNm', type: 'string' , value : 'ifScd', values: { source: CommonCode.mdm.cdEdiScd, value: 'cd', name: 'cdNm' } },
                { name: 'langCd', type: 'string' },
                { name: 'svcId', type: 'string' },
                { name: 'svcIdNm', type: 'string', value: 'svcId', values: { source:CommonCode.cdSvcId, value: 'svcId', name: 'svcNm' }},
                { name: 'detlSvcId', type: 'string' },
                { name: 'detlSvcNm', type: 'string', value: 'detlSvcId', values: { source:CommonCode.cdDetlSvcIdAll, value: 'detlSvcId', name: 'detlSvcNm' } },
                { name: 'itrNo', type: 'string' },
                { name: 'hblNo', type: 'string' },
                { name: 'exrRefLspId', type: 'string' },
                { name: 'blpytoId', type: 'string' },
                { name: 'bmsScd', type: 'string' },
                { name: 'bmsScdNm', type: 'string', value : 'bmsScd', values: { source: CommonCode.mdm.cdBmsScd, value: 'cd', name: 'cdNm' } },
                { name: 'noneCutCntrtAmt', type: 'number' },
                { name: 'orderNo', type: 'string' },
                { name: 'unitPrice', type: 'number' },
                { name: 'bizTcd', type: 'string' },
                { name: 'bizTcdNm', type: 'string', value: 'bizTcd', values: { source:CommonCode.mdm.cdBizTcd, value: 'cd', name: 'cdNm' }},
                { name: 'taxDtmntTcd', type: 'string' },
                { name: 'cteNo', type: 'string' },
                { name: 'seriesNo', type: 'string' },
                { name: 'insPersonId', type: 'string' },
                { name: 'lspEvtLccYn', type: 'string' },
                { name: 'mpgYn', type: 'string' },
                { name: 'soffLccCd', type: 'string' },
                { name: 'soffSubLccCd', type: 'string' },
                { name: 'reTrmtYn', type: 'string' },
                { name: 'ifIdCnt', type: 'string' },
                { name: 'ifIdChkYn', type: 'string' },
                { name: 'verifScd', type: 'string' },
                { name: 'lspAmt', type: 'number' },
                { name: 'lspCurrCd', type: 'string' },
                { name: 'arrPlantCd', type: 'string' },
                { name: 'lccInsDtm', type: 'date' },
                { name: 'mpgShprId', type: 'string' },
                { name: 'mpgBizUintId', type: 'string' },
                { name: 'mpgBizTcd', type: 'string' },
                { name: 'mpgBizTcdNm', type: 'string', value: 'mpgBizTcd', values: { source:CommonCode.mdm.cdBizTcd, value: 'cd', name: 'cdNm' }},
                { name: 'mpgPlantCd', type: 'string' },
                { name: 'mpgLspId', type: 'string' },
                { name: 'rem', type: 'string' },
                { name: 'wbsCd', type: 'string' }
            ],
            localdata: null,
            setLocaldata: function(data) {
                this.localdata = data;
            }
        };
    },

    /*******************************************************************************
     * 1-2. createGrid : grid 환경설정 및 생성
     *******************************************************************************/
    createGrid : function() {
        //이벤트 핸들러에서 this를 클래스처럼 사용할 때만 proxy 처리
        this.onSndToBms     	= $.proxy(this.onSndToBms, this);
        this.onSearch       	= $.proxy(this.onSearch, this);
        this.onSave         	= $.proxy(this.onSave, this);
        this.onDelRow       	= $.proxy(this.onDelRow, this);
        this.onCellDoubleClick  = $.proxy(this.onCellDoubleClick, this);

        //Grid Data, Columns setting
        this._makeGridSource();
        this._makeDataset();
        this._makeColumns();

        this._makeColumnGroups();

        gfnFisGrid.addCellEndEditInSrchRenderer(GRD_AR_LCC, GRD_AR_LCC.gridExrRefLspIdEdit);

        //Grid Source binding
        this._gridSource.setLocaldata(this._dataset);

        this._grid = $(ENV.ID_GRD_AR_LCC).jqxGrid({
        	enablePersonalize:true,            // 개인화사용여부
            lswKey: 'fisPriceCal_ar_lcc_list_01', // LocalStorage 저장시 키값
            lswRequestParam : {
                prsnCcd: 'GRID',
                rscId: window.CelloSession.getRscId(),                   //ResourceId : 화면ID
                scrnCmpntId: ENV.ID_GRD_AR_LCC.substring(1),             //화면컴포넌트Id : 그리드 DIV Id
                insPersonId: window.CelloSession.getUserId(),            //등록자ID : UserId
                prsnObjId: window.CelloSession.getUserId(),              //개인화대상ID : 개인-UserId/거점-LssId/조직-OrgId
                prsnObjCcd: 'PRS'                                        //개인화대상구분코드 : 개인-PRS/거점-LSS/조직-ORG
            },
            width: '100%',
            height: gfnFisGrid.getLocalStorageGridHeight(ENV.ID_GRD_AR_LCC, '100'),
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: false,
            enhancedRendering: true,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            selectionmode: 'checkboxextended',
            columns: this._columns,
            columngroups: this._columnGroups,
            source: this._gridSource,
            enhancedRendering: true
        });

        this._grid.jqxGrid("cello_enableRowSelector");
        this._grid.jqxGrid("cello_enableContextMenu", GRD_AR_LCC.contextMenuList);
    },
    /*******************************************************************************
     * 2-1. onAddRow : grid 행 추가 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-2. onSave : grid 저장 이벤트 핸들러
     *******************************************************************************/
    onSave : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check");
            return;
        }
        if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
        {
        	CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
   	 		 return;
        }
        if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
        {
        	 CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
   	 		 return;
        }

		// cello_validateGrid에서 전체 row를 찾고 있어서, Filter 일시 해제
		if(PRICE_CONSTANTS.INGT_YN === 'Y' && GRD_AR_LCC._dataset.getRowCount() !== GRD_AR_LCC._grid.jqxGrid('getdisplayrows').length){
			GRD_AR_LCC._grid.jqxGrid('clearfilters');
		}
		
		if(!GRD_AR_LCC._grid.jqxGrid("cello_validateGrid", CelloGrid.EDIT_TYPE.ALL))
        {
			PRICE_COMMON.onCheckArApLccFilter(GRD_AR_PATY, GRD_AR_LCC);
            CelloMessage.alert(Cello.getResource({termId:"SYS"})+Cello.getResource({termId:"WARN"}), Cello.getResource({termId:"C00014",args:[Cello.getResource({termId:"MDTR_FIELD"})]}), "warning"); // {0}이(가) 유효하지 않습니다.<BR>확인바랍니다.
            return;
        }
        PRICE_COMMON.onCheckArApLccFilter(GRD_AR_PATY, GRD_AR_LCC);

        if(!GRD_AR_LCC._dataset.status(AUI.DS_STATUS.STAT_HASEDIT)){
            CelloMessage.alert("", Cello.getResource({termId:"C00009"}), "check"); // No Content(s) to save.
            return;
        }

        CelloMessage.confirm(Cello.getResource({termId:"SAVE"}), Cello.getResource({termId: "C00003"}), "", function(){
            if(!arguments[0])
            {
                return;
            }
            GRD_AR_LCC._dataset.requestTransaction({
                //read service url
                url: "/cello/fis/integration/json/FIS_PRI_01_033",
                readtype: AUI.DS_READTYPE.READ_NONE,
                data:{},
                async : false
            });
        });
    },
    /*******************************************************************************
     * 2-3. onDelRow : grid 행 삭제 이벤트 핸들러
     *******************************************************************************/
    onDelRow : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 )
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }
        var rowIndexes = GRD_AR_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
        if(rowIndexes == null || rowIndexes.length ==0){
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
        {
       	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
            return;
        }
  	 	if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
        {
  	 		CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
  	 		return;
        }

        // 삭제 Validation
        var gridObj = GRD_AR_LCC;
    	var delRows = [];
        for ( var i = 0; i < rowIndexes.length; i++ ) {

            var rowindex = rowIndexes[i];
            var rowObj   = gridObj._dataset.getRowObject(rowindex);

            if ( rowObj.bmsTrmtYn == "Y" )
            {
                CelloMessage.alert("", Cello.getResource({termId:"C00016", args:[Cello.getResource({termId:"DEL"})]}), "warning"); // Not a subject to {0}.
                return;
            }
            delRows.push(rowObj);
        }

        for(var j = 0; j < delRows.length; j++)
        {
           	var jIfId = delRows[j].ifId;
        	var jIfIdCnt = delRows[j].ifIdCnt;
        	var cntChk = 0;

    	    for(var k = 0; k < delRows.length; k++)
            {
    		   var sIfId = delRows[k].ifId;

    		   if(jIfId == sIfId)
    		   {
    			   cntChk =cntChk+1;
    		   };
            }

        	if(jIfIdCnt == cntChk){
        		delRows[j].ifIdChkYn = "Y";
        	};
        }

        CelloMessage.confirm('', Cello.getResource({termId: "C00005"}), "", function(){

            if ( !arguments[0] ) {

                return;
            }

            var sendData = {};
            var fullAttrStr = PRICE_COMMON.getDeleteVariableNm(gridObj);
            sendData[fullAttrStr] = delRows;

            GRD_AR_LCC._dataset.requestTransaction({
                url  : "/cello/fis/integration/json/FIS_PRI_01_033",
                readtype : AUI.DS_READTYPE.READ_NONE,
                data : sendData,
                async : false
            });
        });
    },
    /*******************************************************************************
     * 2-4. onRefresh : grid 재조회 이벤트 핸들러
     *******************************************************************************/
    onGridClear : function(){
        if(GRD_AR_LCC._grid.jqxGrid('getrows').length > 0)
        {
            GRD_AR_LCC._grid.jqxGrid("cello_initGridConfig");
            GRD_AR_LCC._dataset.reset();
        }

        $(ENV.ID_TOTAL1_AR_LCC).text("0");
        $(ENV.ID_TOTAL2_AR_LCC).text("0");
        $(ENV.ID_TOTAL3_AR_LCC).text("0");
    },

    /*******************************************************************************
     * 2-5. onSearch : grid 검색 이벤트 핸들러
     *******************************************************************************/
    onSearch : function(){
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            return;
        }

        GRD_AR_LCC.onGridClear();
        var mainInput = new CreateDataMainInput();
            mainInput.blpyCcd = "AR";
        GRD_AR_LCC._dataset.requestTransaction({
            data: mainInput,
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_017",
            readtype: AUI.DS_READTYPE.READALL,
            async : true
        });
    },


    /*******************************************************************************
     * 2-6. onSndToBms : grid 인터페이스 이벤트 핸들러
     *******************************************************************************/
    onArSndToBms: function(){

    	var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
        if ( rowindex < 0 ) {
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

     	var msgArr 		  = "";
     	var sArApAmtChkId = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getcellvalue", rowindex, "arApGap");
     	if(sArApAmtChkId != null && sArApAmtChkId !="")
     	{
     		msgArr = msgArr +"Pricing Group Id: "+sArApAmtChkId;
     	}

 	    if(msgArr != null && msgArr != "" )
 	    {
 	    	var msg = "Please check negative margin list.<br>Would you like to ignore warning message?<br>"+msgArr;
 	    	CelloMessage.confirm("", msg, function ( result ) {

 				if ( !result ) {

 					return;
 				}

 				GRD_AR_LCC.onSndToBms();
 			});
 	    }
 	    else
 	    {
 	    	GRD_AR_LCC.onSndToBms();
 	    }
    },

    onSndToBms : function(){

        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
        if ( rowindex < 0 )
        {
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check");
            return;
        }
        if(!APPR_MANAGER.isValidApprScdForSndToBMS(rowindex))
    	{
    		CelloMessage.alert("Info.", "PBO for Accrual must be Approval complete status in Post Billing Order.", "warning");
            return;
    	}
    	if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
        {
   	 		CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
   	 		return;
        }

		if(PRICE_CONSTANTS.INGT_YN === 'Y' && GRD_AR_LCC._grid.jqxGrid('getdisplayrows').length == 0){
			CelloMessage.alert("", Cello.getResource({termId:"M000095"}), CelloMessage.MESSAGE_TYPES.CHECK)
			return;
		}

        var mainInput = new CreateDataMainInput();
        var msgTermId = "M101452";

        var rowIndexes = GRD_AR_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
        if ( rowIndexes == null || rowIndexes.length == 0 )
        {
	        if(PRICE_CONSTANTS.INGT_YN === 'Y' && GRD_AR_LCC._dataset.getRowCount() !== GRD_AR_LCC._grid.jqxGrid('getdisplayrows').length){
				// check data filter
				var displayRowData = GRD_AR_LCC._grid.jqxGrid('getdisplayrows');
				for ( var i = 0; i < displayRowData.length; i++ ) {
					rowIndexes.push(displayRowData[i].dataindex);
				}
				
			} else {
	            msgTermId = "C00008";
			}
        }

        CelloMessage.confirm($(ENV.ID_BTN_PRICE_CAL_BMS_TRMT_AR).text(), Cello.getResource({termId:msgTermId}), "", confirmCallback);
        function confirmCallback ( result ) {
		
            if(!result){
                return;
            }
			
            var rowIndexes = GRD_AR_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");

			if( (rowIndexes == null || rowIndexes.length == 0) && PRICE_CONSTANTS.INGT_YN === 'Y' && GRD_AR_LCC._dataset.getRowCount() !== GRD_AR_LCC._grid.jqxGrid('getdisplayrows').length){
				// check data filter
				var displayRowData = GRD_AR_LCC._grid.jqxGrid('getdisplayrows');
				for ( var i = 0; i < displayRowData.length; i++ ) {
					rowIndexes.push(displayRowData[i].dataindex);
				}
			}
			
            //체크박스로 체크된 경우 : 체크된 LCC 만
            if ( rowIndexes != null && rowIndexes.length != 0 ) {

                var checkedArLccArr = [];

                for ( var i = 0; i < rowIndexes.length; i++ ) {
                    var rowData = GRD_AR_LCC._grid.jqxGrid('getrowdata', rowIndexes[i]);
                    if(rowData.bmsTrmtYn == "Y" )
                    {
                        CelloMessage.alert("", Cello.getResource({termId:gfnContants.termId_5, args:[Cello.getResource({termId:"BMS_TRMT_YN"}) + " is No"]}), "check");
                        return;
                    }
                    //MDM ARAP Mapping 상태 : NULL 인경우 SEND TO BMS 불가능
                    var isChkArApMpgYn = PRICE_COMMON.onCheckArApLccMpgYn(ENV.ID_GRD_AR_LCC, GRD_AR_LCC);
                	if(!isChkArApMpgYn)
                	{
                		CelloMessage.alert("Info.", "Please register AR/AP LCC Mapping in MDM.", "check");
                        return;
                	}
                    checkedArLccArr.push(rowData);
                }
                mainInput.fisPriceCalLccCntrlListVo = checkedArLccArr;
            }
            //체크박스 언체크된 경우 : LCC 전체
            else{
            	var isChkArApMpgYn = PRICE_COMMON.onCheckArApLccMpgYn(ENV.ID_GRD_AR_LCC, GRD_AR_LCC);
            	if(!isChkArApMpgYn)
            	{
            		CelloMessage.alert("Info.", "Please register AR/AP LCC Mapping in MDM.", "check");
                    return;
            	}
            }

            GRD_AR_LCC._dataset.requestTransaction({
            //save service url
                 url	 : GRD_AR_LCC.URL.sndToBms
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data	 : mainInput
                ,async 	 : false
            });
        };
    },



    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        var me = this;
        this._dataset = AUI.createModule("dataset",
        //Dataset options
        {
            //Dataset ID: 서버 SVO의 접두사를 제외한 변수명과 일치해야 함.
            id: "fisPriceCalArLccList",
            localmode : false,
            // 이벤트 등록
            events: [
            {
                ename: AUI.DS_EVENT.LOADCOMPLETE,                   //event name
                efunc: function() {
                    $(ENV.ID_TOTAL2_AR_LCC).text(GRD_AR_LCC._dataset.getRowCount());
                    $(ENV.ID_TOTAL3_AR_LCC).text(GRD_AR_LCC._dataset.getRowCount());
                },
                econtext: this
            },
            {
                //트랜잭션 성공 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_RESPONSE,
                efunc: function(response){
                    if (this.url() == me.URL.sndToBms) {
                        //var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
                        //GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowindex, 'arBmsScd', 'N');
                        //GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('setcellvalue', rowindex, 'arBmsScdNm', 'Unsettled');
                    	 if ( response.errorlist.length == "0" ) {
                    		 CelloMessage.slidingAlert(response.message[0]);
                    	}else {
                            var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                            CelloMessage.alert("", Cello.getResource({termId:"C00060", args:[ Cello.getResource({termId:"CWT"}) ]}), CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);

                        }
                        GRD_AR_LCC.onSearch();
                    } else {
                        if(response.message[0] !=undefined){
                            CelloMessage.slidingAlert(response.message[0]);
                            GRD_AR_LCC.onSearch();
                        }
                    }
                }
            },
            {
                //트랜잭션 실패 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_ERROR,
                efunc: function(response){
                    if(response.errormsg != undefined){
                        var type = $.type(response.errormsg);
                        if(type === "string"){
                            CelloMessage.alert('', response.errormsg, 'warning');
                        }else if(type === "array"){
                            var returnStr = "";
                            for(var i = 0 ; i < response.errormsg.length; i++){
                                returnStr = returnStr.concat(response.errormsg[i]);
                                if( i != response.errormsg.length -1 ){
                                    returnStr = returnStr.concat("<br/>");
                                }

                            }
                            CelloMessage.alert('', returnStr, 'warning');
                        }

                    }
                }
            }
            ]
        });
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function() {
        this._columns = [
            { text: 'BMS Scd', datafield: 'bmsScd', displayfield : 'bmsScdNm', cellsalign: 'left', editable: false, metaID: 'BMS_SCD#1', align: 'center', width: 80, pinned: true,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Billto Tcd', datafield: 'billtoTcd', displayfield : 'billtoTcdNm', cellsalign: 'left', editable: false, metaID: 'BILLTO_TCD#1', align: 'center', width : 100 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Bill-To ID', datafield: 'billtoId', cellsalign: 'left', editable: false, metaID: 'BILLTO_ID#2', align: 'center', width : 100 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Billto Biz Unit ID', datafield: 'billtoBizUnitId', cellsalign: 'left', editable: false, metaID: 'BILLTO_BIZ_UNIT_ID#1', align: 'center', width : 120 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Billto-Payto ID', datafield: 'blpytoId', cellsalign: 'left', editable: false, metaID: 'BLPYTO_ID#2', align: 'center', width : 70 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Ref. Entity', datafield: 'refEntyCd', cellsalign: 'left', editable: false, metaID: 'REF_ENTY_CD#2', align: 'center', width : 70 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Ref. Entity No.', datafield: 'refEntyNo', cellsalign: 'left', editable: false, metaID: 'REF_ENTY_NO#1', align: 'center', width : 130 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'LCC Cd', datafield: 'lccCd', cellsalign: 'left', editable: false, metaID: 'LCC_CD#1', align: 'center', width : 70 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Sub LCC', datafield: 'subLccCd', cellsalign: 'left', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center', width : 70 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'LCC Name', datafield: 'lccNm', cellsalign: 'left', editable: false, metaID: 'LCC_NM#2', align: 'center', width : 150 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Tariff Factor Nm', datafield: 'trffFctrNm', cellsalign: 'left', editable: false, metaID: 'TRFF_FCTR_NM#1', align: 'center', width : 100 ,cellsrenderer : GRD_AR_LCC.setGridToolTip	},
            { text: 'Tariff Qty.', datafield: 'trffQty', cellsalign: 'right' , metaID: 'TRFF_QTY#1', align: 'center', width : 100, columntype: 'numberinput', cellsformat: 'f1',
            	cellbeginedit: this.editValidFunc
        	    ,initeditor: function (row, cellvalue, editor, celltext, cellwidth, cellheight) {
                    editor.jqxNumberInput({max: 100000000000000000000, digits: 15, decimalDigits: 1, min : 0});
                    editor.jqxNumberInput('val', cellvalue);
                }
            },
            { text: 'Unit Price', datafield: 'unitPrice', cellsalign: 'right', metaID: 'UNIT_PRICE#1', align: 'center' , width : 100, columntype: 'numberinput', cellsformat: 'f5', pastable: false,
            	cellbeginedit: this.editValidFunc
            	,initeditor: function (row, cellvalue, editor, celltext, cellwidth, cellheight) {
            		editor.jqxNumberInput({max: 100000000000000000000, min: 0.00000, digits: 15, decimalDigits: 5, min : 0});
            		editor.jqxNumberInput('val', cellvalue);
            	}
            	//,validation : gfnFisValidation.chkGrdPositiveNumber
            },
            { text: 'Amt.', datafield: 'cntrtAmt', cellsalign: 'right', metaID: 'AMT#1', align: 'center', columngroup: 'cntrt01', width : 100,  columntype: 'numberinput', cellsformat: 'f5', pastable: false,
                cellbeginedit: this.editValidFunc
                ,initeditor: function (row, cellvalue, editor, celltext, cellwidth, cellheight) {
                    editor.jqxNumberInput({max: 100000000000000000000, digits: 15, decimalDigits: 5, min : 0});
                    editor.jqxNumberInput('val', cellvalue);
                }
                ,validation: function(cell, value){

                     if(value == null || value == undefined || value == ""){
                         return {result: false, message: Cello.getResource({termId:"MDTR_FIELD"})};
                     }

                     if(value == 0){
                         return {result: false, message: Cello.getResource({termId:"C00044", args:[Cello.getResource({termId:"ZERO"})]})}; // Unable to input {0}.
                     }

                    return true; //성공시
                 }
            },
            { text: 'Curr. Code', datafield: 'cntrtCurrCd', cellsalign: 'left', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'cntrt01', width : 50 },
            { text: 'Tax Amt.', datafield: 'cntrtTaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'TAX_AMT#1', align: 'center', columngroup: 'cntrt01', width : 100 },
            { text: 'Withholding Tax Amt.', datafield: 'cntrtWithtaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'WITHTAX_AMT#1', align: 'center', columngroup: 'cntrt01', width : 100 },
            { text: 'Amt.', datafield: 'payAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'AMT#1', align: 'center', columngroup: 'pay01', width : 100 },
            { text: 'Curr. Code', datafield: 'payCurrCd', cellsalign: 'left', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'pay01', width : 50 },
            { text: 'Tax Amt.', datafield: 'payTaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'TAX_AMT#1', align: 'center', columngroup: 'pay01', width : 100 },
            { text: 'Withholding Tax Amt.', datafield: 'payWithtaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'WITHTAX_AMT#1', align: 'center', columngroup: 'pay01', width : 100 },
            { text: 'Trff Amt', datafield: 'orgnAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'TRFF_AMT#2', align: 'center', width : 100 },
            { text: 'Lane Code', datafield: 'laneCd', cellsalign: 'left', editable: false, metaID: 'LANE_CD#2', align: 'center', width : 130 },
            { text: 'Tariff Gen. CCD', datafield: 'trffNorCcd',displayfield : 'trffNorCcdNm', cellsalign: 'left', editable: false, metaID: 'TRFF_NOR_CCD#2', align: 'center', width : 100 },
            { text: 'Cal. Method Code', datafield: 'calMthdCd', cellsalign: 'left', editable: false, metaID: 'CAL_MTHD_CD#2', align: 'center', width : 80 },
            { text: 'ULD Cd', datafield: 'uldCd', cellsalign: 'left', editable: false, metaID: 'ULD_CD#1', align: 'center', width : 80 },
            { text: 'ULD No.', datafield: 'uldNo', cellsalign: 'left', editable: false, metaID: 'ULD_NO#1', align: 'center', width : 130 },
            { text: 'Pay Exr.', datafield: 'payExr', cellsalign: 'right', cellsformat: 'f5' , editable: false, metaID: 'PAY_EXR#1', align: 'center', width : 100 },
            { text: 'Pay Exr. Apply Date Cd', datafield: 'payExrAplyDateCd', displayfield : 'payExrAplyDateCdNm', cellsalign: 'left', editable: false, metaID: 'PAY_EXR_APLY_DATE_CD#1', align: 'center', width : 100 },
            { text: 'Pay Exr. Apply Date', datafield: 'payExrAplyDate', columntype: 'datetimeinput', editable: true , cellsformat: CelloSession.getDateTimeFormat(), cellsalign: 'center', metaID: 'PAY_EXR_APLY_DATE#1', align: 'center', width : 100, cellbeginedit: this.editValidFunc, cellsrenderer : CelloGrid.renderToLocalTime, geteditorvalue : CelloGrid.convertToServerTime, initeditor : CelloGrid.convertEditorToLocal },
//            { text: 'Pay Exr. Apply Date', datafield: 'payExrAplyDate', columntype: 'datetimeinput', editable: true , cellsformat: CelloSession.getDateTimeFormat(), cellsalign: 'center', metaID: 'PAY_EXR_APLY_DATE#1', align: 'center', width : 100,
//            	              cellbeginedit: this.editValidFunc,
//            	              cellsrenderer : CelloGrid.renderToLocalTime,
//            	              geteditorvalue : CelloGrid.convertToServerTime,
//            	              initeditor : CelloGrid.convertEditorToLocal
//
//
//             },
            { text: 'Vat Calc Ccd', datafield: 'vatCalCcd', displayfield : 'vatCalCcdNm', cellsalign: 'left', editable: false, metaID: 'VAT_CAL_CCD#1', align: 'center', width : 100 },
            { text: 'Tax Tcd', datafield: 'taxTcd', displayfield : 'taxTcdNm', cellsalign: 'left', editable: false, metaID: 'TAX_TCD#1', align: 'center', width : 150},
            { text: 'Tax Rate', datafield: 'taxRate', cellsalign: 'right', cellsformat: 'p' , editable: false, metaID: 'TAX_RATE#1', align: 'center', width : 100 },
            { text: 'Withholding Tax Tcd', datafield: 'withtaxTcd', cellsalign: 'left', editable: false, metaID: 'WITHTAX_TCD#1', align: 'center', width : 100 },
            { text: 'Withholding Tax Cd', datafield: 'withtaxCd', cellsalign: 'left', editable: false, metaID: 'WITHTAX_CD#1', align: 'center', width : 100 },
            { text: 'Withholding Tax Rate', datafield: 'withtaxRate', cellsalign: 'right', cellsformat: 'p' , editable: false, metaID: 'WITHTAX_RATE#1', align: 'center', width : 100 },
            { text: 'Contract ID', datafield: 'cntrtId', cellsalign: 'left', editable: false, metaID: 'CNTRT_ID#1', align: 'center', width : 100 },
            { text: 'Tariff ID', datafield: 'trffId', cellsalign: 'left', editable: false, metaID: 'TRFF_ID#1', align: 'center', width : 100 },
            { text: 'LCC Mandatory Seq. ID', datafield: 'lccMdtrSeqId', cellsalign: 'right', editable: false, metaID: 'LCC_MDTR_SEQ_ID#1', align: 'center', width : 100 },
            { text: 'Apply Date', datafield: 'aplyDate', columntype: 'datetimeinput', cellsalign: 'center', editable: false, metaID: 'APLY_DATE#1', align: 'center', width : 100, cellsformat : CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'BMS Transmit Y/N', datafield: 'bmsTrmtYn', displayfield: 'bmsTrmtYnNm', cellsalign: 'center', editable: false, metaID: 'BMS_TRMT_YN#1', align: 'center' , width: 50},
            { text: 'ITR No.', datafield: 'itrNo', cellsalign: 'left', editable: false, metaID: 'ITR_NO#1', align: 'center', width : 130 },
            { text: 'HBL No.', datafield: 'hblNo', cellsalign: 'left', editable: false, metaID: 'HBL_NO#1', align: 'center', width : 130 },
            { text: 'Exr. Ref. LSP ID', datafield: 'exrRefLspId', cellsalign: 'left', editable: false, metaID: 'EXR_REF_LSP_ID#1', align: 'center', width : 100, cellbeginedit: this.editValidFunc, cellsrenderer: CelloGrid.cellSrchBtnRenderer("GRD_AR_LCC.gridExrRefLspIdEdit", GRD_AR_LCC.editValidFunc) },
            { text: 'I/F ID', datafield: 'ifId', cellsalign: 'left', editable: false, metaID: 'IF_ID#1', align: 'center', width : 250 },
            { text: 'I/F Scd', datafield: 'ifScd', displayfield : 'ifScdNm', cellsalign: 'left', editable: false, metaID: 'IF_SCD#1', align: 'center', width : 70 },
            { text: 'Biz Tcd', datafield: 'bizTcd', displayfield : 'bizTcdNm', cellsalign: 'left', editable: false, metaID: 'BIZ_TCD#1', align: 'center', width : 80 },
            { text: 'Service', datafield: 'svcId', displayfield : 'svcIdNm', cellsalign: 'left', editable: false, metaID: 'SVC#1', align: 'center', width : 100},
            { text: 'D.S.T.', datafield: 'detlSvcId', displayfield : 'detlSvcNm', cellsalign: 'left', editable: false, metaID: 'DETL_SVC_TCD#2', align: 'center', width : 100 },
            { text: 'Tax Determin. Type', datafield: 'taxDtmntTcd', cellsalign: 'left', editable: false, metaID: 'TAX_DTMNT_TCD#1', align: 'center', width : 100 },
            { text: 'CTE No.', datafield: 'cteNo', cellsalign: 'left', editable: false, metaID: 'CTE_NO#1', align: 'center', width : 100 },
            { text: 'Series No.', datafield: 'seriesNo', cellsalign: 'left', editable: false, metaID: 'SERIES_NO#1', align: 'center', width : 100 },
            //Add WBS Cd
            { text: 'WBS Cd', datafield: 'wbsCd', displayfield : 'wbsCd', cellsalign: 'left', editable: false, metaID: 'WBS_CD#1', align: 'center', width : 100 },
            { text: 'Gen. Tariff Person Nm', datafield: 'insPersonId', cellsalign: 'left', editable: false, metaID: 'GEN_TRFF_PERSON_NM#2', align: 'center', width : 100 },
            { text: 'Gen. Tariff Date', datafield: 'lccInsDtm', cellsalign: 'center', editable: false, metaID: 'GEN_TRFF_DATE#1', align: 'center', width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'Soff LCC Cd', datafield: 'soffLccCd', cellsalign: 'left', editable: false, metaID: 'SOFF_LCC_CD#2', align: 'center', width : 70 },
            { text: 'Soff Sub LCC', datafield: 'soffSubLccCd', cellsalign: 'left', editable: false, metaID: 'SOFF_SUB_LCC_CD#2', align: 'center', width : 70 }
        ];

        window.CC.setGrid(this._columns);
        PRICE_COMMON.setGridClassNameForLcc.call(GRD_AR_LCC, this._columns, this.editValidFunc, this.editValidLccFunc );

        var datafieldArrToCompare = ["taxTcd"];
        var fnGetCellClass 		  = function(rowIdx, datafield, cellValue) {
            return CelloGrid.editedCellRemark(GRD_AR_LCC._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx)) + gfnFisGrid.getLinkClassNameStr(datafield, datafieldArrToCompare);     // 수정 불가능한 필드인 경우 (수정 여부만..)
        };
        gfnFisGrid.setLinkClassName(this._columns, datafieldArrToCompare, fnGetCellClass);
    },

    //AR LCC ROW 음영처리
    editValidLccFunc : function(row, datafield) {
    	var rowdata  = GRD_AR_LCC._grid.jqxGrid ('getrowdata', row);
    		if(gfnFisStr.isBlank(rowdata.mpgYn) && rowdata.bmsTrmtYn == 'N')
    	{
    		return "fisColorHex_d5d5d5";
    	}

    	return "";
    },

    editValidFunc : function(row, datafield) {
    	var row 			 = GRD_AR_LCC._grid.jqxGrid('getrowdata',row);
    	
    	var trffNorCcd 		 = row.trffNorCcd;
    	var bmsTrmtYn 	 	 = row.bmsTrmtYn;
    	var calMthdCd  		 = row.calMthdCd;
    	var payExrAplyDateCd = row.payExrAplyDateCd;

    	switch ( datafield ) {

    	case "cntrtAmt" :

    		if ( trffNorCcd == "E" && bmsTrmtYn == "N" ) {
    			return true;
    		}
    		else  if ( calMthdCd == "M003" && bmsTrmtYn == "N" ) {
    			return true;
    		}
    		else  if ( trffNorCcd == "D" && bmsTrmtYn == "N"  ) {
    			return true;
    		}
    		else {
    			return false;
    		}

    		break;

    	case "exrRefLspId" :

    		if ( bmsTrmtYn == "N" ) {
    			return true;
    		}
    		else {
    			return false;
    		}

    		break;

    	case "payExrAplyDate" :

    		if ( payExrAplyDateCd == "99" && bmsTrmtYn == "N" ) {

    			return true;
    		}
    		else {

    			return false;
    		}

    		break;
    	case "trffQty" :
    		if (calMthdCd == "M003" && bmsTrmtYn != "Y" )
    		{
    			return true;
    		}
    		else
    		{
    			return false;
    		}

    		break;
    	case "unitPrice" :
    		if (calMthdCd == "M003" && bmsTrmtYn != "Y" )
    		{
    			return true;
    		}
    		else
    		{
    			return false;
    		}

    		break;
    	default  : break;
    	}
    },
    _makeColumnGroups: function() {
        this._columnGroups = [
            { text: 'Contract', align: 'center', name: 'cntrt01' },
            { text: 'Pay', align: 'center', name: 'pay01' }
        ];

    },
    /*******************************************************************************
     * 4-1. custom validator : 사용자 정의 메서드(ex: 유효성 검사, etc)
     *******************************************************************************/
    onGenTariff: function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 )
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }
        if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
        {
        	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
             return;
        }

        var rowIndexes = GRD_AR_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length ==0)
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AR_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }


        CelloMessage.confirm($(ENV.ID_BTN_PRICE_CAL_GEN_TRFF).text(), Cello.getResource({termId:gfnContants.termId_11}), "", confirmCallback);

        function confirmCallback ( result ) {

            if ( !result ) {
                return;
            }

            var arPatyList = [];

            for(var j = 0; j < rowIndexes.length; ++j)
            {
                var rowindex = rowIndexes[j];
                var rowid = GRD_AR_PATY._grid.jqxGrid("getrowid", rowindex);

                var rowdata = GRD_AR_PATY._dataset.getRowObject(rowid);
                if(rowdata.arClrPosblYn === "N")
                {
                    CelloMessage.alert("", Cello.getResource({termId:"C00095", args:[Cello.getResource({termId:"CLR_POSBL_YN"}), "No"]}) + "<br>" + Cello.getResource({termId:"C00087", args:[Cello.getResource({termId:"PRICE_CAL", index:2})]}), "check"); // When {0} is "{1}". {0} is impossible to proceed.
                    return;
                }

                arPatyList.push(rowdata);
            }

            var mainInput = new CreateDataMainInput();
                mainInput.blpyCcd       = "AR";
                mainInput.trffNorCcd    = "G";

            CelloMessage.showLoading();
            $.requestTransaction({
                data: {
                    mainInputVo : mainInput,
                    selectedArPatyList : arPatyList
                },
                //read service url
                url: "/cello/fis/integration/json/FIS_PRI_01_027",
                success: function(response){
                    if(response.errorcode > -1)
                    {
                    	GRD_AR_LCC.onSearch();
                        CelloMessage.hideLoading();

                    	var isSameBlpytoId = false;
                    	if ( ! $.isEmptyObject(response.rtnVo))
                    	{
                    		isSameBlpytoId = response.rtnVo.isSameBlpytoId;
                    	}

                    	if (isSameBlpytoId)
                		{
                    		CelloMessage.alert('', Cello.getResource({ termId : "DESC-00474" }), 'warning');
                		}
                    	else
                		{
                            CelloMessage.slidingAlert(response.message[0]);
                		}
                    }
                    else
                    {
                        CelloMessage.hideLoading();
                        var type = $.type(response.errormsg);
                        if(type === "string"){
                            CelloMessage.alert('', response.errormsg, 'warning');
                        }else if(type === "array"){
                            var returnStr = "";
                            for(var i = 0 ; i < response.errormsg.length; i++){
                                returnStr = returnStr.concat(response.errormsg[i]);
                                if( i != response.errormsg.length -1 ){
                                    returnStr = returnStr.concat("<br/>");
                                }
                            }
                            CelloMessage.alert('', returnStr, 'warning');
                        }

                        return;
                    }
                },
                fail : function(response){
                    if(response.errormsg != undefined){
                        CelloMessage.alert('', response.errormsg, 'check');
                    }
                },
                async : true
            });
        };
    },

    //AR 후 AP도 Pricing
    onArApGenTariff: function(){
        var rowIndexes = GRD_AR_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length ==0)
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AR_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        var currow = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
        var rowid  = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getrowid", currow);

        if(!APPR_MANAGER.isValidApprScdForPricingAndDel(currow))
        {
        	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
             return;
        }
        if(!APPR_MANAGER.isValidApprScdForCancel(currow))
        {
        	CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
            return;
        }

        var mainInputArr = new Array();

        var rowdata = GRD_PRICE_CAL_OBJ_LIST._dataset.getRowObject(rowid);
        if(rowdata.arScd != "YNP"){
        	var objAr = new CreateDataMainInputList(currow);
        	objAr.blpyCcd         = "AR";
        	objAr.trffNorCcd      = "G";
        	mainInputArr.push(objAr);
        }
        if(rowdata.apScd != "YNP"){
        	var objAp = new CreateDataMainInputList(currow);
        	objAp.blpyCcd         = "AP";
        	objAp.trffNorCcd      = "G";
        	mainInputArr.push(objAp);
        }

        // GRD_PRICE_CAL_OBJ_LIST.doMultiFunc 함께 사용하기 위해 Array로 넣어준다.
        var mainInputArrTotal = new Array();
        mainInputArrTotal.push({fisPriceCalMainInputSvoList : mainInputArr});

        CelloMessage.confirm(Cello.getResource({termId:"PRICE_CAL_GEN_TRFF" , index:2}), Cello.getResource({termId: "C00055"}), "", confirmCallback); // Do you want to proceed?

        function confirmCallback(result){
        	if(!result){
        		return;
        	}
        	GRD_PRICE_CAL_OBJ_LIST.doMultiFunc(mainInputArrTotal, GRD_PRICE_CAL_OBJ_LIST.URL.multiPricing);
        };
    },

    onCellDoubleClick: function(event){
        var column = event.args.column;
        var row = event.args.rowindex;
        var popArgs = {
            clrJobCcd : GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("clrJobCcd"),
            clrGrpCcd : GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("clrGrpCcd"),
            clrGrpId  : GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("clrGrpId"),
            lssId     : GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("lssId"),
            lccSeqNo  : this._grid.jqxGrid('getcellvalue', row, 'lccSeqNo'),
            blpyCcd   : "AR"
        };

        if( column.datafield === "taxTcd")
        {
            var POPUP = CELLO_POPUP.createPopup({
                title : 'LCC Tax',
                name : 'FisPriceCalLccTaxPop', // 팝업고유명
                url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalLccTaxPop.html', // 팝업에 로드할 파일명
                width : 850,
                height : 380,
                closeCallback : function(result) {
                    CELLO_POPUP.destroyPopup("FisPriceCalLccTaxPop");
                },
                destroyCallback : function(result){
                    if ( result != null && result != "" ) {
                        if ( result.saveYn == "Y" ) {
                            fn_selectDetlForTabIndex();
                        }
                    }
                },
                popupArgs : popArgs
            });
            POPUP.show();
        }
    },
    getNotEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getNotEditableCellClass.call(GRD_AR_LCC, rowIdx, datafield, cellValue);
    },
    getEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getEditableCellClass.call(GRD_AR_LCC, rowIdx, datafield, cellValue);
    },
    gridExrRefLspIdEdit : function (row, datafield, flag, newvalue ) {

        flag = typeof flag !=='undefined' ? flag : true;

        if ( !flag ) {

          gfnLoading.showLoading();
          var value = newvalue;
        }
        else {

          var value = GRD_AR_LCC._grid.jqxGrid('getcellvalue', row, datafield);
        }

        gfn_popup("MdmPopLspSrchP01", flag, false, {patyId : value}, function(result) {

            if (!$.isEmptyObject(result.popResult)) {
                GRD_AR_LCC._grid.jqxGrid('setcellvalue', row, datafield, result.popResult[0][0]);
            } else {
                GRD_AR_LCC._grid.jqxGrid('setcellvalue', row, datafield, "");
            }

            if ( !flag ) {

                GRD_AR_LCC._grid.jqxGrid('setcolumnproperty', datafield, 'editable', false);
                gfnLoading.hideLoading();
            }

            CELLO_POPUP.destroyPopup("MdmPopLspSrchP01");
        });
    },
    contextMenuList : [{
        id: "GRD_AR_LCC",
        text: "Clear Cell",
        handler: function(cell) {
            GRD_AR_LCC._grid.jqxGrid("setcellvalue", cell.row, cell.column, "");
           if(cell.column === 'unitPrice'){
           	 GRD_AR_LCC._grid.jqxGrid("setcellvalue", cell.row, 'unitPrice', 0.00000);
           }
        },
        disable: function(cell) {
        	var enableColumnArrTrffQty = ["trffQty"];
        	var enableColumnTrffQty = $.inArray(cell.column,enableColumnArrTrffQty );
        	var enableColumnArrUnitPrice = ["unitPrice"];
        	var enableColumnUnitPrice = $.inArray(cell.column,enableColumnArrUnitPrice );
        	var enableColumnArrCntrtAmt = ["cntrtAmt"];
        	var enableColumnCntrtAmt = $.inArray(cell.column,enableColumnArrCntrtAmt );
        	var enableColumnArrExrRefLspId = ["exrRefLspId"];
        	var enableColumnExrRefLspId = $.inArray(cell.column,enableColumnArrExrRefLspId );
        	var valid = GRD_AR_LCC.editValidFunc( cell.row,cell.column );

        	if(!valid || (enableColumnTrffQty && enableColumnUnitPrice && enableColumnCntrtAmt && enableColumnExrRefLspId) ){
        		return true;
        	}
        	else {
        		return false;
        	}
        },
        disableColumnTypes: ["datetimeinput", "dropdownlist"]
    }],
    setArContractPaySum : function () {

        var rowIndexes = GRD_AR_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( rowIndexes == null || rowIndexes.length == 0 ){

            $(ENV.ID_IPT_AR_CONTRACT_PAY_SUM).text('');
        }
        else {

            var cntrtAmtSum    = PRICE_COMMON.formattedSum.call(GRD_AR_LCC, 'f2', rowIndexes, 'cntrtAmt');
            var cntrtTaxAmtSum = PRICE_COMMON.formattedSum.call(GRD_AR_LCC, 'f2', rowIndexes, 'cntrtTaxAmt');
            var payAmtSum      = PRICE_COMMON.formattedSum.call(GRD_AR_LCC, 'f2', rowIndexes, 'payAmt');
            var payTaxAmtSum   = PRICE_COMMON.formattedSum.call(GRD_AR_LCC, 'f2', rowIndexes, 'payTaxAmt');

            var cntrtTerm = Cello.getResource({termId:"CNTRT", index:1}) + ' ';
            var payTerm = Cello.getResource({termId:"PAY", index:1}) + ' ';

            var amtTerm = Cello.getResource({termId:"AMT", index:1}) + ' : ';
            var taxAmtTerm = Cello.getResource({termId:"TAX_AMT", index:1}) + ' : ';

            $(ENV.ID_IPT_AR_CONTRACT_PAY_SUM).text(cntrtTerm + amtTerm + cntrtAmtSum + ', ' + cntrtTerm + taxAmtTerm + cntrtTaxAmtSum + ', ' + payTerm + amtTerm + payAmtSum + ', ' + payTerm + taxAmtTerm + payTaxAmtSum);
        }
    },
    setGridToolTip : function(row, columnfield, value, defaulthtml, columnproperties) {
    	var rowdata   = GRD_AR_LCC._grid.jqxGrid('getrowdata', row);   
    	var mpgShprId     = rowdata.mpgShprId ;
    	var mpgBizUintId  = rowdata.mpgBizUintId;
    	var mpgBizTcdNm = rowdata.mpgBizTcdNm;
    	var mpgPlantCd = rowdata.mpgPlantCd;
    	var mpgLspId = rowdata.mpgLspId;
    	  
        var msg = "<LCC Mapping Factor>"+"\n" 
        	            + "Shpr ID : " +mpgShprId+ "\n" 
                        + "Biz Unit ID : "+mpgBizUintId+ "\n"
                        + "Biz Tcd : " +mpgBizTcdNm+ "\n"
                        + "Plant Cd : "+mpgPlantCd+ "\n"
                        + "LSP ID : " + mpgLspId+ "\n";
        
 
//        if(gfnFisStr.isBlank(rowdata.mpgYn)){
        	return '<div style="overflow: hidden; text-overflow: ellipsis; padding-bottom: 2px; text-align: left; margin-right: 2px; margin-left: 4px; margin-top: 4.5px;" title="'+msg+'">'+value+'</div>';
//        }
        
//        return defaulthtml;
	 },
    onLccAplyPop : function () {

    	PRICE_COMMON.onLccAplyPop.call(GRD_AR_LCC, GRD_AR_LCC.editValidFunc, ["payExrAplyDate"]);
    }
};

var GRD_AP_PATY = {

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _name : "GRD_AP_PATY",
    _dataset: null,
    _datasetName: "fisPriceCalObjApPaty",
    _grid: null,
    _columns: null,
    _gridSource: null,

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function(){
        this._gridSource = {
            datatype: 'dataset',
            datafields: [
                { name: 'clrJobCcd', type: 'string' },
                { name: 'clrGrpCcd', type: 'string' },
                { name: 'clrGrpId', type: 'string' },
                { name: 'apClrPosblYn', type: 'string' },
                { name: 'apClrPosblYnNm', type: 'string',value : 'apClrPosblYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' }  },
                { name: 'lssId', type: 'string' },
                { name: 'blpyCcd', type: 'string' },
                { name: 'seqNo', type: 'string' },
                { name: 'dataCreSrcCcd', type: 'string' },
                { name: 'vtlLaneYn', type: 'string' },
                { name: 'addCustYn', type: 'string' },
                { name: 'paytoId', type: 'string' },
                { name: 'paytoNm', type: 'string' },
                { name: 'apPriceCalNoneYn', type: 'string' },
                { name: 'apPriceCalNoneYnNm', type: 'string', value : 'apPriceCalNoneYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                { name: 'depNodeId', type: 'string' },
                { name: 'arrNodeId', type: 'string' },
                { name: 'laneCd', type: 'string' },
                { name: 'orderNo', type: 'string' },
                { name: 'orderCcd', type: 'string'},
                { name: 'orderCcdNm', type: 'string', value : 'orderCcd', values: { source: CommonCode.mdm.cdOrderCcd, value: 'cd', name: 'cdNm' } },
                { name: 'orderPrcssScd', type: 'string'},
                { name: 'trnsScd', type: 'string'},
                { name: 'itrNo', type: 'string'},
                { name: 'dirPrgsYn', type: 'string'},
                { name: 'consolNo', type: 'string'},
                { name: 'orderDocNo', type: 'string'},
                { name: 'hblNo', type: 'string'},
                { name: 'depNodeNm', type: 'string'},
                { name: 'arrNodeNm', type: 'string'},
                { name: 'blId', type: 'string'},
                { name: 'laneCcd', type: 'string'},
                { name: 'daFile', type: 'string' },
            ],
            localdata: null,
            setLocaldata: function(data) {
                this.localdata = data;
            }
        };
    },

    /*******************************************************************************
     * 1-2. createGrid : grid 환경설정 및 생성
     *******************************************************************************/
    createGrid : function() {
        //이벤트 핸들러에서 this를 클래스처럼 사용할 때만 proxy 처리
        this.onDelPaty  = $.proxy(this.onDelPaty,   this);
        this.onSearch   = $.proxy(this.onSearch,    this);
        this.onExclude  = $.proxy(this.onExclude,   this);
        this.onExcludeCancel    = $.proxy(this.onExcludeCancel,     this);
        //Grid Data, Columns setting
        this._makeGridSource();
        this._makeDataset();
        this._makeColumns();


        //Grid Source binding
        this._gridSource.setLocaldata(this._dataset);

        this._grid = $(ENV.ID_GRD_AP_PATY).jqxGrid({
            width: '100%',
            height: gfnFisGrid.getLocalStorageGridHeight(ENV.ID_GRD_AP_PATY, '75'),
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: false,
            enhancedRendering: true,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            selectionmode: 'checkboxextended',
            columns: this._columns,
            source: this._gridSource
        });

        this._grid.jqxGrid("cello_enableRowSelector");
    },
    /*******************************************************************************
     * 2-1. onAddRow : grid 행 추가 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-2. onSave : grid 저장 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-3. onDelRow : grid 행 삭제 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-4. onRefresh : grid 재조회 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-5. onSearch : grid 검색 이벤트 핸들러
     *******************************************************************************/
    onSearch : function(){
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
        var orderPatyId =  GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('getcellvalue',rowindex,'orderPatyId');

        if ( rowindex < 0 ) {
            return;
        }
        GRD_AP_PATY.onGridClear();
        var mainInput = new CreateDataMainInput();
        mainInput.blpyCcd = "AP";

        GRD_AP_PATY._dataset.requestTransaction({
            data: mainInput,
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_020",
            readtype: AUI.DS_READTYPE.READALL,
            async : true
        });
    },
    onGridClear : function()
    {
        if(GRD_AP_PATY._grid.jqxGrid('getrows').length > 0)
        {
            GRD_AP_PATY._grid.jqxGrid("cello_initGridConfig");
            GRD_AP_PATY._dataset.reset();
        }

        $(ENV.ID_TOTAL1_AP_PATY).text("0");
        $(ENV.ID_TOTAL2_AP_PATY).text("0");
        $(ENV.ID_TOTAL3_AP_PATY).text("0");
    },
    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        this._dataset = AUI.createModule("dataset",
        //Dataset options
        {
            //Dataset ID: 서버 SVO의 접두사를 제외한 변수명과 일치해야 함.
            id: "fisPriceCalObjApPaty",
            localmode : false,
            // 이벤트 등록
            events:
            [
            {
                ename: AUI.DS_EVENT.LOADCOMPLETE,                   //event name
                efunc: function() {
                    $(ENV.ID_TOTAL2_AP_PATY).text(GRD_AP_PATY._dataset.getRowCount());
                    $(ENV.ID_TOTAL3_AP_PATY).text(GRD_AP_PATY._dataset.getRowCount());
                },
                econtext: this
            },
            {
                //트랜잭션 성공 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_RESPONSE,
                efunc: function(response){
                    if(response.message[0] !=undefined){
                        CelloMessage.slidingAlert(response.message[0]);
                        GRD_AP_PATY.onSearch();
                    }
                }
            },
            {
                //트랜잭션 실패 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_ERROR,
                efunc: function(response){
                    if(response.errormsg != undefined){
                        var type = $.type(response.errormsg);
                        if(type === "string"){
                            CelloMessage.alert('', response.errormsg, 'warning');
                        }else if(type === "array"){
                            var returnStr = "";
                            for(var i = 0 ; i < response.errormsg.length; i++){
                                returnStr = returnStr.concat(response.errormsg[i]);
                                if( i != response.errormsg.length -1 ){
                                    returnStr = returnStr.concat("<br/>");
                                }
                            }
                            CelloMessage.alert('', returnStr, 'warning');
                        }
                    }
                }
            }
            ]
        });
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function() {
        this._columns = [
            { text: 'Clear Possible Y/N', datafield: 'apClrPosblYn', displayfield : 'apClrPosblYnNm', cellsalign: 'center', editable: false, metaID: 'CLR_POSBL_YN#1', align: 'center', width : 60, pinned: true},
            { text: 'HBL No.', datafield: 'hblNo', cellsalign: 'left', editable: false, metaID: 'HBL_NO#1', align: 'center', editable: false, width : 130 },
            { text: 'File', datafield: 'daFile', cellsalign: 'center', editable: false, metaID: 'FILE#1', align: 'center', width : 35, cellclassname: GRD_AP_PATY.getNotEditableCellClass,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.file();
                }
            },
            { text: 'Payto ID', datafield: 'paytoId', cellsalign: 'left', editable: false, metaID: 'PAYTO_ID#1', align: 'center', classname: 'essential_grid', width : 80},
            { text: 'Payto Name', datafield: 'paytoNm', cellsalign: 'left', editable: false, metaID: 'PAYTO_NM#1', align: 'center', classname: 'essential_grid', width : 100},
            { text: 'No Pricing', datafield: 'apPriceCalNoneYn', displayfield : 'apPriceCalNoneYnNm', cellsalign: 'center', editable: false, metaID: 'PRICE_CAL_NONE#2', align: 'center', width : 60 },
            { text: 'From Node ID', datafield: 'depNodeId', cellsalign: 'left', editable: false, metaID: 'DEP_NODE_ID#2', align: 'center', editable: false, width : 80},
            { text: 'From Node NM', datafield: 'depNodeNm', cellsalign: 'left', editable: false, metaID: 'DEP_NODE_NM#2', align: 'center', editable: false},
            { text: 'To Node ID', datafield: 'arrNodeId', cellsalign: 'left', editable: false, metaID: 'ARR_NODE_ID#2', align: 'center', editable: false, width : 80},
            { text: 'To Node NM', datafield: 'arrNodeNm', cellsalign: 'left', editable: false, metaID: 'ARR_NODE_NM#2', align: 'center', editable: false},
            { text: 'Lane Code', datafield: 'laneCd', cellsalign: 'left', editable: false, metaID: 'LANE_CD#2', align: 'center', width : 130 },
            { text: 'Order Ccd', datafield: 'orderCcd', displayfield : 'orderCcdNm', cellsalign: 'left', editable: false, metaID: 'ORDER_CCD#1', align: 'center', width : 60 },
            { text: 'Ord. Doc No.', datafield: 'orderDocNo', cellsalign: 'left', editable: false, metaID: 'ORDER_DOC_NO#2', align: 'center', editable: false, width : 200 },
            { text: 'Order No.', datafield: 'orderNo', cellsalign: 'left', editable: false, metaID: 'ORDER_NO#1', align: 'center', width : 150 }
        ];

        window.CC.setGrid(this._columns);

        gfnFisValidation.makeGrdMandatory(this._columns, ["paytoId"]);

        var datafieldArrToCompare = ["orderNo", "hblNo"];
        var fnGetCellClass = function(rowIdx, datafield, cellValue) {

            var gridObj = GRD_AP_PATY;
            var orderCcd = gridObj._grid.jqxGrid("getcellvalue", rowIdx, "orderCcd");

            switch ( datafield ) {

	        	case "orderNo" :

	        		if ( orderCcd != "CCO" ) {

	                    return gridObj.getNotEditableCellClass(rowIdx, datafield, cellValue);

	                } else {

	                    return CelloGrid.editedCellRemark(gridObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx));
	                }

	        		break;

	        	case "hblNo" :

	        		if ( orderCcd == "SRO" ) {

	        			return gridObj.getNotEditableCellClass(rowIdx, datafield, cellValue);
	        		}
	        		else {

	        			return CelloGrid.editedCellRemark(gridObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx));
	        		}

	        		break;

	        	default :
	        		break;
	        }
        };

        gfnFisGrid.setLinkClassName(this._columns, datafieldArrToCompare, fnGetCellClass);
    },
    /*******************************************************************************
     * 4-1. custom validator : 사용자 정의 메서드(ex: 유효성 검사, etc)
     *******************************************************************************/
    onAddPatyPopup : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var mainInput = new CreateDataMainInput();
        mainInput.blpyCcd = "AP";

        var POPUP = CELLO_POPUP.createPopup({
            title : 'AP Party',
            name : 'FisPriceCalObjApPatyAddPop', // 팝업고유명
            url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalObjApPatyAddPop.html', // 팝업에 로드할 파일명
            width : 700,
            height : 550,
            closeCallback : function(){
            },
            destroyCallback : function(){
                GRD_AP_PATY.onSearch();
            },
            popupArgs : mainInput
        });
        POPUP.show();
    },

    onDelPaty : function()
    {
        var rowIndexes = GRD_AP_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");
        if(rowIndexes == null || rowIndexes.length ==0){
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        CelloMessage.confirm('', Cello.getResource({termId: "C00005"}), "", function() {

            if ( !arguments[0] ) {

                return;
            }

            var gridObj = GRD_AP_PATY;
        	var delRows = [];
            for ( var i = 0; i < rowIndexes.length; ++i ) {

                var rowindex = rowIndexes[i];
                var rowObj = gridObj._dataset.getRowObject(rowindex);

                delRows.push(rowObj);
            }

            var sendData = {};
            var fullAttrStr = PRICE_COMMON.getDeleteVariableNm(gridObj);
            sendData[fullAttrStr] = delRows;

            GRD_AP_PATY._dataset.requestTransaction({
                //read service url
                url: "/cello/fis/integration/json/FIS_PRI_01_060",
                readtype: AUI.DS_READTYPE.READ_NONE,
                data:sendData,
                async : false
            });
        });
    },
    gridCellPopupEdit : function(rowIndex, colIndex)
    {
        var paramObj = {
            patyId :GRD_AP_PATY._grid.jqxGrid('getcellvalue',rowIndex,'paytoId')
        };
        var popup = gfn_popup("MdmPopShprLssLspSrchP01", true, false, paramObj, function(result){
            if($.isEmptyObject(result.popResult)){
                GRD_AP_PATY._grid.jqxGrid('setcellvalue', rowIndex, "paytoId", "");
            }else{
                GRD_AP_PATY._grid.jqxGrid('setcellvalue', rowIndex, "paytoId", result.popResult[0][0]);
            }
            CELLO_POPUP.destroyPopup("MdmPopShprLssLspSrchP01");
        });
        return false;
    },
    getNotEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getNotEditableCellClass.call(GRD_AP_PATY, rowIdx, datafield, cellValue);
    },
    getEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getEditableCellClass.call(GRD_AP_PATY, rowIdx, datafield, cellValue);
    },
    onCellClick : function (event) {
        // event arguments.
        var args = event.args;
        var rowBoundIndex = args.rowindex;
        var dataField = args.datafield;
        var value = args.value;

        if ( dataField == "orderNo" ) {

            fn_searchPopup.orderDetlPop.call(GRD_AP_PATY, value, rowBoundIndex);
        }
    },
    onCellDbClick : function (event) {
    	// event arguments.
        var args = event.args;
        var rowBoundIndex = args.rowindex;
        var dataField = args.datafield;
        var value = args.value;

        var orderCcd =  GRD_AP_PATY._grid.jqxGrid('getcellvalue', rowBoundIndex, 'orderCcd');


        if ( dataField == "hblNo" && orderCcd == "SRO" ) {

        	PRICE_COMMON.addTabHblDtl.call(GRD_AP_PATY, event);
        }

        if(dataField == "daFile"){
             var rowid     	 = GRD_AP_PATY._grid.jqxGrid("getrowid", rowBoundIndex);
             var rowdata     = GRD_AP_PATY._dataset.getRowObject(rowid);
             var orderPatyId = GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("orderPatyId");

             DA_UPDOWN_POP.openPopup({
                    daUseYN   : 'Y',
                    sysCd     : 'FIS',
                    basicKeys : JSON.stringify({
                       "LSS_ID" 	  : rowdata.lssId
                      ,"HBL_NO" 	  : rowdata.hblNo
                      ,"LSP_ID" 	  : rowdata.paytoId
                      ,"AREA_SVR_CCD" : gfnFisUtil.getAreaSvrCcdForDA(orderPatyId)
                    }),
                    callback : function(){
                    },
             });
        }
    },

    onReAplyApPaty : function () {

        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var text = " " + Cello.getResource({termId:'RE'}) + " " + Cello.getResource({termId:'APLY'}) + " " + Cello.getResource({termId:'AP_PATY'});
        CelloMessage.confirm("Refresh", Cello.getResource({termId:"C00050", args:[text]}), "", function () {

            if ( !arguments[0] ) {

                return;
            }

            var obj = new CreateDataMainInputList(rowindex);
                obj.blpyCcd         = "AP";

            GRD_AP_PATY._dataset.requestTransaction({
                //read service url
                url: "/cello/fis/integration/json/FIS_PRI_01_055",
                readtype: AUI.DS_READTYPE.READ_NONE,
                data: obj,
                async : false
            });
        });
    }
};

var GRD_AP_LCC = {

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _dataset: null,
    _datasetName: "fisPriceCalApLccList",
    _grid: null,
    _columns: null,
    _columnGroups: null,
    _gridSource: null,
    URL : {
        sndToBms : "/cello/fis/integration/json/FIS_PRI_01_036"
    },

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function(){
        this._gridSource = {
            datatype: 'dataset',
            datafields: [
                { name: 'clrJobCcd', type: 'string' },
                { name: 'clrGrpCcd', type: 'string' },
                { name: 'clrGrpId', type: 'string' },
                { name: 'lssId', type: 'string' },
                { name: 'blpyCcd', type: 'string' },
                { name: 'lccSeqNo', type: 'string' },
                { name: 'bmsTrmtYn', type: 'string' },
                { name: 'bmsTrmtYnNm', type: 'string', value : 'bmsTrmtYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                { name: 'billtoTcd', type: 'string' },
                { name: 'billtoTcdNm', type: 'string', value : 'billtoTcd', values: { source: CommonCode.mdm.cdBilltoTcd, value: 'cd', name: 'cdNm' } },
                { name: 'billtoId', type: 'string' },
                { name: 'billtoBizUnitId', type: 'string' },
                { name: 'billtoBizUnitNm', type: 'string', value : 'billtoBizUnitId', values: { source: CommonCode.cdShprBizUnitIdAll, value: 'shprBizUnitId', name: 'shprBizUnitNm' } },
                { name: 'paytoId', type: 'string' },
                { name: 'refEntyCd', type: 'string' },
                { name: 'refEntyNo', type: 'string' },
                { name: 'lccCd', type: 'string' },
                { name: 'subLccCd', type: 'string' },
                { name: 'lccNm', type: 'string' },
                { name: 'trffFctrNm', type: 'string' },
                { name: 'trffQty', type: 'string' },
                { name: 'cntrtAmt', type: 'number' },
                { name: 'cntrtCurrCd', type: 'string' },
                { name: 'cntrtTaxAmt', type: 'number' },
                { name: 'cntrtWithtaxAmt', type: 'number' },
                { name: 'payAmt', type: 'number' },
                { name: 'payCurrCd', type: 'string' },
                { name: 'payTaxAmt', type: 'number' },
                { name: 'payWithtaxAmt', type: 'number' },
                { name: 'orgnAmt', type: 'number' },
                { name: 'laneCd', type: 'string' },
                { name: 'trffNorCcd', type: 'string' },
                { name: 'trffNorCcdNm', type: 'string', value : 'trffNorCcd', values: { source: CommonCode.mdm.cdTrffNorCcd, value: 'cd', name: 'cdNm' } },
                { name: 'calMthdCd', type: 'string' },
                { name: 'uldCd', type: 'string' },
                { name: 'uldNo', type: 'string' },
                { name: 'payExr', type: 'number' },
                { name: 'payExrAplyDateCd', type: 'string' },
                { name: 'payExrAplyDateCdNm', type: 'string', value : 'payExrAplyDateCd', values: { source: CommonCode.mdm.cdExrAplyDateCd, value: 'cd', name: 'cdNm' } },
                { name: 'payExrAplyDate', type: 'date' },
                { name: 'vatCalCcd', type: 'string' },
                { name: 'vatCalCcdNm', type: 'string', value : 'vatCalCcd', values: { source: CommonCode.mdm.cdVatCalCcd, value: 'cd', name: 'cdNm' } },
                { name: 'taxTcd', type: 'string' },
                { name: 'taxTcdNm', type: 'string', value : 'taxTcd', values: { source: CommonCode.mdm.cdTaxTcd, value: 'cd', name: 'cdNm' } },
                { name: 'taxRate', type: 'number' },
                { name: 'withtaxTcd', type: 'string' },
                { name: 'withtaxCd', type: 'string' },
                { name: 'withtaxRate', type: 'number' },
                { name: 'cntrtId', type: 'string' },
                { name: 'trffId', type: 'string' },
                { name: 'lccMdtrSeqId', type: 'string' },
                { name: 'aplyDate', type: 'date' },
                { name: 'ifId', type: 'string' },
                { name: 'ifScd', type: 'string' },
                { name: 'ifScdNm', type: 'string' , value : 'ifScd', values: { source: CommonCode.mdm.cdEdiScd, value: 'cd', name: 'cdNm' } },
                { name: 'langCd', type: 'string' },
                { name: 'svcId', type: 'string' },
                { name: 'svcIdNm', type: 'string', value: 'svcId', values: { source:CommonCode.cdSvcId, value: 'svcId', name: 'svcNm' }},
                { name: 'detlSvcId', type: 'string' },
                { name: 'detlSvcNm', type: 'string', value: 'detlSvcId', values: { source:CommonCode.cdDetlSvcIdAll, value: 'detlSvcId', name: 'detlSvcNm' } },
                { name: 'itrNo', type: 'string' },
                { name: 'hblNo', type: 'string' },
                { name: 'exrRefLspId', type: 'string' },
                { name: 'blpytoId', type: 'string' },
                { name: 'bmsScd', type: 'string' },
                { name: 'bmsScdNm', type: 'string', value : 'bmsScd', values: { source: CommonCode.mdm.cdBmsScd, value: 'cd', name: 'cdNm' } },
                { name: 'noneCutCntrtAmt', type: 'number' },
                { name: 'orderNo', type: 'string' },
                { name: 'unitPrice', type: 'number' },
                { name: 'bizTcd', type: 'string' },
                { name: 'bizTcdNm', type: 'string', value: 'bizTcd', values: { source:CommonCode.mdm.cdBizTcd, value: 'cd', name: 'cdNm' }},
                { name: 'taxDtmntTcd', type: 'string' },
                { name: 'cteNo', type: 'string' },
                { name: 'seriesNo', type: 'string' },
                { name: 'insPersonId', type: 'string' },
                { name: 'lspEvtLccYn', type: 'string' },
                { name: 'mpgYn', type: 'string' },
                { name: 'soffLccCd', type: 'string' },
                { name: 'soffSubLccCd', type: 'string' },
                { name: 'reTrmtYn', type: 'string' },
                { name: 'ifIdCnt', type: 'string' },
                { name: 'ifIdChkYn', type: 'string' },
                { name: 'verifScd', type: 'string' },
                { name: 'lspAmt', type: 'number' },
                { name: 'lspCurrCd', type: 'string' },
                { name: 'arrPlantCd', type: 'string' },
                { name: 'lccInsDtm', type: 'date' },
                { name: 'mpgShprId', type: 'string' },
                { name: 'mpgBizUintId', type: 'string' },
                { name: 'mpgBizTcd', type: 'string' },
                { name: 'mpgBizTcdNm', type: 'string', value: 'mpgBizTcd', values: { source:CommonCode.mdm.cdBizTcd, value: 'cd', name: 'cdNm' }},
                { name: 'mpgPlantCd', type: 'string' },
                { name: 'mpgLspId', type: 'string' },
                { name: 'rem', type: 'string' },
                { name: 'wbsCd', type: 'string' }
            ],
            localdata: null,
            setLocaldata: function(data) {
                this.localdata = data;
            }
        };
    },

    /*******************************************************************************
     * 1-2. createGrid : grid 환경설정 및 생성
     *******************************************************************************/
    createGrid : function()
    {
        //이벤트 핸들러에서 this를 클래스처럼 사용할 때만 proxy 처리
        this.onSndToBms 		= $.proxy(this.onSndToBms, this);
        this.onSave   			= $.proxy(this.onSave, this);
        this.onSearch   		= $.proxy(this.onSearch, this);
        this.onDelRow   		= $.proxy(this.onDelRow, this);
        this.onCellDoubleClick  = $.proxy(this.onCellDoubleClick, this);

        //Grid Data, Columns setting
        this._makeGridSource();
        this._makeDataset();
        this._makeColumns();

        this._makeColumnGroups();

        gfnFisGrid.addCellEndEditInSrchRenderer(GRD_AP_LCC, GRD_AP_LCC.gridExrRefLspIdEdit);

        //Grid Source binding
        this._gridSource.setLocaldata(this._dataset);

        this._grid = $(ENV.ID_GRD_AP_LCC).jqxGrid({
        	enablePersonalize:true,            // 개인화사용여부
            lswKey: 'fisPriceCal_ap_lcc_list_01', // LocalStorage 저장시 키값
            lswRequestParam : {
                prsnCcd: 'GRID',
                rscId: window.CelloSession.getRscId(),                   //ResourceId : 화면ID
                scrnCmpntId: ENV.ID_GRD_AP_LCC.substring(1),             //화면컴포넌트Id : 그리드 DIV Id
                insPersonId: window.CelloSession.getUserId(),            //등록자ID : UserId
                prsnObjId: window.CelloSession.getUserId(),              //개인화대상ID : 개인-UserId/거점-LssId/조직-OrgId
                prsnObjCcd: 'PRS'                                        //개인화대상구분코드 : 개인-PRS/거점-LSS/조직-ORG
            },
            width: '100%',
            height: gfnFisGrid.getLocalStorageGridHeight(ENV.ID_GRD_AP_LCC, '100'),
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: false,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            selectionmode: 'checkboxextended',
            columns: this._columns,
            columngroups: this._columnGroups,
            source: this._gridSource,
            enhancedRendering: true
        });

        this._grid.jqxGrid("cello_enableRowSelector");
        this._grid.jqxGrid("cello_enableContextMenu", GRD_AP_LCC.contextMenuList);
    },
    /*******************************************************************************
     * 2-1. onAddRow : grid 행 추가 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-2. onSave : grid 저장 이벤트 핸들러
     *******************************************************************************/
    onSave : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 )
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }
        if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
        {
        	CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
   	 		 return;
        }
        if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
        {
        	 CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
   	 		 return;
        }

		// cello_validateGrid에서 전체 row를 찾고 있어서, Filter 일시 해제
		if(PRICE_CONSTANTS.INGT_YN === 'Y' && GRD_AP_LCC._dataset.getRowCount() !== GRD_AP_LCC._grid.jqxGrid('getdisplayrows').length){
			GRD_AP_LCC._grid.jqxGrid('clearfilters');
		}

        if(!GRD_AP_LCC._grid.jqxGrid("cello_validateGrid", CelloGrid.EDIT_TYPE.ALL)){
			PRICE_COMMON.onCheckArApLccFilter(GRD_AP_PATY, GRD_AP_LCC);
            CelloMessage.alert(Cello.getResource({termId:"SYS"})+Cello.getResource({termId:"WARN"}), Cello.getResource({termId:"C00014",args:[Cello.getResource({termId:"MDTR_FIELD"})]}), "warning"); // {0}이(가) 유효하지 않습니다.<BR>확인바랍니다.
            return;
        }
        PRICE_COMMON.onCheckArApLccFilter(GRD_AP_PATY, GRD_AP_LCC);

        if(!GRD_AP_LCC._dataset.status(AUI.DS_STATUS.STAT_HASEDIT)){
            CelloMessage.alert("", Cello.getResource({termId:"C00009"}), "check"); // No Content(s) to save.
            return;
        }


        CelloMessage.confirm(Cello.getResource({termId:"SAVE"}), Cello.getResource({termId: "C00003"}), "", function(){
            if(!arguments[0]){
                return;
            }
            GRD_AP_LCC._dataset.requestTransaction({
                //read service url
                url: "/cello/fis/integration/json/FIS_PRI_01_034",
                readtype: AUI.DS_READTYPE.READ_NONE,
                data:{},
                async : false
            });
        });
    },
    /*******************************************************************************
     * 2-3. onDelRow : grid 행 삭제 이벤트 핸들러
     *******************************************************************************/
    onDelRow : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
        if(rowIndexes == null || rowIndexes.length ==0){
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
        {
        	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
             return;
        }
        if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
        {
   	 		CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
   	 		return;
        }
        // 삭제 Validation
        var gridObj = GRD_AP_LCC;
    	var delRows = [];
        for ( var i = 0; i < rowIndexes.length; ++i ) {

            var rowindex = rowIndexes[i];
            var rowObj = gridObj._dataset.getRowObject(rowindex);

            if ( rowObj.bmsTrmtYn == "Y" )
            {
                CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00016", args:[Cello.getResource({termId:"DEL"})]}), "check"); // Not a subject to {0}.
                return;
            }
            if ( rowObj.lspEvtLccYn == "Y" )
            { //Self-Billing 건 (LSP 가 생성한 AP LCC) 인 경우 삭제 불가능
            	CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C70061", args:[Cello.getResource({termId:"DEL"})]}), "check"); // It is impossible to be deleted.
                return;
            }

            delRows.push(rowObj);
        }

        for(var j = 0; j < delRows.length; j++)
        {
           	var jIfId = delRows[j].ifId;
        	var jIfIdCnt = delRows[j].ifIdCnt;
        	var cntChk = 0;

    	    for(var k = 0; k < delRows.length; k++)
            {
    		   var sIfId = delRows[k].ifId;

    		   if(jIfId == sIfId)
    		   {
    			   cntChk =cntChk+1;
    		   };
            }

        	if(jIfIdCnt == cntChk){
        		delRows[j].ifIdChkYn = "Y";
        	};
        }

        CelloMessage.confirm('', Cello.getResource({termId: "C00005"}), "", function () {

            if ( !arguments[0] ) {

                return;
            }

            var sendData = {};
            var fullAttrStr = PRICE_COMMON.getDeleteVariableNm(gridObj);
            sendData[fullAttrStr] = delRows;

            GRD_AP_LCC._dataset.requestTransaction({
                url: "/cello/fis/integration/json/FIS_PRI_01_034",
                readtype: AUI.DS_READTYPE.READ_NONE,
                data : sendData,
                async : false
            });
        });
    },
    /*******************************************************************************
     * 2-4. onRefresh : grid 재조회 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-5. onSearch : grid 검색 이벤트 핸들러
     *******************************************************************************/
    onSearch : function(){
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            return;
        }

        GRD_AP_LCC.onGridClear();
        var mainInput = new CreateDataMainInput();
            mainInput.blpyCcd = "AP";
        GRD_AP_LCC._dataset.requestTransaction({
            data: mainInput,
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_017",
            readtype: AUI.DS_READTYPE.READALL,
            async : true
        });
    },
    onGridClear : function()
    {
        if(GRD_AP_LCC._grid.jqxGrid('getrows').length > 0)
        {
            GRD_AP_LCC._grid.jqxGrid("cello_initGridConfig");
            GRD_AP_LCC._dataset.reset();
        }

        $(ENV.ID_TOTAL1_AP_LCC).text("0");
        $(ENV.ID_TOTAL2_AP_LCC).text("0");
        $(ENV.ID_TOTAL3_AP_LCC).text("0");
    },
    /*******************************************************************************
     * 2-6. onSndToBms : grid 인터페이스 이벤트 핸들러
     *******************************************************************************/
    onApSndToBms: function(){

	   var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

       if ( rowindex < 0 ) {
           CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
           return;
       }

    	var msgArr ="";
    	var sArApAmtChkId = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getcellvalue", rowindex, "arApGap");
    	if(sArApAmtChkId != null && sArApAmtChkId !="")
    	{
    		msgArr = msgArr +"Pricing Group Id: "+sArApAmtChkId;
    	}

	    if(msgArr != null && msgArr != "" )
	    {
	    	var msg = "Please check negative margin list.<br>Would you like to ignore warning message?<br>"+msgArr;
	    	CelloMessage.confirm("", msg, function ( result ) {

				if ( !result ) {

					return;
				}

				GRD_AP_LCC.onSndToBms();
			});
	    }
	    else
	    {
	    	GRD_AP_LCC.onSndToBms();
	    }
    },

    onSndToBms : function(){
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var orderCcd 	  = GRD_AP_PATY._grid.jqxGrid("getcellvalue", 0, "orderCcd");
        var arNoPricingYn = GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("arPriceCalNoneYn");

        if(arNoPricingYn != 'Y' && orderCcd =="PBO")
        {
        	if(GRD_AR_LCC._grid.jqxGrid('getrows').length < 1){
        		CelloMessage.alert("Info.", "If PBO order an AP LCC sending to BMS, system check whether AR LCC exists.", "warning");
            	return;
        	}
        }
        //결재상신상태 : NA/미상신/반려/상신취소 제외하고 BMS 불가
        if(!APPR_MANAGER.isValidApprScdForSndToBMS(rowindex))
    	{
    		CelloMessage.alert("Info.", "PBO for Accrual must be Approval complete status in Post Billing Order.", "warning");
            return;
    	}
    	if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
        {
   	 		CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
   	 		return;
        }

        var sApEvtPriceCalScd = GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid("getcellvalue", rowindex, "apEvtPriceCalScd");
        if("P" == sApEvtPriceCalScd || "D"  == sApEvtPriceCalScd )
        {
        	CelloMessage.alert("", Cello.getResource({termId:gfnContants.termId_5, args:[Cello.getResource({termId:"LSP Event Pricing"}) + " is Accepted"]}), "check");
        	return;
        }

		if(PRICE_CONSTANTS.INGT_YN === 'Y' && GRD_AP_LCC._grid.jqxGrid('getdisplayrows').length == 0){
			CelloMessage.alert("", Cello.getResource({termId:"M000095"}), CelloMessage.MESSAGE_TYPES.CHECK)
			return;
		}
		
        var mainInput = new CreateDataMainInput();
        var msgTermId = "M101452";

        var rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
        if (rowIndexes == null || rowIndexes.length == 0 )
        {
            if(PRICE_CONSTANTS.INGT_YN === 'Y' && GRD_AP_LCC._dataset.getRowCount() !== GRD_AP_LCC._grid.jqxGrid('getdisplayrows').length){
				// check data filter
				var displayRowData = GRD_AP_LCC._grid.jqxGrid('getdisplayrows');
				for ( var i = 0; i < displayRowData.length; i++ ) {
					rowIndexes.push(displayRowData[i].dataindex);
				}
				
			} else {
	            msgTermId = "C00008";
			}
        }

        CelloMessage.confirm($(ENV.ID_BTN_PRICE_CAL_BMS_TRMT_AP).text(), Cello.getResource({termId:msgTermId}), "", confirmCallback);

        function confirmCallback(result){
            if ( !result ) {
                return;
            }

            var rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
            
            if( (rowIndexes == null || rowIndexes.length == 0) && PRICE_CONSTANTS.INGT_YN === 'Y' && GRD_AP_LCC._dataset.getRowCount() !== GRD_AP_LCC._grid.jqxGrid('getdisplayrows').length){
				// check data filter
				var displayRowData = GRD_AP_LCC._grid.jqxGrid('getdisplayrows');
				for ( var i = 0; i < displayRowData.length; i++ ) {
					rowIndexes.push(displayRowData[i].dataindex);
				}
			}
			
            //체크박스 체크된 경우 : 체크된 LCC 만
            if ( rowIndexes != null && rowIndexes.length != 0 ) {

                var checkedApLccArr = [];

                for ( var i = 0; i < rowIndexes.length; i++ ) {

                    var rowData = GRD_AP_LCC._grid.jqxGrid('getrowdata', rowIndexes[i]);
                    if ( rowData.bmsTrmtYn == "Y" )
                    {
                        CelloMessage.alert("", Cello.getResource({termId:gfnContants.termId_5, args:[Cello.getResource({termId:"BMS_TRMT_YN"}) + " is No"]}), "check");
                        return;
                    }
                    var isChkArApMpgYn = PRICE_COMMON.onCheckArApLccMpgYn(ENV.ID_GRD_AP_LCC, GRD_AP_LCC);
                	if(!isChkArApMpgYn)
                	{
                		CelloMessage.alert("", "Please register AR/AP LCC Mapping in MDM.", "check");
                        return;
                	}
                    checkedApLccArr.push(rowData);
                }
                mainInput.fisPriceCalLccCntrlListVo = checkedApLccArr;
            }
            //체크박스 언체크된 경우 : LCC 전체
            else{
            	var isChkArApMpgYn = PRICE_COMMON.onCheckArApLccMpgYn(ENV.ID_GRD_AP_LCC, GRD_AP_LCC);
            	if(!isChkArApMpgYn)
            	{
            		CelloMessage.alert("", "Please register AR/AP LCC Mapping in MDM.", "check");
                    return;
            	}
            }

            GRD_AP_LCC._dataset.requestTransaction({
                 url	 : "/cello/fis/integration/json/FIS_PRI_01_036"
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data	 : mainInput
                ,async   : false
            });

        };
    },

    onApAccepted : function(){
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var orderCcd 	  = GRD_AP_PATY._grid.jqxGrid("getcellvalue", 0, "orderCcd");

        var mainInput = new CreateDataMainInput();
        var msgTermId = "C00055";

        var rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");

        if (rowIndexes == null || rowIndexes.length == 0 )
        {
            msgTermId = "C00008";
        }

        CelloMessage.confirm($(ENV.ID_BTN_AP_ACCEPT).text(), Cello.getResource({termId:msgTermId}), "", confirmCallback);

        function confirmCallback(result){
            if ( !result ) {
                return;
            }

            var rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
            //체크박스 체크된 경우 : 체크된 LCC 만
            if ( rowIndexes != null && rowIndexes.length != 0 ) {

                var checkedApLccArr = [];

                for ( var i = 0; i < rowIndexes.length; i++ ) {

                    var rowData = GRD_AP_LCC._grid.jqxGrid('getrowdata', rowIndexes[i]);

                    checkedApLccArr.push(rowData);
                }
                mainInput.fisPriceCalLccCntrlListVo = checkedApLccArr;
            }
            //체크박스 언체크된 경우 : LCC 전체
            else{
            	  CelloMessage.alert("", Cello.getResource({termId:"M000095"}), "check"); // 그리드에 체크된 건이 존재하지 않습니다.
                  return;
            }

            GRD_AP_LCC._dataset.requestTransaction({
                 url	 : "/cello/fis/integration/json/FIS_PRI_01_092"
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data	 : mainInput
                ,async   : false
            });

        };
    },
    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        var me = this;
        this._dataset = AUI.createModule("dataset",
        //Dataset options
        {
            //Dataset ID: 서버 SVO의 접두사를 제외한 변수명과 일치해야 함.
            id: "fisPriceCalApLccList",
            localmode : false,
            // 이벤트 등록
            events: [{
                ename: AUI.DS_EVENT.LOADCOMPLETE,                   //event name
                efunc: function() {
                    $("#total2_apLcc").text(GRD_AP_LCC._dataset.getRowCount());
                    $("#total3_apLcc").text(GRD_AP_LCC._dataset.getRowCount());
                },
                econtext: this
            },
            {
                //트랜잭션 성공 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_RESPONSE,
                efunc: function(response){
                    if (this.url() == me.URL.sndToBms) {
                    	if ( response.errorlist.length == "0" ) {
                    		 CelloMessage.slidingAlert(response.message[0]);
                    	}else {
                            var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                            CelloMessage.alert("", Cello.getResource({termId:"C00060", args:[ Cello.getResource({termId:"CWT"}) ]}), CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                        }
                        GRD_AP_LCC.onSearch();
                    } else {
                        if(response.message[0] !=undefined){
                            CelloMessage.slidingAlert(response.message[0]);
                            GRD_AP_LCC.onSearch();
                        }
                    }
                }
            },
            {
                //트랜잭션 실패 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_ERROR,
                efunc: function(response){
                    if(response.errormsg != undefined){
                        var type = $.type(response.errormsg);
                        if(type === "string"){
                            CelloMessage.alert('', response.errormsg, 'warning');
                        }else if(type === "array"){
                            var returnStr = "";
                            for(var i = 0 ; i < response.errormsg.length; i++){
                                returnStr = returnStr.concat(response.errormsg[i]);
                                if( i != response.errormsg.length -1 ){
                                    returnStr = returnStr.concat("<br/>");
                                }

                            }
                            CelloMessage.alert('', returnStr, 'warning');
                        }

                    }
                }
            }]
        });
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function() {
        this._columns = [
            { text: 'BMS Scd', datafield: 'bmsScd', displayfield : 'bmsScdNm', cellsalign: 'left', editable: false, metaID: 'BMS_SCD#1', align: 'center', width: 80, pinned: true,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'Payto ID', datafield: 'paytoId', cellsalign: 'left', editable: false, metaID: 'PAYTO_ID#1', align: 'center' , width : 100,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'Billto-Payto ID', datafield: 'blpytoId', cellsalign: 'left', editable: false, metaID: 'BLPYTO_ID#2', align: 'center', width : 70 ,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'Ref. Entity', datafield: 'refEntyCd', cellsalign: 'left', editable: false, metaID: 'REF_ENTY_CD#2', align: 'center' , width : 100,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'Ref. Entity No.', datafield: 'refEntyNo', cellsalign: 'left', editable: false, metaID: 'REF_ENTY_NO#1', align: 'center' , width : 100 ,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'LCC Cd', datafield: 'lccCd', cellsalign: 'left', editable: false, metaID: 'LCC_CD#1', align: 'center' , width : 100,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'Sub LCC', datafield: 'subLccCd', cellsalign: 'left', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center' , width : 100,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'LCC Name', datafield: 'lccNm', cellsalign: 'left', editable: false, metaID: 'LCC_NM#2', align: 'center' , width : 100,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'Tariff Factor Nm', datafield: 'trffFctrNm', cellsalign: 'left', editable: false, metaID: 'TRFF_FCTR_NM#1', align: 'center' , width : 100,cellsrenderer : GRD_AP_LCC.setGridToolTip	},
            { text: 'Tariff Qty.', datafield: 'trffQty', cellsalign: 'right', metaID: 'TRFF_QTY#1', align: 'center' , width : 100,  columntype: 'numberinput', cellsformat: 'f1',
            	cellbeginedit: this.editValidFunc
        	    ,initeditor: function (row, cellvalue, editor, celltext, cellwidth, cellheight) {
                    editor.jqxNumberInput({max: 100000000000000000000, digits: 15, decimalDigits: 1, min : 0});
                    editor.jqxNumberInput('val', cellvalue);
                }
       
            },
            { text: 'Unit Price', datafield: 'unitPrice', columntype: 'numberinput', cellsalign: 'right', metaID: 'UNIT_PRICE#1', align: 'center' , width : 100, cellsformat: 'f5', pastable: false,
                cellbeginedit: this.editValidFunc
                ,initeditor: function (row, cellvalue, editor, celltext, cellwidth, cellheight) {
                     editor.jqxNumberInput({max: 100000000000000000000, min: 0.00000, digits: 15, decimalDigits: 5, min : 0});
                     editor.jqxNumberInput('val', cellvalue);
                 }
//            	,validation : gfnFisValidation.chkGrdPositiveNumber
            },
            { text: 'Amt.', datafield: 'cntrtAmt', columntype: 'numberinput', cellsalign: 'right', cellsformat: 'f5' , metaID: 'AMT#1', align: 'center', columngroup: 'cntrt01' , width : 100, pastable: false,
              cellbeginedit: this.editValidFunc
             ,initeditor: function (row, cellvalue, editor, celltext, cellwidth, cellheight) {
                  editor.jqxNumberInput({max: 100000000000000000000, digits: 15, decimalDigits: 5, min : 0});
                  editor.jqxNumberInput('val', cellvalue);
              }
             ,validation: function(cell, value){

            	 var clrGrpId = GRD_AP_LCC._grid.jqxGrid('getcellvalue', cell.row, 'clrGrpId');

            	 if ( clrGrpId != "R" && clrGrpId != "C" ) {

            		 if ( value == 0 ) {

            			 return {result: false, message: Cello.getResource({termId:"C00044", args:[Cello.getResource({termId:"ZERO"})]})}; // Unable to input {0}.
            		 }

            		 if ( value == null || value == undefined || value == "" ) {

            			 return {result: false, message: Cello.getResource({termId:"MDTR_FIELD"})};
            		 }

            	 }


                return true; //성공시
             }

            },
            { text: 'Curr. Code', datafield: 'cntrtCurrCd', cellsalign: 'left', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'cntrt01' , width : 100},
            { text: 'Tax Amt.', datafield: 'cntrtTaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'TAX_AMT#1', align: 'center', columngroup: 'cntrt01' , width : 100},
            { text: 'Withholding Tax Amt.', datafield: 'cntrtWithtaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'WITHTAX_AMT#1', align: 'center', columngroup: 'cntrt01' , width : 100},
            { text: 'Amt.', datafield: 'payAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'AMT#1', align: 'center', columngroup: 'pay01' , width : 100},
            { text: 'Curr. Code', datafield: 'payCurrCd', cellsalign: 'left', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'pay01' , width : 100},
            { text: 'Tax Amt.', datafield: 'payTaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'TAX_AMT#1', align: 'center', columngroup: 'pay01' , width : 100},
            { text: 'Withholding Tax Amt.', datafield: 'payWithtaxAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'WITHTAX_AMT#1', align: 'center', columngroup: 'pay01' , width : 100},
            { text: 'Trff Amt', datafield: 'orgnAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'TRFF_AMT#2', align: 'center' , width : 100},
            { text: 'Lane Code', datafield: 'laneCd', cellsalign: 'left', editable: false, metaID: 'LANE_CD#2', align: 'center' , width : 100},
            { text: 'Tariff Gen. CCD', datafield: 'trffNorCcd', displayfield : 'trffNorCcdNm',  cellsalign: 'left', editable: false, metaID: 'TRFF_NOR_CCD#2', align: 'center' , width : 100
            	,cellsrenderer : function(row, columnfield, value, defaulthtml, columnproperties) {
            		var trffNorCcd  = GRD_AP_LCC._grid.jqxGrid('getcellvalue', row, 'trffNorCcd');
            		var lspEvtLccYn = GRD_AP_LCC._grid.jqxGrid('getcellvalue', row, 'lspEvtLccYn');
					if(lspEvtLccYn == 'Y' && trffNorCcd == 'E'){
						return '<div style="overflow: hidden; text-overflow: ellipsis; padding-bottom: 2px; text-align: left; margin-right: 2px; margin-left: 4px; margin-top: 4.5px;">LSP Event</div>';
					}else{
						return defaulthtml;
					}
				}
			},
            { text: 'Cal. Method Code', datafield: 'calMthdCd', cellsalign: 'left', editable: false, metaID: 'CAL_MTHD_CD#2', align: 'center' , width : 100},
            { text: 'ULD Cd', datafield: 'uldCd', cellsalign: 'left', editable: false, metaID: 'ULD_CD#1', align: 'center' , width : 100},
            { text: 'ULD No.', datafield: 'uldNo', cellsalign: 'left', editable: false, metaID: 'ULD_NO#1', align: 'center' , width : 100},
            { text: 'Pay Exr.', datafield: 'payExr', cellsalign: 'right', cellsformat: 'f5' , editable: false, metaID: 'PAY_EXR#1', align: 'center' , width : 100},
            { text: 'Pay Exr. Apply Date Cd', datafield: 'payExrAplyDateCd', displayfield : 'payExrAplyDateCdNm',cellsalign: 'left', editable: false, metaID: 'PAY_EXR_APLY_DATE_CD#1', align: 'center' , width : 100},
            { text: 'Pay Exr. Apply Date', datafield: 'payExrAplyDate', columntype: 'datetimeinput', cellsformat: CelloSession.getDateTimeFormat(), cellsalign: 'center', editable: true , metaID: 'PAY_EXR_APLY_DATE#1', align: 'center' , width : 100, cellbeginedit: this.editValidFunc, cellsrenderer : CelloGrid.renderToLocalTime, geteditorvalue : CelloGrid.convertToServerTime, initeditor : CelloGrid.convertEditorToLocal },
//            { text: 'Pay Exr. Apply Date', datafield: 'payExrAplyDate', columntype: 'datetimeinput', cellsformat: CelloSession.getDateTimeFormat(), cellsalign: 'center', editable: true , metaID: 'PAY_EXR_APLY_DATE#1', align: 'center' , width : 100, cellbeginedit: this.editValidFunc,
//            	             cellsrenderer : CelloGrid.renderToLocalTime,
//            	             geteditorvalue : CelloGrid.convertToServerTime,
//            	             initeditor : CelloGrid.convertEditorToLocal
//             },
            { text: 'Vat Calc Ccd', datafield: 'vatCalCcd', displayfield : 'vatCalCcdNm',  cellsalign: 'left', editable: false, metaID: 'VAT_CAL_CCD#1', align: 'center' , width : 100},
            { text: 'Tax Tcd', datafield: 'taxTcd', displayfield : 'taxTcdNm', cellsalign: 'left', editable: false, metaID: 'TAX_TCD#1', align: 'center' , width : 100},
            { text: 'Tax Rate', datafield: 'taxRate', cellsalign: 'right', cellsformat: 'p' , editable: false, metaID: 'TAX_RATE#1', align: 'center' , width : 100},
            { text: 'Withholding Tax Tcd', datafield: 'withtaxTcd', cellsalign: 'left', editable: false, metaID: 'WITHTAX_TCD#1', align: 'center' , width : 100},
            { text: 'Withholding Tax Cd', datafield: 'withtaxCd', cellsalign: 'left', editable: false, metaID: 'WITHTAX_CD#1', align: 'center' , width : 100},
            { text: 'Withholding Tax Rate', datafield: 'withtaxRate', cellsalign: 'right', cellsformat: 'p' , editable: false, metaID: 'WITHTAX_RATE#1', align: 'center' , width : 100},
            { text: 'Contract ID', datafield: 'cntrtId', cellsalign: 'left', editable: false, metaID: 'CNTRT_ID#1', align: 'center' , width : 100},
            { text: 'Tariff ID', datafield: 'trffId', cellsalign: 'left', editable: false, metaID: 'TRFF_ID#1', align: 'center' , width : 100},
            { text: 'LCC Mandatory Seq. ID', datafield: 'lccMdtrSeqId', cellsalign: 'right', editable: false, metaID: 'LCC_MDTR_SEQ_ID#1', align: 'center' , width : 100},
            { text: 'Apply Date', datafield: 'aplyDate', columntype: 'datetimeinput', cellsalign: 'center', editable: false, metaID: 'APLY_DATE#1', align: 'center', width : 100, cellsformat : CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'BMS Transmit Y/N', datafield: 'bmsTrmtYn', displayfield: 'bmsTrmtYnNm', cellsalign: 'center', editable: false, metaID: 'BMS_TRMT_YN#1', align: 'center' , width: 100},
            { text: 'ITR No.', datafield: 'itrNo', cellsalign: 'left', editable: false, metaID: 'ITR_NO#1', align: 'center', width : 130 },
            { text: 'HBL No.', datafield: 'hblNo', cellsalign: 'left', editable: false, metaID: 'HBL_NO#1', align: 'center', width : 130 },
            { text: 'Exr. Ref. LSP ID', datafield: 'exrRefLspId', cellsalign: 'left', editable: false, metaID: 'EXR_REF_LSP_ID#1', align: 'center', width : 100, cellbeginedit: this.editValidFunc, cellsrenderer: CelloGrid.cellSrchBtnRenderer("GRD_AP_LCC.gridExrRefLspIdEdit", GRD_AP_LCC.editValidFunc) },
            { text: 'I/F ID', datafield: 'ifId', cellsalign: 'left', editable: false, metaID: 'IF_ID#1', align: 'center', width : 250 },
            { text: 'I/F Scd', datafield: 'ifScd',  displayfield : 'ifScdNm', cellsalign: 'left', editable: false, metaID: 'IF_SCD#1', align: 'center', width : 70 },
            { text: 'Biz Tcd', datafield: 'bizTcd', displayfield : 'bizTcdNm', cellsalign: 'left', editable: false, metaID: 'BIZ_TCD#1', align: 'center', width : 80 },
            { text: 'Service', datafield: 'svcId', displayfield : 'svcIdNm', cellsalign: 'left', editable: false, metaID: 'SVC#1', align: 'center', width : 100},
            { text: 'D.S.T.', datafield: 'detlSvcId', displayfield : 'detlSvcNm', cellsalign: 'left', editable: false, metaID: 'DETL_SVC_TCD#2', align: 'center', width : 100 },
            //Add WBS Cd
            { text: 'WBS Cd', datafield: 'wbsCd', displayfield : 'wbsCd', cellsalign: 'left', editable: false, metaID: 'WBS_CD#1', align: 'center', width : 100 },
            { text: 'Gen. Tariff Person Nm', datafield: 'insPersonId', cellsalign: 'left', editable: false, metaID: 'GEN_TRFF_PERSON_NM#2', align: 'center', width : 100 },
            { text: 'Gen. Tariff Date', datafield: 'lccInsDtm', cellsalign: 'center', editable: false, metaID: 'GEN_TRFF_DATE#1', align: 'center', width : 100, cellsformat: CelloSession.getDateTimeFormat(), cellsrenderer : CelloGrid.renderToLocalTime },
            { text: 'Soff LCC Cd', datafield: 'soffLccCd', cellsalign: 'left', editable: false, metaID: 'SOFF_LCC_CD#2', align: 'center', width : 70 },
            { text: 'Soff Sub LCC', datafield: 'soffSubLccCd', cellsalign: 'left', editable: false, metaID: 'SOFF_SUB_LCC_CD#2', align: 'center', width : 70 },
            { text: 'Verif Scd', datafield: 'verifScd', cellsalign: 'center', editable : false, metaID: 'VERIF_SCD#1', columngroup: 'lsp01', align: 'center', width : 50,
                cellsrenderer: function (row, columnfield, value, defaulthtml, columnproperties) {
                    return GRD_CellRendererImage.bmsScd(value);
                }
            },
            { text: 'Amt.', datafield: 'lspAmt', cellsalign: 'right', cellsformat: 'f2' , editable: false, metaID: 'AMT#1', align: 'center', columngroup: 'lsp01' , width : 100},
            { text: 'Curr. Code', datafield: 'lspCurrCd', cellsalign: 'left', editable: false, metaID: 'CURR_CD#2', align: 'center', columngroup: 'lsp01' , width : 80},

        ];

        window.CC.setGrid(this._columns);

        PRICE_COMMON.setGridClassNameForLcc.call(GRD_AP_LCC, this._columns, this.editValidFunc, this.editValidLccFunc );

        var datafieldArrToCompare = ["taxTcd"];
        var fnGetCellClass = function(rowIdx, datafield, cellValue) {

        	var lccClass = GRD_AP_LCC.editValidLccFunc(rowIdx, datafield);

        	if ( gfnFisStr.isNotBlank(lccClass) ) {

        		return lccClass;
        	}

            return CelloGrid.editedCellRemark(GRD_AP_LCC._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx)) + gfnFisGrid.getLinkClassNameStr(datafield, datafieldArrToCompare);     // 수정 불가능한 필드인 경우 (수정 여부만..)
        };

        gfnFisGrid.setLinkClassName(this._columns, datafieldArrToCompare, fnGetCellClass);
    },

    editValidFunc : function(row, datafield) {

        var rowData 		 = GRD_AP_LCC._grid.jqxGrid('getrowdata',row);

        var clrGrpId		 = rowData.clrGrpId;
        if(clrGrpId == 'R' || clrGrpId == 'C') // AP LCC 에서만 나타나는 현상
        {
        	return false;
        }
        var trffNorCcd 	 	 = rowData.trffNorCcd;
        var bmsTrmtYn 		 = rowData.bmsTrmtYn;
        var calMthdCd 		 = rowData.calMthdCd;
        var payExrAplyDateCd = rowData.payExrAplyDateCd;

        switch (datafield) {

            case "cntrtAmt" :

                if ( trffNorCcd == "E" && bmsTrmtYn == "N" ) {
                    return true;
                }
                else  if ( calMthdCd == "M003" && bmsTrmtYn == "N" ) {
                    return true;
                }
                else  if ( trffNorCcd == "D" && bmsTrmtYn == "N" ) {
                    return true;
                }
                else {
                    return false;
                }

                break;

            case "exrRefLspId" :

                if ( bmsTrmtYn == "N" ) {
                    return true;
                }
                else {
                    return false;
                }

                break;

            case "payExrAplyDate" :

                if ( payExrAplyDateCd == "99" && bmsTrmtYn == "N" ) {

                    return true;
                }
                else {

                    return false;
                }

                break;
            case "trffQty" :
        		if (calMthdCd == "M003" && bmsTrmtYn != "Y" )
        		{
        			return true;
        		}
        		else
        		{
        			return false;
        		}

        		break;
            case "unitPrice" :
            	if (calMthdCd == "M003" && bmsTrmtYn != "Y" )
            	{
            		return true;
            	}
            	else
            	{
            		return false;
            	}

            	break;
            default  : break;
        }
    },

    editValidLccFunc : function ( row, datafield ) {
    	var rowdata   = GRD_AP_LCC._grid.jqxGrid('getrowdata', row);
    	if(gfnFisStr.isBlank(rowdata.mpgYn) && rowdata.bmsTrmtYn == 'N')
    	{
    		return "fisColorHex_d5d5d5";
    	}

    	if(rowdata.clrGrpId == "R")
    	{
    		return "fisColorHex_b2d8b2";
    	}
    	if( rowdata.clrGrpId == "C" )
    	{
    		return "fisColorHex_b7d4e6";
    	}

    	return "";
    },
    setGridToolTip : function(row, columnfield, value, defaulthtml, columnproperties){
    	var rowdata   = GRD_AP_LCC._grid.jqxGrid('getrowdata', row);   
    	var mpgShprId     = rowdata.mpgShprId ;
    	var mpgBizUintId  = rowdata.mpgBizUintId;
    	var mpgBizTcdNm = rowdata.mpgBizTcdNm;
    	var mpgPlantCd = rowdata.mpgPlantCd;
    	var mpgLspId = rowdata.mpgLspId;
    	  
        var msg = "<LCC Mapping Factor>"+"\n" 
        	            + "Shpr ID : " +mpgShprId+ "\n" 
                        + "Biz Unit ID : "+mpgBizUintId+ "\n"
                        + "Biz Tcd : " +mpgBizTcdNm+ "\n"
                        + "Plant Cd : "+mpgPlantCd+ "\n"
                        + "LSP ID : " + mpgLspId+ "\n";
        

        if(gfnFisStr.isBlank(rowdata.mpgYn)){
        	return '<div style="overflow: hidden; text-overflow: ellipsis; padding-bottom: 2px; text-align: left; margin-right: 2px; margin-left: 4px; margin-top: 4.5px;" title="'+msg+'">'+value+'</div>';
        }
        
        return defaulthtml;
	 },
    _makeColumnGroups: function() {
        this._columnGroups = [
            { text: 'Contract', align: 'center', name: 'cntrt01' },
            { text: 'Pay', align: 'center', name: 'pay01' },
            { text: 'LSP', align: 'center', name: 'lsp01' }
        ];

    },
    /*******************************************************************************
     * 4-1. custom validator : 사용자 정의 메서드(ex: 유효성 검사, etc)
     *******************************************************************************/
    onGenTariff: function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }
        if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
        {
        	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complete can not be added or removed.", "warning");
             return;
        }

        var rowIndexes = GRD_AP_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");
        if(rowIndexes == null || rowIndexes.length ==0)
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AP_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        CelloMessage.confirm($(ENV.ID_BTN_PRICE_CAL_GEN_TRFF_01).text(), Cello.getResource({termId:gfnContants.termId_11}), "", confirmCallback);

        function confirmCallback ( result ) {

            if ( !result ) {
                return;
            }

            var apPatyList = [];

            for(var j = 0; j < rowIndexes.length; ++j)
            {
                var rowindex = rowIndexes[j];
                var rowid = GRD_AP_PATY._grid.jqxGrid("getrowid", rowindex);

                var rowdata = GRD_AP_PATY._dataset.getRowObject(rowid);
                if(rowdata.apClrPosblYn === "N")
                {
                    CelloMessage.alert("", Cello.getResource({termId:"C00095", args:[Cello.getResource({termId:"CLR_POSBL_YN"}), "No"]}) + "<br>" + Cello.getResource({termId:"C00087", args:[Cello.getResource({termId:"PRICE_CAL", index:2})]}), "check"); // When {0} is "{1}". {0} is impossible to proceed.
                    return;
                }
                apPatyList.push(rowdata);
            }

            var mainInput = new CreateDataMainInput();
            mainInput.blpyCcd       = "AP";
            mainInput.trffNorCcd    = "G";

            CelloMessage.showLoading();

            $.requestTransaction({
                data: {
                    mainInputVo : mainInput,
                    selectedApPatyList : apPatyList
                },
                //read service url
                url: "/cello/fis/integration/json/FIS_PRI_01_027",
                success: function(response){
                    if(response.errorcode > -1)
                    {
                    	GRD_AP_LCC.onSearch();
                        CelloMessage.hideLoading();

                    	var isSameBlpytoId = false;
                    	if ( ! $.isEmptyObject(response.rtnVo))
                    	{
                    		isSameBlpytoId = response.rtnVo.isSameBlpytoId;
                    	}

                    	if (isSameBlpytoId)
                		{
                    		CelloMessage.alert('', Cello.getResource({ termId : "DESC-00474" }), 'warning');
                		}
                    	else
                		{
                            CelloMessage.slidingAlert(response.message[0]);
                		}
                    }
                    else
                    {
                        CelloMessage.hideLoading();
                        var type = $.type(response.errormsg);
                        if(type === "string"){
                            CelloMessage.alert('', response.errormsg, 'warning');
                        }else if(type === "array"){
                            var returnStr = "";
                            for(var i = 0 ; i < response.errormsg.length; i++){
                                returnStr = returnStr.concat(response.errormsg[i]);
                                if( i != response.errormsg.length -1 ){
                                    returnStr = returnStr.concat("<br/>");
                                }
                            }
                            CelloMessage.alert('', returnStr, 'warning');
                        }
                        return;
                    }
                },
                fail : function(response){
                    if(response.errormsg != undefined){
                        CelloMessage.alert('System Message', response.errormsg, 'check');
                    }
                },
                async : true
            });
        }
    },
    onCellDoubleClick: function(event){

        var column = event.args.column;
        var row = event.args.rowindex;

        var clrGrpId = GRD_AP_LCC._grid.jqxGrid('getcellvalue', row, 'clrGrpId');

        if ( clrGrpId == "R" || clrGrpId == "C") {

        	return;
    	}

        var popArgs = {
            clrJobCcd : GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("clrJobCcd"),
            clrGrpCcd : GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("clrGrpCcd"),
            clrGrpId  : GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("clrGrpId"),
            lssId     : GRD_PRICE_CAL_OBJ_LIST.selectedCellValue("lssId"),
            lccSeqNo  : GRD_AP_LCC._grid.jqxGrid('getcellvalue', row, 'lccSeqNo'),
            blpyCcd   : "AP"
        };

        if( column.datafield === "taxTcd")
        {
            var POPUP = CELLO_POPUP.createPopup({
                title : 'LCC Tax',
                name : 'FisPriceCalLccTaxPop', // 팝업고유명
                url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalLccTaxPop.html', // 팝업에 로드할 파일명
                width : 650,
                height : 380,
                closeCallback : function(result){
                    CELLO_POPUP.destroyPopup("FisPriceCalLccTaxPop");
                },
                destroyCallback : function(result){
                    if ( result != null && result != "" ) {
                        if ( result.saveYn == "Y" ) {
                            fn_selectDetlForTabIndex();
                        }
                    }
                },
                popupArgs : popArgs
            });

            POPUP.show();
        }
    },
    getNotEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getNotEditableCellClass.call(GRD_AP_LCC, rowIdx, datafield, cellValue);
    },
    getEditableCellClass : function (rowIdx, datafield, cellValue) {
        return PRICE_COMMON.getEditableCellClass.call(GRD_AP_LCC, rowIdx, datafield, cellValue);
    },
    gridExrRefLspIdEdit : function (row, datafield, flag, newvalue) {

        flag = typeof flag !=='undefined' ? flag : true;

        if ( !flag ) {

          gfnLoading.showLoading();
          var value = newvalue;
        }
        else {

          var value = GRD_AP_LCC._grid.jqxGrid('getcellvalue', row, datafield);
        }

        gfn_popup("MdmPopLspSrchP01", flag, false, {patyId : value}, function(result) {

            if (!$.isEmptyObject(result.popResult)) {
                GRD_AP_LCC._grid.jqxGrid('setcellvalue', row, datafield, result.popResult[0][0]);
            } else {
                GRD_AP_LCC._grid.jqxGrid('setcellvalue', row, datafield, "");
            }

            if ( !flag ) {

                GRD_AP_LCC._grid.jqxGrid('setcolumnproperty', datafield, 'editable', false);
                gfnLoading.hideLoading();
            }

            CELLO_POPUP.destroyPopup("MdmPopLspSrchP01");
        });
    },

    contextMenuList : [{
        id: "GRD_AP_LCC",
        text: "Clear Cell",
        handler: function(cell) {
            GRD_AP_LCC._grid.jqxGrid("setcellvalue", cell.row, cell.column, "");
            if(cell.column === 'unitPrice'){
              	 GRD_AR_LCC._grid.jqxGrid("setcellvalue", cell.row, 'unitPrice', 0.00000);
              }
        },
        disable: function(cell) {
        	var enableColumnArrTrffQty = ["trffQty"];
        	var enableColumnTrffQty = $.inArray(cell.column,enableColumnArrTrffQty );
        	var enableColumnArrUnitPrice = ["unitPrice"];
        	var enableColumnUnitPrice = $.inArray(cell.column,enableColumnArrUnitPrice );
        	var enableColumnArrCntrtAmt = ["cntrtAmt"];
        	var enableColumnCntrtAmt = $.inArray(cell.column,enableColumnArrCntrtAmt );
        	var enableColumnArrExrRefLspId = ["exrRefLspId"];
        	var enableColumnExrRefLspId = $.inArray(cell.column,enableColumnArrExrRefLspId );
        	var valid = GRD_AP_LCC.editValidFunc( cell.row,cell.column );

        	if(!valid || (enableColumnTrffQty && enableColumnUnitPrice && enableColumnCntrtAmt && enableColumnExrRefLspId) ){
        		return true;
        	}
        	else {
        		return false;
        	}
        },
        disableColumnTypes: ["datetimeinput", "dropdownlist"]
    }],

    setApContractPaySum : function () {

        var rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");

        if ( rowIndexes == null || rowIndexes.length == 0 ){

            $(ENV.ID_IPT_AP_CONTRACT_PAY_SUM).text('');
        }
        else {

            var cntrtAmtSum    = PRICE_COMMON.formattedSum.call(GRD_AP_LCC, 'f2', rowIndexes, 'cntrtAmt');
            var cntrtTaxAmtSum = PRICE_COMMON.formattedSum.call(GRD_AP_LCC, 'f2', rowIndexes, 'cntrtTaxAmt');
            var payAmtSum      = PRICE_COMMON.formattedSum.call(GRD_AP_LCC, 'f2', rowIndexes, 'payAmt');
            var payTaxAmtSum   = PRICE_COMMON.formattedSum.call(GRD_AP_LCC, 'f2', rowIndexes, 'payTaxAmt');

            var cntrtTerm = Cello.getResource({termId:"CNTRT", index:1}) + ' ';
            var payTerm = Cello.getResource({termId:"PAY", index:1}) + ' ';

            var amtTerm = Cello.getResource({termId:"AMT", index:1}) + ' : ';
            var taxAmtTerm = Cello.getResource({termId:"TAX_AMT", index:1}) + ' : ';

            $(ENV.ID_IPT_AP_CONTRACT_PAY_SUM).text(cntrtTerm + amtTerm + cntrtAmtSum + ', ' + cntrtTerm + taxAmtTerm + cntrtTaxAmtSum + ', ' + payTerm + amtTerm + payAmtSum + ', ' + payTerm + taxAmtTerm + payTaxAmtSum);
        }
    },
    onLccAplyPop : function () {

    	PRICE_COMMON.onLccAplyPop.call(GRD_AP_LCC, GRD_AP_LCC.editValidFunc, ["payExrAplyDate"]);
    },
    onDepntLccEmailSnd: function(){

    	var rowIndexes = GRD_AP_LCC._grid.jqxGrid("cello_getCheckedRowIndexes");
    	if(rowIndexes == null || rowIndexes.length ==0){
             CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
             return;
        }

    	var errorVo = [], checkedArLccArr = [];
    	for( var i = 0 ; i < rowIndexes.length ; i++ ){
    		var rowData = GRD_AP_LCC._grid.jqxGrid('getrowdata', rowIndexes[i]);

    		var trffNorCcd = rowData.trffNorCcd;
    		var blpyCcd = rowData.blpyCcd;
    		var bmsTrmtYn = rowData.bmsTrmtYn;

    		if('D' == trffNorCcd && 'AP' == blpyCcd && 'N' == bmsTrmtYn){
    			checkedArLccArr.push(rowData);

    		}else{
    			var vo ={
							lccCd		: rowData.lccCd,
							subLccCd	: rowData.subLccCd,
							message		: 'only possible for Dependent and Not Bms Transmit LCC.'
					};
    			errorVo.push(vo);
    		}
    	}

    	if(errorVo.length != 0){
    		CelloMessage.alert("SystemAlert", Cello.getResource({termId:"C70083"}), "detail", errorVo);	//It is impossible to be sent
    		return;
    	}

    	if( checkedArLccArr.length == 0 ){
    		CelloMessage.alert("SystemAlert", Cello.getResource({termId:"C70083"}), "detail", errorVo);	//It is impossible to be sent
    		return;
    	}

    	var mainInput = new CreateDataMainInput();
        mainInput.blpyCcd       = "AP";
        mainInput.trffNorCcd    = "D";
        mainInput.fisPriceCalLccCntrlListVo = checkedArLccArr;

    	//process Email Send
    	CelloMessage.confirm($(ENV.ID_BTN_DEPNT_LCC_EMAIL_SND).text(), Cello.getResource({termId:gfnContants.termId_11}), "", function(result){
    		if( !result ){
    			return;
    		}

    		var POPUP = CELLO_POPUP.createPopup({
                title : 'At Cost LCC denied Popup',
                name : 'FisPriceCalAtCostLccDeniedPop', // 팝업고유명
                url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalAtCostLccDeniedPop.html', // 팝업에 로드할 파일명
                width : 500,
                height : 250,
                closeCallback : function () {
                	CELLO_POPUP.destroyPopup("FisPriceCalAtCostLccDeniedPop");
                },
                destroyCallback : function ( result ) {

                	if ( !result) {

                		return;
                	}
                	if(result.reasonCode != undefined){
                		GRD_AP_LCC.processEmailSnd(mainInput, result.reasonCode);
                	}
                }
            });

            POPUP.show();
            //POPUP.close();
    	});
    },
    processEmailSnd : function(mainInput, reasonCode){

    	if( reasonCode == "" ){
			return;
		}

    	//에러코드 세팅
    	mainInput.errMsgContent = reasonCode;

    	CelloMessage.showLoading();

		$.requestTransaction({
			url: "/cello/fis/integration/json/FIS_PRI_01_062",
			data: mainInput,

			success: function(response){

				CelloMessage.hideLoading();

				if(response.errorcode > -1){

					GRD_AP_LCC.onSearch();
                    CelloMessage.slidingAlert(response.message[0]);

				}else{
                    var type = $.type(response.errormsg);
                    if(type === "string"){
                        CelloMessage.alert('', response.errormsg, 'warning');
                    }else if(type === "array"){
                        var returnStr = "";
                        for(var i = 0 ; i < response.errormsg.length; i++){
                            returnStr = returnStr.concat(response.errormsg[i]);
                            if( i != response.errormsg.length -1 ){
                                returnStr = returnStr.concat("<br/>");
                            }
                        }
                        CelloMessage.alert('', returnStr, 'warning');
                    }
                    return;

				}
			},
			fail: function(response){
				if(response.errormsg != undefined){
                    CelloMessage.alert('System Message', response.errormsg, 'check');
                }
			}
		});
    }
};

var GRD_PRICE_CAL_AR_LCC_SUMRY = {

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _dataset: null,
    _datasetName: "fisPriceCalArLccSumryVoList",
    _grid: null,
    _columns: null,
    _columnGroups: null,
    _gridSource: null,

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function(){
        this._gridSource = {
            datatype: 'dataset',
            datafields: [
                { name: 'clrJobCcd', type: 'string' },
                { name: 'clrGrpCcd', type: 'string' },
                { name: 'clrGrpId', type: 'string' },
                { name: 'lssId', type: 'string' },
                { name: 'blpyCcd', type: 'string' },
                { name: 'bmsTrmtYn', type: 'string' },
                { name: 'bmsTrmtYnNm', type: 'string', value : 'bmsTrmtYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                { name: 'billtoId', type: 'string' },
                { name: 'lccCd', type: 'string' },
                { name: 'subLccCd', type: 'string' },
                { name: 'lccNm', type: 'string' },
                { name: 'cntrtAmt', type: 'number' },
                { name: 'cntrtCurrCd', type: 'string' },
                { name: 'cntrtTaxAmt', type: 'number' },
                { name: 'cntrtWithtaxAmt', type: 'number' },
                { name: 'payAmt', type: 'number' },
                { name: 'payCurrCd', type: 'string' },
                { name: 'payTaxAmt', type: 'number' },
                { name: 'payWithtaxAmt', type: 'number' },
                { name: 'refEntyCd', type: 'string' },
                { name: 'refEntyNo', type: 'string' },
                { name: 'pnlConnYn', type: 'string' },
                { name: 'pnlConnYnNm', type: 'string', value : 'pnlConnYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                { name: 'soffLccCd', type: 'string' },
                { name: 'soffSubLccCd', type: 'string' },
                { name: 'soffLccNm', type: 'string' },
                { name: 'wbsCd', type: 'string' }
            ],
            localdata: null,
            setLocaldata: function(data) {
                this.localdata = data;
            }
        };
    },

    /*******************************************************************************
     * 1-2. createGrid : grid 환경설정 및 생성
     *******************************************************************************/
    createGrid : function() {
        //이벤트 핸들러에서 this를 클래스처럼 사용할 때만 proxy 처리
        this.onSearch   = $.proxy(this.onSearch,    this);
        this.onSave     = $.proxy(this.onSave,      this);
        this.onDelRow   = $.proxy(this.onDelRow, 	this);
        //Grid Data, Columns setting
        this._makeGridSource();
        this._makeDataset();
        this._makeColumns();

        this._makeColumnGroups();


        //Grid Source binding
        this._gridSource.setLocaldata(this._dataset);

        this._grid = $(ENV.ID_GRD_PRICE_CAL_AR_LCC_SUMRY).jqxGrid({
            width: '100%',
            height: gfnFisGrid.getLocalStorageGridHeight(ENV.ID_GRD_PRICE_CAL_AR_LCC_SUMRY, '200'),
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: false,
            enhancedRendering: true,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            selectionmode: 'checkboxextended',
            showstatusbar: true,
            statusbarheight: 25,
            showaggregates: true,
            columns: this._columns,
            columngroups: this._columnGroups,
            source: this._gridSource
        });

        this._grid.jqxGrid("cello_enableRowSelector");

        var contextMenuList = [{
            id: "Clear Cell",
            text: "Clear Cell",
            handler: function(cell) {
                GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setcellvalue", cell.row, cell.column, "");
                GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setcellvalue", cell.row, 'soffSubLccCd', "");
                GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setcellvalue", cell.row, 'soffLccNm', "");
            },
            disable: function(cell) {

                var enableColumnArr = ["soffLccCd"];
                var enableColumn = $.inArray(cell.column, enableColumnArr);
                var valid = GRD_PRICE_CAL_AR_LCC_SUMRY.editValidFunc( cell.row );

                if ( !valid || enableColumn ) {
                    return true;
                }
                else {
                    return false;
                }
            },
            disableColumnTypes: []
        }];

        this._grid.jqxGrid("cello_enableContextMenu", contextMenuList);
    },
    /*******************************************************************************
     * 2-1. onAddRow : grid 행 추가 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-2. onSave : grid 저장 이벤트 핸들러
     *******************************************************************************/
    onSave : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        if(!GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("cello_validateGrid", CelloGrid.EDIT_TYPE.EDIT)){
            var tempWord = Cello.getResource({termId:"INS_VAL"});

            CelloMessage.alert("",Cello.getResource({termId:"C00013", args:[tempWord]}), "check"); // {0}이(가) 유효하지 않습니다.<BR>확인바랍니다.
            return;
        }

        if(!GRD_PRICE_CAL_AR_LCC_SUMRY._dataset.status(AUI.DS_STATUS.STAT_HASEDIT)){
            CelloMessage.alert("", Cello.getResource({termId:"C00009"}), "check"); // No Content(s) to save.
            return;
        }

        CelloMessage.confirm(Cello.getResource({termId:"SAVE"}), Cello.getResource({termId:"C00003"}), "", confirmCallback); // Would you like to Save?

        function confirmCallback(result){

            if(!result){
                return;
            }
            GRD_PRICE_CAL_AR_LCC_SUMRY._dataset.requestTransaction({
            //save service url
                 url: "/cello/fis/integration/json/FIS_PRI_01_040"
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data:{}
                ,async : false
            });

        };
    },
    /*******************************************************************************
     * 2-3. onDelRow : grid 행 삭제 이벤트 핸들러
     *******************************************************************************/
    onDelRow : function()
    {
        var rowindex = GRD_PRICE_CAL_AR_LCC_SUMRY.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var rowIndexes = GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("cello_getCheckedRowIndexes");
        if(rowIndexes == null || rowIndexes.length ==0){
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        // 삭제 Validation
        var gridObj = GRD_PRICE_CAL_AR_LCC_SUMRY;
    	var delRows = [];
        for ( var i = 0; i < rowIndexes.length; i++ ) {

            var rowindex = rowIndexes[i];
            var rowObj = gridObj._dataset.getRowObject(rowindex);

            if ( rowObj.bmsTrmtYn == "Y" ) {

                CelloMessage.alert("", Cello.getResource({termId:"C00016", args:[Cello.getResource({termId:"DEL"})]}), "warning"); // Not a subject to {0}.
                return;
            }

            delRows.push(rowObj);
        }

        CelloMessage.confirm('', Cello.getResource({termId: "C00005"}), "", function(){

            if ( !arguments[0] ) {

                return;
            }

            var sendData = {};
            var fullAttrStr = PRICE_COMMON.getDeleteVariableNm(gridObj);
            sendData[fullAttrStr] = delRows;

            GRD_AR_LCC._dataset.requestTransaction({
                url  : "/cello/fis/integration/json/FIS_PRI_01_066",
                readtype : AUI.DS_READTYPE.READ_NONE,
                data : sendData,
                async : false
            });
            GRD_PRICE_CAL_AR_LCC_SUMRY.onSearch();
        });
    },
    /*******************************************************************************
     * 2-4. onRefresh : grid 재조회 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-5. onSearch : grid 검색 이벤트 핸들러
     *******************************************************************************/
    onSearch : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            return;
        }

        GRD_PRICE_CAL_AR_LCC_SUMRY.onGridClear();
        var mainInput = new CreateDataMainInput();
        GRD_PRICE_CAL_AR_LCC_SUMRY._dataset.requestTransaction({
            data: mainInput,
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_037",
            readtype: AUI.DS_READTYPE.READALL,
            async : true
        });
    },
    onGridClear : function()
    {
        if(GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid('getrows').length > 0)
        {
        	PRICE_COMMON.calSumByGroup.cache[GRD_PRICE_CAL_AR_LCC_SUMRY._datasetName + 'alreadySummed'] = {};
            GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("cello_initGridConfig");
            GRD_PRICE_CAL_AR_LCC_SUMRY._dataset.reset();
        }
        $(ENV.ID_TOTAL1_PRICE_CAL_AR_LCC_SUMRY).text("0");
        $(ENV.ID_TOTAL2_PRICE_CAL_AR_LCC_SUMRY).text("0");
        $(ENV.ID_TOTAL3_PRICE_CAL_AR_LCC_SUMRY).text("0");
    },

    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        this._dataset = AUI.createModule("dataset",
        //Dataset options
        {
            //Dataset ID: 서버 SVO의 접두사를 제외한 변수명과 일치해야 함.
            id: "fisPriceCalArLccSumryVoList",
            localmode : false,
            // 이벤트 등록
            events:[
                    {
                         //조회 완료 이벤트
                         ename: AUI.DS_EVENT.LOADCOMPLETE                   //event name
                        ,efunc: function(){
                            $(ENV.ID_TOTAL2_PRICE_CAL_AR_LCC_SUMRY).text(GRD_PRICE_CAL_AR_LCC_SUMRY._dataset.getRowCount());
                            $(ENV.ID_TOTAL3_PRICE_CAL_AR_LCC_SUMRY).text(GRD_PRICE_CAL_AR_LCC_SUMRY._dataset.getRowCount());

                            // 메모이제이션 초기화
                            if ( PRICE_COMMON.calSumByGroup.cache == undefined ) {

                            	PRICE_COMMON.calSumByGroup.cache = {};
                            }
                            // 메모이제이션 초기화
                            PRICE_COMMON.calSumByGroup.cache[GRD_PRICE_CAL_AR_LCC_SUMRY._datasetName + 'alreadySummed'] = {};

                            var rows = GRD_PRICE_CAL_AR_LCC_SUMRY._dataset.getRowAllObject();
                        	if ( rows != undefined && rows.length > 0 ) {

                        		PRICE_COMMON.calSumByGroup.call(GRD_PRICE_CAL_AR_LCC_SUMRY, rows, ['cntrtAmt', 'cntrtTaxAmt', 'cntrtWithtaxAmt', 'payAmt', 'payTaxAmt', 'payWithtaxAmt'], ['billtoId', 'payCurrCd'], ['payCurrCd'] );
                        	}
                         }
                        ,econtext: this
                    }
                   ,{
                        //트랜잭션 성공 이벤트
                         ename: AUI.DS_EVENT.TRANSACTION_RESPONSE
                        ,efunc: function(response){
                            if(response.message[0] !=undefined){
                                CelloMessage.slidingAlert(response.message[0]);
                                GRD_PRICE_CAL_AR_LCC_SUMRY.onSearch();
                            }

                        }
                   }
                  ,{
                      //트랜잭션 실패 이벤트
                        ename: AUI.DS_EVENT.TRANSACTION_ERROR
                      , efunc: function(response){
                          CelloMessage.alert('SystemAlert', response.errormsg, 'warning');
                      }
                   }
               ]
        });
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function() {
        this._columns = [
            { text: 'Clear Job CD.', datafield: 'clrJobCcd', cellsalign: 'center', hidden: true, metaID: 'CLR_JOB_CCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Pricing Group Ccd', datafield: 'clrGrpCcd', cellsalign: 'center', hidden: true, metaID: 'CLR_GRP_CCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Pricing Group ID', datafield: 'clrGrpId', cellsalign: 'center', hidden: true, metaID: 'CLR_GRP_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'LSS ID', datafield: 'lssId', cellsalign: 'center', hidden: true, metaID: 'LSS_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'BLPY Class', datafield: 'blpyCcd', cellsalign: 'center', hidden: true, metaID: 'BLPY_CCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'BMS Transmit Y/N', datafield: 'bmsTrmtYn', displayfield: 'bmsTrmtYnNm', cellsalign: 'center', editable: false, metaID: 'BMS_TRMT_YN#1', align: 'center' , width: 40, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Bill-To ID', datafield: 'billtoId', cellsalign: 'left', editable: false, metaID: 'BILLTO_ID#2', align: 'center', width: 70, aggregatesrenderer: GRD_PRICE_CAL_AR_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'LCC Cd', datafield: 'lccCd', cellsalign: 'left', editable: false, metaID: 'LCC_CD#1', align: 'center', width: 50, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Sub LCC', datafield: 'subLccCd', cellsalign: 'left', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center', width: 40, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'LCC Name', datafield: 'lccNm', cellsalign: 'left', editable: false, metaID: 'LCC_NM#2', align: 'center' , width: 50, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Amt.', datafield: 'cntrtAmt', cellsalign: 'right', cellsformat: 'f2', editable: false, metaID: 'AMT#1', align: 'center', width: 100, columngroup: 'cntrt01', aggregatesrenderer: GRD_PRICE_CAL_AR_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Curr. Code', datafield: 'cntrtCurrCd', cellsalign: 'center', editable: false, metaID: 'CURR_CD#2', align: 'center', width: 100, columngroup: 'cntrt01', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Tax Amt.', datafield: 'cntrtTaxAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'TAX_AMT#1', align: 'center', width: 100, columngroup: 'cntrt01', aggregatesrenderer: GRD_PRICE_CAL_AR_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Withholding Tax Amt.', datafield: 'cntrtWithtaxAmt', cellsalign: 'right',  cellsformat: 'f2',editable: false, metaID: 'WITHTAX_AMT#1', align: 'center', width: 100, columngroup: 'cntrt01', aggregatesrenderer: GRD_PRICE_CAL_AR_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Amt.', datafield: 'payAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'AMT#1', align: 'center', width: 100, columngroup: 'pay01', aggregatesrenderer: GRD_PRICE_CAL_AR_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Curr. Code', datafield: 'payCurrCd', cellsalign: 'center', editable: false, metaID: 'CURR_CD#2', align: 'center', width: 100, columngroup: 'pay01', aggregatesrenderer: GRD_PRICE_CAL_AR_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Tax Amt.', datafield: 'payTaxAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'TAX_AMT#1', align: 'center', width: 100, columngroup: 'pay01', aggregatesrenderer: GRD_PRICE_CAL_AR_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Withholding Tax Amt.', datafield: 'payWithtaxAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'WITHTAX_AMT#1', align: 'center', width: 100, columngroup: 'pay01', aggregatesrenderer: GRD_PRICE_CAL_AR_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Ref. Entity', datafield: 'refEntyCd', cellsalign: 'left', editable: false, metaID: 'REF_ENTY_CD#2', width: 40, align: 'center', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Ref. Entity No.', datafield: 'refEntyNo', cellsalign: 'left', editable: false, metaID: 'REF_ENTY_NO#1', width: 100, align: 'center', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'P/L Conn. Y/N', datafield: 'pnlConnYn', displayfield: 'pnlConnYnNm', cellsalign: 'center', editable: false, metaID: 'PNL_CONN_YN#2', align: 'center', width: 40, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'WBS Code', datafield: 'wbsCd', cellsalign: 'left', editable: false, metaID: 'WBS_CD#1', align: 'center', width: 100, cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'LCC Cd', datafield: 'soffLccCd', cellsalign: 'left', metaID: 'LCC_CD#1', align: 'center', editable: false, width: 50, columngroup: 'mpg01', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'Sub LCC', datafield: 'soffSubLccCd', cellsalign: 'left', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center', width: 40, columngroup: 'mpg01', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass },
            { text: 'LCC Name', datafield: 'soffLccNm', cellsalign: 'left', editable: false, metaID: 'LCC_NM#2', align: 'center', width: 50, columngroup: 'mpg01', cellclassname: GRD_PRICE_CAL_AR_LCC_SUMRY.getWbsCdClass }
        ];

        //gfnSetGridClassName(GRD_PRICE_CAL_AR_LCC_SUMRY, this._columns, this.editValidFunc);

        window.CC.setGrid(this._columns);


    },
    _makeColumnGroups: function() {
        this._columnGroups = [
            { text: 'Contract', align: 'center', name: 'cntrt01' },
            { text: 'Pay', align: 'center', name: 'pay01' },
            { text: 'Mapping', align: 'center', name: 'mpg01' }
        ];

        window.CC.setGrid(this._columnGroups);

    },
    /*******************************************************************************
     * 4-1. custom validator : 사용자 정의 메서드(ex: 유효성 검사, etc)
     *******************************************************************************/
    gridCellPopupEdit : function(row, datafield)
    {
         var paramObj = { lccCd:GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid('getcellvalue', row, 'soffLccCd')
                         ,subLccCd:GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid('getcellvalue', row, 'soffSubLccCd')};

         var popup = gfn_popup("MdmPopLccSubLccSrchP01", true, false, paramObj, function(result){
                if($.isEmptyObject(result.popResult)){
                    GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffLccCd", "");
                    GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffSubLccCd", "");
                    GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffLccNm", "");
                }
                else
                {
                    if( result.popResult[0][0]!=""|| result.popResult[0][0]!=null)
                    {
                        var inputResult = result.popResult[0][0];
                        GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffLccCd", result.popResult[0][0]);
                        GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffSubLccCd", result.popResult[0][1]);
                        GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffLccNm", result.popResult[0][2]);
                    }
                }
                CELLO_POPUP.destroyPopup("MdmPopLccSubLccSrchP01");
            });


         return false;

    },

    editValidFunc : function( row, column, value)
    {
         var bmsTrmtYn = GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid('getcellvalue', row, 'bmsTrmtYn');
         var pnlConnYn = GRD_PRICE_CAL_AR_LCC_SUMRY._grid.jqxGrid('getcellvalue', row, 'pnlConnYn');

         if(bmsTrmtYn == "N" && pnlConnYn == "Y")
         {
             return true;
         }
         else
         {
             return false;
         }
    },

    rendererAggregates : function ( aggregates ) {

    	var isAmt = true;

    	if ( this.datafield == "billtoId" || this.datafield == "payCurrCd" ) {

    		isAmt = false;
    	}

    	return PRICE_COMMON.rendererAggregates.call(GRD_PRICE_CAL_AR_LCC_SUMRY, this.datafield, this.cellsformat, isAmt );
    },

    selectedRowIndex : function(){
        return this._dataset.getCurrentRowIndex();
    },

    _currentWbsCd: null,
    _currentWbsCdColorClass: "lcccomp_color_1",
    getWbsCdClass: function (row, column, value) {
        var rowdata = $(ENV.ID_GRD_PRICE_CAL_AR_LCC_SUMRY).jqxGrid('getrowdata', row);
        var wbsCd = rowdata.wbsCd;
        if (GRD_PRICE_CAL_AR_LCC_SUMRY._currentWbsCd == null) {
            GRD_PRICE_CAL_AR_LCC_SUMRY._currentWbsCd = wbsCd;
        }
        else if (GRD_PRICE_CAL_AR_LCC_SUMRY._currentWbsCd != wbsCd) {
            GRD_PRICE_CAL_AR_LCC_SUMRY._currentWbsCd = wbsCd;
            GRD_PRICE_CAL_AR_LCC_SUMRY._currentWbsCdColorClass = (GRD_PRICE_CAL_AR_LCC_SUMRY._currentWbsCdColorClass != 'lcccomp_color_1') ? 'lcccomp_color_1' : 'lcccomp_color_2';
        }

        return GRD_PRICE_CAL_AR_LCC_SUMRY._currentWbsCdColorClass + ' ' + CelloGrid.editedCellRemark(GRD_PRICE_CAL_AR_LCC_SUMRY._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, row)) + gfnFisGrid.getLinkClassNameStr(column, []);
    }
};

var GRD_PRICE_CAL_AP_LCC_SUMRY = {

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _dataset: null,
    _datasetName: "fisPriceCalApLccSumryVoList",
    _grid: null,
    _columns: null,
    _columnGroups: null,
    _gridSource: null,

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function(){
        this._gridSource = {
            datatype: 'dataset',
            datafields: [
                { name: 'clrJobCcd', type: 'string' },
                { name: 'clrGrpCcd', type: 'string' },
                { name: 'clrGrpId', type: 'string' },
                { name: 'lssId', type: 'string' },
                { name: 'blpyCcd', type: 'string' },
                { name: 'bmsTrmtYn', type: 'string' },
                { name: 'bmsTrmtYnNm', type: 'string', value : 'bmsTrmtYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                { name: 'paytoId', type: 'string' },
                { name: 'lccCd', type: 'string' },
                { name: 'subLccCd', type: 'string' },
                { name: 'lccNm', type: 'string' },
                { name: 'cntrtAmt', type: 'number' },
                { name: 'cntrtCurrCd', type: 'string' },
                { name: 'cntrtTaxAmt', type: 'number' },
                { name: 'cntrtWithtaxAmt', type: 'number' },
                { name: 'payAmt', type: 'number' },
                { name: 'payCurrCd', type: 'string' },
                { name: 'payTaxAmt', type: 'number' },
                { name: 'payWithtaxAmt', type: 'number' },
                { name: 'refEntyCd', type: 'string' },
                { name: 'refEntyNo', type: 'string' },
                { name: 'pnlConnYn', type: 'string' },
                { name: 'pnlConnYnNm', type: 'string', value : 'pnlConnYn', values: { source: CommonCode.mdm.cdYn, value: 'cd', name: 'cdNm' } },
                { name: 'soffLccCd', type: 'string' },
                { name: 'soffSubLccCd', type: 'string' },
                { name: 'soffLccNm', type: 'string' },
                { name: 'wbsCd', type: 'string' }
            ],
            localdata: null,
            setLocaldata: function(data) {
                this.localdata = data;
            }
        };
    },

    /*******************************************************************************
     * 1-2. createGrid : grid 환경설정 및 생성
     *******************************************************************************/
    createGrid : function() {
        //이벤트 핸들러에서 this를 클래스처럼 사용할 때만 proxy 처리
        this.onSearch   = $.proxy(this.onSearch,    this);
        this.onSave     = $.proxy(this.onSave,      this);
        this.onDelRow   = $.proxy(this.onDelRow, 	this);
        //Grid Data, Columns setting
        this._makeGridSource();
        this._makeDataset();
        this._makeColumns();

        this._makeColumnGroups();


        //Grid Source binding
        this._gridSource.setLocaldata(this._dataset);

        this._grid = $(ENV.ID_GRD_PRICE_CAL_AP_LCC_SUMRY).jqxGrid({
            width: '100%',
            height: gfnFisGrid.getLocalStorageGridHeight(ENV.ID_GRD_PRICE_CAL_AP_LCC_SUMRY, '200'),
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: false,
            enhancedRendering: true,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            selectionmode: 'checkboxextended',
            showstatusbar: true,
            statusbarheight: 25,
            showaggregates: true,
            columns: this._columns,
            columngroups: this._columnGroups,
            source: this._gridSource
        });
        this._grid.jqxGrid("cello_enableRowSelector");

        var contextMenuList = [{
            id: "Clear Cell",
            text: "Clear Cell",
            handler: function(cell) {
                GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setcellvalue", cell.row, cell.column, "");
                GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setcellvalue", cell.row, 'soffSubLccCd', "");
                GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setcellvalue", cell.row, 'soffLccNm', "");
            },
            disable: function(cell) {

                var enableColumnArr = ["soffLccCd"];
                var enableColumn = $.inArray(cell.column, enableColumnArr);
                var valid = GRD_PRICE_CAL_AP_LCC_SUMRY.editValidFunc( cell.row );

                if ( !valid || enableColumn ) {
                    return true;
                }
                else {
                    return false;
                }
            },
            disableColumnTypes: []
        }];

        this._grid.jqxGrid("cello_enableContextMenu", contextMenuList);
    },
    /*******************************************************************************
     * 2-1. onAddRow : grid 행 추가 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-2. onSave : grid 저장 이벤트 핸들러
     *******************************************************************************/
    onSave : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        if(!GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("cello_validateGrid", CelloGrid.EDIT_TYPE.EDIT)){
            var tempWord = Cello.getResource({termId:"INS_VAL"});

            CelloMessage.alert("SystemAlert",Cello.getResource({termId:"C00013", args:[tempWord]}), "check"); // {0}이(가) 유효하지 않습니다.<BR>확인바랍니다.
            return;
        }

        if(!GRD_PRICE_CAL_AP_LCC_SUMRY._dataset.status(AUI.DS_STATUS.STAT_HASEDIT)){
            CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00009"}), "check"); // No Content(s) to save.
            return;
        }

        CelloMessage.confirm(Cello.getResource({termId:"SAVE"}), Cello.getResource({termId:"C00003"}), "", confirmCallback); // Would you like to Save?

        function confirmCallback(result){

            if(!result){
                return;
            }
            GRD_PRICE_CAL_AP_LCC_SUMRY._dataset.requestTransaction({
            //save service url
                 url: "/cello/fis/integration/json/FIS_PRI_01_041"
                ,readtype: AUI.DS_READTYPE.READ_NONE
                ,data:{}
                ,async : false
            });

        };
    },
    /*******************************************************************************
     * 2-3. onDelRow : grid 행 삭제 이벤트 핸들러
     *******************************************************************************/
    onDelRow : function()
    {
        var rowindex = GRD_PRICE_CAL_AP_LCC_SUMRY.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var rowIndexes = GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("cello_getCheckedRowIndexes");
        if(rowIndexes == null || rowIndexes.length ==0){
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        // 삭제 Validation
        var gridObj = GRD_PRICE_CAL_AP_LCC_SUMRY;
    	var delRows = [];
        for ( var i = 0; i < rowIndexes.length; i++ ) {

            var rowindex = rowIndexes[i];
            var rowObj = gridObj._dataset.getRowObject(rowindex);

            if ( rowObj.bmsTrmtYn == "Y" ) {

                CelloMessage.alert("", Cello.getResource({termId:"C00016", args:[Cello.getResource({termId:"DEL"})]}), "warning"); // Not a subject to {0}.
                return;
            }

            delRows.push(rowObj);
        }

        CelloMessage.confirm('', Cello.getResource({termId: "C00005"}), "", function(){

            if ( !arguments[0] ) {

                return;
            }

            var sendData = {};
            var fullAttrStr = PRICE_COMMON.getDeleteVariableNm(gridObj);
            sendData[fullAttrStr] = delRows;

            GRD_AR_LCC._dataset.requestTransaction({
                url  : "/cello/fis/integration/json/FIS_PRI_01_066",
                readtype : AUI.DS_READTYPE.READ_NONE,
                data : sendData,
                async : false
            });
            GRD_PRICE_CAL_AP_LCC_SUMRY.onSearch();
        });
    },
    /*******************************************************************************
     * 2-4. onRefresh : grid 재조회 이벤트 핸들러
     *******************************************************************************/

    /*******************************************************************************
     * 2-5. onSearch : grid 검색 이벤트 핸들러
     *******************************************************************************/
    onSearch : function()
    {
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            return;
        }

        GRD_PRICE_CAL_AP_LCC_SUMRY.onGridClear();
        var mainInput = new CreateDataMainInput();
        GRD_PRICE_CAL_AP_LCC_SUMRY._dataset.requestTransaction({
            data: mainInput,
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_038",
            readtype: AUI.DS_READTYPE.READALL,
            async : true
        });
    },
    onGridClear : function()
    {
        if(GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid('getrows').length > 0)
        {
            PRICE_COMMON.calSumByGroup.cache[GRD_PRICE_CAL_AP_LCC_SUMRY._datasetName + 'alreadySummed'] = {};
            GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("cello_initGridConfig");
            GRD_PRICE_CAL_AP_LCC_SUMRY._dataset.reset();
        }
        $(ENV.ID_TOTAL1_PRICE_CAL_AP_LCC_SUMRY).text("0");
        $(ENV.ID_TOTAL2_PRICE_CAL_AP_LCC_SUMRY).text("0");
        $(ENV.ID_TOTAL3_PRICE_CAL_AP_LCC_SUMRY).text("0");
    },
    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        this._dataset = AUI.createModule("dataset",
        //Dataset options
        {
            //Dataset ID: 서버 SVO의 접두사를 제외한 변수명과 일치해야 함.
            id: "fisPriceCalApLccSumryVoList",
            localmode : false,
            // 이벤트 등록
            events:[
                    {
                         //조회 완료 이벤트
                         ename: AUI.DS_EVENT.LOADCOMPLETE                   //event name
                        ,efunc: function(){
                            $(ENV.ID_TOTAL2_PRICE_CAL_AP_LCC_SUMRY).text(GRD_PRICE_CAL_AP_LCC_SUMRY._dataset.getRowCount());
                            $(ENV.ID_TOTAL3_PRICE_CAL_AP_LCC_SUMRY).text(GRD_PRICE_CAL_AP_LCC_SUMRY._dataset.getRowCount());

                        	// 메모이제이션 초기화
                        	if ( PRICE_COMMON.calSumByGroup.cache == undefined ) {

                        		PRICE_COMMON.calSumByGroup.cache = {};
                        	}
                        	// 메모이제이션 초기화
                        	PRICE_COMMON.calSumByGroup.cache[GRD_PRICE_CAL_AP_LCC_SUMRY._datasetName + 'alreadySummed'] = {};

                        	var rows = GRD_PRICE_CAL_AP_LCC_SUMRY._dataset.getRowAllObject();
                        	if ( rows != undefined && rows.length > 0 ) {

                        		PRICE_COMMON.calSumByGroup.call(GRD_PRICE_CAL_AP_LCC_SUMRY, rows, ['cntrtAmt', 'cntrtTaxAmt', 'cntrtWithtaxAmt', 'payAmt', 'payTaxAmt', 'payWithtaxAmt'], ['paytoId', 'payCurrCd'], [ 'payCurrCd'] );
                        	}
                         }
                        ,econtext: this
                    }
                   ,{
                        //트랜잭션 성공 이벤트
                         ename: AUI.DS_EVENT.TRANSACTION_RESPONSE
                        ,efunc: function(response){
                            if(response.message[0] !=undefined){
                                CelloMessage.slidingAlert(response.message[0]);
                                GRD_PRICE_CAL_AP_LCC_SUMRY.onSearch();
                            }

                        }
                   }
                  ,{
                      //트랜잭션 실패 이벤트
                        ename: AUI.DS_EVENT.TRANSACTION_ERROR
                      , efunc: function(response){
                          CelloMessage.alert('SystemAlert', response.errormsg, 'warning');
                      }
                   }
               ]
        });
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function() {
        this._columns = [
            { text: 'Clear Job CD.', datafield: 'clrJobCcd', cellsalign: 'center', hidden: true, metaID: 'CLR_JOB_CCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Pricing Group Ccd', datafield: 'clrGrpCcd', cellsalign: 'center', hidden: true, metaID: 'CLR_GRP_CCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Pricing Group ID', datafield: 'clrGrpId', cellsalign: 'center', hidden: true, metaID: 'CLR_GRP_ID#2', align: 'center', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'LSS ID', datafield: 'lssId', cellsalign: 'center', hidden: true, metaID: 'LSS_ID#1', align: 'center', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'BLPY Class', datafield: 'blpyCcd', cellsalign: 'center', hidden: true, metaID: 'BLPY_CCD#2', align: 'center', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'BMS Transmit Y/N', datafield: 'bmsTrmtYn', displayfield: 'bmsTrmtYnNm', cellsalign: 'center', editable: false, metaID: 'BMS_TRMT_YN#1', align: 'center' , width: 40, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Payto ID', datafield: 'paytoId', cellsalign: 'left', editable: false, metaID: 'PAYTO_ID#1', align: 'center' , width: 70, aggregatesrenderer: GRD_PRICE_CAL_AP_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'LCC Cd', datafield: 'lccCd', cellsalign: 'left', editable: false, metaID: 'LCC_CD#1', align: 'center', width: 50, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Sub LCC', datafield: 'subLccCd', cellsalign: 'left', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center', width: 40, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'LCC Name', datafield: 'lccNm', cellsalign: 'left', editable: false, metaID: 'LCC_NM#2', align: 'center' , width: 50, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Amt.', datafield: 'cntrtAmt', cellsalign: 'right', cellsformat: 'f2', editable: false, metaID: 'AMT#1', align: 'center', width: 100, columngroup: 'cntrt01', aggregatesrenderer: GRD_PRICE_CAL_AP_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Curr. Code', datafield: 'cntrtCurrCd', cellsalign: 'center', editable: false, metaID: 'CURR_CD#2', align: 'center', width: 100, columngroup: 'cntrt01', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Tax Amt.', datafield: 'cntrtTaxAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'TAX_AMT#1', align: 'center', width: 100, columngroup: 'cntrt01', aggregatesrenderer: GRD_PRICE_CAL_AP_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Withholding Tax Amt.', datafield: 'cntrtWithtaxAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'WITHTAX_AMT#1', align: 'center', width: 100, columngroup: 'cntrt01', aggregatesrenderer: GRD_PRICE_CAL_AP_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Amt.', datafield: 'payAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'AMT#1', align: 'center', width: 100, columngroup: 'pay01', aggregatesrenderer: GRD_PRICE_CAL_AP_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Curr. Code', datafield: 'payCurrCd', cellsalign: 'center', editable: false, metaID: 'CURR_CD#2', align: 'center', width: 100, columngroup: 'pay01', aggregatesrenderer: GRD_PRICE_CAL_AP_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Tax Amt.', datafield: 'payTaxAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'TAX_AMT#1', align: 'center', width: 100, columngroup: 'pay01', aggregatesrenderer: GRD_PRICE_CAL_AP_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Withholding Tax Amt.', datafield: 'payWithtaxAmt', cellsalign: 'right', cellsformat: 'f2',editable: false, metaID: 'WITHTAX_AMT#1', align: 'center', width: 100, columngroup: 'pay01', aggregatesrenderer: GRD_PRICE_CAL_AP_LCC_SUMRY.rendererAggregates, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Ref. Entity', datafield: 'refEntyCd', cellsalign: 'left', editable: false, metaID: 'REF_ENTY_CD#2', width: 40, align: 'center', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Ref. Entity No.', datafield: 'refEntyNo', cellsalign: 'left', editable: false, metaID: 'REF_ENTY_NO#1', width: 50, align: 'center', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'P/L Conn. Y/N', datafield: 'pnlConnYn', displayfield: 'pnlConnYnNm', cellsalign: 'center', editable: false, metaID: 'PNL_CONN_YN#2', align: 'center', width: 40, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'WBS Code', datafield: 'wbsCd', cellsalign: 'left', editable: false, metaID: 'WBS_CD#1', align: 'center', width: 100, cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'LCC Cd', datafield: 'soffLccCd', cellsalign: 'left', metaID: 'LCC_CD#1', align: 'center', editable: false, width: 50, columngroup: 'mpg01', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'Sub LCC', datafield: 'soffSubLccCd', cellsalign: 'left', editable: false, metaID: 'SUB_LCC_CD#2', align: 'center', width: 40, columngroup: 'mpg01', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass },
            { text: 'LCC Name', datafield: 'soffLccNm', cellsalign: 'left', editable: false, metaID: 'LCC_NM#2', align: 'center', width: 50, columngroup: 'mpg01', cellclassname: GRD_PRICE_CAL_AP_LCC_SUMRY.getWbsCdClass }
        ];
        window.CC.setGrid(this._columns);
        //gfnSetGridClassName(GRD_PRICE_CAL_AP_LCC_SUMRY, this._columns, this.editValidFunc);
    },
    _makeColumnGroups: function() {
        this._columnGroups = [
            { text: 'Contract', align: 'center', name: 'cntrt01' },
            { text: 'Pay', align: 'center', name: 'pay01' },
            { text: 'Mapping', align: 'center', name: 'mpg01' }
        ];

        window.CC.setGrid(this._columnGroups);

    },
    /*******************************************************************************
     * 4-1. custom validator : 사용자 정의 메서드(ex: 유효성 검사, etc)
     *******************************************************************************/
    gridCellPopupEdit : function(row, datafield) {

         var paramObj = { lccCd:GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid('getcellvalue', row, 'soffLccCd')
                         ,subLccCd:GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid('getcellvalue', row, 'soffSubLccCd')};

         var popup = gfn_popup("MdmPopLccSubLccSrchP01", true, false, paramObj, function (result){
            if($.isEmptyObject(result.popResult)){

                GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffLccCd", "");
                GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffSubLccCd", "");
                GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffLccNm", "");
            }
            else{
                if( result.popResult[0][0]!=""|| result.popResult[0][0]!=null){

                    var inputResult = result.popResult[0][0];

                    GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffLccCd", result.popResult[0][0]);
                    GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffSubLccCd", result.popResult[0][1]);
                    GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid("setCellValue", row, "soffLccNm", result.popResult[0][2]);
                }
            }
            CELLO_POPUP.destroyPopup("MdmPopLccSubLccSrchP01");
        });


         return false;

    },

    editValidFunc : function( row, column, value)
    {
         var bmsTrmtYn = GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid('getcellvalue', row, 'bmsTrmtYn');
         var pnlConnYn = GRD_PRICE_CAL_AP_LCC_SUMRY._grid.jqxGrid('getcellvalue', row, 'pnlConnYn');

         if(bmsTrmtYn == "N" && pnlConnYn == "Y")
         {
             return true;
         }
         else
         {
             return false;
         }
    },

    rendererAggregates : function ( aggregates ) {

    	var isAmt = true;

    	if ( this.datafield == "paytoId" || this.datafield == "payCurrCd") {

    		isAmt = false;
    	}

    	return PRICE_COMMON.rendererAggregates.call(GRD_PRICE_CAL_AP_LCC_SUMRY, this.datafield, this.cellsformat, isAmt );
    },

    selectedRowIndex : function(){
        return this._dataset.getCurrentRowIndex();
    },

    _currentWbsCd: null,
    _currentWbsCdColorClass: "lcccomp_color_1",
    getWbsCdClass: function (row, column, value) {
        var rowdata = $(ENV.ID_GRD_PRICE_CAL_AP_LCC_SUMRY).jqxGrid('getrowdata', row);
        var wbsCd = rowdata.wbsCd;
        if (GRD_PRICE_CAL_AP_LCC_SUMRY._currentWbsCd == null) {
            GRD_PRICE_CAL_AP_LCC_SUMRY._currentWbsCd = wbsCd;
        }
        else if (GRD_PRICE_CAL_AP_LCC_SUMRY._currentWbsCd != wbsCd) {
            GRD_PRICE_CAL_AP_LCC_SUMRY._currentWbsCd = wbsCd;
            GRD_PRICE_CAL_AP_LCC_SUMRY._currentWbsCdColorClass = (GRD_PRICE_CAL_AP_LCC_SUMRY._currentWbsCdColorClass != 'lcccomp_color_1') ? 'lcccomp_color_1' : 'lcccomp_color_2';
        }

        return GRD_PRICE_CAL_AP_LCC_SUMRY._currentWbsCdColorClass + ' ' + CelloGrid.editedCellRemark(GRD_PRICE_CAL_AP_LCC_SUMRY._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, row)) + gfnFisGrid.getLinkClassNameStr(column, []);
    }
};

/*******************************************************************************
 * 2. 화면 종속적 처리를 위한 사용자 정의 object
 *******************************************************************************/
var calendarControl = function()
{
    var inputVal =  $(ENV.ID_IPT_HBL_NO     ).val()     ||
                    $(ENV.ID_IPT_CONSOL_NO  ).val()     ||
                    $(ENV.ID_IPT_MBL_NO     ).val()     ||
                    $(ENV.ID_IPT_ITR_NO     ).val()     ||
                    $(ENV.ID_IPT_ORDER_DOC_NO).val()    ||
                    $(ENV.ID_IPT_CLR_GRP_ID).val()      ||
                    $(ENV.ID_IPT_CNTR_CONSOL_NO).val()  ||
                    $(ENV.ID_IPT_INV_NO).val()  		||
                    $(ENV.ID_IPT_ULD_NO).val() 			||
                    "";
    if (!gfnFisStr.isBlank(inputVal))
    {
        $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar({
            disabled : true,
            fromValue : null,
            toValue : null,
            allowKeyboardDelete: true
        });

        var optionObj = {
            disabled : true,
            fromValue : null,
            toValue : null
        };

        $(ENV.ID_DAP_ONBD_DATE).jqxDoubleCalendar(optionObj);
        $(ENV.ID_DAP_POD_DATE).jqxDoubleCalendar(optionObj);
        $(ENV.ID_DAP_ETD_DATE).jqxDoubleCalendar(optionObj);
        $(ENV.ID_DAP_ETA_DATE).jqxDoubleCalendar(optionObj);
        $(ENV.ID_DAP_CCE_ACPT_DTM).jqxDoubleCalendar(optionObj);
        $(ENV.ID_DAP_GR_DATE).jqxDoubleCalendar(optionObj);
    }
    else
    {
        $(ENV.ID_DAP_POD_DATE).jqxDoubleCalendar({ disabled : false });
        $(ENV.ID_DAP_ETD_DATE).jqxDoubleCalendar({ disabled : false });
        $(ENV.ID_DAP_CCE_ACPT_DTM).jqxDoubleCalendar({ disabled : false });
        $(ENV.ID_DAP_ETA_DATE).jqxDoubleCalendar({ disabled : false });
        $(ENV.ID_DAP_ONBD_DATE).jqxDoubleCalendar({ disabled : false });
        $(ENV.ID_DAP_GR_DATE).jqxDoubleCalendar({ disabled : false });

        var dt = new Date;
        var toDate = new Date(dt.getFullYear(), dt.getMonth() , dt.getDate());
        var fromDate = new Date(dt.getFullYear(), dt.getMonth() , dt.getDate()-30);

        $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar({
            allowKeyboardDelete: false,
            disabled : false,
            fromValue : fromDate,
            toValue : toDate
        });
    }
};

var LayoutViewModel = {
    init: function()
    {
        var dt = new Date;
        var toDate = new Date(dt.getFullYear(), dt.getMonth() , dt.getDate());
        var fromDate = new Date(dt.getFullYear(), dt.getMonth() , dt.getDate()-30);

        $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs({ theme: 'tab1', width: '100%', height: 832 });

        $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar({
            inputWidth: '85px',
            inputHeight: '17px',
            formatString: CelloSession.getDateTimeFormat(),
            enableWeekend: true,
            showWeekNumbers: true,
            fromInputId: 'dap_orderDate_input1',
            toInputId: 'dap_orderDate_input2',
            enableTimeBasedRange: true,
            enableFooter : false,
            allowKeyboardDelete: false,
            fromValue : fromDate,
            toValue : toDate
        });

        $(ENV.ID_IPT_ORDER_DOC_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_ORDER_DOC_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_HBL_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_HBL_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_CONSOL_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_CONSOL_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_MBL_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_MBL_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_STRG_LOC_CD).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_STRG_LOC_CD).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_TRNS_OBJ_TCD).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_TRNS_OBJ_TCD).on('click', CelloComponent.openMultiInputWindow);

        $(ENV.ID_DAP_ONBD_DATE).jqxDoubleCalendar({
            inputWidth: '85px',
            inputHeight: '17px',
            formatString: CelloSession.getDateTimeFormat(),
            enableWeekend: true,
            showWeekNumbers: true,
            fromInputId: 'dap_onbdDate_input1',
            toInputId: 'dap_onbdDate_input2',
            enableTimeBasedRange: true,
            allowNullDate: true,
            allowKeyboardDelete: true,
            enableFooter : false,
            fromValue : null,
            toValue : null
        });

        $(ENV.ID_DAP_POD_DATE).jqxDoubleCalendar({
            inputWidth: '85px',
            inputHeight: '17px',
            formatString: CelloSession.getDateTimeFormat(),
            enableWeekend: true,
            showWeekNumbers: true,
            fromInputId: 'dap_podDate_input1',
            toInputId: 'dap_podDate_input2',
            enableTimeBasedRange: true,
            allowNullDate: true,
            allowKeyboardDelete: true,
            enableFooter : false,
            fromValue : null,
            toValue : null
        });

        $(ENV.ID_IPT_FWDR_ID_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_CARR_ID_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_CB_ID_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_TRUCKER_ID_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_PTNR_ID_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});

        $(ENV.ID_IPT_POL_NODE_CD_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_PODIS_NODE_CD_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_FINAL_ARRP_CD_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_CNEE_ID_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_PLANT_CD_CD).jqxInput({ width : '84px', height : '17px', maxLength: 16});
        $(ENV.ID_IPT_ITR_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_ITR_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_CLR_GRP_ID).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_CLR_GRP_ID).on('click', CelloComponent.openMultiInputWindow);

        $(ENV.ID_IPT_CNTR_CONSOL_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_CNTR_CONSOL_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_INV_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_INV_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_ULD_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_ULD_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_DLVRY_CONSOL_NO).jqxInput({ width : '84px', height : '17px'});
        $(ENV.ID_BTN_DLVRY_CONSOL_NO).on('click', CelloComponent.openMultiInputWindow);

        $(ENV.ID_BTN_PRICE_CAL_LCC_EXL_DOWN).attr('title', 'Excel Download(LCC)');
        $(ENV.ID_BTN_LCC_EXL_TMPLT_DOWN).attr('title', 'LCC Excel Upload Templete');
        $(ENV.ID_BTN_LCC_EXL_UP).attr('title', 'Excel Upload');

        $(ENV.ID_DAP_ETD_DATE).jqxDoubleCalendar({
            inputWidth: '85px',
            inputHeight: '17px',
            formatString: CelloSession.getDateTimeFormat(),
            enableWeekend: true,
            showWeekNumbers: true,
            fromInputId: 'dap_etdDate_input1',
            toInputId: 'dap_etdDate_input2',
            enableTimeBasedRange: true,
            allowNullDate: true,
            allowKeyboardDelete: true,
            enableFooter : false,
            fromValue : null,
            toValue : null
        });

        $(ENV.ID_DAP_ETA_DATE).jqxDoubleCalendar({
            inputWidth: '85px',
            inputHeight: '17px',
            formatString: CelloSession.getDateTimeFormat(),
            enableWeekend: true,
            showWeekNumbers: true,
            fromInputId: 'dap_etdDate_input1',
            toInputId: 'dap_etdDate_input2',
            enableTimeBasedRange: true,
            allowNullDate: true,
            allowKeyboardDelete: true,
            enableFooter : false,
            fromValue : null,
            toValue : null
        });

        $(ENV.ID_DAP_CCE_ACPT_DTM).jqxDoubleCalendar({
            inputWidth: '85px',
            inputHeight: '17px',
            formatString: CelloSession.getDateTimeFormat(),
            enableWeekend: true,
            showWeekNumbers: true,
            fromInputId: 'dap_cceAcptDtm_input1',
            toInputId: 'dap_cceAcptDtm_input2',
            enableTimeBasedRange: true,
            allowNullDate: true,
            allowKeyboardDelete: true,
            enableFooter : false,
            fromValue : null,
            toValue : null
        });

        $(ENV.ID_DAP_GR_DATE).jqxDoubleCalendar({
            inputWidth: '85px',
            inputHeight: '17px',
            formatString: CelloSession.getDateTimeFormat(),
            enableWeekend: true,
            showWeekNumbers: true,
            fromInputId: 'dap_grDate_input1',
            toInputId: 'dap_grDate_input2',
            enableTimeBasedRange: true,
            allowNullDate: true,
            allowKeyboardDelete: true,
            enableFooter : false,
            fromValue : null,
            toValue : null
        });

        $(ENV.ID_DAP_ATA_DATE).jqxDoubleCalendar({
            inputWidth: '85px',
            inputHeight: '17px',
            formatString: CelloSession.getDateTimeFormat(),
            enableWeekend: true,
            showWeekNumbers: true,
            fromInputId: 'dap_ataDate_input1',
            toInputId: 'dap_ataDate_input2',
            enableTimeBasedRange: true,
            allowNullDate: true,
            allowKeyboardDelete: true,
            enableFooter : false,
            fromValue : null,
            toValue : null
        });

        ENV.ID_IPT_AR_CONTRACT_PAY_SUM = '#txt_ar_contractPaySum';
        ENV.ID_IPT_AP_CONTRACT_PAY_SUM = '#txt_ap_contractPaySum';

        var arSpanEle = '<span id="txt_ar_contractPaySum" style="display:inline-block; vertical-align: super; float: left;"></span>';
        PRICE_COMMON.setEleToGridIconBox( $(ENV.ID_GRD_AR_LCC), arSpanEle );

        var apSpanEle = '<span id="txt_ap_contractPaySum" style="display:inline-block; vertical-align: super; float: left;"></span>';
        PRICE_COMMON.setEleToGridIconBox( $(ENV.ID_GRD_AP_LCC), apSpanEle );

        $(ENV.ID_DIV_APLY).toggle();
        //비슷한 기능의 버튼별 그룹핑하면서 Tool Tip 추가
        var etcFuncToolTip = "Mapping TOTVS"   	  + "\n" +
	        				 "Multi. LCC Del." 	  + "\n" +
	        				 "Multi. AP Paty Add" + "\n" +
	        				 "Multi. Pricing(E)";
        $(ENV.ID_BTN_ETC_FUNC).attr("title", etcFuncToolTip);

        var priceToolTip = "AR Pricing" + "\n" +  "AP Pricing";
        $(ENV.ID_BTN_MUL_AR_AP_PRICE_CAL).attr("title", priceToolTip);

        var sndToBmsToolTip = "AR Send To BMS" + "\n" +
        					  "AP Send To BMS" + "\n" +
        					  "AR AP Send To BMS";
        $(ENV.ID_BTN_SND_TO_BMS).attr("title", sndToBmsToolTip);
        
		$(ENV.ID_DIV_LCC_FILTER).toggle();
    },

    addListener: function()
    {
        var changeOrderDateOption = function (event) {

            var dateFrom = $(this).jqxDoubleCalendar('getFromDate');
            var dateTo   = $(this).jqxDoubleCalendar('getToDate');

            if ( dateFrom == null || dateTo == null ) {

                $(ENV.ID_DAP_ORDER_DATE).off("keyup", clearDoubleCalendar);
                $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar({ allowKeyboardDelete: false });
            } else {

                $(ENV.ID_DAP_ORDER_DATE).on("keyup", clearDoubleCalendar);
                $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar({ allowKeyboardDelete: true });
            }
        };

        // 검색영역
        $(ENV.ID_CMB_CLR_JOB_CCD).on('change', function(event){
            var val = event.args.item.value;

            if ( val == 'RFWD' ) {
                $(ENV.ID_CMB_OBJ_LSS_ID).jqxDropDownList({selectedIndex : 1, disabled : false});
            } else {

                $(ENV.ID_CMB_OBJ_LSS_ID).jqxDropDownList('val', '');
                $(ENV.ID_CMB_OBJ_LSS_ID).jqxDropDownList({disabled : true});
            }
        });

        $(ENV.ID_IPT_ORDER_PATY_ID).on('blur change', function(event){
        	var checkedItems = $(ENV.ID_IPT_ORDER_PATY_ID).val().toString().split(",");

        	var option       = {checkboxes: true, placeHolder : "", source : null, displayMember: 'shprBizUnitId', valueMember: 'shprBizUnitId', disabled : false};

        	 if(checkedItems == null || checkedItems.length == 0 || checkedItems[0] == ""){
             	option["source"  ] = null;
             	option["disabled"] = true;

             } else {
             	var filterCondi = new Array();
             	for(var checkedItemsIdx = 0; checkedItemsIdx<checkedItems.length; checkedItemsIdx++){
             		filterCondi.push({key: 'custId', value: checkedItems[checkedItemsIdx]});
             	}
             	var dataSource = gfnFisUtil.arrayFilter(CommonCode.cdShprBizUnitIdAll, filterCondi, "OR");

             	option["source"  ] = dataSource;
             	option["disabled"] = false;
             }

             $(ENV.ID_CMB_SHPR_BIZ_UNIT_ID).jqxDropDownList(option);
        });

        //Service ID 변경시
        $(ENV.ID_CMB_SVC_ID).on('checkChange', function(event){

        	var checkedItems = $(ENV.ID_CMB_SVC_ID).jqxDropDownList('getCheckedItems');

        	var option = {checkboxes: true, placeHolder : "", source : null, displayMember: 'detlSvcNm', valueMember: 'detlSvcId', disabled : null, dropDownWidth: 180 };

        	 if(checkedItems == null || checkedItems.length == 0){
             	option["source"] = null;
             	option["disabled"] = true;
             } else {
             	var filterCondi = new Array();
             	for(var checkedItemsIdx = 0; checkedItemsIdx<checkedItems.length; checkedItemsIdx++){
             		filterCondi.push({key: 'svcId', value: checkedItems[checkedItemsIdx].value});
             	}
             	var dataSource = gfnFisUtil.arrayFilter(CommonCode.cdDetlSvcIdAll, filterCondi, "OR");

             	option["source"] = dataSource;
             	option["disabled"] = false;
             }

            $(ENV.ID_CMB_DETL_SVC_ID).jqxDropDownList(option);
        });
        // 개인화
        $(ENV.ID_BTN_GRID_PRSN_STTG	).on("click", function () {
            $(ENV.ID_GRD_PRICE_CAL_OBJ_LIST).jqxGrid('columnPersonalization');
        });
        $(ENV.ID_BTN_GRID_AR_LCC_PRSN_STTG).on("click", function () {
        	$(ENV.ID_GRD_AR_LCC).jqxGrid('columnPersonalization');
        });
        $(ENV.ID_BTN_GRID_AP_LCC_PRSN_STTG).on("click", function () {
        	$(ENV.ID_GRD_AP_LCC).jqxGrid('columnPersonalization');
        });
        // 토글
        $(ENV.ID_BTN_NO_PRICING).on('click', function ( event ) {
        	$(ENV.ID_DIV_APLY).toggle();
        });

        // 검색조건 팝업
        $(ENV.ID_BTN_ORDER_PATY_ID		).on('click', fn_searchPopup.orderPaty);
        $(ENV.ID_BTN_FWDR_ID			).on('click', fn_searchPopup.forwarder);
        $(ENV.ID_BTN_CARR_ID			).on('click', fn_searchPopup.carrier);
        $(ENV.ID_BTN_CB_ID				).on('click', fn_searchPopup.customsBroker);
        $(ENV.ID_BTN_TRUCKER_ID			).on('click', fn_searchPopup.trucker);
        $(ENV.ID_BTN_POL_NODE_CD		).on('click', fn_searchPopup.pol);
        $(ENV.ID_BTN_PODIS_NODE_CD		).on('click', fn_searchPopup.pod);
        $(ENV.ID_BTN_PLANT_CD			).on('click', fn_searchPopup.plant);
        $(ENV.ID_BTN_FINAL_ARRP_CD		).on('click', fn_searchPopup.finalDestNodeId);
        $(ENV.ID_BTN_CNEE_ID			).on('click', fn_searchPopup.cneeId);
        $(ENV.ID_BTN_PTNR_ID			).on('click', fn_searchPopup.partner);
        $(ENV.ID_BTN_PRICE_CAL_OBJ_ADJST).on('click', fn_searchPopup.priceCalObjAdjstPop);
        $(ENV.ID_BTN_DIST_AMT			).on("click", fn_searchPopup.priceCalDistributionPop);
        $(ENV.ID_BTN_DIST_AMT_01		).on("click", fn_searchPopup.priceCalDistributionPop);

        // 날짜검색조건
        $(ENV.ID_IPT_HBL_NO         			).on("blur change", calendarControl);
        $(ENV.ID_IPT_CONSOL_NO      			).on("blur change", calendarControl);
        $(ENV.ID_IPT_MBL_NO         			).on("blur change", calendarControl);
        $(ENV.ID_IPT_ITR_NO         			).on("blur change", calendarControl);
        $(ENV.ID_IPT_ORDER_DOC_NO   			).on("blur change", calendarControl);
        $(ENV.ID_IPT_CLR_GRP_ID     			).on("blur change", calendarControl);
        $(ENV.ID_IPT_CNTR_CONSOL_NO 			).on("blur change", calendarControl);
        $(ENV.ID_IPT_INV_NO         			).on("blur change", calendarControl);
        $(ENV.ID_IPT_ULD_NO         			).on("blur change", calendarControl);

        // Delete 동시 초기화.
        $(ENV.ID_DAP_ONBD_DATE	 				).on("keyup", clearDoubleCalendar);
        $(ENV.ID_DAP_POD_DATE	 				).on("keyup", clearDoubleCalendar);
        $(ENV.ID_DAP_ETD_DATE	 				).on("keyup", clearDoubleCalendar);
        $(ENV.ID_DAP_CCE_ACPT_DTM				).on("keyup", clearDoubleCalendar);
        $(ENV.ID_DAP_ETA_DATE	 				).on("keyup", clearDoubleCalendar);
        $(ENV.ID_DAP_GR_DATE	 				).on("keyup", clearDoubleCalendar);

        $(ENV.ID_DAP_ETD_DATE	 				).on("valuechanged", changeOrderDateOption);
        $(ENV.ID_DAP_CCE_ACPT_DTM				).on("valuechanged", changeOrderDateOption);
        $(ENV.ID_DAP_ETA_DATE	 				).on("valuechanged", changeOrderDateOption);

        $(ENV.ID_BTN_PRICE_CAL_OBJ_EXL_DOWN		).on('click', GRD_PRICE_CAL_OBJ_LIST.onExcelDownloadMain);
        $(ENV.ID_BTN_PRICE_CAL_LCC_EXL_DOWN		).on('click', GRD_PRICE_CAL_OBJ_LIST.onExcelDownloadLcc);
        $(ENV.ID_BTN_LCC_EXL_TMPLT_DOWN			).on('click', GRD_PRICE_CAL_OBJ_LIST.onExcelDownloadLccAmtZero);
        $(ENV.ID_BTN_LCC_EXL_UP					).on('click', GRD_PRICE_CAL_OBJ_LIST.onExcelUploadLccAmtZero);
        $(ENV.ID_BTN_MUL_AR_AP_PRICE_CAL		).on('click', GRD_PRICE_CAL_OBJ_LIST.onMultiGenTariff);
        $(ENV.ID_BTN_SND_TO_BMS					).on('click', GRD_PRICE_CAL_OBJ_LIST.onBeChkMultiSndToBms);
        $(ENV.ID_BTN_ETC_FUNC					).on('click', GRD_PRICE_CAL_OBJ_LIST.onEtcFunc);
        $(ENV.ID_APLY   			 			).on("click", GRD_PRICE_CAL_OBJ_LIST.onApply);
        $(ENV.ID_BTN_SAVE						).on("click", GRD_PRICE_CAL_OBJ_LIST.onSave);
        $(ENV.ID_BTN_ACPT			 			).on('click', GRD_PRICE_CAL_OBJ_LIST.onMultiArDepntGenTariff);
        $(ENV.ID_BTN_LCCACPT	 				).on('click', GRD_PRICE_CAL_OBJ_LIST.onSelectedArDepntGenTariff);
        $(ENV.ID_BTN_MUL_REJECT	 				).on('click', GRD_PRICE_CAL_OBJ_LIST.onMultiDepntLccEmailSnd);
        $(ENV.ID_BTN_MULTI_EVT_EXL_TMPLT_DOWN	).on('click', GRD_PRICE_CAL_OBJ_LIST.onMultiEvtExcelTmpltDownload);
        $(ENV.ID_BTN_MULTI_EVT_EXL_UP			).on('click', GRD_PRICE_CAL_OBJ_LIST.onMultiEvtExcelUpload);

        $(ENV.ID_BTN_PRICE_CAL_OBJ_AR_PATY_ADD	).on('click', GRD_AR_PATY.onAddPatyPopup);
        $(ENV.ID_BTN_PRICE_CAL_OBJ_AR_PATY_DEL	).on('click', GRD_AR_PATY.onDelPaty);
        $(ENV.ID_BTN_RE_APLY_AR_PATY			).on("click", GRD_AR_PATY.onReAplyArPaty);

        $(ENV.ID_BTN_PRICE_CAL_OBJ_AP_PATY_ADD	).on('click', GRD_AP_PATY.onAddPatyPopup);
        $(ENV.ID_BTN_PRICE_CAL_OBJ_AP_PATY_DEL	).on('click', GRD_AP_PATY.onDelPaty);
        $(ENV.ID_BTN_RE_APPLY_AP_PARTY			).on("click", GRD_AP_PATY.onReAplyApPaty);

        $(ENV.ID_BTN_PRICE_CAL_AR_LCC_DEL		).on('click', GRD_AR_LCC.onDelRow);
        $(ENV.ID_BTN_PRICE_CAL_AR_LCC_SAVE		).on('click', GRD_AR_LCC.onSave);
        $(ENV.ID_BTN_PRICE_CAL_GEN_TRFF			).on('click', GRD_AR_LCC.onGenTariff);
        $(ENV.ID_BTN_PRICE_CAL_ARAP_GEN_TRFF	).on('click', GRD_AR_LCC.onArApGenTariff);
        $(ENV.ID_BTN_PRICE_CAL_BMS_TRMT_AR		).on('click', GRD_AR_LCC.onArSndToBms);
        $(ENV.ID_BTN_APLY						).on('click', GRD_AR_LCC.onLccAplyPop);

        $(ENV.ID_BTN_PRICE_CAL_AP_LCC_DEL		).on('click', GRD_AP_LCC.onDelRow);
        $(ENV.ID_BTN_PRICE_CAL_AP_LCC_SAVE		).on('click', GRD_AP_LCC.onSave);
        $(ENV.ID_BTN_PRICE_CAL_GEN_TRFF_01		).on('click', GRD_AP_LCC.onGenTariff);
        $(ENV.ID_BTN_PRICE_CAL_BMS_TRMT_AP		).on('click', GRD_AP_LCC.onApSndToBms);
        $(ENV.ID_BTN_APLY_01					).on('click', GRD_AP_LCC.onLccAplyPop);
        $(ENV.ID_BTN_DEPNT_LCC_EMAIL_SND		).on('click', GRD_AP_LCC.onDepntLccEmailSnd);

        $(ENV.ID_BTN_PRICE_CAL_LCC_SUMRY_AR_SAVE).on('click', GRD_PRICE_CAL_AR_LCC_SUMRY.onSave);
        $(ENV.ID_BTN_PRICE_CAL_LCC_SUMRY_AR_DEL	).on('click', GRD_PRICE_CAL_AR_LCC_SUMRY.onDelRow);

        $(ENV.ID_BTN_PRICE_CAL_LCC_SUMRY_AP_SAVE).on('click', GRD_PRICE_CAL_AP_LCC_SUMRY.onSave);
        $(ENV.ID_BTN_PRICE_CAL_LCC_SUMRY_AP_DEL	).on('click', GRD_PRICE_CAL_AP_LCC_SUMRY.onDelRow);

        $(ENV.ID_TAB_PRICE_CAL_DETL				).on('selected',fn_selectDetlForTabIndex);

        $(ENV.ID_GRD_PRICE_CAL_OBJ_LIST			).on('celldoubleclick', GRD_PRICE_CAL_OBJ_LIST.onCellDoubleClick);
        $(ENV.ID_GRD_AR_PATY					).on('celldoubleclick', GRD_AR_PATY.onCellDbClick);
        $(ENV.ID_GRD_AP_PATY					).on('celldoubleclick', GRD_AP_PATY.onCellDbClick);
        $(ENV.ID_GRD_AR_LCC						).on('celldoubleclick', GRD_AR_LCC.onCellDoubleClick);
        $(ENV.ID_GRD_AP_LCC						).on('celldoubleclick', GRD_AP_LCC.onCellDoubleClick);

        $(ENV.ID_GRD_AR_PATY					).on('cellclick', GRD_AR_PATY.onCellClick);
        $(ENV.ID_GRD_AP_PATY					).on('cellclick', GRD_AP_PATY.onCellClick);
        $(ENV.ID_GRD_PRICE_CAL_OBJ_LIST			).on("cellclick", function ( e ) {
            if ( GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex() !== e.args.rowindex )
            {
            	GRD_PRICE_CAL_OBJ_LIST.onRowClick(e.args.rowindex);
            	
            	if(PRICE_CONSTANTS.INGT_YN === 'Y'){
					PRICE_COMMON.onResetLccFilter();
            	}
            }
        });

        $(ENV.ID_GRD_PRICE_CAL_OBJ_LIST).on("rowselect rowunselect", function(event) {
            $(ENV.ID_TOTAL1_PRICE_CAL_OBJ_LIST).text(fn_checkItem(ENV.ID_GRD_PRICE_CAL_OBJ_LIST).length);
        });
        $(ENV.ID_GRD_AR_PATY).on("rowselect rowunselect", function(event) {
            $(ENV.ID_TOTAL1_AR_PATY).text(fn_checkItem(ENV.ID_GRD_AR_PATY).length);
			PRICE_COMMON.onCheckArApLccFilter(GRD_AR_PATY, GRD_AR_LCC);
        });
        $(ENV.ID_GRD_AP_PATY).on("rowselect rowunselect", function(event) {
            $(ENV.ID_TOTAL1_AP_PATY).text(fn_checkItem(ENV.ID_GRD_AP_PATY).length);
            PRICE_COMMON.onCheckArApLccFilter(GRD_AP_PATY, GRD_AP_LCC);
        });
        $(ENV.ID_GRD_PRICE_CAL_AR_LCC_SUMRY).on("rowselect rowunselect", function(event) {
            $(ENV.ID_TOTAL1_PRICE_CAL_AR_LCC_SUMRY).text(fn_checkItem(ENV.ID_GRD_PRICE_CAL_AR_LCC_SUMRY).length);
        });
        $(ENV.ID_GRD_PRICE_CAL_AP_LCC_SUMRY).on("rowselect rowunselect", function(event) {
            $(ENV.ID_TOTAL1_PRICE_CAL_AP_LCC_SUMRY).text(fn_checkItem(ENV.ID_GRD_PRICE_CAL_AP_LCC_SUMRY).length);
        });

        $(ENV.ID_BTN_PRICE_CAL_EVT_TRFF).on('click', function(){
            var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
            if ( rowindex < 0 )
            {
                CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
                return;
            }
            if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
            {
            	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complate can not be added or removed.", "warning");
                 return;
            }
            if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
            {
            	 CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
       	 		 return;
            }
            var rowIndexes = GRD_AR_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");
            if(rowIndexes == null || rowIndexes.length ==0)
            {
                CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AR_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
                return;
            }

            var arPatyList = [];

            for(var j = 0; j < rowIndexes.length; ++j)
            {
                var rowindex = rowIndexes[j];
                var rowid 	 = GRD_AR_PATY._grid.jqxGrid("getrowid", rowindex);
                var rowdata = GRD_AR_PATY._dataset.getRowObject(rowid);

                if(rowdata.arClrPosblYn === "N")
                {
                    CelloMessage.alert("", Cello.getResource({termId:"C00095", args:[Cello.getResource({termId:"CLR_POSBL_YN"}), "No"]}) + "<br>" + Cello.getResource({termId:"C00087", args:[Cello.getResource({termId:"PRICE_CAL", index:2})]}), "check"); // When {0} is "{1}". {0} is impossible to proceed.
                    return;
                }

                arPatyList.push(rowdata);
            }

            if ( rowindex < 0 ) {
                CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
                return;
            }

            var mainInput = new CreateDataMainInput();
                mainInput.blpyCcd    = "AR";
                mainInput.trffNorCcd = "E";

            var param = {
                mainInputVo         : mainInput,
                selectedArPatyList  : arPatyList
            };

            fn_searchPopup.eventTrff(param);
        });

        $(ENV.ID_BTN_PRICE_CAL_EVT_TRFF_01).on('click', function(){
            var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
            if ( rowindex < 0 )
            {
                CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
                return;
            }
            if(!APPR_MANAGER.isValidApprScdForPricingAndDel(rowindex))
            {
            	 CelloMessage.alert("Info.", "LCC of PBO for Accrual with Approval progress or complate can not be added or removed.", "warning");
                 return;
            }
            if(!APPR_MANAGER.isValidApprScdForCancel(rowindex))
            {
            	 CelloMessage.alert("Info.", "Canceled LCC of PBO for Accrual can not be added or removed or sent to BMS.", "warning");
       	 		 return;
            }
            var rowIndexes = GRD_AP_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");
            if(rowIndexes == null || rowIndexes.length ==0)
            {
                CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AP_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
                return;
            }

            var apPatyList = [];

            for(var j = 0; j < rowIndexes.length; ++j)
            {
                var rowindex = rowIndexes[j];
                var rowid = GRD_AP_PATY._grid.jqxGrid("getrowid", rowindex);

                var rowdata = GRD_AP_PATY._dataset.getRowObject(rowid);

                if(rowdata.apClrPosblYn === "N")
                {
                    CelloMessage.alert("", Cello.getResource({termId:"C00095", args:[Cello.getResource({termId:"CLR_POSBL_YN"}), "No"]}) + "<br>" + Cello.getResource({termId:"C00087", args:[Cello.getResource({termId:"PRICE_CAL", index:2})]}), "check"); // When {0} is "{1}". {0} is impossible to proceed.
                    return;
                }

                apPatyList.push(rowdata);
            }

            if ( rowindex < 0 ) {
                CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
                return;
            }

            var mainInput = new CreateDataMainInput();
                mainInput.blpyCcd    = "AP";
                mainInput.trffNorCcd = "E";

            var param = {
                mainInputVo         : mainInput,
                selectedApPatyList  : apPatyList
            };

            fn_searchPopup.eventTrff(param);
        });

        $(ENV.ID_GRD_AR_LCC).on("rowselect", function(event) {

        	var rowindex = event.args.rowindex;

        	if ( Array.isArray(rowindex) )  // 전체 셀렉트
        	{
        		var rows 	   = GRD_AR_LCC._grid.jqxGrid('getrows');
        		for ( var i=0; i<rows.length; i++ )
        		{
        			var row = rows[i];
        			if ( row.clrGrpId == "R" || row.clrGrpId == "C" ) {	GRD_AR_LCC._grid.jqxGrid('unselectrow', GRD_AR_LCC._grid.jqxGrid('getrowboundindex', i));	}
        			else if ( row.bmsTrmtYn == "Y" ) 				  { GRD_AR_LCC._grid.jqxGrid('unselectrow', GRD_AR_LCC._grid.jqxGrid('getrowboundindex', i));	}
        		}

        		$(ENV.ID_TOTAL1_AR_LCC).text(fn_checkItem(ENV.ID_GRD_AR_LCC).length);
                GRD_AR_LCC.setArContractPaySum();
                return;
        	}
        	else
        	{
        		var row = GRD_AR_LCC._grid.jqxGrid('getrowdata', rowindex);
        		if ( row.clrGrpId == "R" || row.clrGrpId == "C" )
        		{
        			GRD_AR_LCC._grid.jqxGrid('unselectrow', rowindex);
        		}
        		else
        		{
        			$(ENV.ID_TOTAL1_AR_LCC).text(fn_checkItem(ENV.ID_GRD_AR_LCC).length);
                    GRD_AR_LCC.setArContractPaySum();
        		}
        	}
        });

        $(ENV.ID_GRD_AP_LCC).on("rowselect", function(event) {

        	var rowindex = event.args.rowindex;
        	if ( Array.isArray(rowindex) )
        	{
        		var rows = GRD_AP_LCC._grid.jqxGrid('getrows');
        		for ( var i=0; i<rows.length; i++ )
        		{
        			var row = rows[i];
        			if ( row.clrGrpId == "R" || row.clrGrpId == "C" ) {	GRD_AP_LCC._grid.jqxGrid('unselectrow', GRD_AP_LCC._grid.jqxGrid('getrowboundindex', i));	}
        			else if ( row.bmsTrmtYn == "Y" ) 				  {	GRD_AP_LCC._grid.jqxGrid('unselectrow', GRD_AP_LCC._grid.jqxGrid('getrowboundindex', i)); }
        		}

        		$(ENV.ID_TOTAL1_AP_LCC).text(fn_checkItem(ENV.ID_GRD_AP_LCC).length);
                GRD_AP_LCC.setApContractPaySum();
                return;
        	}
        	else
        	{
        		var row = GRD_AP_LCC._grid.jqxGrid('getrowdata', rowindex);
        		if ( row.clrGrpId == "R" || row.clrGrpId == "C" )
        		{
        			GRD_AP_LCC._grid.jqxGrid('unselectrow', rowindex);
        		}
        		else
        		{
        			$(ENV.ID_TOTAL1_AP_LCC).text(fn_checkItem(ENV.ID_GRD_AP_LCC).length);
                    GRD_AP_LCC.setApContractPaySum();
        		}
        	}
        });

        $(ENV.ID_GRD_AR_LCC).on("rowunselect", function(event) {
            $(ENV.ID_TOTAL1_AR_LCC).text(fn_checkItem(ENV.ID_GRD_AR_LCC).length);
            GRD_AR_LCC.setArContractPaySum();
        });

        $(ENV.ID_GRD_AP_LCC).on("rowunselect", function(event) {
            $(ENV.ID_TOTAL1_AP_LCC).text(fn_checkItem(ENV.ID_GRD_AP_LCC).length);
            GRD_AP_LCC.setApContractPaySum();
        });



        $(ENV.ID_GRD_PRICE_CAL_OBJ_LIST).on('bindingcomplete', function ( event ) {

        	var wEvent 		= window.event || {};
        	var weData 		= wEvent.data  || { varReadindex : 0 };
        	var bcReadindex = weData.varReadindex;

        	var gridObj 	= GRD_PRICE_CAL_OBJ_LIST;
        	var rows 		= gridObj._grid.jqxGrid('getrows');
        	var length 		= rows.length;

        	if ( length > 0 && bcReadindex == 0 )
        	{
        		GRD_PRICE_CAL_OBJ_LIST.onRowClick(0);
        		GRD_PRICE_CAL_OBJ_LIST._grid.jqxGrid('selectcell', 0, 'clrGrpId');
        	}
        	
        	if(PRICE_CONSTANTS.INGT_YN === 'Y') {
				PRICE_COMMON.onResetLccFilter();
			}
        });

        $(ENV.ID_GRD_AR_PATY).on('bindingcomplete', function ( event ) {
			if(PRICE_CONSTANTS.INGT_YN !== 'Y') {
	        	PRICE_COMMON.gridSelectrow.call(GRD_AR_PATY, function(row){
	        		if 	( row.arClrPosblYn == "Y" ) {	return true;	}
	        		else 							{	return false;	}
	        	});
	        }
		});

        $(ENV.ID_GRD_AP_PATY).on('bindingcomplete', function ( event ) {
			if(PRICE_CONSTANTS.INGT_YN !== 'Y') {
	        	PRICE_COMMON.gridSelectrow.call(GRD_AP_PATY, function(row) {
	        		if ( row.apClrPosblYn == "Y" ) {	return true;	}
	        		else 						   {	return false;	}
	        	});
	        }
        });

        $(ENV.ID_BTN_PRICE_CAL_AR_TRFF_SIMUL		).on('click', function(){
            var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
            if ( rowindex < 0 )
            {
                CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
                return;
            }

            var rowIndexes = GRD_AR_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

            if(rowIndexes == null || rowIndexes.length ==0)
            {
                CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AR_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
                return;
            }

            var arPatyList = [];

            for(var j = 0; j < rowIndexes.length; ++j)
            {
                var rowindex = rowIndexes[j];
                var rowid = GRD_AR_PATY._grid.jqxGrid("getrowid", rowindex);

                var rowdata = GRD_AR_PATY._dataset.getRowObject(rowid);

                if(rowdata.arClrPosblYn === "N")
                {
                    CelloMessage.alert("", Cello.getResource({termId:"C00095", args:[Cello.getResource({termId:"CLR_POSBL_YN"}), "No"]}) + "<br>" + Cello.getResource({termId:"C00087", args:[Cello.getResource({termId:"PRICE_CAL", index:2})]}), "check"); // When {0} is "{1}". {0} is impossible to proceed.
                    return;
                }

                arPatyList.push(rowdata);
            }

            if ( rowindex < 0 ) {
                CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
                return;
            }

            var mainInput = new CreateDataMainInput();
                mainInput.blpyCcd    = "AR";
                mainInput.trffNorCcd = "G";

            var param = {
                mainInputVo         : mainInput,
                selectedApPatyList  : arPatyList
            };

            fn_searchPopup.simulTrff(param);
        });

        $(ENV.ID_BTN_PRICE_CAL_AP_TRFF_SIMUL		).on('click', function(){
            var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
            if ( rowindex < 0 )
            {
                CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
                return;
            }

            var rowIndexes = GRD_AP_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

            if(rowIndexes == null || rowIndexes.length ==0)
            {
                CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AR_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
                return;
            }

            var apPatyList = [];

            for(var j = 0; j < rowIndexes.length; ++j)
            {
                var rowindex = rowIndexes[j];
                var rowid = GRD_AP_PATY._grid.jqxGrid("getrowid", rowindex);

                var rowdata = GRD_AP_PATY._dataset.getRowObject(rowid);

                if(rowdata.apClrPosblYn === "N")
                {
                    CelloMessage.alert("", Cello.getResource({termId:"C00095", args:[Cello.getResource({termId:"CLR_POSBL_YN"}), "No"]}) + "<br>" + Cello.getResource({termId:"C00087", args:[Cello.getResource({termId:"PRICE_CAL", index:2})]}), "check"); // When {0} is "{1}". {0} is impossible to proceed.
                    return;
                }

                apPatyList.push(rowdata);
            }

            if ( rowindex < 0 ) {
                CelloMessage.alert("SystemAlert.", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
                return;
            }

            var mainInput = new CreateDataMainInput();
                mainInput.blpyCcd    = "AP";
                mainInput.trffNorCcd = "G";

            var param = {
                mainInputVo         : mainInput,
                selectedApPatyList  : apPatyList
            };

            fn_searchPopup.simulTrff(param);
        });
        
        $(ENV.ID_BTN_AR_LCC_CHECK_TRFF).on('click', function() {
			var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
			if (rowindex < 0) {
				CelloMessage.alert("", Cello.getResource({ termId: "C00015", args: [Cello.getResource({ termId: "ROW" })] }), "check"); // No Content(s) to save.
				return;
			}

			var rowIndexes = GRD_AR_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

			if (rowIndexes == null || rowIndexes.length == 0) {
				CelloMessage.alert("", Cello.getResource({ termId: "C00015", args: [Cello.getResource({ termId: "AR_PATY" }) + " " + Cello.getResource({ termId: "ROW" })] }), "check"); // {1}ì„(ë¥¼) ì„ íƒí•´ ì£¼ì‹­ì‹œì˜¤.
				return;
			}

			var arPatyList = [];

			for (var j = 0; j < rowIndexes.length; ++j) {
				var rowindex = rowIndexes[j];
				var rowid = GRD_AR_PATY._grid.jqxGrid("getrowid", rowindex);

				var rowdata = GRD_AR_PATY._dataset.getRowObject(rowid);

				if (rowdata.arClrPosblYn === "N") {
					CelloMessage.alert("", Cello.getResource({ termId: "C00095", args: [Cello.getResource({ termId: "CLR_POSBL_YN" }), "No"] }) + "<br>" + Cello.getResource({ termId: "C00087", args: [Cello.getResource({ termId: "PRICE_CAL", index: 2 })] }), "check"); // When {0} is "{1}". {0} is impossible to proceed.
					return;
				}

				arPatyList.push(rowdata);
			}

			if (rowIndexes.length > 1) {
				CelloMessage.alert("", Cello.getResource({ termId: gfnContants.termId_13, args: ["Only One Row"] }), "check"); //
				return;
			}

			var POPUP = CELLO_POPUP.createPopup({
				title: 'Check Tariff',
				name: 'FisPriceCalLccCheckTrffPop', 
				url: '/cello/fis/html/fis/comn/pricecal/FisPriceCalLccCheckTrffPop.html', 
				width: 500,
				height: 250,

				closeCallback: function() {
					CELLO_POPUP.destroyPopup("FisPriceCalLccCheckTrffPop");
				},
				destroyCallback: function(result) {
					var mulEvtLccArr = new CreateDataPriceCalEvt();
					mulEvtLccArr.lccCd = result.lccCd;
					mulEvtLccArr.subLccCd = result.subLccCd;
					mulEvtLccArr.refEntyCd = result.refEntyCd;

					var mainInput = new CreateDataMainInput();
					mainInput.blpyCcd = "AR";
					mainInput.trffNorCcd = result.trffNorCcd;

					var param = {
						mainInputVo: mainInput,
						selectedArPatyList: arPatyList,
						fisPriceCalMulPriceCalEvtVo: mulEvtLccArr
					};
					let isEmpty = Object.keys(result).length;
					
					if(isEmpty != 0){
						fn_searchPopup.chkDivideList(param);
					}
				},
				popupArgs: null
			});
			POPUP.show();
		});

		$(ENV.ID_BTN_AP_LCC_CHECK_TRFF).on('click', function() {
			var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();
			if (rowindex < 0) {
				CelloMessage.alert("", Cello.getResource({ termId: "C00015", args: [Cello.getResource({ termId: "ROW" })] }), "check"); // No Content(s) to save.
				return;
			}

			var rowIndexes = GRD_AP_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

			if (rowIndexes == null || rowIndexes.length == 0) {
				CelloMessage.alert("", Cello.getResource({ termId: "C00015", args: [Cello.getResource({ termId: "AR_PATY" }) + " " + Cello.getResource({ termId: "ROW" })] }), "check"); // {1}ì„(ë¥¼) ì„ íƒí•´ ì£¼ì‹­ì‹œì˜¤.
				return;
			}

			var apPatyList = [];

			for (var j = 0; j < rowIndexes.length; ++j) {
				var rowindex = rowIndexes[j];
				var rowid = GRD_AP_PATY._grid.jqxGrid("getrowid", rowindex);

				var rowdata = GRD_AP_PATY._dataset.getRowObject(rowid);

				if (rowdata.arClrPosblYn === "N") {
					CelloMessage.alert("", Cello.getResource({ termId: "C00095", args: [Cello.getResource({ termId: "CLR_POSBL_YN" }), "No"] }) + "<br>" + Cello.getResource({ termId: "C00087", args: [Cello.getResource({ termId: "PRICE_CAL", index: 2 })] }), "check"); // When {0} is "{1}". {0} is impossible to proceed.
					return;
				}

				apPatyList.push(rowdata);
			}

			if (rowIndexes.length > 1) {
				CelloMessage.alert("", Cello.getResource({ termId: gfnContants.termId_13, args: ["Only One Row"] }), "check"); //
				return;
			}

			var POPUP = CELLO_POPUP.createPopup({
				title: 'Check Tariff',
				name: 'FisPriceCalLccCheckTrffPop', 
				url: '/cello/fis/html/fis/comn/pricecal/FisPriceCalLccCheckTrffPop.html', 
				width: 500,
				height: 250,

				closeCallback: function() {
					CELLO_POPUP.destroyPopup("FisPriceCalLccCheckTrffPop");
				},
				destroyCallback: function(result) {
					var mulEvtLccArr = new CreateDataPriceCalEvt();
					mulEvtLccArr.lccCd = result.lccCd;
					mulEvtLccArr.subLccCd = result.subLccCd;
					mulEvtLccArr.refEntyCd = result.refEntyCd;

					var mainInput = new CreateDataMainInput();
					mainInput.blpyCcd = "AP";
					mainInput.trffNorCcd = result.trffNorCcd;

					var param = {
						mainInputVo: mainInput,
						selectedApPatyList: apPatyList,
						fisPriceCalMulPriceCalEvtVo: mulEvtLccArr
					};
					
					let isEmpty = Object.keys(result).length;
					
					if(isEmpty != 0){
						fn_searchPopup.chkDivideList(param);
					}
				},
				popupArgs: null
			});
			POPUP.show();
		});

        $(ENV.ID_BTN_UNSETTLE).on('click', GRD_PRICE_CAL_OBJ_LIST.onUnsettle);

        $(ENV.ID_BTN_AP_ACCEPT).on('click', GRD_AP_LCC.onApAccepted);

    },

    addValidator : function()
    {
        var chkDateType = function(input){
            var metaID = $(input).prev().attr("metaID"),
                arrMetaID = $(input).prev().attr("metaID").split("#");
            return {
                input : input,
                message : Cello.getResource({termId:"C00070", args: [ Cello.getResource({termId : arrMetaID[0], index : arrMetaID[1]}), "31"]}),
                action : 'change',
                rule: function(input){
                    var dateFrom    = $(input).jqxDoubleCalendar('getFromDate');
                    var dateTo      = $(input).jqxDoubleCalendar('getToDate');
                    if(dateFrom != null && dateTo != null){
                        var getDiffTime = new Date(dateTo.getTime() - dateFrom.getTime());
                        var diff = Math.floor(getDiffTime / (1000 * 60 * 60 * 24 ));
                        if(diff > 31){
                            return false;
                        }
                    }
                    return true;
                }
            };
        };

        var chkNullDate = function(input){
            return {
                input : input,
                message : Cello.getResource({termId:"M000070", args: [Cello.getResource({termId : "STAT_DATE"}), Cello.getResource({termId : "END_DATE"})]}),
                action : 'search',
                rule: function(input){
                    var dateFrom = $(input).jqxDoubleCalendar('getFromDate');
                    var dateTo = $(input).jqxDoubleCalendar('getToDate');
                    
                    var inputValDate =  $(ENV.ID_IPT_HBL_NO ).val()         ||
					                    $(ENV.ID_IPT_CONSOL_NO  ).val()     ||
					                    $(ENV.ID_IPT_MBL_NO     ).val()     ||
					                    $(ENV.ID_IPT_ITR_NO     ).val()     ||
					                    $(ENV.ID_IPT_ORDER_DOC_NO).val()    ||
					                    $(ENV.ID_IPT_CLR_GRP_ID).val()      ||
					                    $(ENV.ID_IPT_CNTR_CONSOL_NO).val()  ||
					                    $(ENV.ID_IPT_INV_NO).val()  		||
					                    $(ENV.ID_IPT_ULD_NO).val() 			||
					                    "";
                    if ( input.selector == ENV.ID_DAP_ORDER_DATE && gfnFisStr.isBlank(inputValDate) ) {

                        var allowKeyboardDelete = $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar("allowKeyboardDelete");

                        if((dateFrom == null && dateTo != null) ||
                           (dateTo == null && dateFrom != null))
                        {
                            return false;
                        }

                        if ( !allowKeyboardDelete && dateFrom == null && dateTo == null ) {
                            return false;
                        }

                    } else {
                        if((dateFrom == null && dateTo != null) ||
                           (dateTo == null && dateFrom != null))
                        {
                            return false;
                        }
                    }

                    return true;
                }
            };
        };       
        // Obj. LSS Id Validation - Pricing Job Cd(CLR_JOB_CD)가 'RFWD'일때는 필수 입력 조건이다.
        var chkObjLssId = function ( input ) {
            return{
                input : input,
                message : Cello.getResource({termId:"C00018", args: [ Cello.getResource({termId : 'OBJ_LSS_ID', index : 2})]}),
                action : 'select',
                rule: function ( input ) {
                    var valClrJobCcd = $(ENV.ID_CMB_CLR_JOB_CCD).val();
                    if ( valClrJobCcd == "RFWD" ) {
                        var valueObjLssId = $(ENV.ID_CMB_OBJ_LSS_ID).val();
                        
                        if ( valueObjLssId === null || valueObjLssId === undefined || valueObjLssId == "") {
                        	
                            return false;
                        }
                    }

                    return true;
                }
            };
        };

        var targetObj = $(".search_area")[0];
        $(targetObj).jqxValidator({
            ownerElement :  targetObj,
            focus : false,
            rules: [
                {
                    input : ENV.ID_DAP_ORDER_DATE,
                    message : Cello.getResource({
                        termId : "C00071",
                        args : [Cello.getResource({
                            termId : 'ORDER_DATE',
                            index : 2
                        }), 2]
                    }),
                    action : 'change',
                    rule: function(){
                        var dateFrom = $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar('getFromDate'),
                        dateTo = $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar('getToDate');
                        var diffDate = 0
                        if(dateFrom && dateTo){
                           diffDate = moment([dateTo.getFullYear(), dateTo.getMonth(), dateTo.getDate()]).diff(moment([dateFrom.getFullYear(), dateFrom.getMonth(), dateFrom.getDate()]),'months', true );
                        }
                        if(diffDate > 2){
                            return false
                        }
                        return true
                    }

                },
                     chkNullDate(ENV.ID_DAP_ORDER_DATE),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_ORDER_DOC_NO),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_HBL_NO,null,0,1000),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_CONSOL_NO),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_MBL_NO)
                   ],
        });

        targetObj = $(".search_area")[1];
        $(targetObj).jqxValidator({
            ownerElement : $(".search_area")[1],
            focus : false,
            rules: [
                     chkObjLssId(ENV.ID_CMB_OBJ_LSS_ID),
                     gfnFisValidation.fnCheckMonthPeriod(ENV.ID_DAP_ONBD_DATE, "ONBD_DATE", 1, "ONBD_DATE"),
                     chkNullDate(ENV.ID_DAP_ONBD_DATE),
                     gfnFisValidation.fnCheckMonthPeriod(ENV.ID_DAP_POD_DATE, "POD_DATE", 1, "POD_DATE"),
                     chkNullDate(ENV.ID_DAP_POD_DATE),
                     gfnFisValidation.fnCheckMonthPeriod(ENV.ID_DAP_ETD_DATE, "ETD_DATE", 7, "ETD_DATE"),
                     chkNullDate(ENV.ID_DAP_ETD_DATE),
                     gfnFisValidation.fnCheckMonthPeriod(ENV.ID_DAP_CCE_ACPT_DTM, "CCE_ACPT_DTM", 1, "CCE_ACPT_DTM"),
                     chkNullDate(ENV.ID_DAP_CCE_ACPT_DTM),
                     gfnFisValidation.fnCheckMonthPeriod(ENV.ID_DAP_ETA_DATE, "ETA_DATE", 1, "ETA_DATE"),
                     chkNullDate(ENV.ID_DAP_ETA_DATE),
                     gfnFisValidation.fnCheckMonthPeriod(ENV.ID_DAP_GR_DATE, "GR_DATE", 1, "GR_DATE"),
                     chkNullDate(ENV.ID_DAP_GR_DATE),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_FWDR_ID_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_CARR_ID_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_CB_ID_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_TRUCKER_ID_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_POL_NODE_CD_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_PODIS_NODE_CD_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_FINAL_ARRP_CD_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_CNEE_ID_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_PLANT_CD_CD),
                     gfnFisValidation.chkCodeType(ENV.ID_IPT_PTNR_ID_CD),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_ITR_NO),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumberWithNoUpperCase(ENV.ID_IPT_CLR_GRP_ID),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_CNTR_CONSOL_NO),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_INV_NO),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_ULD_NO),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_STRG_LOC_CD),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_TRNS_OBJ_TCD),
                     gfnFisValidation.chkMultiNoTypeWithLengthAndNumber(ENV.ID_IPT_DLVRY_CONSOL_NO)
                   ],
        });
        // 조회조건 저장 개인화할 targetComponents 설정 
        var targetComponents = [],
            targetENV = {
          // ipt
          ID_IPT_ORDER_PATY_ID: '#ipt_orderPatyId',
          ID_IPT_ORDER_DOC_NO: '#ipt_orderDocNo',
          ID_IPT_HBL_NO: '#ipt_hblNo',
          ID_IPT_CONSOL_NO: '#ipt_consolNo',
          ID_IPT_MBL_NO: '#ipt_mblNo',
          ID_IPT_ITR_NO: '#ipt_itrNo',
          ID_IPT_CLR_GRP_ID: '#ipt_clrGrpId',
          ID_IPT_PLANT_CD_CD: '#ipt_plantCdCd',
          ID_IPT_POL_NODE_CD_CD: '#ipt_polNodeCdCd',
          ID_IPT_PODIS_NODE_CD_CD: '#ipt_podisNodeCdCd',
          ID_IPT_FINAL_ARRP_CD_CD: '#ipt_finalArrpCdCd',
          ID_IPT_CNEE_ID_CD: '#ipt_cneeIdCd',
          ID_IPT_FWDR_ID_CD: '#ipt_fwdrIdCd',
          ID_IPT_CARR_ID_CD: '#ipt_carrIdCd',
          ID_IPT_CB_ID_CD: '#ipt_cbIdCd',
          ID_IPT_TRUCKER_ID_CD: '#ipt_truckerIdCd',
          ID_IPT_CNTR_CONSOL_NO: '#ipt_cntrConsolNo',
          ID_IPT_INV_NO: '#ipt_invNo',
          ID_IPT_ULD_NO: '#ipt_uldNo',
          ID_IPT_STRG_LOC_CD: '#ipt_strgLocCd',
          ID_IPT_TRNS_OBJ_TCD: '#ipt_trnsObjTcd',
          ID_IPT_PTNR_ID_CD: '#ipt_ptnrIdCd',
          ID_IPT_DLVRY_CONSOL_NO: '#ipt_dlvryConsolNo',

          // calendar
          ID_DAP_ORDER_DATE: '#dap_orderDate',
          ID_DAP_ONBD_DATE: '#dap_onbdDate',
          ID_DAP_POD_DATE: '#dap_podDate',
          ID_DAP_ETD_DATE: '#dap_etdDate',
          ID_DAP_ETA_DATE: '#dap_etaDate',
          ID_DAP_GR_DATE: '#dap_grDate',
          ID_DAP_ATA_DATE: '#dap_ataDate',
          ID_DAP_CCE_ACPT_DTM: '#dap_cceAcptDtm',
          
          // combo with checkbox -> customGetSetters
          ID_CMB_CLR_JOB_CCD: '#cmb_clrJobCcd',
          ID_CMB_ORDER_IOB_CCD: '#cmb_orderIobCcd',
          ID_CMB_SHPR_BIZ_UNIT_ID: '#cmb_shprBizUnitId',
          ID_CMB_SVC_ID: '#cmb_svcId',
		  ID_CMB_NO_PRICE_REASON: 'cmb_noPricing',
          ID_CMB_DETL_SVC_ID: '#cmb_detlSvcId',
          ID_CMB_AR_SCD: '#cmb_arScd',
          ID_CMB_AP_SCD: '#cmb_apScd',
          ID_CMB_AR_BMS_SCD: '#cmb_arBmsScd',
          ID_CMB_AP_BMS_SCD: '#cmb_apBmsScd',
          ID_CMB_OBJ_LSS_ID: '#cmb_objLssId',
          ID_CMB_LCC_CHRG_COND_CD: '#cmb_lccChrgCondCd',
          ID_CMB_ORDER_CCD: '#cmb_orderCcd',
          ID_CMB_DIR_PRGS_YN: '#cmb_dirPrgsYn',
          ID_CMB_RFWD_YN: '#cmb_rfwdYn',
          ID_CMB_DEPNT_AR_PRICE_CAL_SCD: '#cmb_depntArPriceCalScd',
          ID_CMB_DEPNT_AP_PRICE_CAL_SCD: '#cmb_depntApPriceCalScd',
          ID_CMB_PRTY_SEL_YN : '#cmb_prtySelYn',
          ID_CMB_DOOR_CHG_YN: '#cmb_doorChgYn',
          ID_CMB_DLVRY_LANE_CD: '#cmb_dlvryLaneCd',
          ID_CMB_TAX_PP_YN: '#cmb_taxPpYn',
          ID_CMB_HUB_CONSOL_YN: '#cmb_hubConsolYn',
          ID_CMB_AP_EVT_PRICE_CAL_SCD: '#cmb_lspEventPricing',
          ID_CMB_AR_LCC_MPG_YN: '#cmb_arLccMpgYn',
          ID_CMB_AP_LCC_MPG_YN: '#cmb_apLccMpgYn',
          ID_CMB_AP_PRICE_CAL_LSP_CNFM_YN: '#cmb_apPriceCalLspCnfmYn',
          ID_CMB_INCO_CD: '#cmb_incoCd',
           
        };
        $.each(targetENV, function(idx, value) {
             if(idx.indexOf("ID_IPT") >= 0) {
              targetComponents.push({ id : value });
             } else if (idx.indexOf("ID_CMB") >= 0) {
              targetComponents.push({ id : value, type : "combo" });
             } else if (idx.indexOf("ID_DAP") >= 0) {
              targetComponents.push({ id : value, type : "doubleCalendar" });
             } else if (idx.indexOf("ID_DDAP") >= 0) {
              targetComponents.push({ id : value, type : "doubleCalendar" });
             }
        });
        
        // test/combo/datetime/doubleCalendar type외의 입력항목을 위한 customGetSetters
        var customGetSetters = [];
        customGetSetters.push({ id : ENV.ID_CMB_SHPR_BIZ_UNIT_ID , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_SVC_ID , getSetter : v_searchConditionManager.multiDropdownGetSetter});
		customGetSetters.push({ id : ENV.ID_CMB_NO_PRICE_REASON , getSetter : v_searchConditionManager.multiDropdownGetSetter});
              customGetSetters.push({ id : ENV.ID_CMB_DETL_SVC_ID , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_AR_SCD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_AP_SCD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_AR_BMS_SCD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_AP_BMS_SCD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_INCO_CD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_LCC_CHRG_COND_CD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_ORDER_CCD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_DEPNT_AR_PRICE_CAL_SCD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_DEPNT_AP_PRICE_CAL_SCD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_DLVRY_LANE_CD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        customGetSetters.push({ id : ENV.ID_CMB_AP_EVT_PRICE_CAL_SCD , getSetter : v_searchConditionManager.multiDropdownGetSetter});
        CelloComponent.searchConditionManager({
         buttonAreaPlaceHolderId : 'searchConditionSavePlaceHolder',
         targetComponents        : targetComponents
         , customGetSetter   : customGetSetters
        }).setOnBeforeLoadValuesOnForm(function(vals){
        	if(vals['ipt_orderPatyId'].value != ''){
        		
        		//var checkedItems = $(ENV.ID_IPT_ORDER_PATY_ID).val().toString().split(",");
        		var checkedItems = vals['ipt_orderPatyId'].value.toString().split(",");

            	var option       = {checkboxes: true, placeHolder : "", source : null, displayMember: 'shprBizUnitId', valueMember: 'shprBizUnitId', disabled : false};

            	 if(checkedItems == null || checkedItems.length == 0 || checkedItems[0] == ""){
                 	option["source"  ] = null;
                 	option["disabled"] = true;

                 } else {
                 	var filterCondi = new Array();
                 	for(var checkedItemsIdx = 0; checkedItemsIdx<checkedItems.length; checkedItemsIdx++){
                 		filterCondi.push({key: 'custId', value: checkedItems[checkedItemsIdx]});
                 	}
                 	var dataSource = gfnFisUtil.arrayFilter(CommonCode.cdShprBizUnitIdAll, filterCondi, "OR");

                 	option["source"  ] = dataSource;
                 	option["disabled"] = false;
                 }

                 $(ENV.ID_CMB_SHPR_BIZ_UNIT_ID).jqxDropDownList(option);
        	} 
        	//calendarControl();
        	 var inputVal =  vals['ipt_hblNo'].value  ||
     		 	 vals['ipt_consolNo'].value       ||
	     		 vals['ipt_mblNo'].value          ||
	     		 vals['ipt_itrNo'].value          ||
	     		 vals['ipt_orderDocNo'].value     ||
	     		 vals['ipt_clrGrpId'].value       ||
	             vals['ipt_cntrConsolNo'].value   ||
	             vals['ipt_invNo'].value  		  ||
	             vals['ipt_uldNo'].value 		  ||
	              "";
 			if (!gfnFisStr.isBlank(inputVal))
 			{
 			 $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar({
 			     disabled : true,
 			     fromValue : null,
 			     toValue : null,
 			     allowKeyboardDelete: true
 			 });
 			
 				 var optionObj = {
 				     disabled : true,
 				     fromValue : null,
 				     toValue : null
 				 };
 			
 				 $(ENV.ID_DAP_ONBD_DATE).jqxDoubleCalendar(optionObj);
 				 $(ENV.ID_DAP_POD_DATE).jqxDoubleCalendar(optionObj);
 				 $(ENV.ID_DAP_ETD_DATE).jqxDoubleCalendar(optionObj);
 				 $(ENV.ID_DAP_ETA_DATE).jqxDoubleCalendar(optionObj);
 				 $(ENV.ID_DAP_CCE_ACPT_DTM).jqxDoubleCalendar(optionObj);
 				 $(ENV.ID_DAP_GR_DATE).jqxDoubleCalendar(optionObj);
 			}
 			else
 			{
 				 $(ENV.ID_DAP_POD_DATE).jqxDoubleCalendar({ disabled : false });
 				 $(ENV.ID_DAP_ETD_DATE).jqxDoubleCalendar({ disabled : false });
 				 $(ENV.ID_DAP_CCE_ACPT_DTM).jqxDoubleCalendar({ disabled : false });
 				 $(ENV.ID_DAP_ETA_DATE).jqxDoubleCalendar({ disabled : false });
 				 $(ENV.ID_DAP_ONBD_DATE).jqxDoubleCalendar({ disabled : false });
 				 $(ENV.ID_DAP_GR_DATE).jqxDoubleCalendar({ disabled : false });
 				
 				 var dt = new Date;
 				 var toDate = new Date(dt.getFullYear(), dt.getMonth() , dt.getDate());
 				 var fromDate = new Date(dt.getFullYear(), dt.getMonth() , dt.getDate()-30);
 				
 				 $(ENV.ID_DAP_ORDER_DATE).jqxDoubleCalendar({
 				     allowKeyboardDelete: false,
 				     disabled : false,
 				     fromValue : fromDate,
 				     toValue : toDate
 				 });
 			}
    
        });
    },
    lazyInit : function(){

        // GRID Create
        GRD_PRICE_CAL_OBJ_LIST.createGrid();

        GRD_AR_PATY.createGrid();
        GRD_AP_PATY.createGrid();

        GRD_AR_LCC.createGrid();

        $(ENV.ID_CMB_CLR_JOB_CCD).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0,
            source : CommonCode.mdm.cdClrJobCcdSrch, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_ORDER_IOB_CCD).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0,
            source : CommonCode.mdm.cdOrderIobCcdSrch, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true });
        $(ENV.ID_CMB_HUB_CONSOL_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0,
           source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true });
        $(ENV.ID_CMB_AR_LCC_MPG_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0,
            source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true });
        $(ENV.ID_CMB_AP_LCC_MPG_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0,
            source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true });

        $(ENV.ID_CMB_SVC_ID).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "",
            source : CommonCode.cdSvcIdSrch, valueMember: 'svcId', displayMember: 'svcNm', autoDropDownHeight: true, dropDownWidth: 180});
        $(ENV.ID_CMB_DETL_SVC_ID).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "",
			source : [ '','' ], valueMember: 'detlSvcId', displayMember: 'detlSvcNm', autoDropDownHeight: true, disabled : true});

		$(ENV.ID_CMB_NO_PRICE_REASON).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.mdm.arApNoPrcReason, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
 		$(ENV.ID_CMB_AR_PRICE_CAL_NONE_REASON).jqxDropDownList({ width : '80px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.arApNoPrcReason, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_AP_PRICE_CAL_NONE_REASON).jqxDropDownList({ width : '80px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.arApNoPrcReason, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        
        $(ENV.ID_CMB_AR_SCD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.arapScd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_AP_SCD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.arapScd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_AR_BMS_SCD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.cdBmsScdSrch, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_AP_BMS_SCD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.cdBmsScdSrch, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_INCO_CD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.mdm.cdIncoCd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_OBJ_LSS_ID).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0, source : CommonCode.cdObjLssId, valueMember: 'patyId', displayMember: 'patyAbbrNm', autoDropDownHeight: true, disabled : true});

        $(ENV.ID_CMB_AR_PRICE_CAL_NONE).jqxDropDownList({ width : '80px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_AP_PRICE_CAL_NONE).jqxDropDownList({ width : '80px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_LCC_CHRG_COND_CD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.mdm.cdFrtChrgCondCd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_ORDER_CCD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.mdm.cdOrderCcd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_DIR_PRGS_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_RFWD_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_PRTY_SEL_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_DOOR_CHG_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_DLVRY_LANE_CD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.mdm.cdDlvryLaneCd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_TAX_PP_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0, source : CommonCode.mdm.cdYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_DEPNT_AR_PRICE_CAL_SCD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.depntArScd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_DEPNT_AP_PRICE_CAL_SCD).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.depntApScd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        $(ENV.ID_CMB_AP_EVT_PRICE_CAL_SCD  	 ).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", source : CommonCode.cdApEvtPriceCalScd, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});
        $(ENV.ID_CMB_AP_PRICE_CAL_LSP_CNFM_YN).jqxDropDownList({ width : '109px', height : '17px', selectedIndex : 0, source : CommonCode.cdApPriceCalLspCnfmYn, valueMember: 'cd', displayMember: 'cdNm', autoDropDownHeight: true});

        //---------[INIT] ORDER PATY ID & SHPR_BIZ_UNIT_ID  -----------------
        $(ENV.ID_IPT_ORDER_PATY_ID).jqxInput({ width : '85px', height : '17px'});

        $(ENV.ID_CMB_SHPR_BIZ_UNIT_ID).jqxDropDownList({ width : '109px', height : '17px', checkboxes: true, placeHolder : "", disabled : false,
            source : [], displayMember: 'shprBizUnitId', valueMember: 'shprBizUnitId', autoDropDownHeight: true});


        LayoutViewModel.addListener();

        gfnFisGrid.addCellDoubleClickForSrchRenderer(ENV.ID_GRD_AR_LCC, GRD_AR_LCC, GRD_AR_LCC.editValidFunc);
    }
};

var fn_selectDetlForTabIndex = function(){
    var selectedItem = $(ENV.ID_TAB_PRICE_CAL_DETL).jqxTabs('selectedItem');

    if (selectedItem === 0) { // AR

        if( PRICE_COMMON.hasNotGrid(ENV.ID_GRD_AR_PATY) )
        {
            GRD_AR_PATY.createGrid();
        }
        if( PRICE_COMMON.hasNotGrid(ENV.ID_GRD_AR_LCC) )
        {
            GRD_AR_LCC.createGrid();
        }

        GRD_AR_PATY.onSearch();
        GRD_AR_LCC.onSearch();

    } else if (selectedItem === 1) { // AP

        if( PRICE_COMMON.hasNotGrid(ENV.ID_GRD_AP_PATY) )
        {
            GRD_AP_PATY.createGrid();
        }
        if( PRICE_COMMON.hasNotGrid(ENV.ID_GRD_AP_LCC) )
        {
            GRD_AP_LCC.createGrid();

            gfnFisGrid.addCellDoubleClickForSrchRenderer(ENV.ID_GRD_AP_LCC, GRD_AP_LCC, GRD_AP_LCC.editValidFunc);
        }

        GRD_AP_PATY.onSearch();
        GRD_AP_LCC.onSearch();

    } else if (selectedItem === 2) { // Lcc Compare

        if( PRICE_COMMON.hasNotGrid(ENV.ID_GRD_PRICE_CAL_AR_LCC_SUMRY) )
        {
            GRD_PRICE_CAL_AR_LCC_SUMRY.createGrid();
        }
        if( PRICE_COMMON.hasNotGrid(ENV.ID_GRD_PRICE_CAL_AP_LCC_SUMRY) )
        {
            GRD_PRICE_CAL_AP_LCC_SUMRY.createGrid();
        }

        GRD_PRICE_CAL_AR_LCC_SUMRY.onSearch();
        GRD_PRICE_CAL_AP_LCC_SUMRY.onSearch();
    }
};

//fix IE not working function startsWith
function startsWith(str, word) {
    return str.lastIndexOf(word, 0) === 0;
}

var v_searchConditionManager = {
	 multiDropdownGetSetter : {
		  get : function(id){
			   var items  = $("#"+id).jqxDropDownList('getCheckedItems');
			   valueArr = [];
				   if(items !== undefined && items !== null && items.length > 0){
				    $.each(items, function (key, value) {
				     valueArr.push(value.value);
				    });
				    return valueArr.toString();
				   }else {
				    return "";
				   }
				  },
				  set : function(id, val){
					  
					  if( startsWith(id.toString(),"cmb_")  ){
						  if(id.toString() != 'cmb_detlSvcId' || (id.toString() == 'cmb_detlSvcId' && $("#"+id).is(":hidden")) ){
							  $("#"+id).jqxDropDownList('uncheckAll'); 
						 }
						 
					  }
					  var valueArr = val.split(",");
				            for (var i = 0; i < valueArr.length; i++) {
				                $("#"+id).jqxDropDownList('checkItem', valueArr[i]);
				    }
		  }
	   }
	};


var GRD_CellRendererImage = {
    scd : function(value){
        if( !gfnFisStr.isBlank(value)){
            var sImageUrl;
            switch(value){
                case "YNP" : sImageUrl = "/cello/web/images/ico/ico_stat5.png"; break;
                case "R"   : sImageUrl = "/cello/web/images/ico/ico_stat1.png"; break;
                case "Y"   : sImageUrl = "/cello/web/images/ico/ico_stat3.png"; break;
                case "G"   : sImageUrl = "/cello/web/images/ico/ico_stat4.png"; break;
                default    : break;
            }
            return GRD_CellRendererImage.getDivNoCusor(sImageUrl);
        }
    },

    srchBtn : function(gcd, funcString, row, columnfield, value, defaulthtml, columnproperties) {
        if( !gfnFisStr.isBlank(gcd)){

            switch(gcd){

                case "order"   :
                case "msrFctr" :
                    return GRD_CellRendererImage.getBtn.call(this, gcd, funcString, row, columnfield, value, defaulthtml, columnproperties);
                    break;

                default  :
                    break;
            }
        }
    },

    bmsScd : function(value){
        if( !gfnFisStr.isBlank(value)){
            var sImageUrl;
            switch(value){
                case "R" :
                case "X" :
                case "T" : sImageUrl = "/cello/web/images/ico/ico_stat1.png"; break;
                case "N" : sImageUrl = "/cello/web/images/ico/ico_stat3.png"; break;
                case "Y" :
                case "I" :
                case "C" : sImageUrl = "/cello/web/images/ico/ico_stat4.png"; break;
                default  : sImageUrl = "/cello/web/images/ico/ico_stat5.png"; break;
            }
            return GRD_CellRendererImage.getDivNoCusor(sImageUrl);
        }
    },

    arapMpgScd : function(value){

        var sImageUrl;
        switch(value){
        	case "NA"  : sImageUrl = "/cello/web/images/ico/ico_stat5.png"; break;
            case "N"   : sImageUrl = "/cello/web/images/ico/ico_stat1.png"; break;
            case "Y"   : sImageUrl = "/cello/web/images/ico/ico_stat4.png"; break;
            default    : sImageUrl = "/cello/web/images/ico/ico_stat5.png"; break;
        }
        return GRD_CellRendererImage.getDivNoCusor(sImageUrl);

    },

    /*
    depntScd : function(value){
        if( !gfnFisStr.isBlank(value)){
            var sImageUrl;
            switch(value){
                case "Z" :
                case "E" : sImageUrl = "/cello/web/images/ico/ico_stat1.png"; break;
                case "Y" : sImageUrl = "/cello/web/images/ico/ico_stat3.png"; break;
                case "S" : sImageUrl = "/cello/web/images/ico/ico_stat4.png"; break;
                default  : sImageUrl = "/cello/web/images/ico/ico_stat5.png"; break;
                break;
            }
            return GRD_CellRendererImage.getDivDepntCusor(sImageUrl);
        }
    },
    */
    bmsScdRefreshBtn : function(funcString, value) {
    	 var div    = '<div class="text_incell_grid" style="text-align: left;">' + value + '</div>';
    	 var button = '<button type="button" onclick="javascript:' + funcString + '" style="margin-left: -1px; width: 17px; height: 17px; border: 0px none; cursor: pointer; position: absolute !important; top: 5px; right: 2%; background:url(/cello/web/images/ico/ico_refresh.png) no-repeat;"></button>';
         return div + button;
    },

    file : function(value){
        var sImageUrl = "/cello/web/css/aui/images/file_icon_20.png";
        return GRD_CellRendererImage.getDivCursor(sImageUrl);
    },

    getDivNoCusor : function (sImageUrl) {
        return "<div style='margin-top : 3px'><img src ='"+ sImageUrl + "'/></div>";
    },

    getDivCursor : function (sImageUrl) {
        return "<div style='margin:3px auto !important;background:url(" + sImageUrl + ") no-repeat; width:20px;height:20px;margin-top:0px;cursor:pointer;'></div>";
    },

    getDivDepntCusor : function ( sImageUrl ) {
        return "<div style='margin-top : 3px'><img src ='"+ sImageUrl + "' style='margin-left : 40px'/></div>";
    },

    getBtn : function (gcd, funcString, row, columnfield, value, defaulthtml, columnprops) {
        var div    = '<div class="text_incell_grid" style="text-align: center;">' + value + '</div>';
        var button = '<button type="button" onclick="javascript:' + funcString + '" style="margin-left: -1px; width: 17px; height: 17px; border: 0px none; cursor: pointer; position: absolute !important; top: 3px; right: 40%; background:url(/cello/web/images/btn/btn_search_ico_s.gif) no-repeat;"></button>';
        return div + button;
    },
};

var MenuService =
{
    param : null,
    setMenuParam : function(param){
        this.param = param;
    },
    doProcess : function(param)
    {
        this.setMenuParam(param);
        if(this.param && this.param.menuId)
        {
            switch(this.param.menuId)
            {
                case PRICE_CONSTANTS.MENU_ID.FISOBHBLENTRY  :
                case PRICE_CONSTANTS.MENU_ID.FISOBMBLENTRY  : this._onSearchPrice(); break;     // MblEntry
            }
        }
    },
    _onSearchPrice : function()
    {
        if(!this.param.hblNo && (this.param.menuId == PRICE_CONSTANTS.MENU_ID.FISOBHBLENTRY))
        {
            throw "Price Search Fail : You must hblNo in menu param.";
        }
        else if(!this.param.mblNo && (this.param.menuId == PRICE_CONSTANTS.MENU_ID.FISOBMBLENTRY))
        {
            throw "Price Search Fail : You must mblNo in menu param.";
        }


        if(this.param.hblNo){
            $(ENV.ID_IPT_HBL_NO).val(this.param.hblNo);
        }
        else if(this.param.mblNo){
            $(ENV.ID_IPT_MBL_NO).val(this.param.mblNo);
        }

        calendarControl();
        Cello.trxEnd = true;

        GRD_PRICE_CAL_OBJ_LIST.onSearch();
    }
};

var PRICE_CAL_DEBUG = {

    debugKeyEvent : function(event){

        if(event.ctrlKey){

            switch(event.keyCode){

                case 120 : // Ctrl + F9 AR Pricing(G) Debug
                    PRICE_CAL_DEBUG.debugGenAr("G");
                    break;
                case 121 : // Ctrl + F10 AR Pricing(E) Debug
                    PRICE_CAL_DEBUG.debugGenAr("E");
                    break;
                case 122 : // Ctrl + F11 AP Pricing(G) Debug
                    PRICE_CAL_DEBUG.debugGenAp("G");
                    break;
                case 123 : // Ctrl + F12 AP Pricing(E) Debug
                    PRICE_CAL_DEBUG.debugGenAp("E");
                    break;
                case 68 : // Ctrl + d Pricing Obj. Adj. 버튼 조정
                    $(ENV.ID_BTN_PRICE_CAL_OBJ_ADJST).toggle();
                    break;
                default :
                    return;
            }
        }

    },
    debugJsonStr : null,
    debugJsonObj : null,

    debugGenAr : function(trffNorCcd){

        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 )
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var rowIndexes = GRD_AR_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length ==0)
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AR_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        var arPatyList = [];

        for(var j = 0; j < rowIndexes.length; ++j)
        {
            var rowindex = rowIndexes[j];
            var rowid = GRD_AR_PATY._grid.jqxGrid("getrowid", rowindex);

            var rowdata = GRD_AR_PATY._dataset.getRowObject(rowid);
            if(rowdata.arClrPosblYn === "N")
            {
                var args = gfnMessage.combineWord(["CLR","STS","Yes"]);
                gfnPopup.fnAlertMessage(gfnContants.MESSAGE.ONLY_POSSIBLE, [args], CelloMessage.MESSAGE_TYPES.CHECK);
                return;
            }
            arPatyList.push(rowdata);
        }



        var mainInput = new CreateDataMainInput();
            mainInput.blpyCcd       = "AR";
            mainInput.trffNorCcd    = trffNorCcd;

        $.requestTransaction({
            data: {
                mainInputVo : mainInput,
                selectedArPatyList : arPatyList
            },
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_901",
            success: function(response){
                if(response.errorcode > -1){
                    GRD_AR_LCC.onSearch();
                    CelloMessage.slidingAlert(response.message[0]);
                }else{
                    var jsonSrchIdx = response.errormsg.indexOf("DEBUG_JSON:");

                    if(jsonSrchIdx == -1){ // 별개의 다른 Error가 발생했을 경우
                        CelloMessage.alert("check.", "AR Pricing(G) Debug", "detail", response.errormsg);
                    } else{
                        PRICE_CAL_DEBUG.debugJsonStr = response.errormsg.substring(jsonSrchIdx + 11, response.errormsg.length);
                        PRICE_CAL_DEBUG.debugJsonStr = PRICE_CAL_DEBUG.debugJsonStr.replace(/[\n|\r]/g, '^BR^');
                        PRICE_CAL_DEBUG.debugJsonObj = JSON.parse(PRICE_CAL_DEBUG.debugJsonStr);

                        var POPUP = CELLO_POPUP.createPopup({
                            title : 'Pricing Debug',
                            name : 'FisPriceCalDebugPop', // 팝업고유명
                            url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalDebugPop.html', // 팝업에 로드할 파일명
                            width : 1500,
                            height : 1000,
                            closeCallback : function(){

                            },
                            destroyCallback : function(){
                            },
                            popupArgs : PRICE_CAL_DEBUG.debugJsonObj
                        });
                        POPUP.show();
                    }
                }
            },
            fail : function(response){
                if(response.errormsg != undefined){

                    CelloMessage.alert("check.", "AR Pricing(G) Debug", "detail", response.errormsg);
                }
            },
            async : false
        });
    },

    debugGenAp : function(trffNorCcd){
        var rowindex = GRD_PRICE_CAL_OBJ_LIST.selectedRowIndex();

        if ( rowindex < 0 ) {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"ROW"})]}), "check"); // No Content(s) to save.
            return;
        }

        var rowIndexes = GRD_AP_PATY._grid.jqxGrid("cello_getCheckedRowIndexes");

        if(rowIndexes == null || rowIndexes.length ==0)
        {
            CelloMessage.alert("", Cello.getResource({termId:"C00015", args:[Cello.getResource({termId:"AP_PATY"}) + " " + Cello.getResource({termId:"ROW"})]}), "check"); // {1}을(를) 선택해 주십시오.
            return;
        }

        var apPatyList = [];

        for(var j = 0; j < rowIndexes.length; ++j)
        {
            var rowindex = rowIndexes[j];
            var rowid = GRD_AP_PATY._grid.jqxGrid("getrowid", rowindex);

            var rowdata = GRD_AP_PATY._dataset.getRowObject(rowid);
            if(rowdata.apClrPosblYn === "N")
            {
                var args = gfnMessage.combineWord(["CLR","STS","Yes"]);
                gfnPopup.fnAlertMessage(gfnContants.MESSAGE.ONLY_POSSIBLE, [args], CelloMessage.MESSAGE_TYPES.CHECK);
                return;
            }
            apPatyList.push(rowdata);
        }

        var mainInput = new CreateDataMainInput();
        mainInput.blpyCcd       = "AP";
        mainInput.trffNorCcd    = trffNorCcd;

        $.requestTransaction({
            data: {
                mainInputVo : mainInput,
                selectedApPatyList : apPatyList
            },
            //read service url
            url: "/cello/fis/integration/json/FIS_PRI_01_901",
            success: function(response){
                if(response.errorcode > -1){
                    GRD_AR_LCC.onSearch();
                    CelloMessage.slidingAlert(response.message[0]);
                }else{
                    var jsonSrchIdx = response.errormsg.indexOf("DEBUG_JSON:");

                    if(jsonSrchIdx == -1){ // 별개의 다른 Error가 발생했을 경우
                        CelloMessage.alert("check.", "AR Pricing(G) Debug", "detail", response.errormsg);
                    } else{
                        PRICE_CAL_DEBUG.debugJsonStr = response.errormsg.substring(jsonSrchIdx + 11, response.errormsg.length);
                        PRICE_CAL_DEBUG.debugJsonObj = JSON.parse(PRICE_CAL_DEBUG.debugJsonStr);

                        var POPUP = CELLO_POPUP.createPopup({
                            title : 'Pricing Debug',
                            name : 'FisPriceCalDebugPop', // 팝업고유명
                            url  : '/cello/fis/html/fis/comn/pricecal/FisPriceCalDebugPop.html', // 팝업에 로드할 파일명
                            width : 1500,
                            height : 1000,
                            closeCallback : function(){

                            },
                            destroyCallback : function(){
                            },
                            popupArgs : PRICE_CAL_DEBUG.debugJsonObj
                        });
                        POPUP.show();
                    }
                }
            },
            fail : function(response){
                if(response.errormsg != undefined){

                    CelloMessage.alert("check.", "AP Pricing(G) Debug", "detail", response.errormsg);
                }
            },
            async : false
        });
    },

    openDebugPop : function(title, errormsg) {

        var divStyle = {
            backgroundColor: "#cccccc",
            opacity: 1,
            zIndex: 8500,
            position: "absolute",
            left: 100,
            top: 100,
            width: '80%',
            height: '20%'
        };

        var strongTitle = $("<strong class='" + CelloMessage.POPUP_CSS_MAP.POPUP_MESSAGE_TITLE + "'>"+ title +"</strong>");
        var divTitle = $("<div>");
        divTitle.attr("id", "debug_title");
        divTitle.append(strongTitle);

        var textarea = $("<textarea>");
        textarea.attr("id", "debug_textarea");
        textarea.val(errormsg);
        textarea.css({ height: '100%', width: '100%', overflow: 'auto'});
        textarea.on("mousedown",function(e){
            e.stopPropagation();
        });

        var aClose = $("<a href class='" + CelloMessage.POPUP_CSS_MAP.POPUP_X_BUTTON + "'>"),
            imgClose = $("<img src='" + CelloMessage.POPUP_SRC_MAP.POPUP_X_BUTTON + "' alt='close'>");

            imgClose.click(function(e){
                e.preventDefault();
                var div = $("#debug_title, #debug_contents");
                div.hide();
                div.remove();
            });
        aClose.append(imgClose);

        var divScreen = $("<div>");
        divScreen.attr("id", "debug_contents").css(divStyle);
        divScreen.append(divTitle).append(aClose).append($("<br>")).append(textarea);
        divScreen.show();

        $(document.body).append(divScreen);

        $("#debug_contents").on("mousedown",function(e){

            e.preventDefault();
            $(document.body).on('mousemove', function(e){
                $("#debug_contents").css("left", e.clientX);
                $("#debug_contents").css("top", e.clientY);
            });
        });

        $("#debug_contents, #debug_title").on("mouseup",function(e){
            $(document.body).off('mousemove');
        });

        return;
    }

};

var clearDoubleCalendar = function(event){
    // Delete 키 막는것.
    if(event.keyCode === 46)
    {
        var thisObj     = $(this);
        var dateFrom    = thisObj.jqxDoubleCalendar('getFromDate');
        var dateTo      = thisObj.jqxDoubleCalendar('getToDate');
        if( !(dateFrom != null && dateTo != null) &&
            !(dateFrom == null && dateTo == null) &&
            (dateFrom == null || dateTo == null))
        {
            thisObj.jqxDoubleCalendar({
                fromValue : null,
                toValue : null
            });
        }
    }
};

$(document).ready(function() {

	PRICE_COMMON.setUseGcdAndTabAlias();

    CommonCode.initCommonCode();

    LayoutViewModel.init();
    LayoutViewModel.addValidator();

    // SRCH box
    var requestParam = {prsnCcd: 'SRCH',
                        rscId: window.CelloSession.getRscId(),
                        scrnCmpntId: 'searchbox',
                        insPersonId: window.CelloSession.getUserId(),
                        prsnObjId: window.CelloSession.getUserId(),
                        prsnObjCcd: 'PRS'};

    $('#searchBox').jqxSearchBox({
        lswRequestParam : requestParam,
        onSearchClick: GRD_PRICE_CAL_OBJ_LIST.onSearch,
        showResetButton: false,
        lswKey: 'fisPriceCal_srch_01',
        enablePersonalize: true
    });

    window.CC.setLocationInfo();
    window.CC.MultiLang();
    Cello.resetAuthority();

    MenuService.doProcess(Cello.getParam());

    $(document).keydown(function(e){
        // Prcing Factor Debugging
        PRICE_CAL_DEBUG.debugKeyEvent(e);

    });
	
	PRICE_COMMON.onLoadChangeNewOriginal();
});
