
/*************************************************************
 * 0. Dataset Define
 *************************************************************/


/*************************************************************
 * 0. Dataset Event
 *************************************************************/


/*************************************************************
 * 1. 화면 각 이벤트 처리를 위한 사용자 정의 object
 *************************************************************/
    
/* ASN Grid */
var GRD_ASN_LIST = {
        
    _CLICKED_ROW_ID : null,

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _dataset: null,
    _datasetName: "asnList",
    _grid: null,
    _columns: null,
    _columnGroups: null,

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function() {
        this._gridSource = {
            datatype: 'dataset',
            datafields: [
                { name: 'orderDocNo', type: 'string' },
                { name: 'shmptNo', type: 'string' },
                { name: 'facEtdDtm', type: 'date' },
                { name: 'polNodeId', type: 'string' },
                { name: 'gasMsrYn', type: 'string' },
                { name: 'gasMsrYnNm', type: 'string', value: 'gasMsrYn', values: { source: FIS_IB_ASN_MGMT_CD._YN, value: 'cd', name: 'cdNm' } }, 
                { name: 'dfmgtMsrRcnt', type: 'number' },
                { name: 'driverLicNo2', type: 'string' },
                { name: 'driverNm2', type: 'string' },
                { name: 'driverTelNo2', type: 'string' },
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

        this._makeDataset();
        this._makeColumns();
        this._makeColumnGroups();

        this._makeGridSource();
        this._gridSource.setLocaldata(this._dataset);
        
        gfnFisGrid.addCellEndEditInSrchRenderer(GRD_ASN_LIST, GRD_ASN_LIST.onGridPopup);

        this._grid = $(ENV.ID_GRD_ASN_LIST).jqxGrid({
            width: '100%',
            height: '200',
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: true,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            useDynamicMode: true,
            selectionmode: 'checkboxextended',
            columns: this._columns,
            columngroups: this._columnGroups,
            source: this._gridSource,
            enablePersonalize: true,
            lswKey: 'fisIbAsnMgmt',
            lswRequestParam : {
                prsnCcd		: 'GRID',
                rscId		: CelloSession.getRscId(),        		//ResourceId : 화면ID
                scrnCmpntId	: ENV.ID_GRD_ASN_LIST.substring(1),     //화면컴포넌트Id : 그리드 DIV Id
                insPersonId	: CelloSession.getUserId(), 			//등록자ID : UserId
                prsnObjId	: CelloSession.getUserId(),   			//개인화대상ID : 개인-UserId/거점-LssId/조직-OrgId
                prsnObjCcd	: 'PRS'                             	//개인화대상구분코드 : 개인-PRS/거점-LSS/조직-ORG
            }
        });
        
        this._grid.jqxGrid("cello_enableRowSelector");
        this._grid.on("rowselect", function() {
            $(ENV.ID_TOTAL1_ASN_LIST).text(fn_checkItem(ENV.ID_GRD_ASN_LIST).length);
        });
        this._grid.on("rowunselect", function() {
            $(ENV.ID_TOTAL1_ASN_LIST).text(fn_checkItem(ENV.ID_GRD_ASN_LIST).length);
        });
        
        gfnFisGrid.enableChangingGridHeight(ENV.ID_GRD_ASN_LIST);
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
     * 2-12. onHistory
     * history 버튼 클릭 시 Popup 호출
     *******************************************************************************/
    
    onHistory : function() {
        
        var rowIndexes = GRD_ASN_LIST._grid.jqxGrid("cello_getCheckedRowIndexes");
        if (rowIndexes == null || rowIndexes.length == 0){
            gfnPopup.fnAlertMessage(gfnContants.MESSAGE.NO_SELECT, [ Cello.getResource({termId:"ROW", alt:"row"}) ]);
            return;
        }
        if (rowIndexes.length > 1) {
            gfnPopup.fnAlertMessage(gfnContants.MESSAGE.TOO_MANY);
            return ;
        }
        
        var hstPopup = CELLO_POPUP.createPopup({
            name: 'FisChgHstP01',
            url: '/cello/fis/html/fis/comn/pop/FisChgHstP01.html',
            title: 'Change History',
            width: '850',
            height:'550',
            popupArgs: {
                basicKeyNm : "ORDER_NO",
                basicKeyVal: GRD_ASN_LIST._grid.jqxGrid("getrowdata", rowIndexes[0]).orderNo
            },
            closeCallback: function(result){
                CELLO_POPUP.destroyPopup("FisChgHstP01");
            },
            destroyCallback: function(result){}
        });

        hstPopup.show();
    },
    
    
    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        this._dataset = AUI.createModule("dataset",
        //Dataset options
        {
            //Dataset ID: 서버 SVO의 접두사를 제외한 변수명과 일치해야 함.
            id: "asnList",
            localmode : false,
            // 이벤트 등록
            events: [{
                ename: AUI.DS_EVENT.LOADCOMPLETE,					//event name
                efunc: function(response)
                {
                    $(ENV.ID_TOTAL2_ASN_LIST).text(GRD_ASN_LIST._dataset.getRowCount());
                },
                econtext: this
            },
            {
                //트랜잭션 성공 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_RESPONSE,
                efunc: function ( response ) {
                    
                    $(ENV.ID_TOTAL3_ASN_LIST).text(response.rowcount);
                    
                    if ( GRD_ASN_LIST._dataset.url() != FIS_IB_ASN_MGMT_URL.ASN_SRCH ) {
                        
                        // 저장 로직에 메일 전송로직 추가 - 트랜잭션 메시지부분 변경
                        if ( GRD_ASN_LIST._dataset.url() == FIS_IB_ASN_MGMT_URL.ASN_SAVE ){  
                            if (response.errorlist.length == "0") {
                                CelloMessage.slidingAlert(response.message[0]);
                                                GRD_ASN_LIST.onSearch();
                            } else {
                                var errorStr = gfnFisUtil.getErrlist(response.errorlist);
                                CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
                            }
                        }else {
                            CelloMessage.slidingAlert(response.message[0]);
                            GRD_ASN_LIST.onSearch();
                        }
                    }
                }
            },
            {
                //트랜잭션 실패 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_ERROR,
                efunc: function (response) {
                    CelloMessage.alert('', response.errormsg, 'warning');
                }
            }],
            dynamicmode: AUI.DS_DYNAMICTYPE.DYNAMIC_APPEND,
            defaultreadcount: 100
        });
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function() {
        
        this._columns = [
            { text: 'ASN No.', datafield: 'orderDocNo', pinned:true, editable: false, cellsalign: 'left', width: '150px', metaID: 'ASN_NO#1', align: 'center' },
            { text: 'Shipment ID', datafield: 'shmptNo', editable: false, cellsalign: 'left', width: '150px', metaID: 'SHMPT_ID#2', align: 'center' },
            { text: 'Factory ETD Datetime', datafield: 'facEtdDtm', columntype: "datetimeinput", cellsalign: 'center', width: '150px', metaID: 'FAC_ETD_DTM#1', align: 'center'
//				,cellsformat 	: CelloSession.getDateTimeFormatToHHMM()
//				,cellsrenderer 	: CelloGrid.renderToLocalTime
//				,initeditor 	: CelloGrid.convertEditorToLocal
//				,geteditorvalue : CelloGrid.convertToServerTime
            },
            { text: 'POL', datafield: 'polNodeId', editable: false, cellsalign: 'left', width: '150px', metaID: 'POL#1', align: 'center'
                ,cellsrenderer	: CelloGrid.cellSrchBtnRenderer("GRD_ASN_LIST.onGridPopup", GRD_ASN_LIST.isEditableColumn)	
            },
            { text: 'Gas Measurement Required Y/N', datafield: 'gasMsrYn', displayfield: 'gasMsrYnNm', columntype: 'dropdownlist', cellsalign: 'center', width: '190px', metaID: 'GAS_MSR_YN#1', align: 'center'
                ,createeditor : function (row, cellvalue, editor) {
                    editor.jqxDropDownList({source : FIS_IB_ASN_MGMT_CD._YN, displayMember: 'cdNm', valueMember: 'cd', autoDropDownHeight: true});
                }	
            },
            { text: 'No. of Times measured', datafield: 'dfmgtMsrRcnt', columntype: 'numberinput', cellsformat: 'd', cellsalign: 'right', width: '150px', metaID: 'DFMGT_MSR_RCNT#2', align: 'center'
                ,createeditor 	: function (row, cellvalue, editor) { editor.jqxNumberInput({ decimalDigits: 0, min : 0}); }
            },
            { text: 'Driver ID', datafield: 'driverLicNo2', cellsalign: 'left', width: '150px', metaID: 'DRIVER_ID#1', align: 'center', columngroup: 'driver201'
//				,cellbeginedit	: GRD_ASN_LIST.isEditableColumn
                ,createeditor 	: function (row, cellvalue, editor) { editor.attr('maxlength', 50);	}
            },
            { text: 'Driver Name', datafield: 'driverNm2', cellsalign: 'left', width: '150px', metaID: 'DRIVER_NM#2', align: 'center', columngroup: 'driver201'
                ,createeditor 	: function (row, cellvalue, editor) { editor.attr('maxlength', 160);	}	
            },
            { text: 'Driver Mobile No.', datafield: 'driverTelNo2', cellsalign: 'left', width: '150px', metaID: 'DRIVER_HP_NO#2', align: 'center', columngroup: 'driver201'
                ,createeditor 	: function (row, cellvalue, editor) { editor.attr('maxlength', 20);	}
            }			
        ];
        
        gfnSetGridClassName(GRD_ASN_LIST, this._columns, true, []);
        
        window.CC.setGrid(this._columns);
    },
    
    /* 그리드 칼럼 그루핑 */
    _makeColumnGroups: function() {
        this._columnGroups = [
            { text: 'driver2', align: 'center', name: 'driver201', align: 'center' },
        ];

        window.CC.setGrid(this._columnGroups);
    
    },
    
    /*******************************************************************************
     * 4-2. onGridPopup : 그리드 팝업
     *******************************************************************************/
    onGridPopup: function(row, datafield, flag, newvalue) {
        
        var popupId 		= "",
            popupSrchObj	= {},
            colValue		= "";
    
        flag = typeof flag !=='undefined' ? flag : true;
        
        if ( ! flag) {
            gfnLoading.showLoading();
            colValue = newvalue;
        } else{
            colValue = GRD_ASN_LIST._grid.jqxGrid('getcellvalue', row, datafield);
        }
        
        switch (datafield) {

            case "polNodeId" :
                popupId 		= "MdmPopPotCdSrchP01";
                popupSrchObj 	= {locId : colValue};
                
                gfnPopup.fnOnGridPopup(GRD_ASN_LIST, row, datafield, popupId, popupSrchObj, 0, flag);
                break;
                
            
            default : 
                break;
        }
    },
    
    /*******************************************************************************
     * 4-3. onApply : Apply 적용
     *******************************************************************************/
    onApply: function(e) {
        
    }
};

var GRD_ASN_ITEM_LIST = {

    /*******************************************************************************
     * 1-0. grid basic property setting
     *******************************************************************************/
    _dataset: null,
    _datasetName: "asnItemList",
    _grid: null,
    _columns: null,

    /*******************************************************************************
     * 1-1. gridSource : grid에 들어갈 데이터 정의 및 setLocalData()로 데이터 입력
     *******************************************************************************/
    _makeGridSource : function() {
        this._gridSource = {
            datatype: 'dataset',
            datafields: [
                { name: 'orderDocNo', type: 'string' }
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

        this._makeDataset();
        this._makeColumns();
        this._makeGridSource();
    
        this._gridSource.setLocaldata(this._dataset);

        this._grid = $(ENV.ID_GRD_ASN_ITEM_LIST).jqxGrid({
            width: '100%',
            height: '273',
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: true,
            columnsheight: 23,
            rowsheight: 23,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            editmode: 'selectedcell',
            enableHeaderTooltips: true,
            selectionmode: 'multiplecellsextended',
            columns: this._columns,
            source: this._gridSource
        });
        
        this._grid.jqxGrid("cello_enableRowSelector");
        
        gfnFisGrid.enableChangingGridHeight(ENV.ID_GRD_ASN_ITEM_LIST);
    },
    
    /*******************************************************************************
     * 3-1. _makeDataset : grid Dataset 생성
     *******************************************************************************/
    _makeDataset: function() {
        this._dataset = AUI.createModule("dataset",
        {
            id: "asnItemList",
            localmode : false,
            events: [{
                ename: AUI.DS_EVENT.LOADCOMPLETE,					//event name
                efunc: function(response)
                {
                    $(ENV.ID_TOTAL2_ASN_ITEM_LIST).text(GRD_ASN_ITEM_LIST._dataset.getRowCount());
                    $(ENV.ID_TOTAL3_ASN_ITEM_LIST).text(GRD_ASN_ITEM_LIST._dataset.getRowCount());
                },
                econtext: this
            },
            {
                //트랜잭션 성공 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_RESPONSE,
                efunc: function ( response ) {
                    
                    if ( GRD_ASN_ITEM_LIST._dataset.url() != FIS_IB_ASN_MGMT_URL.ASN_DETAIL_SRCH )
                    {
                        CelloMessage.slidingAlert(response.message[0]);
                        GRD_ASN_ITEM_LIST.onSearch();
                    }
                }
            },
            {
                //트랜잭션 실패 이벤트
                ename: AUI.DS_EVENT.TRANSACTION_ERROR,
                efunc: function (response) {
                    CelloMessage.alert('', response.errormsg, 'warning');
                }
            }]
        });
    },
    /*******************************************************************************
     * 3-2. _makeColumns : grid 컬럼셋 생성
     *******************************************************************************/
    _makeColumns: function() {
        this._columns = [
            { text: 'ASN No.', datafield: 'orderDocNo', editable: false, cellsalign: 'left', width: '150px', metaID: 'ASN_NO#1', align: 'center' }
        ];

        gfnSetGridClassName(GRD_ASN_ITEM_LIST, this._columns, true, []);
        window.CC.setGrid(this._columns);
    },
    
};


/*******************************************************************************
 * 2. 화면 종속적 처리를 위한 사용자 정의 object
 *******************************************************************************/
var FIS_IB_ASN_MGMT_CD = {
        
        _YN : [{ cd : "", cdNm : "" }],

        mappingTcdInfo : [
          ,{variable : "_YN"					, tcd : "YN"}
        ]
    };

var LayoutViewModel = {
    
    /* 검색조건 Reset 버튼에 대한 function 정의*/	
    reset: function() {
        
    },
    
    
    /* Apply 영역의 Reset 버튼에 대한 function 정의 */
    applyReset: function() {
        
    },
    
    /* init 
     * 검색조건 정의. html searchBox 에 정의된 항목이 있어야함
     * openMultiInputWindow : 검색 시 '+'버튼 클릭 시 Multi input popup 호출
     * ID_CMB ~ : 콤보박스
     * ID_BTN ~ : 버튼
     * ID_IPT ~ : 입력창
     * ID_DAP ~ : 날짜 (jqxDateTimeInput 날짜한칸, jqxDoubleCalendar 날짜두칸from~to)
     * */
    init: function() {
        /*검색조건에 대한 정의*/
        $(ENV.ID_IPT_ASN_NO).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_BTN_ASN_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SHMPT_ID).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_BTN_SHMPT_ID).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_HBL_NO).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_BTN_HBL_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_MBL_NO).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_BTN_MBL_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_ULD_NO).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_BTN_ULD_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_INV_NO).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_BTN_INV_NO).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_PLANT).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_BTN_PLANT).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_TO_NODE).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_IPT_ITEM_DIV_CD_CD).jqxInput({ width : '91px', height : '17px'});
        $(ENV.ID_IPT_ITEM_CD).jqxInput({ width : '91px', height : '17px'});
        $(ENV.ID_IPT_TRNS_MNS_NM).jqxInput({ width : '108px', height : '17px', maxLength : 50});
        $(ENV.ID_IPT_CARR_ID_CD).jqxInput({ width : '91px', height : '17px' });
        $(ENV.ID_IPT_TRUCKER_ID).jqxInput({ width : '91px', height : '17px'});
        $(ENV.ID_IPT_UPD_PERSON_ID_CD).jqxInput({ width : '91px', height : '17px', maxLength : 50});
        
        $(ENV.ID_BTN_UPD_PERSON_ID).on('click', function() {
            AdmPopup.allUserInfoPopup(
                'loginId',
                $(ENV.ID_IPT_UPD_PERSON_ID_CD).val(),
                2,
                false,
                function(){
                },
                function(){
                    var resultObj = CELLO_POPUP.getPopup("allUserInfoPopup").getResult();
                    $(ENV.ID_IPT_UPD_PERSON_ID_CD).val(resultObj.loginId);
                    CELLO_POPUP.destroyPopup("allUserInfoPopup");
                },
                'N',
                'N'
            );
        });

        $(ENV.ID_CMB_CUST).jqxDropDownList({ width : '118px', height : '17px', autoDropDownHeight : true, dropDownWidth : 300
            , selectedIndex : 0, source: FIS_IB_ASN_MGMT_CD._CUST_ID, valueMember: 'custId', displayMember: 'custNm'});
        $(ENV.ID_CMB_STS).jqxDropDownList({ width : '118px', height : '17px', autoDropDownHeight : true
            , selectedIndex : 0, source: FIS_IB_ASN_MGMT_CD._ORDER_PRCSS_SCD, valueMember: 'cd', displayMember: 'cdNm', checkboxes : true, placeHolder : ''});
        $(ENV.ID_CMB_SVC).jqxDropDownList({ width : '118px', height : '17px', autoDropDownHeight : true
            , selectedIndex : 0, source: FIS_IB_ASN_MGMT_CD._SVC_ID, valueMember: 'svcId', displayMember: 'svcNm'});
        $(ENV.ID_CMB_DETL_SVC_TCD).jqxDropDownList({ width : '118px', height : '17px'
            , selectedIndex : 0, source : [ '', '' ], displayMember: 'detlSvcNm', valueMember: 'detlSvcId', autoDropDownHeight: true, disabled : true});
        $(ENV.ID_CMB_ITEM_UNLD_TCD).jqxDropDownList({ width : '118px', height : '17px', autoDropDownHeight : true
            , selectedIndex : 0, source: FIS_IB_ASN_MGMT_CD._ITEM_UNLD_TCD, valueMember: 'cd', displayMember: 'cdNm'});		
        
        var fromDtm = new Date(),
            toDtm	= new Date();
        fromDtm.setDate	(fromDtm.getDate() - 30);
        toDtm.setDate	(toDtm.getDate() + 30);
        $(ENV.ID_DAP_WH_ETA_DTM).jqxDoubleCalendar({ inputWidth: '88px', inputHeight: '17px', formatString: CelloSession.getDateTimeFormat(), enableWeekend: true, showWeekNumbers: true, fromValue: fromDtm, toValue: toDtm });
        $(ENV.ID_DAP_ETA).jqxDoubleCalendar({ inputWidth: '88px', inputHeight: '17px', formatString: CelloSession.getDateTimeFormat(), enableWeekend: true, showWeekNumbers: true, allowNullDate: true, allowKeyboardDelete : true, fromValue: null, toValue: null });
        
        
        /*apply 영역에 대한 정의*/
        $(ENV.ID_CMB_APLY_INTRNS_TRNS_TCD).jqxDropDownList({ width : '115px', height : '17px', autoDropDownHeight : true
            , selectedIndex : 0, source: FIS_IB_ASN_MGMT_CD._INTRNS_DETL_SVC_TCD, valueMember: 'cd', displayMember: 'cdNm'});
        $(ENV.ID_CMB_APLY_TML_INFO_TCD).jqxDropDownList({ width : '115px', height : '17px', autoDropDownHeight : true
            , selectedIndex : 0, source: FIS_IB_ASN_MGMT_CD._TML_INFO_TCD, valueMember: 'cd', displayMember: 'cdNm'});
        $(ENV.ID_IPT_APLY_TO_NODE).jqxInput({ width : '90px', height : '17px'});
        $(ENV.ID_DAP_APLY_PORT_ETA_DTM).jqxDateTimeInput({ width : '115px', height : '17px', formatString: CelloSession.getDateTimeFormatToHHMM(), value: null});
        $(ENV.ID_DAP_APLY_PORT_ATA_DTM).jqxDateTimeInput({ width : '115px', height : '17px', formatString: CelloSession.getDateTimeFormatToHHMM(), value: null});
        $(ENV.ID_DAP_APLY_PORT_ETD_DTM).jqxDateTimeInput({ width : '115px', height : '17px', formatString: CelloSession.getDateTimeFormatToHHMM(), value: null});
        $(ENV.ID_DAP_APLY_PICKUP_FROM_PORT_DTM).jqxDateTimeInput({ width : '115px', height : '17px', formatString: CelloSession.getDateTimeFormatToHHMM(), value: null});
        $(ENV.ID_DAP_APLY_WH_ETA_DTM).jqxDateTimeInput({ width : '115px', height : '17px', formatString: CelloSession.getDateTimeFormatToHHMM(), value: null});
        $(ENV.ID_DAP_APLY_GR_DTM).jqxDateTimeInput({ width : '115px', height : '17px', formatString: CelloSession.getDateTimeFormatToHHMM(), value: null});
        $(ENV.ID_IPT_APLY_TRUCKER).jqxInput({ width : '90px', height : '17px'});
        $(ENV.ID_IPT_APLY_FORWARDER).jqxInput({ width : '90px', height : '17px'});
        $(ENV.ID_IPT_APLY_MRN).jqxInput({ width : '108px', height : '17px'});
        $(ENV.ID_CMB_APLY_DFMGT_YN).jqxDropDownList({ width : '115px', height : '17px', autoDropDownHeight : true
            , selectedIndex : 0, source: FIS_IB_ASN_MGMT_CD._YN, valueMember: 'cd', displayMember: 'cdNm'});
        $(ENV.ID_MIP_APLY_DFMGT_MSR_RCNT).jqxNumberInput({ width : '115px', height : '17px', decimalDigits: 0, min : 0, inputMode : 'simple', decimal: null});
        $(ENV.ID_IPT_APLY_CARR_ID).jqxInput({ width : '90px', height : '17px'});
        $(ENV.ID_DAP_APLY_EMPTY_CNTR_RETURN_DTM).jqxDateTimeInput({ width : '115px', height : '17px', formatString: CelloSession.getDateTimeFormatToHHMM(), value: null});
        $(ENV.ID_IPT_APLY_EMPTY_CNTR_REM).jqxInput({ width : '108px', height : '17px', maxLength: 100});
        $(ENV.ID_IPT_APLY_MBL).jqxInput({ width : '108px', height : '17px', maxLength: 50});
        $(ENV.ID_IPT_APLY_PIN).jqxInput({ width : '108px', height : '17px', maxLength: 50});
        $(ENV.ID_IPT_APLY_ULD_CD).jqxInput({ width : '90px', height : '17px'});
        $(ENV.ID_IPT_APLY_ULD_NO).jqxInput({ width : '108px', height : '17px'});
        $(ENV.ID_IPT_APLY_BROKER).jqxInput({ width : '90px', height : '17px'});
        $(ENV.ID_DAP_APLY_CCE_DTM).jqxDateTimeInput({ width : '115px', height : '17px', formatString: CelloSession.getDateTimeFormatToHHMM(), value: null});
        $(ENV.ID_IPT_APLY_TRNS_NMS_NM).jqxInput({ width : '108px', height : '17px', maxLength: 50});
        
        /*그리드 버튼 대한 정의*/
        $(ENV.ID_BTN_STTG).on('click', function () { $(ENV.ID_GRD_ASN_LIST).jqxGrid('columnPersonalization'); });

        $(ENV.ID_BTN_PRIORITY_CONFIRM).hide();
        $(ENV.ID_BTN_PRIORITY_CONFIRM_CANCEL).hide();
        $(ENV.ID_BTN_PLAN_DAYS_CONFIRM).hide();
        $(ENV.ID_BTN_PLAN_DAYS_CONFIRM_CANCEL).hide();
        $(ENV.ID_BTN_AUTO_GROUP).hide();
        $(ENV.ID_BTN_UNGROUP).hide();
        $(ENV.ID_BTN_GR_CONFIRM).hide();
        $(ENV.ID_BTN_GR_CONFIRM_CANCEL).hide();
        $(ENV.ID_BTN_PREV_DAYS_CALENDAR).hide();
        $(ENV.ID_BTN_ITEM_MASTER_APPLY).hide();
        
        $(ENV.ID_BTN_SAVE_01).hide();
        $(ENV.ID_BTN_SEND_EDI).hide();
        $(ENV.ID_BTN_SEND_EDI_TO_CUSTOM).hide();
        
        $(ENV.ID_BTN_GERP_EXCEL_DOWNLOAD).hide();
        
        $(ENV.ID_BTN_EXCEL_UPLOAD).hide();
        $(ENV.ID_BTN_EXCEL_UPLOAD_PORTAL).hide();
        $(ENV.ID_BTN_EXCEL_UPLOAD_ULD).hide();
        $(ENV.ID_BTN_EXCEL_UPLOAD_TEMPLATE).hide();
        $(ENV.ID_BTN_EXCEL_UPLOAD_TEMPLATE_PORTAL).hide();
        $(ENV.ID_BTN_EXCEL_UPLOAD_TEMPLATE_ULD).hide();
        
        $(ENV.ID_BTN_EXCEL_ITEM_DOWN).hide();
        $(ENV.ID_BTN_EXCEL_WEEK_PLAN_DOWN).hide();
    },
    
    addListener: function() {
    },
    
    addValidator: function() {
        
    }
};


$(document).ready(function() {

    gfnLoadingAsync.showLoading();
    $.when(
    ).done(function(){
        
        GRD_ASN_LIST.createGrid();
        GRD_ASN_ITEM_LIST.createGrid();
    
        LayoutViewModel.init();
        LayoutViewModel.addListener();
        LayoutViewModel.addValidator();
        
        window.CC.setLocationInfo();
        window.CC.MultiLang();
        
        Cello.resetAuthority();
        
        gfnLoadingAsync.hideLoading();
    });
});
