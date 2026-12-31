/*
 * Fis 공통 javascript
 * 
 * 작성자 : 서효범
 * 날  짜 : 2014.03.20
 * 
 * 영역별 Class화된 공통 메서드 제공
 * 
 *  1. gfnFisGrid    	: Grid 공통 기능
 *  2. gfnFisGridProp    : Grid Property 관리
 *  3. gfnFisCombo   	: Combo 공통 기능
 *  4. gfnFisEtc     	: 기타 공통기능
 *  5. gfnFisJqx     	: Jqwidget 공통기능 
 *  6. gfnFisJqxProp 	: Jqwidget Property 관리
 *  7. gfnFisStr			: String공통 기능
 *  8. gfnFisInitJqx		: Jqwidget 초기화 공통 Function
 *  9. gfnFisInitJqxGrid : Grid 초기화 공통 Function
 * 10. gfnFisMDMSCode : MDMS Common Code 조회 공통 Function
 * 11. gfnFisDropDwonList : DropDwonList 공통 기능
 * 12. gfnFisUtil : Util 공통기능
 */

/*
 * Fis Common - Grid관련 공통 메서드
 * 
 * function 리스트
 * 1. makeNewRowData : 신규Row생성시 Data 생성
 * 2. addRow : 그리드 Row 추가
 * 3. delRow : 그리드 Row 삭제
 * 4. getSelectedRowIdx : 그리드 현재 선택된 Row Index
 * 5. getRowData : Index를 Row Data
 * 6. getSelectedRowData : 그리드 현재 선택된 Row Data
 * 
 */
var gfnFisGrid = {
		setNumberInputEvent : function(columns){
			var length = columns.length;
			
			for(var i=0; i< length ;i++){
				if(columns[i].columntype =='numberinput'){
					
					if(columns[i].geteditorvalue ==undefined){ //기존에 cellendedit이 없는 경우
						columns[i].geteditorvalue= function(row, cellvalue, editor){
							// return the editor's value.
							if(editor.val() == null || editor.val() == undefined){						
								editor.jqxNumberInput('setDecimal',null);
							}
						    return editor.jqxNumberInput('getDecimal');
						};
					}
					
					
					if(columns[i].initeditor ==undefined){ //기존에 cellendedit이 없는 경우
						columns[i].initeditor= function(row, cellvalue, editor, celltext, pressedChar){
							// return the editor's value.
							if(editor.val() == null || editor.val() == undefined){						
								editor.jqxNumberInput('setDecimal',null);
							}
						    return editor.jqxNumberInput('getDecimal');
						};
					}
					
				}
			}
		},
		setNumberInputGetEditorValueEvent : function(row, cellvalue, editor){
			// return the editor's value.
			if(editor.val() == null || editor.val() == undefined){						
				editor.jqxNumberInput('setDecimal',null);
			}
		    return editor.jqxNumberInput('getDecimal');
		},
		
		setNumberInputInitEditorEvent : function(row, cellvalue, editor, celltext, pressedChar){
			if(cellvalue == null || cellvalue == undefined){
				editor.jqxNumberInput('setDecimal',null);
			}else{
				editor.jqxNumberInput('setDecimal',cellvalue);
			}
		},
		addEditableCellEndEdit : function(grdNm){
			
			if( navigator.userAgent.indexOf('Firefox') >= 0 ) {
				window.addEventListener("keydown", function(e) {
					window.event = e;
				}, true);
			}
			
			var ESC_KEY_CODE = 27;
			var datafield = [];
			var columns = grdNm._columns; 
			var length = columns.length; 
			
			for(var i=0; i< length; i++){
				if(columns[i].cellsrenderer != undefined){		
					continue;
				}
				
				if(columns[i].cellendedit ==undefined){ //기존에 cellendedit이 없는 경우
					columns[i].cellendedit= function(row, datafield, columntype, oldvalue, newvalue){
						if(null == event || event.keyCode == ESC_KEY_CODE ){
							return ; 
						}
						
						if(event.keyCode == "9"){
							for(var row=0; row<length; row++){
								var nextDatafield = {};
								var chkColumn = grdNm._columns[row].datafield;
								
								if(event.shiftKey){
									if(chkColumn == datafield && row > 0){
										nextDatafield = columns[row-1];
									}
								}else{
									if(chkColumn == datafield && row+1 < length){
										nextDatafield = columns[row+1];
									}
								}
								
								if(nextDatafield.cellsrenderer != undefined){ // 버튼 있음
									if(nextDatafield.datafield.indexOf("atchFileYn") < 0 && nextDatafield.datafield.indexOf("EdiScd") < 0
											&& nextDatafield.datafield.indexOf("EdiTcd") < 0 && nextDatafield.datafield.indexOf("reltdOrderPrgsSts") < 0){
										grdNm._grid.jqxGrid('setcolumnproperty', nextDatafield.datafield, 'editable', true);
									}
								}
							}
						}
					};
				}else{//기존에 cellendedit이 있는 경우에는 거기에 추가해서 만들어준다.
					var handler = columns[i].cellendedit;
					(function() {
						var old_handler = handler;
					    columns[i].cellendedit = function(row, datafield, columntype, oldvalue, newvalue) {
				    		if(event.keyCode == "9"){
				    			for(var row=0; row<length; row++){
				    				var nextDatafield = {};
				    				var chkColumn = grdNm._columns[row].datafield;
				    				
				    				if(event.shiftKey){
				    					if(chkColumn == datafield && row > 0){
				    						nextDatafield = columns[row-1];
				    					}
				    				}else{
				    					if(chkColumn == datafield && row+1 < length){
				    						nextDatafield = columns[row+1];
				    					}
				    				}
				    				
				    				if(nextDatafield.cellsrenderer != undefined){ // 버튼 있음 
				    					if(nextDatafield.datafield.indexOf("atchFileYn") < 0 && nextDatafield.datafield.indexOf("EdiScd") < 0
												&& nextDatafield.datafield.indexOf("EdiTcd") < 0 && nextDatafield.datafield.indexOf("reltdOrderPrgsSts") < 0){
				    						grdNm._grid.jqxGrid('setcolumnproperty', nextDatafield.datafield, 'editable', true);
				    					}
				    				}
				    			}
				    		}
							
							var result = old_handler.apply(this, arguments);
					        return result;
					    };
					})();
				}
			}
		},
		/*
		 * 
		 * 예시
		 * step1 : 각 화면에서 엠디엠 팝업 열어주는 부분을 리팩토링 해준다 -> 예졔는 FisObSrList gridCellPopupEdit 를 참고해준다. 
		 * 
		 * 
		 * step2. 
		 * this._makeColumns(); 뒤에 
		 * gfnFisGrid.addCellEndEditInSrchRenderer(); 선언해준다. 
		 * 
		 * step3.
		 * LayOutViewModel.addListener();뒤에 
		 *gfnFisGrid.addCellDoubleClickForSrchRenderer(); 선언해준다. 
		 * 
		 * 
		 * 
		 * - 버튼 항목이나 더블클릭 이벤트를 피하기 위해 noEventInSrchRenderer: true 사용(20190410, 황지원)
		 * - 버튼 항목이나 더블클릭 이벤트를 강제로 사용하기 위해 useEventInSrchRenderer: true 사용(20190726, 황지원)
		 * 
		 * */
		addCellEndEditInSrchRenderer : function(grdNm,fnCallBack){
			if( navigator.userAgent.indexOf('Firefox') >= 0 ) {
				window.addEventListener("keydown", function(e) {
					window.event = e;
				}, true);
			}
			
			var ESC_KEY_CODE = 27;
			var datafield = [];
			var columns = grdNm._columns; 
			var length = columns.length; 
			
			for(var i=0; i< length; i++){
				//cellsrenderer가 아닌애들은 그냥 무시  
				if(columns[i].cellsrenderer == undefined || columns[i].cellsrenderer == null || columns[i].noEventInSrchRenderer){		
					continue;
				}
				
				if(CelloGrid.cellSrchBtnRenderer().toString() == columns[i].cellsrenderer.toString() || columns[i].useEventInSrchRenderer){
					
					if(columns[i].cellendedit ==undefined){ //기존에 cellendedit이 없는 경우
						columns[i].cellendedit= function(row, datafield, columntype, oldvalue, newvalue){
							if(null == event || event.keyCode == ESC_KEY_CODE ){
								return ; 
							}
							
							if(newvalue != oldvalue){ // 값이 변경이 되었으며, newvalue에 값이 있을 경우 validation check
								if(newvalue != null && newvalue != "" && newvalue != undefined){	
									newvalue = newvalue.substr(0,99);
									fnCallBack(row,datafield,false,newvalue);
								}else{
									grdNm._grid.jqxGrid('setcolumnproperty', datafield, 'editable', false);
								}
							}else{
								grdNm._grid.jqxGrid('setcolumnproperty', datafield, 'editable', false);
							}
						};
					}else{//기존에 cellendedit이 있는 경우에는 거기에 추가해서 만들어준다.
						var handler = columns[i].cellendedit;
						(function() {
						    var old_handler = handler;
						    columns[i].cellendedit= function(row, datafield, columntype, oldvalue, newvalue) {
						        var result = old_handler.apply(this, arguments);
						    	newvalue = newvalue.substr(0,99);
						        fnCallBack(row,datafield,false,newvalue);
						        return result;
						    };
						})();
					}
				}
			}
		},
		
		addMergedCellEndEditInSrchRenderer : function(grdNm, fnCallBack, defCustomFuncNm){
			var ESC_KEY_CODE = 27
				,datafield = []
				,columns = grdNm._columns
				,length = columns.length
				,cellMergeCustomFunctionName = defCustomFuncNm || "function mergeCellSrchBtnRenderer";
			
			for(var i=0; i< length; i++){
				//cellsrenderer가 아닌애들은 그냥 무시  
				if(columns[i].cellsrenderer == undefined || columns[i].cellsrenderer == null || columns[i].noEventInSrchRenderer){		
					continue;
				}
				
				if(CelloGrid.cellSrchBtnRenderer().toString() == columns[i].cellsrenderer.toString() ||
					columns[i].cellsrenderer.toString().substring(0, columns[i].cellsrenderer.toString().indexOf("(")) === cellMergeCustomFunctionName || 
					columns[i].useEventInSrchRenderer ){
					
					if(columns[i].cellendedit ==undefined){ //기존에 cellendedit이 없는 경우
						columns[i].cellendedit= function(row, datafield, columntype, oldvalue, newvalue){
							if(null == event || event.keyCode == ESC_KEY_CODE ){
								return ; 
							}

							if(typeof newvalue === "object"){
								newvalue = newvalue.value;
							}
							
							if(newvalue != oldvalue){ // 값이 변경이 되었으며, newvalue에 값이 있을 경우 validation check
								if(newvalue != null && newvalue != "" && newvalue != undefined){	
									newvalue = newvalue.substr(0,99);
									fnCallBack(row,datafield,false,newvalue);
								}else{
									grdNm._grid.jqxGrid('setcolumnproperty', datafield, 'editable', false);
								}
							}else{
								grdNm._grid.jqxGrid('setcolumnproperty', datafield, 'editable', false);
							}
						};
					}else{//기존에 cellendedit이 있는 경우에는 거기에 추가해서 만들어준다.
						var handler = columns[i].cellendedit;
						(function() {
						    var old_handler = handler;
						    columns[i].cellendedit= function(row, datafield, columntype, oldvalue, newvalue) {

						    	if(typeof newvalue === "object"){
									newvalue = newvalue.value;
								}
						    	
						        var result = old_handler.apply(this, arguments);
						    	newvalue = newvalue.substr(0,99);
						        fnCallBack(row,datafield,false,newvalue);
						        return result;
						    };
						})();
					}
					
					
				}
			}
		},
		
		addCellDoubleClickForSrchRenderer : function(envId,grdNm,editFunc){
			var ESC_KEY_CODE = 27;
			var columns = grdNm._columns; 
			var datafield = getDatafieldUsingSrchRenderer(columns);
			
			if($._data( grdNm._grid[0], "events" ).celldoubleclick != undefined){
				//존재한다면 기존에 걸리 이벤트에 추가함 
				var handler = $._data( grdNm._grid[0], "events" ).celldoubleclick[0].handler;
				(function() {
				    var old_handler = handler;
				    $._data( grdNm._grid[0], "events" ).celldoubleclick[0].handler= function(e) {
				    	// 해당 함수를 안에 넣고 extend 하는 것이다. 
				        var result = old_handler.apply(this, arguments);
				        fnCellDoubleClick(e);
				        return result;
				    };
				})();
			}else{
				//존재하지 않는다면 그냥 event 달아줘도 됨
				$(envId).on('celldoubleclick',function(e){
					fnCellDoubleClick(e);
				});
			}
			
			function fnCellDoubleClick(event){
				var originalEvent = event.args.originalEvent;
				var cell = grdNm._grid.jqxGrid('getselectedcell');
				
				if(editFunc!= undefined){
					if(!editFunc(event.args.rowindex,event.args.datafield)){
						return ;
					}
				}
				
				try{
					var editCell = grdNm._grid.jqxGrid("editcell");
				}catch(e){
					var editCell = undefined;
				}
				if(datafield.toString().indexOf(event.args.datafield) >-1 ){
					if(cell && cell.rowindex == event.args.rowindex){
						if(originalEvent.target.nodeName == "BUTTON"|| (editCell != undefined && editCell.datafield != event.args.datafield)){
							return false;
						}
						grdNm._grid.jqxGrid('setcolumnproperty', event.args.datafield, 'editable', true);
						grdNm._grid.jqxGrid('begincelledit', cell.rowindex, event.args.datafield);
					}
				}
			}
			
			function getDatafieldUsingSrchRenderer(columns){
				var result = [];
				var length = columns.length; 
				for(var i=0; i < length ; i++){
					if(columns[i].cellsrenderer == undefined || columns[i].cellsrenderer == null || columns[i].noEventInSrchRenderer){		
						continue;
					}
					
					if(CelloGrid.cellSrchBtnRenderer().toString() == columns[i].cellsrenderer.toString() || columns[i].useEventInSrchRenderer )//cellsrenderer를 ADM꺼 안쓰고 커스텀마이징해서 쓰는데서 필요 
					{
						result.push(columns[i].datafield); 
					}
				}
				
				return result; 
			}
			
			
			//ESC KEY 처리
			//esc key처리를 위해 keydown event 를 걸어주엇다. 
			if($._data( grdNm._grid[0], "events" ).keydown == undefined){
				var handler = $._data( grdNm._grid[0], "events" ).keydown[0].handler;
				(function() {
				    var old_handler = handler;
				    $._data( grdNm._grid[0], "events" ).keydown[0].handler= function(e) {
				    	// 해당 함수를 안에 넣고 extend 하는 것이다. 
				        var result = old_handler.apply(this, arguments);
				        fnEscKeyException(e);
				        return result;
				    };
				})();
			}else{
				$(envId).on('keydown',function(e){
					fnEscKeyException(e);
				});
			}
			
			function fnEscKeyException(e){
				
				if(e.keyCode ==ESC_KEY_CODE){
					var editCell;
					// esc key를 눌었을 떄, edit상태인 cell을 잡는다. 없으면 undefined 
					try{
						editCell = $(envId).jqxGrid('editcell');
					}catch(e){
						editCell = undefined; 
					}
					try{
						if(editCell != undefined && editCell != null){
							if(datafield.toString().indexOf(editCell.datafield) >-1 ){
								$(envId).jqxGrid("endcelledit", editCell.row, editCell.column, true);
								$(envId).jqxGrid('setcolumnproperty', editCell.column, 'editable', false);
							}
						}else{
							
						}
							
					 }catch(e){}
				}
			}
				
		},
		
		addMergedCellDoubleClickForSrchRenderer : function(envId,grdNm,editFunc, defCustomFuncNm){

			var ESC_KEY_CODE = 27
				,columns = grdNm._columns 
				,datafield = getDatafieldUsingSrchRenderer(columns, defCustomFuncNm)
				,cellMergeCustomFunctionName = defCustomFuncNm || "function mergeCellSrchBtnRenderer";
			
			if($._data( grdNm._grid[0], "events" ).celldoubleclick != undefined){
				//존재한다면 기존에 걸리 이벤트에 추가함 
				var handler = $._data( grdNm._grid[0], "events" ).celldoubleclick[0].handler;
				(function() {
				    var old_handler = handler;
				    $._data( grdNm._grid[0], "events" ).celldoubleclick[0].handler= function(e) {
				    	// 해당 함수를 안에 넣고 extend 하는 것이다. 
				        var result = old_handler.apply(this, arguments);
				        fnCellDoubleClick(e);
				        return result;
				    };
				})();
			}else{
				//존재하지 않는다면 그냥 event 달아줘도 됨
				$(envId).on('celldoubleclick',function(e){
					fnCellDoubleClick(e);
				});
			}
			
			function fnCellDoubleClick(event){
				var originalEvent = event.args.originalEvent;
				var cell = grdNm._grid.jqxGrid('getselectedcell');
				
				if(editFunc!= undefined){
					if(!editFunc(event.args.rowindex,event.args.datafield)){
						return ;
					}
				}
				
				try{
					var editCell = grdNm._grid.jqxGrid("editcell");
				}catch(e){
					var editCell = undefined;
				}
				if(datafield.toString().indexOf(event.args.datafield) >-1 ){
					if(cell && cell.rowindex == event.args.rowindex){
						if(originalEvent.target.nodeName == "BUTTON"|| (editCell != undefined && editCell.datafield != event.args.datafield)){
							return false;
						}
						grdNm._grid.jqxGrid('setcolumnproperty', event.args.datafield, 'editable', true);
						grdNm._grid.jqxGrid('begincelledit', cell.rowindex, event.args.datafield);
					}
				}
			}
			
			function getDatafieldUsingSrchRenderer(columns, defCustomFuncNm){
				var result = []
					,length = columns.length 
					,cellMergeCustomFunctionName = defCustomFuncNm || "function mergeCellSrchBtnRenderer";
				
				for(var i=0; i < length ; i++){
					if(columns[i].cellsrenderer == undefined || columns[i].cellsrenderer == null || columns[i].noEventInSrchRenderer){		
						continue;
					}
					
					if(CelloGrid.cellSrchBtnRenderer().toString() == columns[i].cellsrenderer.toString() ||
						columns[i].cellsrenderer.toString().substring(0, columns[i].cellsrenderer.toString().indexOf("(")) === cellMergeCustomFunctionName || 
						columns[i].useEventInSrchRenderer ){
						result.push(columns[i].datafield); 
					}
				}
				
				return result; 
			}
			
			
			//ESC KEY 처리
			//esc key처리를 위해 keydown event 를 걸어주엇다. 
			if($._data( grdNm._grid[0], "events" ).keydown == undefined){
				var handler = $._data( grdNm._grid[0], "events" ).keydown[0].handler;
				(function() {
				    var old_handler = handler;
				    $._data( grdNm._grid[0], "events" ).keydown[0].handler= function(e) {
				    	// 해당 함수를 안에 넣고 extend 하는 것이다. 
				        var result = old_handler.apply(this, arguments);
				        fnEscKeyException(e);
				        return result;
				    };
				})();
			}else{
				$(envId).on('keydown',function(e){
					fnEscKeyException(e);
				});
			}
			
			function fnEscKeyException(e){
				
				if(event.keyCode ==ESC_KEY_CODE){
					var editCell;
					// esc key를 눌었을 떄, edit상태인 cell을 잡는다. 없으면 undefined 
					try{
						editCell = $(envId).jqxGrid('editcell');
					}catch(e){
						editCell = undefined; 
					}
					try{
						if(editCell != undefined && editCell != null){
							if(datafield.toString().indexOf(editCell.datafield) >-1 ){
								$(envId).jqxGrid("endcelledit", editCell.row, editCell.column, true);
								$(envId).jqxGrid('setcolumnproperty', editCell.column, 'editable', false);
							}
						}else{
							
						}
							
					 }catch(e){}
				}
			}
				
		
		},

		/*
		 * 신규Row생성시 Data 생성
		 * 
		 * gridCols : 그리드 컬럼정보를 담고있는 ENV
		 * defaultValues : 신규Row 생성시 Default설정
		 */
		makeNewRowData : function(gridCols, defaultValues){
			
			if(gridCols == null || gridCols == undefined){
				gfnFisEtc.errorOccur("gfnFisGrid.makeNewRowData", "Check parameter [gridCols]");
				return;
			}
			
			var returnNewRowData = {}; // 신규RowData 선언
			
			for(var grdColsCount=0; grdColsCount<gridCols.length; grdColsCount++){
				var grdColDataField = gridCols[grdColsCount].datafield;
				var fieldValue = "";
				
				// default설정값이 있다면 설정한다.
				if(defaultValues != null){
					var defaultValue = defaultValues[grdColDataField];
					
					if(defaultValue != null){
						fieldValue = defaultValue;
					}
				}
				
				returnNewRowData[grdColDataField] = fieldValue;
				
			}
			
			returnNewRowData["_U"] = false;
			returnNewRowData["_I"] = true;
		   
			return returnNewRowData;
			
			
		},
		
		/*
		 * 그리드 Row 추가
		 * 
		 * gridId : 그리드 ID
		 * newRowData : 신규 Row Data
		 * beginColId : Row 추가후 focus되는 컬럼
		 */
		/*
		 * !!!!!!!!! 삭제 2014.04.14 불필요로 인한 폐기
		addRow : function(gridId, newRowData, beginColId){
			
			var gridObj = $(gridId);

			if(gridObj.length < 1){
				gfnFisEtc.errorOccur("gfnFisGrid.addRow", "Check parameter [gridId]");
				return;
			}
			
			if(newRowData == null || newRowData == undefined){
				gfnFisEtc.errorOccur("gfnFisGrid.addRow", "Check parameter [newRowData]");
				return;
			}
			
			gridObj.jqxGrid('addrow', null, newRowData, "top");
			gridObj.jqxGrid('ensurerowvisible', 0);
			
			if(beginColId != null){
				gridObj.jqxGrid('selectcell', 0, beginColId);
				gridObj.jqxGrid('begincelledit', 0, beginColId);
			}
			
		},
		*/
		
		/*
		 * 그리드 Row 삭제
		 * 
		 * gridId : 그리드 ID
		 */
		/*
		 * !!!!!!!!! 삭제 2014.04.14 불필요로 인한 폐기
		delRow : function(gridId){
			
			var gridObj = $(gridId);

			if(gridObj.length < 1){
				gfnFisEtc.errorOccur("gfnFisGrid.delRow", "Check parameter [gridId]");
				return;
			}
			
			var rowsCount = gridObj.jqxGrid("getdatainformation").rowscount;
			
			if(rowsCount == 0){
				return;
			}
			
			var selectedCell = gridObj.jqxGrid("getselectedcell");
			
			if(selectedCell == null || selectedCell == undefined){
				CelloMessage.alert("Info.", "Please select row");
				return;
			}
			
			var selectedRowIdx = selectedCell.rowindex;
			var rowId = gridObj.jqxGrid("getrowid", selectedRowIdx);
			
			var rowData = gridObj.jqxGrid("getrowdata", selectedRowIdx);
			
			var isInsert = rowData["_I"];
			
			if(!isInsert){
				CelloMessage.alert("Info.", "This row can't delete");
				return;
			}
			
			gridObj.jqxGrid("deleterow", rowId);
			
		},
		*/
		
		/*
		 * 그리드 현재 선택된 Row Index
		 * 
		 * gridId : 그리드 ID
		 */
		/*
		 * !!!!!!!!! 삭제 2014.04.14 불필요로 인한 폐기
		getSelectedRowIdx : function(gridId){
			
			var gridObj = $(gridId);

			if(gridObj.length < 1){
				gfnFisEtc.errorOccur("gfnFisGrid.getSelectedRowIdx", "Check parameter [gridId]");
				return;
			}
			
			var selectedCell = gridObj.jqxGrid("getselectedcell");
			
			if(selectedCell == null || selectedCell == undefined){
				gfnFisEtc.errorOccur("gfnFisGrid.getSelectedRowIdx", "Can not find selectedRowIdx");
				return;
			}
			
			var selectedRowIdx = selectedCell.rowindex;
			
			return selectedRowIdx;
		},
		*/
		
		/*
		 * Index를 Row Data
		 * 
		 * gridId : 그리드 ID
		 * rowIdx : Row Index
		 */
		/*
		 * !!!!!!!!! 삭제 2014.04.14 불필요로 인한 폐기
		getRowData : function(gridId, rowIdx){
			
			var gridObj = $(gridId);

			if(gridObj.length < 1){
				gfnFisEtc.errorOccur("gfnFisGrid.getRowData", "Check parameter [gridId]");
				return;
			}
			
			if(rowIdx == null){
				gfnFisEtc.errorOccur("gfnFisGrid.getRowData", "Check parameter [rowIdx]");
				return;
			}
			
			var rowData = gridObj.jqxGrid("getrowdata", rowIdx);
			
			return rowData;
		},
		*/
		
		
		/*
		 * 그리드 현재 선택된 Row Data
		 */
		/*
		 * !!!!!!!!! 삭제 2014.04.14 불필요로 인한 폐기
		getSelectedRowData : function(gridId){
			
			var selectedRowIdx = gfnFisGrid.getSelectedRowIdx(gridId);
			
			if(selectedRowIdx == null || selectedRowIdx == undefined){
				gfnFisEtc.errorOccur("gfnFisGrid.getSelectedRow", "Can not found seleted row index");
				return;
			}
			
			var rowData = gfnFisGrid.getRowData(gridId, selectedRowIdx);
			
			return rowData;
			
		},
		*/
		
		/*
		 * 그리드 Column Type 
		 * 
		 * @col : column 정보 obj
		 */
		getColumnType : function(col){
			
			if(col == null || col == undefined){
				gfnFisEtc.errorOccur("gfnFisGrid.getColumnType", "Check parameter [col]");
				return;
			}
			
			var columnType = col.columntype;
			
			var returnColType = "";
			
			switch(columnType){
			
				// 기본적인 input 타입(문자입력) 에 대해서는 기술을 하지 않아서 undefined임.
				case "textbox":
				case null:
				case undefined:
					returnColType = "textbox";
					break;
				case "number":
				case "numberinput":
					returnColType = "numberinput";
					break;
				case "datetimeinput":
					returnColType = "datetimeinput";
					break;
				case "combobox":
					returnColType = "combobox";
					break;
				default:
					gfnFisEtc.errorOccur("gfnFisGrid.getColumnType", "Can not found grid column type input[" + columnType + "]");
					return;
					break;
			
			}
			
			return returnColType;
		},
		
		/*
		 * column type별 기본 세팅
		 */
		setColDefault : function(columnType, gridObj, datafield){
			
			switch(columnType){
				case "textbox": 
					gfnFisGrid.setColInput(gridObj, datafield);
					break;
				case "numberinput":
					gfnFisGrid.setColNumberinput(gridObj, datafield);
					break;
				case "datetimeinput":
					break;
				case "combobox" :
					break;
			}
		},
		
		/*
		 * 기본 입력 컬럼에 대한 초기화
		 */
		setColInput : function(gridObj, datafield){

		},
		
		/*
		 * 숫자입력 컬럼에 대한 초기화
		 */
		setColNumberinput : function(gridObj, datafield){
			
			var getColProp = gfnFisGridProp.getDefaultColProp("numberinput");
			
			// columntype이 numberinput 세팅되어야지만 동작됨.
			gridObj.jqxGrid("setcolumnproperty", datafield, "columntype", "numberinput");
			
			// focus out 된 상태에서 format이 적용되기 위한 설정
			gridObj.jqxGrid("setcolumnproperty", datafield, "cellsformat", "f");
			
			// jqxNumber Input 생성
			gridObj.jqxGrid("setcolumnproperty", datafield, "createeditor"
					        , function (row, cellvalue, editor) {
			   	 				editor.jqxNumberInput(getColProp);
							}
			);
			
		},
		
		/*
		 * datafield 기준의 attribute값 리턴
		 * 
		 * @gridCols : 그리드 컬럼정보
		 * @datafield : datafield명
		 * @attribute : 속성명(text, cellsalign 등....) 
		 */
		getColAttribute : function(gridCols, datafield, attribute){
			
			if(gridCols == null || gridCols == undefined){
				gfnFisEtc.errorOccur("gfnFisGrid.getColAttribute", "Check parameter [gridCols]");
				return;
			}
			
			if(datafield == null || datafield == ""){
				gfnFisEtc.errorOccur("gfnFisGrid.getColAttribute", "Check parameter [datafield]");
				return;
			}
			
			if(attribute == null || attribute == ""){
				gfnFisEtc.errorOccur("gfnFisGrid.getColAttribute", "Check parameter [attribute]");
				return;
			}
			
			var attributeVal = "";
			
			var length = gridCols.length;
			for(var i=0; i<length; i++){
				var gridCol = gridCols[i];
				
				if(gridCol["datafield"] == datafield){
					attributeVal = gridCol[attribute];
					break;
				}
			}
			
			if(attributeVal == ""){
				return null;
			}
			
			return attributeVal;
		},
		
		/*
		 * datafields에 해당되는 MetaID 리턴
		 * 
		 * 현재는 text 추후 MetaID로 변경 예정
		 * 
		 * @gridCols : 그리드 컬럼정보
		 * @datafield : datafield명
		 */
		getColMetaId : function(gridCols, datafield){
			return gfnFisGrid.getColAttribute(gridCols, datafield, "text");
		},
		
		/*
		 * Clear Grid : "clear" 함수가 정상적으로 동작하기 전에, 현재 보여지는 그리드 내의 모든 row를 삭제함. 
		 * obj : 그리드 리터럴 명.
		 * 
		 */
		clearGrid : function(obj){
			var rows = obj._grid.jqxGrid('getdisplayrows').reverse();
			
			var length = rows.length;
			for(var i = 0; i < length; ++i)
			{
				var rowindex = rows[i].visibleindex;
				var rowid 	 = obj._grid.jqxGrid("getrowid", rowindex);
				obj._grid.jqxGrid("deleterow", rowid);
			}
		},
		
		/**
		 * ContextMenuList 받아오는 함수
		 * @param 	{object}	Grid Object (ex. GRD_CC_LIST)
		 * 			{array}		Context Menu를 적용할 Column(행) datafields 배열 (ex. ["lspId", "carrId"])
		 * 			{array}		Context Menu를 Row별로 정의할 필요가 있을 때 사용하는 Object Array
		 * 						Object { columnsArr : [], validFunc : function(){} }
		 * 						grid의 cellbeginedit에 사용되는 Function을 함께 사용가능
		 * 						(ex. [
		 * 		                        {
		 * 		                        	columnsArr : ["lspId"],
		 * 		                        	validFunc  : function(rowIdx, datafield, columntype){
		 * 		                        		// 상태가 Confirm(31)인 경우 수정 불가능
		 * 		                        		var cellValue = GRD_CC_LIST._grid.jqxGrid('getrowdata', rowIdx);
		 * 		                        		if (cellValue.orderPrcssScd == FISCONSTANTS.FIS_IM_CCO_PRCSS_SCD_CONFIRMED){
		 * 		                        			return false;
		 * 		                        		}
		 * 		                        		return true;
		 * 		                        	}
		 * 		                        },
		 * 		                        {
		 * 		                        	columnsArr : ["carrId"],
		 * 		                        	validFunc : function(rowIdx, datafield, columntype) {
		 * 		                        		var rowValue = GRD_CC_LIST._grid.jqxGrid('getrowdata', rowIdx);
		 * 		                        		if (IB_CCO_LIST_OBJ.useGcd == FISCONSTANTS.SESSION_USE_GCD_INT && rowValue.orderPrcssScd == FISCONSTANTS.FIS_IM_CCO_PRCSS_SCD_CREATED){
		 * 		                        			return true;
		 * 		                        		}
		 * 		                        		return false;
		 * 		                        	}
		 * 		                        },
		 * 						])		
		 * @returns {array} ContextMenuList
		 */
		getContextMenuList : function (gridObj, enableColumnArr, customDisableObj) {
			return [{
				id: "clearCell",
				text: "Clear Cell",
				handler: function(cell) {
					gridObj._grid.jqxGrid("setcellvalue", cell.row, cell.column, "");		
				},
				disable: function(cell) {
					if ($.inArray(cell.column, enableColumnArr) < 0) {
						return true;
					}
					if ( ! $.isEmptyObject(customDisableObj) ) {
						for (var i in customDisableObj) {
							if ($.inArray(cell.column, customDisableObj[i].columnsArr) >= 0) {
								// Valid 결과를 사용하므로 Disable은 반대로 적용 (주의)
								return ! customDisableObj[i].validFunc(cell.row, cell.column, cell.value);
							}
						}	
					}
					return false;
				},
				disableColumnTypes: []
			}];
		},
		
		getLinkClassNameStr : function (datafield, datafieldArrToCompare) {
		    var linkText = " text_link"
		      , i
		      , arrLength = datafieldArrToCompare.length;
            
            for(i = 0; i < arrLength; i += 1){
                if(datafieldArrToCompare[i] == datafield){
                    return linkText; 
                }
            }
            
            return "";
		},
		
		setLinkClassName : function (columnsArr, datafieldArrToCompare, fnGetCellClass) {
		    var i
              , j
              , columnsLength = columnsArr.length
              , compareArrLength = datafieldArrToCompare.length;
              
            for (i = 0; i < columnsLength; i += 1) {
                for(j = 0; j < compareArrLength; j++){
                    if (columnsArr[i].datafield == datafieldArrToCompare[j]) {
                         columnsArr[i].cellclassname = fnGetCellClass;
                    }
                }
            }
		},
		
		/**
		 * 그리드 컬럼 CellClass 받아오는 함수
		 * @param 	{object} Grid Object (ex. GRD_CC_LIST)
		 * @returns {function} cellclass
		 */
		getCellClassFunc : function(GRD_OBJ) {
			return function(rowIdx, datafield, cellValue) {
				return CelloGrid.editedCellRemark(GRD_OBJ._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx));
			};
		},
		
		/**
		 * 수정가능한 그리드 컬럼 CellClass 받아오는 함수
		 * @param 	{object} Grid Object (ex. GRD_CC_LIST)
		 * @returns {function} cellclass
		 */
		getEditableCellClassFunc : function(GRD_OBJ) {
			return function(rowIdx, datafield, cellValue) {
				return CelloGrid.editedCellRemark(GRD_OBJ._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, rowIdx), 'edit');
			};
		},
		
		/**
		 * 그리드 삭제 버튼
		 * @param 	{object} Grid Object (ex. GRD_CC_LIST)
		 */
		onDelRow : function(GRD_OBJ) {
			var rowIndexes = GRD_OBJ._grid.jqxGrid("cello_getCheckedRowIndexes");
			if (rowIndexes == null || rowIndexes.length == 0){
				gfnPopup.fnAlertMessage(gfnContants.MESSAGE.NO_SELECT, [ Cello.getResource({termId:"ROW", alt:"row"}) ]);
				return;
			}
			
			var deleteRowIds = [];
			var length = rowIndexes.length;
			for(var i = 0; i < length; ++i)
			{
				deleteRowIds.push(GRD_OBJ._grid.jqxGrid("getrowid", rowIndexes[i]));
			}

			GRD_OBJ._grid.jqxGrid("deleterow", deleteRowIds);
			GRD_OBJ._grid.jqxGrid("clearselection");
		},
		
		/**
		 * 그리드 Clear 함수
		 * @param 	{Object} pGridPagingIdObj (그리드 객체와, 페이징 ID를 담은 Object)
		 * 			(ex :
		 * 				{
		 * 					gridObj		: GRD_SNLIST,
		 *					total1Id	: ENV.ID_TOTAL1_SNLIST,
		 *					total2Id	: ENV.ID_TOTAL2_SNLIST,
		 *					total3Id	: ENV.ID_TOTAL3_SNLIST
		 * 				}
		 * 			)
		 */
		onClear: function(pGridPagingIdObj) {
			
			var gridPagingIdObj = pGridPagingIdObj || {},
				gridObj			= gridPagingIdObj.gridObj,
				total1Id		= gridPagingIdObj.total1Id,
				total2Id		= gridPagingIdObj.total2Id,
				total3Id		= gridPagingIdObj.total3Id;
			
			// 그리드 정보 초기화
			if ( ! $.isEmptyObject(gridObj))
			{
				if ( ! $.isEmptyObject(gridObj._grid)) {
					gridObj._grid.jqxGrid("cello_initGridConfig");	
				}
				if ( ! $.isEmptyObject(gridObj._dataset) ) {
					gridObj._dataset.reset();
				}
			}

			// Paging 정보 초기화
			if ( ! $.isEmptyObject(total1Id)) {
				$(total1Id).text("0");	
			}
			if ( ! $.isEmptyObject(total2Id)) {
				$(total2Id).text("0");
			}
			if ( ! $.isEmptyObject(total3Id)) {
				$(total3Id).text("0");
			}
		},
		
		/**
		 * 그리드 LSS TIME 변환용 렌더러
		 */
		renderToLssTime : function (row, columnfield, value, defaulthtml, columnproperties) {
			var dateStr = CelloUtil.convertServerTimeToLss(value, this.cellsformat);
			var $cell = $(defaulthtml);
			if ($cell.length > 0) {
				return $cell.text(dateStr).prop('outerHTML');
			} else {
				return dateStr;
			}
		},
        
        /*
         *  그리드 높낮이 변환용
         */
        enableChangingGridHeight : function (grdIds) {
            
            if ( !grdIds ) {
                alert("No Grid Ids !!!");
                return;
            }
            
            // Grid Array Init
            var gridIdArr = [];
            
            if ( !Array.isArray(grdIds) ) {
                
                var _grdIds = grdIds || "";
                gridIdArr = [
                              [_grdIds.replace('#',''), 3]
                             ];
            }
            else {
                
                var grdIdsLength = grdIds.length;
                for ( var i=0; i < grdIdsLength; i++ ) {
                    
                    var gridId  = Array.isArray(grdIds[i]) ? grdIds[i][0] : grdIds[i];
                    var row     = Array.isArray(grdIds[i]) ? grdIds[i][1] : 3;
                    
                    gridIdArr.push([gridId.replace('#',''), row]);
                }
            }
            
            var splitPath = location.pathname.split('/');
            var pageNm    = splitPath[splitPath.length -1 ].split('.')[0];
            var rscId     = location.search.substring(1);
            
            // 태그 생성 및 이벤트 추가
            var gridIdArrLength = gridIdArr.length; 
            for ( var i=0; i < gridIdArrLength; i++ ) {
                
                var _gridId   = gridIdArr[i][0];
                var _row      = gridIdArr[i][1] ? gridIdArr[i][1] : 3;
                var storageId = 'fis.' + rscId + pageNm + _gridId;
                
                var expandBtnId   = 'btn_expand_' + _gridId + pageNm;
                var collapseBtnId = 'btn_collapse_' + _gridId + pageNm;
                var spanEle = '<span id="' + collapseBtnId + '" title="Collapse" class="collapse g_icoml"></span><span id="' + expandBtnId + '" title="Expand" class="expand g_icoml"></span>';
                
                var prevEle = $('#' + _gridId).parent().prev("div");
                var icoEle = prevEle.children(".icorightbox");
                
                if ( icoEle.length > 0 ) {
                    
                    icoEle.append(spanEle);
                }
                else {
                    
                    var div = '<div class="icorightbox">' + spanEle + '</div>';
                    prevEle.append(div);
                }
                
                // Expand Event
                var expandBtnEle   = $('#' + expandBtnId);
                expandBtnEle.data('pair-grid-nm', _gridId);
                expandBtnEle.data('row-nm', _row);
                expandBtnEle.data('localStorage-id', storageId);
                
                expandBtnEle.on('click', function() {
                    
                    var thisEle   = $(this);
                    var selector  = '#' + thisEle.data('pair-grid-nm'); 
                    var expandRow = thisEle.data('row-nm');
                    var localStorageId = thisEle.data('localStorage-id');
                    
                    var gridEle = $(selector);
                    var expandHeight = 24 * parseInt(expandRow);
                    var grdHeight = parseInt(gridEle.jqxGrid('height')) + parseInt(expandHeight);
                    
                    gridEle.jqxGrid({ height: grdHeight }); 
                    window.localStorage[localStorageId] = grdHeight;
                });
                
                // Collapse Event
                var collapseBtnEle = $('#' + collapseBtnId);
                collapseBtnEle.data('pair-grid-nm', _gridId);
                collapseBtnEle.data('row-nm', _row);
                collapseBtnEle.data('localStorage-id', storageId);
                
                collapseBtnEle.on('click', function() {
                    
                    var thisEle   = $(this);
                    var selector    = '#' + thisEle.data('pair-grid-nm'); 
                    var collapseRow = thisEle.data('row-nm');
                    var localStorageId = thisEle.data('localStorage-id');
                    
                    var gridEle = $(selector);
                    var collapseHeight = 24 * parseInt(collapseRow); 
                    var grdHeight = parseInt(gridEle.jqxGrid('height')) - parseInt(collapseHeight);
                    
                    var _grdHeight = grdHeight <= 0 ? 0 : grdHeight; 
                    
                    gridEle.jqxGrid({ height: _grdHeight });
                    window.localStorage[localStorageId] = grdHeight;
                });
                
                // 그리드 LocalStorage 저장된 높이 적용
                var currGridEle = $('#' + _gridId);
                if ( currGridEle.hasClass('jqx-grid') ) {
                    
                    var currHeight = currGridEle.jqxGrid('height');
                    currGridEle.jqxGrid({ height: gfnFisGrid.getLocalStorageGridHeight(_gridId, currHeight, storageId) });
                }
                
            }
        },
        
        /*
         *  그리드 높이 조회 ( 로컬 스토리지 체크 )
         */
        getLocalStorageGridHeight : function (grdId, height, storageId) {
            
            var _storageId = storageId;
            
            if ( !storageId ) {
                
                var splitPath = location.pathname.split('/');
                var pageNm    = splitPath[splitPath.length -1 ].split('.')[0];
                var rscId     = location.search.substring(1);
                _storageId = 'fis.' + rscId + pageNm + grdId.replace('#','');
            }
            
            var storageHeight = window.localStorage[_storageId];
            
            if ( storageHeight ) {
                return storageHeight;
            } 
            else {
                return height;
            }
        },
        
        getSumColumnOnGrid : function(GRD_OBJ, datafield){
    		var rows = GRD_OBJ._grid.jqxGrid('getrows');
    		
    		var sum = 0;
    		
    		for(var i in rows){
    			
    			var value = GRD_OBJ._grid.jqxGrid('getcellvalue', i, datafield);
    			
    			sum += value;
    		}
    		
    		return sum;
    	},
    	
    	/**
    	 * 그리드에서 멀티로 선택된 셀 일괄로 지움
    	 * gfnFisGrid.clearMultiCell(GRD_SRLIST, ['lspId'], GRD_SRLIST.editValidFunc)
    	 * @param GRD_OBJ
    	 * @param editColumns
    	 * @param validateFunc
    	 */
    	clearMultiCell: function(GRD_OBJ, editColumns, validateFunc){
    		
    		var menuList = [{
    		    id: "grdClearCell",
    		    text: "Clear Cell",
    		    handler: function(cell) {
    		    	//선택 셀 클리어
    		    	if(validateFunc.call(undefined, cell.row, cell.column)){
    		    		GRD_OBJ._grid.jqxGrid("setcellvalue", cell.row, cell.column, "");
    		    	}
    		    	
		    		//드래그된 셀 클리어
		    		var selectedCells = GRD_OBJ._grid.jqxGrid('getselectedcells');
		    		for(var i = 0 ; i < selectedCells.length ; i++){
		    			var selectedCell = selectedCells[i];
		    			
		    			if(validateFunc.call(undefined, selectedCell.rowindex, selectedCell.datafield)){
		    				if(gfnFisStr.isEqualOneofAll(selectedCell.datafield, editColumns)){
		    					GRD_OBJ._grid.jqxGrid("setcellvalue", selectedCell.rowindex, selectedCell.datafield, "");
		    				}
		    			}
		    		}
    		    		
    		    },
    		    disable: function(cell){
    		    	if(validateFunc.call(undefined, cell.row, cell.column)){
    		    		if(gfnFisStr.isEqualOneofAll(cell.column, editColumns)){
    		    			return false;
    		    		}else{
    		    			return true;
    		    		}
    		    	}else{
    		    		return true;
    		    	}
    		    },
    		    disableColumnTypes: ["datetimeinput", "dropdownlist"]
    		}];
    		
    		GRD_OBJ._grid.jqxGrid("cello_enableContextMenu", menuList);	
    	},

    	/**
    	 * 그리드에서 드롭다운리스트 세팅하는 메소드.
    	 * 
		 * @param 	{source}			드롭다운 리스트 구성하는 소스
		 * 			{valueMember}		드롭다운 리스트에서 값 선택시 code 값
		 * 			{displayMember}		드롭다운 리스트에서 값 선택시 표시할 value값
		 * 			{autoDropDownHeight}드롭다운 리스트 속성 true,false
		 * 사용예제 :
		 *  ,createeditor :	gfnFisGrid.fnCreateeditorDropDown(localCommonCode.cdYn, 'cd', 'cdNm', true)
    	 */
    	fnCreateeditorDropDown: function(source, valueMember, displayMember, autoDropDownHeight){
    		var valueMember			= valueMember 		|| 'cd';
    		var displayMember		= displayMember 	|| 'cdNm';
    		var autoDropDownHeight	= (autoDropDownHeight == undefined) ? true : autoDropDownHeight;

    		return function(row, cellvalue, editor, celltext, cellwidth, cellheight){
    			editor.jqxDropDownList({source : source, displayMember: displayMember, valueMember: valueMember, autoDropDownHeight: autoDropDownHeight});
    		};
    	},
    	
    	fnOpenDetailPopup : function(name, url, title, width, height, popupArgs) {
    		var popup = CELLO_POPUP.createPopup({
    			name: name,
    			url: url,
    			title: title,
    			width: width,
    			height: height,
    			popupArgs: popupArgs,
    			closeCallback: function(result) {
    				if(result !== undefined && result !== null && result != "") {
    					CELLO_POPUP.destroyPopup(name);
    				}
    			},
    			destroyCallback: function(result) {
    			}
    		});

    		popup.show();
    	},
};

/*
 * Fis Common Grid Property
 * 
 * Grid Col 별 기본 property 관리
 */
var gfnFisGridProp = {
		 
		 /*
		  * Column Type별 기본 Property
		  * 
		  * @return : Column Property 객체
		  * 
		  * @colType : Column Type
		  */
		 getDefaultColProp : function(colType){
			 
			 var colProp = null;
			 
			 switch(colType){
			 
			 	case "input" : 
			 		colProp = gfnFisGridProp.getColInputProp;
			 		break;
			 	case "numberinput" : 
			 		colProp = gfnFisGridProp.getColNumberinputProp;
			 		break;
			 	default:
			 		gfnFisEtc.errorOccur("gfnFisGridProp.getDefaultColProp", "Not found matched jqxType");
			 		return;
			 		break;
			 }
			 
			 return colProp;
		 },
		 
		 getColInputProp : null,
		 
		 /*
		  * inputMode : advanced | simple
		  */
		 getColNumberinputProp : {inputMode:"advanced", digits:18, decimalDigits :6},
		 
		 /* 이미지 표시 */

		 inCellImgRenderer: function(row, columnfield, value, defaulthtml, columnproperties, rowData) {
		 	
		 	var imgUrl = "";
		 	
		 	if(columnfield == "bmsScd" || columnfield == "arClrScd" || columnfield == "cceCostPriceCalSts" || columnfield == "ediCreYn"){
		 		if(value == "Y"){
		 			imgUrl = "ico_green.png";
		 		}else {
		 			imgUrl = "ico_red.png";
		 		}		 		
		 	}
		 	else if(columnfield.indexOf("GenrsContent") > 0){
                if(value == "E"){
                    imgUrl = "edi_error.png";
                }else if(value == "C"){
                    imgUrl = "edi_confirm.png";
                }
            }else if(columnfield=="reltdOrderPrgsSts"){
		 		imgUrl = "ico_check01.gif";
		 	}else if(columnfield == 'ediYn'){
		 		if(value == "Y"){
		 			imgUrl = "gicon_edi.png";
		 		}else{
		 			imgUrl = "gicon_manual.png";
		 		}
		 	}else if(columnfield == "ar" || columnfield == "ap"){
		 		switch(value){
	                case "R" :
	                case "X" :
	                case "T" : imgUrl = "/cello/web/images/ico/ico_stat1.png"; break;                
	                case "N" : imgUrl = "/cello/web/images/ico/ico_stat3.png"; break;
	                case "Y" :
	                case "I" :
	                case "C" : imgUrl = "/cello/web/images/ico/ico_stat4.png"; break;
	                default  : imgUrl = "/cello/web/images/ico/ico_stat5.png"; break;
	            }
		 	}else if(columnfield.indexOf("Tcd") > 0){
		 		if(value == "9"){
		 			imgUrl = "gicon_original.png";
		 		}else if(value == "7"){
		 			imgUrl = "gicon_resend.png";
		 		}else if(value == "3"){
		 			imgUrl = "gicon_cancel.png";
		 		}else if(value == "Y"){
			 		imgUrl = "ico_yellow.png";
		 		}else if(value == "N"){
		 			imgUrl = "blank";
		 		}
		 	}else if(columnfield.indexOf("Scd") > 0){
		 		if(value == "I"){
		 			imgUrl = "edi_sending.png";
		 		}else if(value == "S"){
		 			imgUrl = "edi_sent.png";
		 		}else if(value == "E"){
		 			imgUrl = "edi_error.png";
		 		}else if(value == "C"){
		 			imgUrl = "edi_confirm.png";
		 		}else if(value == "N"){
		 		    imgUrl = "edi_notsend.png";
		 		}
		 	}else if(columnfield.indexOf("Yn") > 0){
		 		if(value == "Y"){
		 			imgUrl = "ico_green.png";
		 		}else {
		 			imgUrl = "ico_yellow.png";
		 		}		 		
		 	}else if(columnfield=='hblMiw' ||
		 			columnfield=='mblMiw'  ||
		 			columnfield=='ci'  ||
		 			columnfield== 'packList'
		 			 ){  //shipping Notice 대문에 추가하였음. 
		 	
		 		if(value == "Y"){
		 			imgUrl = "ico_green.png";
		 		}else {
		 			imgUrl = "ico_yellow.png";
		 		}	
		 	}else if(columnfield=='atchHbl' || columnfield=='atchMbl' || columnfield=='atchCi' ||
		 			columnfield=='atchPl' || columnfield=='atchMnf' || columnfield=='atchCc' || columnfield=='atchPod' || columnfield=='atchHawb2'|| columnfield=='atchCca' ){  //BL Management때문에 추가 
		 	
		 		if(value == "Y"){
		 			imgUrl = "ico_green.png";
		 		}else {
		 			imgUrl = "ico_yellow.png";
		 		}	
		 	}
		 	
		 	if(columnfield.indexOf("SendYn") > 0){
		 		if(value == null || value == "" || value == undefined){
		 			imgUrl = "ico_green.png";
		 		}else{
		 			imgUrl = "ico_red.png";
		 		}
		 	}else if(columnfield.indexOf("EdiIfYn") > 0
		 		  || columnfield.indexOf("OrderCreYn") > 0){
		 	    if(value == "Y"){
                    imgUrl = "gicon_edi.png";
                }else if(value == "N"){
                    imgUrl = "i_portal.png"; 
                }else{
                    imgUrl = "blank";
                }
	 	    }else if("ifRsltScd"==columnfield){
		 		if(value == "S"){
		 			imgUrl = "edi_sent.png";
		 		}else if(value == "E"){
		 			imgUrl = "edi_error.png";
		 		}else{
		 		    imgUrl = "edi_notsend.png";
		 		}
	 	    }else if("validScd" == columnfield){
	 	    	if(value == "N"){
	 	    		imgUrl = "ico_red.png";
	 	    	}else if(value == "Y"){
	 	    		imgUrl = "ico_green.png";
	 	    	}else{
	 	    		imgUrl = "ico_yellow.png";
	 	    	}
	 	    } if ("excptApprMailNo" == columnfield) {
	 	    	if (value) {
	 	    		imgUrl = "ico_green.png";
	 	    	} else {
	 	    		imgUrl = "ico_yellow.png";
	 	    	}
	 	    }
		 	
		 	
		 	
		 	
		 	
		 	if(imgUrl == "blank"){
		 		
		 		if (columnfield.indexOf("GenrsContent") > 0) {
		 			return '<div style="' + 'margin:5px auto  width:17px;height:17px;margin-top:6px;" title="' + rowData[columnfield] + '"></div>';
		 		} else {
		 			return '<div style="' + 'margin:5px auto  width:17px;height:17px;margin-top:6px;"' + '></div>';
		 		}
		 		
		 	}else if(imgUrl != ''){
		 		if(columnfield=="reltdOrderPrgsSts"){
		 			return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/common/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;cursor:pointer;"' + '></div>';
		 		}else if(columnfield == "ar" || columnfield == "ap"){
		 			return '<div style="' + 'margin:5px auto !important;background:url(&quot;' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;"' + '></div>';
		 		}else if(columnfield.indexOf("Tcd") > 0){
		 			return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/fis/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;cursor:pointer;"' + '></div>';
		 		}else if(columnfield=="atchFileYn"){
		 			return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/fis/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;cursor:pointer;"' + '></div>';
		 		}else if(columnfield=='atchHbl' || columnfield=='atchMbl' || columnfield=='atchCi' || columnfield=='atchPl' || columnfield=='atchMnf' || columnfield=='atchCc' || 
		 				 columnfield=='hblMiw' || columnfield=='mblMiw'  || columnfield=='ci'  || columnfield=='packList'){ // BL Management 추가, Shipping Notice 추가
		 			return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/fis/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;cursor:pointer;"' + '></div>';
		 		}else if(columnfield =="emailHblFileYn" || columnfield =="emailMblFileYn" || columnfield =="emailIvFileYn" || columnfield =="emailPlFileYn" || columnfield =="emailManFileYn" || columnfield =="emailSlFileYn"){
		 			if(imgUrl == "ico_green.png"){
		 				return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/fis/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;cursor:pointer;"' + '></div>';
		 			}else{
		 				return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/fis/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;"' + '></div>';
		 			}
		 		}else if(columnfield.indexOf("SendYn") > 0){
		 			return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/fis/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;" title="'+value+'"></div>';
		 		}else if (columnfield.indexOf("GenrsContent") > 0) {
		 			return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/fis/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;" title="' + rowData[columnfield] +'"></div>';
		 		}else {
		 			return '<div style="' + 'margin:5px auto !important;background:url(&quot;/cello/web/images/fis/' + imgUrl + '&quot;) no-repeat; width:17px;height:17px;margin-top:6px;"' + '></div>';
		 		}
		 	}
		 	
		 }
		 
};

/*
 * Fis Common - Combo 관련 공통 메서드
 * 
 * 1.setItemByValue
 */
var gfnFisCombo = {

	/*
	 * Combo에 Value 기준으로 선택된 Item 변경
	 * 
	 * comboId : combo ID
	 * value : 선택되길 원하는 Item의 Value 값
	 */
	setItemByValue : function(comboId, value){
		var item = $(comboId).jqxComboBox('getItemByValue',value);
		$(comboId).jqxComboBox('selectItem',item);
	},
	
	/*
	 * Combo박스를 검색조건으로 보낼 경우 value들을 배열로 변환
	 */
	getSrchCmbArr : function(envId) {
		
		var cmbArr = [];
		var items = $(envId).jqxDropDownList('getCheckedItems');
	    for (var i = 0; i < items.length ; i++){
	    	cmbArr.push(items[i]['value']);
	    }
	    
	    return cmbArr;
	}
};

/*
 * Fis Common - 기타기능
 * 
 * 1. 에러 출력 타입
 * 2. 에러 출력 타입 Set
 * 3. 공통코드 개발자 레벨 에러 발생
 * 
 */
var gfnFisEtc = {
		
		/*
		 * 에러 출력타입
		 * 1. alert
		 * 2. throw
		 */
		errorOutputType : "alert",
		
		/*
		 * 에러 출력 타입 Set
		 * 
		 * 추후 구현 필요 
		 * 개발 또는 운영에 따라서 에러 출력타입을 결정하기 위함
		 * 개발에서는 alert으로 보이고 운영에서는 throw로 출력
		 * 
		 */
		setErrorOutputType : function(arg){
			// 추후 구현
		},
		
		/*
		 * FisCommmon 내 개발자 레벨 에러 메세지 출력
		 * 
		 * methodName 메서드 명 ex) gfnFisGrid.addRow
		 * errorMsg   에러메세지 ex) parameter invalid
		 */
		errorOccur : function(methodName, errorMsg){
			
			if(gfnFisEtc.errorOutputType == "alert"){
				alert(errorMsg + "\n" + "Method Name[" + methodName + "]");
			}
			else if (gfnFisEtc.errorOutputType == "throw"){
				throw(errorMsg + " Method Name[" + methodName + "]");
			}	
		}
};

/*
 * Fis Common - jqWidget 관련
 * 
 * 1. _jqxTypes : 핸들링 대상이되는 Component 리스트
 * 2. getJqxType
 * 3. setDefault
 * 4. setJqxInput
 * 5. setJqxNumberInputDefault
 * 
 */
 var gfnFisJqx = {
		 
		 /*
		  * 핸들링 대상이되는 Component 리스트
		  */
		 _jqxTypes : ["jqxTabs", "jqxInput", "jqxNumberInput", "jqxComboBox", "jqxDateTimeInput", "jqxRadioButton", "jqxCheckBox", "jqxDropDownList"],
		 
		 /*
		  * 전달받은 객체에 대한 jqWidget Type
		  * 
		  * @return : jqxType
		  * 
		  * @objId : Dom ID
		  */
		 getJqxType : function(objId){
			 
			 if(objId == null || objId == undefined){
				 gfnFisEtc.errorOccur("gfnFisJqx.getJqxType", "parameter obj is null");
				 return null;
			 }
		
			 for(var i=0; i<gfnFisJqx._jqxTypes.length; i++){
				 
				 var jqxType = gfnFisJqx._jqxTypes[i];
				 
				 
				 /*
				  * _jqxTypes의 해당 Component 들이 공통적으로 가지고 있는 attribute 를 가져오는 것을
				  * 이용하여 jqxComponet Type을 판단함.
				  *
				  */
				 var executeString = "$('" + objId + "')."  + jqxType + "('width')";  
				
				 var result = null;
				 
				 try{					
					 result = eval(executeString);				
				 }catch(err){
					 continue;
				 }
				 
				 if(result != undefined){
					 return jqxType;
				 }
				 
			 }
			 
			 return null;
			 
		 },
		 
		 /*
		  * jqwidget Type별 기본 세팅
		  * 
		  * @return : null
		  * 
		  * @jqxType : Jqx Type
		  * @obj : DOM Object
		  */
		 setDefault : function (jqxType, obj){
			 
			 switch(jqxType){
				 
			 	case "jqxInput" : 
			 		gfnFisJqx.setJqxInputDefault(obj);
			 		break;
			 	case "jqxNumberInput" : 
			 		gfnFisJqx.setJqxNumberInputDefault(obj);
			 		break;
			 	default:
			 		return;
			 		break;
			 }
			 
		 },
		 
		 /*
		  * JqxInput 기본 세팅
		  * 
		  * @return : null
		  * 
		  * @obj : DOM Object
		  */
		 setJqxInputDefault : function(obj){
		
			 obj.on("change", function(){
				 
				
				 var inStr = obj.val();
				
				 
				 // 특수문자 포함시 삭제 및 Trim처리
				 if(inStr != null && inStr.length > 0){
					 if(gfnFisStr.checkDefaultStr(inStr)){
						 obj.val(gfnFisStr.trim(inStr));
					 }
					 else{
						 CelloMessage.alert("Info.", "Can not input special symbol.");
						 obj.val("");
						 obj.focus();
					 } 
				 }
				 
			 });
			 
		 },
		 
		 /*
		  * JqxNumberInput 기본 세팅
		  * 
		  * @return : null
		  * 
		  * @obj : DOM Object
		  */
		 setJqxNumberInputDefault : function(obj){
			 var getProp = gfnFisJqxProp.getDefaultProp("jqxNumberInput");
			 
			 obj.jqxNumberInput(getProp);
		 }
		 
		 
 };
 
 /*
  * Fis Common Jqwidget Property
  * 
  * Component별 기본 property 관리
  */
 var gfnFisJqxProp = {
		 
	 /*
	  * Jqwidget Type별 Property 내역
	  * 
	  * @return : Jqwidget Property 객체
	  * 
	  * @jqxType : Jqwidget Type
	  */
	 getDefaultProp : function(jqxType){
		 
		 var jqxProp = null;
		 
		 switch(jqxType){
		 
		 	case "jqxInput" : 
		 		jqxProp = gfnFisJqxProp.getJqxInputDefaultProp;
		 		break;
		 	case "jqxNumberInput" : 
		 		jqxProp = gfnFisJqxProp.getJqxNumberInputDefaultProp;
		 		break;
		 	default:
		 		gfnFisEtc.errorOccur("gfnFisJqxProp.getDefaultProp", "Not found matched jqxType");
		 		return;
		 		break;
		 }
		 
		 return jqxProp;
	 },
	 
	 getJqxInputDefaultProp : null,
	 
	 /*
	  * inputMode : advanced | simple
	  */
	 getJqxNumberInputDefaultProp : {inputMode:"advanced", digits:18, decimalDigits :6},
	 
	 
	 /*
	  * gfnFisJqxProp.setJqxProp
	  *"jqxInput", "jqxNumberInput", "jqxDateTimeInput", "jqxCheckBox", "jqxDropDownList", "textarea", "button"
	  
	  * @return : null
	  * 
	  * objId : DOM Object
	  * prop : {disabled : false}
	  */
		
	 setJqxProp : function(objId, prop){
		 var jqxType = gfnFisJqx.getJqxType(objId);
		 if(jqxType == null || jqxType == undefined){
			 //textarea인지 판단
			 if( "TEXTAREA" === $(objId).prop("tagName") ){
				 jqxType = 'textarea';
			 }
			 //button인지 판단
			 else if( "button" === $(objId).prop("type") ){
				 jqxType = 'button';
			 }
		 }
		 switch(jqxType){
		 case "jqxInput" :
			 $(objId).jqxInput(prop);
			 break;
		 case "jqxCheckBox" :
			 $(objId).jqxCheckBox(prop);
			 break;
		 case "jqxDropDownList" :
			 $(objId).jqxDropDownList(prop);
			 break;
		 case "jqxNumberInput" :
			 $(objId).jqxNumberInput(prop);
			 break;
		 case "jqxDateTimeInput" :
			 $(objId).jqxDateTimeInput(prop);
			 break;
		 case "textarea" :
		 case "button" :
			 $(objId).attr(prop);
			 break;
		 default : 
			 gfnFisEtc.errorOccur("gfnFisJqxProp.setJqxProp", "Not found matched jqxType");
			 break;
		 }
		 
	 },
	 
	 /*
	  * gfnFisJqxProp.setJqxPropList
	  * 
	  * objList : [A, B]
	  * prop : {disabled : false}
	  */
	 setJqxPropList : function(objList, prop){
		 $.each(objList, function(index, objId){
			 gfnFisJqxProp.setJqxProp(objId, prop);
			 
		 });
	 },
		 
 };
 
 /*
  * Fis Common - Strin Utils
  * 
  */
 var gfnFisStr = {
		 
		 _unicodeKorBegin : "가".charCodeAt(0),
		 _unicodeKorEnd : "힣".charCodeAt(0),
		 _unicodeKorVowelBegin : "ㅏ".charCodeAt(0), //모음 시작점 추가
		 _unicodeKorVowelEnd : "ㅣ".charCodeAt(0),   //모음 종료점 추가 
		 _unicodeKorConsBegin : "ㄱ".charCodeAt(0),  //자음 시작점 추가
		 _unicodeKorConsEnd : "ㅎ".charCodeAt(0),    //자음 종료점 추가
		 
		 
		 _unicodeUcEngBegin : "A".charCodeAt(0),
		 _unicodeUcEngEnd : "Z".charCodeAt(0),
		 _unicodeLcEngBegin : "a".charCodeAt(0),
		 _unicodeLcEngEnd : "z".charCodeAt(0),
		 
		 isDigit : function(inStr){
			var pattern = /(^[0-9]+$)/;
			
	        if (!pattern.test(inStr)){
	           return false;
	        }else{
	           return true;
	    	}
		 },
		 
		 isEng : function(inStr){
			 
			 var slen = inStr.length;
			 
			 if (slen <= 0) return false;
			 
			 for (var cx = 0; cx < slen; cx++) {
	                var char = inStr.charCodeAt(cx);
	                if (   (gfnFisStr._unicodeUcEngBegin <= char && gfnFisStr._unicodeUcEngEnd >= char)
	                	|| (gfnFisStr._unicodeLcEngBegin <= char && gfnFisStr._unicodeLcEngEnd >= char)){
	                	return true;
	                }
	         }

	         return false;
			 
		 },
		 
		 isKor : function(inStr){
			 
			 var slen = inStr.length;
			 
			
			 if (slen <= 0) return false;
	
			 for (var cx = 0; cx < slen; cx++) {
	                var char = inStr.charCodeAt(cx);
	                
	                if ((gfnFisStr._unicodeKorBegin <= char && gfnFisStr._unicodeKorEnd >= char)
	                || (gfnFisStr._unicodeKorConsBegin <= char && gfnFisStr._unicodeKorConsEnd >= char)		
	                || (gfnFisStr._unicodeKorVowelBegin <= char && gfnFisStr._unicodeKorVowelEnd >= char)
	                ){
	                	return true;
	                }
	         }

	         return false;
			 
		 },
		 
		 hasSymbol : function(inStr, symbols){
			 
			 var defaultSymbols =  /[\{\}\[\]\/?,;:|\)*~`!^\+┼<>@\#$%&\'\"\\\(\=]/gi;
			 
			 var exprSymbols = null;
			 
			 if(symbols == null || symbols == undefined){
				 exprSymbols = defaultSymbols;
			 }
			 else{
				 exprSymbols = symbols;
			 }
			 
			 if(exprSymbols.test(inStr)){
				 return  true;
			 }
			 
			 return false;
		 },
		 
		 checkDefaultStr : function(inStr){
			 
			 var validateResult = false;
			 
			 if(inStr.length > 0){
				 
				 if(!gfnFisStr.hasSymbol(inStr, null) && !gfnFisStr.isKor(inStr)){
					 validateResult = true;
				 }
				 
			 }
			 
			return validateResult;
			 
		 },
		 
		 trim : function(inStr){
			 
			 return inStr.replace(/(^\s*)|(\s*$)/gi, "");
			 
		 },
		 /*
		  * 비어 있는 String 문자열 체크.
		  */
		 isBlank : function(obj){
			return(!obj || $.trim(obj) === "");
		 },	
		 /*
		  * 비어 있는 String 문자열 체크.
		  * trim 처리하지 않고 비교
		  */
		 isBlankNotTrim : function(obj){
			 return(!obj || obj === "");
		 },	
	    
		 /*
          * 비어 있는 String 문자열 체크.
          */
         isNotBlank : function(obj){
             return !gfnFisStr.isBlank(obj);
         },
         
         isEmpty : function(obj){
            return (!obj || $.trim(obj) === "" || obj === 'null');
         },
         
         isNotEmpty : function(obj){
            return !gfnFisStr.isEmpty(obj); 
         },
         
         chkIfAllInputOrAllBlank : function ( valArr ) {
         	
         	var newValArr = valArr;
         	
         	if ( typeof valArr == "string" ) {
         		
         		newValArr = [valArr];
         	}
         	else if ( !Array.isArray(valArr) ) {
         		alert( 'chkIfAllInputOrAllBlank Not a Array Or String!');
         		return false;
         	}
         	
         	var newValArrLength = newValArr.length;
         	for ( var i=0; i < newValArrLength ; i++ ) {
         		
         		if ( typeof newValArr[i] != "string" ) {
         			alert( 'chkIfAllInputOrAllBlank Not a String!');
         			return false;
         		}
         		
         		var nextSeq = i + 1 < newValArrLength ? i + 1 : i; 
         		
         		var isNotAllInputOrAllBlank = false;
         		if ( gfnFisStr.isBlank(newValArr[i]) && gfnFisStr.isNotBlank(newValArr[nextSeq]) ) {
         			
         			isNotAllInputOrAllBlank = true;
         		}
         		else if ( gfnFisStr.isNotBlank(newValArr[i]) && gfnFisStr.isBlank(newValArr[nextSeq]) ) {
         			
         			isNotAllInputOrAllBlank = true;
         		}
         		
         		if ( isNotAllInputOrAllBlank ) {
         			
         			return false;
         		}
         	}
         	
         	return true;
         },
         
     	isEqualOneofAll: function(sTargetVal, arrConstants){
    		
    		if( gfnFisStr.isEmpty(sTargetVal) )
    		{
    			return false;
    		}
    		
    		for(i in arrConstants)
    		{
    			if(sTargetVal == arrConstants[i])
    			{
    				return true;
    			}
    		}
    		
    		return false;
    	},
	 	padString: function (str, size, padStr, isLeft) {
			 if (str == null) {
				 return null;
			 } else {
				 let originalStrLength = str.length;
				 if (size < originalStrLength) {
					 return str;
				 } else {
					 let difference = size - originalStrLength;
					 let tempPad = "";
					 if (difference > 0) {
						 if (padStr == null || "" === padStr) {
							 padStr = " ";
						 }

						 do {
							 for(let j = 0; j < padStr.length; ++j) {
								 tempPad = tempPad + padStr.charAt(j);
								 if (str.length + tempPad.length >= size) {
									 break;
								 }
							 }
						 } while(difference > tempPad.length);

						 if (isLeft) {
							 str = tempPad + str;
						 } else {
							 str = str + tempPad;
						 }
					 }

					 return str;
				 }
			 }
		 },
		 lpad: function(str, size, padChar) {
			 return gfnFisStr.padString(String(str), size, String(padChar), true);
		 },
		 rpad: function(str, size, padChar) {
			 return gfnFisStr.padString(String(str), size, String(padChar), false);
		 },
 };
 
 /*
  * Fis Common - Jqxwidget 초기화
  * 
  * @exclusiveList : 초기화 대상에서 제외하고 싶은 대상들 ex{"ID", "ID2"}
  */
 var gfnFisInitJqx = function(exclusiveList){

	 for(var jqxId in ENV){
		 
		 var domId = ENV[jqxId];
		 if((typeof domId) != "string"){
			 continue;
		 }
		 
		 // 초기화 제외대상
		 if(exclusiveList != null && exclusiveList.indexOf(domId) > -1){
			 continue;
		 }
		 
		 var domObj = $(domId);

		 var jqxType = gfnFisJqx.getJqxType(domId);		 
		 gfnFisJqx.setDefault(jqxType, domObj);
	 }
	 
 };
 
 /*
  * Fis Common - JqxGrid 초기화
  * 
  * @gridId : 그리드 ID
  * @gridCols : 그리드 컬럼정보
  * @exclusiveList : 초기화 대상에서 제외하고 싶은 대상들(datafield 명) ex{"ID", "ID2"}
  */
 /*
	 * !!!!!!!!! 삭제 2014.04.14 불필요로 인한 폐기
 var gfnFisInitJqxGrid = function(gridId, gridCols, exclusiveList){
	 
	 var gridObj = $(gridId);
	 
	 if(gridObj.length < 1){
		gfnFisEtc.errorOccur("gfnFisInitJqxGrid", "Check parameter [gridId]");
		return;
	 }
	 
	 if(gridCols == null || gridCols == undefined){
		 gfnFisEtc.errorOccur("gfnFisInitJqxGrid", "Check parameter [gridCols]");
			return;
	 }
	 
	 for(var gridColsCount=0; gridColsCount<gridCols.length; gridColsCount++){
		
		 var gridCol = gridCols[gridColsCount];
		 
		 if(exclusiveList != null && exclusiveList.indexOf(gridCol.datafield) > -1){
			 continue;
		 }
		 
		 
		 var columnType = gfnFisGrid.getColumnType(gridCol);
		 
		 gfnFisGrid.setColDefault(columnType, gridObj, gridCol.datafield);
		 
	}
	 
	 // 특수 문자 처리
	 gridObj.on("cellvaluechanged",function (event) {

		    var column = event.args.datafield;
		    var row = event.args.rowindex;
		    
		    var columnType = gfnFisGrid.getColumnType(args);
		    
		    if(columnType == "input"){
		    	
		    	var inStr = event.args.value;
		    	
				if(gfnFisStr.checkDefaultStr(inStr)){
					inStr = gfnFisStr.trim(inStr);
				}
				else{
					inStr = "";
				}
				
				var thisGridId = "#" + this.id;
				
				$(thisGridId).jqxGrid("setcellvalue", row, column, inStr);

		    }
		    
		});
	 
 };
 */
 
 /*
  * Fis Common - JqxGrid 기본 Validate
  * 
  * JqxGrid 'cellvaluechanged' Event에 대한 상단에 기입한다.
  * 
  * 1. Column type : null(default), textbox 에 대한 trim 및 특수문자 입력시 제거 처리
  * 
  * @gridId : 그리드 ID
  * @gridCols : 그리드 컬럼정보
  * @event : cellvaluechanged Event시 전달 파라미터
  * @exclusiveList : 기본 Validate 에서 제외하고 싶은 대상들(datafield 명) ex["ID", "ID2"]
  * 
  * @return : resutl(boolean) true or false
  */
var gfnFisGridDefaultValidate = function(gridId, gridCols, event, exclusiveList){
	var rowIdx = event.args.rowindex;
	var datafield = event.args.datafield;
	var value = event.args.value;
 
	var gridObj = $(gridId);
 
	if(gridObj.length < 1){
		gfnFisEtc.errorOccur("gfnFisGridDefaultValidate", "Check parameter [gridId]");
		return false;
	}
 
	if(gridCols == null || gridCols == undefined){
		gfnFisEtc.errorOccur("gfnFisGridDefaultValidate", "Check parameter [gridCols]");
		return false;
	}
 
	// 제외대상 체크
	if(exclusiveList != null && exclusiveList.indexOf(datafield) > -1){
		return true;
	}
	
	var columntype = gfnFisGrid.getColAttribute(gridCols, datafield, "columntype");
	
	var result = true;
	
	switch(columntype){
		
		case "textbox":
		case "custom":
		case null:
		case undefined:
			// 기본 textbox에 대한 처리
			// 특수문자 포함시 삭제 및 Trim처리
			if(value != null && value.length > 0){
				if(gfnFisStr.checkDefaultStr(value)){
					
					var orgValueLength = value.length;
					var trimValueLength = gfnFisStr.trim(value).length;
					
					if(orgValueLength != trimValueLength){
						gridObj.jqxGrid('setcellvalue', rowIdx, datafield, gfnFisStr.trim(value));
						result = false;
					}
					else{
						result = true;
					}
					
					 
				 }
				 else{
					 CelloMessage.alert("Info.", "Can not input special symbol.");
					 gridObj.jqxGrid('setcellvalue', rowIdx, datafield, "");
					 gridObj.jqxGrid('selectcell', rowIdx, datafield);
					 gridObj.jqxGrid('begincelledit', rowIdx, datafield);
					 result = false;
				 }
			}
			else{
				result = true;
			}
			 
			break;
		default:
			result = true;
			break;
	}
	
	return result;

};
 
var gfnFisMDMsCodeAsync ={

	/*
	 * 
	 * gfnFisMDMsCodeAsync : MDM 코드들을 비동기적으로 가져오기 위해 사용하는 함수입니다. 
	 * 
	 * $.Diferred()라는 객체는 여러 개의 비동기 함수를 제어하기 위한 것입니다. 사용법은 아래와 같습니다 
	 * 예를 들어, 
	 * getTaskGroup함수와 getNationCd라는 두개의 함수를 호출하고 싶습니다.
	 * 그러면 화면단에서 호출을 할때
	 * 
	 *   $.when( gfnFisMDMsCodeAsync.getTaskGroup(param1,param2),gfnFisMDMsCodeAsync.getNationCd(param) ).done(
	 *   	function(taskGroup,nationCd){
	 *      	// done에 있는 파람은 순차적으로 호출한 함수에서 return 해주는 객체입니다. when에서 사용하는 함수와 동일한 갯수로 순차적으로 작성해주셔야 합니다
	 *      
	 *         //각 로컬변수에 해당 값을 setting 해줍니다. 
	 *      	로컬TaskGroup변수 = taskGroup
	 *      	로컬NationCd변수 = nationCd
	 *      
	 *    	   LayoutViewModel.lazyInit(); // 로컬에 있는 lazyInit함수를 생성해줍니다. mdmcode와 연계가 되어있는 그리드, 콤보박스를 initailization해줍니다.
	 *    	   
	 *      }
	 *   );
	 *   
	 *   예외적으로, getCommonCode는 따로 setting해줄 필요가 없습니다.
	 * 
	 */
	getTaskGroup : function(pLssId, pCfgNo) {
		var deferred = $.Deferred();
		$.requestTransaction({
			url : '/cello/fis/integration/json/FIS_CD_02_001',
			data : {
				lssId : pLssId, // lss Id
				cfgNo : pCfgNo
			// cfg No
			},
			success : function(response) {
				deferred.resolve(response.fisTaskGroupList);
			}
		});
		return deferred.promise();
	},  
	getNationCd : function(pLssId){
		var deferred = $.Deferred();
		$.requestTransaction({
		     url: "/cello/fis/integration/json/MDM_FIS_01_009",
		       data: {
		         fisTmdmPtPatyVo : {
		             	patyId : pLssId
		             }
		          },
		          success: function(response){
		        	  if(response.fisPtPatyList == undefined || response.fisPtPatyList == null){
		        		  deferred.resolve({});
		        	  }else{
		        		  deferred.resolve(response.fisPtPatyList.nationCd);
		        	  }
		          }, 
		          fail: function(response){
		          }
		      });
		     return deferred.promise();
	 }, 
	 getPtPatyList : function(srchVo){
		 var deferred = $.Deferred();
		 $.requestTransaction({
			 url: "/cello/fis/integration/json/FIS_CD_08_002",
			 data: srchVo,
			 success: function(response){
				 deferred.resolve(response.fisTmdmPtPatyList);
			 }, 
			 fail: function(response){
			 }
		 });
		 return deferred.promise();
	 }, 
	 getDetlSvcId : function(pSvcId,isEmptyRow){
		var deferred = $.Deferred();
	    $.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_001',
				data : {                                      
						svcId : pSvcId,   // Service Id					                         
				},          
				success : function(response){
					deferred.resolve(response.fisDetlSvcTcdList);
				}
			});
		 return deferred.promise();
	  },
	 getSvcId : function(){
		var deferred = $.Deferred();
		$.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_005',			    
				success : function(response){
					deferred.resolve(response.fisSvcTcdList);
				}
			});
			return deferred.promise();
	   },
	  getShprBizUnitId : function(pCustId,inOutGbn){
		  var deferred = $.Deferred();
		  $.requestTransaction({
			  url:'/cello/fis/integration/json/MDM_FIS_01_002',
			  data : {                                      
						custId : pCustId,   // Service Id		
						relTcd : inOutGbn
			   },
			   success : function(response){
					deferred.resolve(response.fisShprBizUnitIdList);
				}
		   });
			
			 return deferred.promise();	
		},
		getCommonCode : function(pObj){

				var aMappingInfo = pObj["mappingTcdInfo"];
			
				if(aMappingInfo == undefined || aMappingInfo.length < 0){
					gfnFisEtc.errorOccur("gfnFisMDMSCode", "Check parameter [mappingTcdInfo]");
					return;
				}
				
				var aMDMSTcd = new Array();
				
				for(var i=0; i<aMappingInfo.length; i++){
					var mappingInfo = aMappingInfo[i];
					aMDMSTcd.push(mappingInfo.tcd);
				}

				var copyObj =pObj;
				var deferred = $.Deferred();
				
				$.requestTransaction({
					url:'/cello/adm/integration/json/MDM_COMM_01_002',
					data : {                       
							sysCd  : 'FIS', //해당 모듈 값 입력: FIS, BMS, WMS 등                         
							cdTcds : aMDMSTcd, //조회공통코드 TCD 배열
							langCd : 'EN', //window.CelloSession.getLangCd(), //출력 언어                         
							lssId  : window.CelloSession.getLssId() //물류실행주관사 ID 입력(미입력시 : ALL 처리)
					},
					success: function(response){
						var result =response.commonCodeList;
						
						
						for(var i=0; i< aMappingInfo.length;i++){
							var mappingInfo = aMappingInfo[i];
							if(copyObj[mappingInfo.variable] == undefined){								
								copyObj[mappingInfo.variable] = new Array();
							}
						}
						
						if( result != (null || undefined) ){
							for(var j=0; j<result.length; j++){
								var mdmsCode = result[j];
								var cdTcd = mdmsCode.cdTcd;
								for(var k=0; k<aMappingInfo.length; k++){
									var mappingInfo = aMappingInfo[k];
									if(cdTcd == mappingInfo.tcd){
										copyObj[mappingInfo.variable].push(mdmsCode);
									}
								} // end for k
							}
						}
						
						deferred.resolve(copyObj);

					}
				});		
				
				return deferred.promise();
		},
		
		
		getcustId : function(pLssId, pRelTcd){
			var deferred = $.Deferred();
			$.requestTransaction({
				url:'/cello/adm/integration/json/MDM_FIS_01_003',
				data : {                                      
						lssId : pLssId,   // Service Id	
						relTcd : pRelTcd
						},          
				success : function(response){
					deferred.resolve(response.fisCustIdList);

				}
			});
			return deferred.promise();
		},
		
		getOfwList : function(patyId){
			var deferred = $.Deferred();
			$.requestTransaction({
				   url: "/cello/fis/integration/json/MDM_FIS_01_010",
				data : {                                      
					patyId : patyId,   // Service Id	
						locSmllCtgryCd : 'SF'
						},          
				success : function(response){
					deferred.resolve(response.fisLoLocList);

				}
			});
			return deferred.promise();
		},
		getcustIdWithAbbrNm : function(pLssId, pRelTcd){
			var deferred = $.Deferred();
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_CD_07_001',
				data : {                                      
					lssId : pLssId,   // Service Id	
					relTcd : pRelTcd
				},          
				success : function(response){
					deferred.resolve(response.fisCustList);
					
				}
			});
			return deferred.promise();
		},
		getShprId : function(pLssId){
			var deferred = $.Deferred();
			$.requestTransaction({
				url:'/cello/adm/integration/json/MDM_FIS_01_004',
				data : {                                      
						lssId : pLssId,   // Service Id					                         
						},          
				success: function(response){
					deferred.resolve(response.fisShprIdList);
				}
			});
			
			return deferred.promise();
		},
		getCarrId : function(pCarrRepCd){
			var deferred = $.Deferred();
			$.requestTransaction({
				url:'/cello/adm/integration/json/MDM_FIS_01_011',
				data : {                                      
					repCarrCd : pCarrRepCd,   // Service Id					                         
				},          
				success: function(response){
					deferred.resolve(response.fisCdCarr);
				}
			});
			
			return deferred.promise();
		},
		getWhCd : function(pLssId, pCfgNo, pPatyCd, pPatyId){
			var deferred = $.Deferred();
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_CD_01_001',
				data : {                                      
						lssId 		: pLssId,   // lss Id	
						cfgNo 		: pCfgNo,   // cfg No
						othInsVal1  : pPatyCd,
						othInsVal2  : pPatyId
					   },          
			    success: function(response){
						deferred.resolve(response.fisWhCdList);
				}
			});
			return deferred.promise();
		},
		getUomCode : function(pObj){
			
			var aMappingUomCd = pObj["mappingUomCdInfo"];
			
			if(aMappingUomCd == undefined || aMappingUomCd.length < 0){
				gfnFisEtc.errorOccur("gfnFisMDMSCode", "Check parameter [mappingUomCdInfo]");
				return;
			}
			
			var aUomCd = new Array();
			
			for(var i=0; i<aMappingUomCd.length; i++){
				var mappingInfo = aMappingUomCd[i];
				
				aUomCd.push(mappingInfo.tcd);
			}
		
			
			var deferred = $.Deferred();
			var copyObj = pObj;
			
			$.requestTransaction({
				url:'/cello/adm/integration/json/MDM_FIS_01_006',
				data : {
							uomTcds : aUomCd // 조회공통코드 TCD배열
					   },          
				success : function(response){
					var resultList = response.fisUomCodeList;
					
					for(var i=0; i< aMappingUomCd.length;i++){
						var mappingInfo = aMappingUomCd[i];
						if(copyObj[mappingInfo.variable] == undefined){		
							copyObj[mappingInfo.variable] = new Array();
						}
					}
					
					for(var j=0; j<resultList.length; j++){
						var uomCode = resultList[j];					
						var uomTcd = uomCode.uomTcd;						
						for(var k=0; k<aMappingUomCd.length; k++){
							var mappingInfo = aMappingUomCd[k];
							if(uomTcd == mappingInfo.tcd){
								copyObj[mappingInfo.variable].push(uomCode);
							}
						} 
					}
					
					deferred.resolve(copyObj);
				}
			});
			
			return deferred.promise();

		},
		getPkgQtyUnitCd : function(lssId){
			var deferred = $.Deferred();
			
			$.when(
				 gfnFisMDMsCodeAsync.getNationCd(lssId)
			).done(function(nationCdValue){

				$.requestTransaction({
					url:'/cello/adm/integration/json/MDM_POP_16_001',
					data : {           
						pOpen : 'N',
						nationCd : nationCdValue,
						readcount: 100,
						readIndex: 0
					   },         
					 success: function(response){
						deferred.resolve(response.pkgCaseList);
					}
				});
			});
			return deferred.promise();	  
				
		},
		getLaneCd : function(){
			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/adm/integration/json/MDM_FIS_01_007',	
				data : {                                      
					depLocId : pDepLocId,   // lss Id	
					arrLocId : pArrLocId   // cfg No
				   },         
				 success: function(response){
						deferred.resolve(response.fisLaneCdList);
				}
			});
			return deferred.promise();
		},
		getLaneId : function(depLocId, arrLocId){
			
			var deferred = $.Deferred();
			$.requestTransaction({
				url:'/cello/adm/integration/json/MDM_POP_03_001',
				data : {
					depLocId : depLocId,
					arrLocId : arrLocId,
					pOpen    : 'N',
					firstIndex : 0,
					recordCountPerPage : 1
				},
				success: function(response){
					var result = response.laneList; 
					if(result == null || result == undefined || result.length ==0){
						deferred.resolve({});
					}else{						
						deferred.resolve(result[0]);
					}
				}
			});
			
			return deferred.promise();
		},
		getRouteCd : function(shprToPolLaneCd, polToPodLaneCd, podToCneeLaneCd){
			
			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/adm/integration/json/MDM_FIS_01_007',
				data : {
					shprToPolLaneCd : shprToPolLaneCd,
					polToPodLaneCd  : polToPodLaneCd,
					podToCneeLaneCd : podToCneeLaneCd
				},
				success: function(response){
					var result = response.fisRouteCdList; 
					if(result == null || result == undefined || result.length ==0){
						deferred.resolve({});
					}else{						
						deferred.resolve(result[0]);
					}
				}
			});
			return deferred.promise();
		},
		getLaneCd : function(pDepLocId,PArrLocId ){
			
			var deferred = $.Deferred();
			$.requestTransaction({
				url:'/cello/adm/integration/json/MDM_FIS_01_008',	
				data : {
					depLocId : pDepLocId,
					arrLocId : PArrLocId                      
				},      
				success: function(response){
					deferred.resolve(response.fisLaneCdList);
				}
			});
			
			return deferred.promise();
		},
		getUldNo : function(pLssId, pOrderNo){
			
			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_CD_03_001',
				data : {                                      
						lssId : pLssId,	
						orderNo : pOrderNo
					   },          
			    success: function(response){
					deferred.resolve(response.fisUldNoList);
				}
			});
			
			return deferred.promise();
		},
		/***********************************************************************************************
		 * 함수명      : getLotPkgCaseCdList(lssId, fn_callback)
		 * 설명        : 입력받은 lssId에 해당하는 lotPkgCaseCd 반환 
		 * parameter   : lssId - 현재 사용자의 lssId (parent.session.lssId)
		 *               fn_callback(jsonData) - lotPkgCase code 조회 후 실행시킬 콜백함수로 jsonData에 결과물이 담긴다.
		 *
		 * return      : 없음.
		***********************************************************************************************/ 
		getLotPkgCaseCdList : function (whCd, lssId, bizTcd, shprId, plantCd){
			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_CD_04_001',
				data : {                                      
					 	whCd : whCd,
			            lssId : lssId,
			            bizTcd : bizTcd,
			            shprId : shprId,
			            plantCd : plantCd
					   },          
				success: function(response){
						deferred.resolve(response.fisLotPkgCaseCdList);
				}
			});
			
			return deferred.promise();
		},
		/*
		 * OrderDocType 조회
		 * 
		 * @pSvcId : Lss_Id
		 * 
		 * @return : docType {cd, cdNm}형태 Array
		 */
		getOrderDocType : function(pLssId, pCustId, pShprBizUnitId){
			
			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_CD_05_001',
				data : {                                      
						lssId : pLssId,	
						custId : pCustId,
						shprBizUnitId : pShprBizUnitId
					   },
				success: function(response){
						deferred.resolve(response.fisOrderDocTypeList);
				}
			});
			
			return deferred.promise();
		},
		getCfgCdTcd : function(pLssId, pCfgList){
			
			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_CD_06_001',
				data : {                                      
						lssId : pLssId,	
						cdTcdList : pCfgList
					   },
				success: function(response){
					deferred.resolve(response.fisCfgCdTcdList);
				}
			});
			
			return deferred.promise();
		},
		/*
		 * SEC GBM CD 가져오기
		 * getGbmCdTcd()
		 */
		getGbmCdTcd : function(){
			
			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_OCM_01_005',
				data : {},
				success: function(response){
					deferred.resolve(response.fisMatObOptiGbmCdList);
				}
			});
			
			return deferred.promise();
			
		},
		getJobNoControl : function(){

			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_ICC_01_035',
				data : {},
				success: function(response){
					deferred.resolve(response.chkJobNoControl);
				}
			});
			
			return deferred.promise();
		},

		getHubRegionCd : function(){
			var deferred = $.Deferred();
			
			$.requestTransaction({
				url:'/cello/fis/integration/json/FIS_HUB_01_002',
				data : {},
				success: function(response){
					deferred.resolve(response.regionCdList);
				}
			});
			
			return deferred.promise();
		},

		getShprLocCd : function(patyId){
			var deferred = $.Deferred();
			$.requestTransaction({
				   url: "/cello/fis/integration/json/FIS_CD_10_001",
				data : {                                      
					patyId : patyId   // Shpr Id
						},          
				success : function(response){
					deferred.resolve(response.fisTmdmCdPatyPerCdList);

				}
			});
			return deferred.promise();
		},
		
		getLssIdList : function(patyId){
			var deferred = $.Deferred();
			$.requestTransaction({
				url: "/cello/fis/integration/json/FIS_CD_11_001",
				data : {},          
				success : function(response){
					deferred.resolve(response.fisLssIdList);
					
				}
			});
			return deferred.promise();
		},
		getLssIdListByAreaSvrCcd : function(){
			var deferred = $.Deferred();
			$.requestTransaction({
				url: "/cello/fis/integration/json/FIS_CD_11_002",
				data : {},          
				success : function(response){
					deferred.resolve(response.fisLssIdList);
					
				}
			});
			return deferred.promise();
		},
		getLssIdListByAreaSvrCcdAndUserId : function(){
			var deferred = $.Deferred();
			$.requestTransaction({
				url: "/cello/fis/integration/json/FIS_CD_11_003",
				data : {},          
				success : function(response){
					deferred.resolve(response.fisLssIdList);
					
				}
			});
			return deferred.promise();
		}
}; 

 /*
  * Fis Common - MDMS Common Code 공통 Function
  */
var gfnFisMDMSCode = {
		
    /*
     * CommonCode 조회
     * 
     * @pObj : Common Code Type별 Array 및 Tcd Mapping정보를 가지고 있는 변수
     * Ex)
     * {
	 *		cdExrTcd : [], // Code를 받을 변수 Array
	 *		cdUomTcd : [], // Code를 받을 변수 Array
	 *		mappingTcdInfo : [ {variable :"cdExrTcd", tcd :"EXR_TCD"}
	 *			              ,{variable :"cdUomTcd", tcd:"UOM_TCD"} 
	 *			             ] // Mapping 정보 variable->저장할 Array 변수 명, tcd->Common Code Tcd
	 * }
     */
	getCommonCode : function(pObj){

		var aMappingInfo = pObj["mappingTcdInfo"];
	
		if(aMappingInfo == undefined || aMappingInfo.length < 0){
			gfnFisEtc.errorOccur("gfnFisMDMSCode", "Check parameter [mappingTcdInfo]");
			return;
		}
		
		var aMDMSTcd = new Array();
		
		for(var i=0; i<aMappingInfo.length; i++){
			var mappingInfo = aMappingInfo[i];
			
			aMDMSTcd.push(mappingInfo.tcd);
		}
		
		var dataSet = AUI.createModule("dataset", {
    		id: "commonCodeList",
    		autorequest: false,
    		localmode: false,
    		events: [{
    					ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
    					efunc: function(e){}
    				}]
    	});
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_COMM_01_002',
			data : {                       
					sysCd  : 'FIS', //해당 모듈 값 입력: FIS, BMS, WMS 등                         
					cdTcds : aMDMSTcd, //조회공통코드 TCD 배열
					langCd : 'EN', //window.CelloSession.getLangCd(), //출력 언어                         
					lssId  : window.CelloSession.getLssId() //물류실행주관사 ID 입력(미입력시 : ALL 처리)
					},          
			datatype: "json",          
            datafields: [
                         { name: 'cd', type: 'string' },                           
                         { name: 'cdNm', type: 'string' },
                         { name: 'cdTcd', type: 'string'}                        
                        ],
            async : false
		});

		
		// sync방식으로 하기 때문에 호출 후 처리 가능
		for(var j=0; j<dataSet.getRowCount(); j++){
			var mdmsCode = dataSet.getRowObject(j);

			var cdTcd = mdmsCode.cdTcd;
			
			for(var k=0; k<aMappingInfo.length; k++){
				var mappingInfo = aMappingInfo[k];
				if(cdTcd == mappingInfo.tcd){
					pObj[mappingInfo.variable].push(mdmsCode);
				}
				
			} // end for k
		} // end for j

	},
	
	getMergeCall : function( codeObject, fisOthSvcParam){
		
		CelloUtil.getScript("/cello/web/js/extension/mergeCallUtil.js");
		
		var aMappingInfo = codeObject["mappingTcdInfo"];
		if(aMappingInfo == undefined || aMappingInfo.length < 0) {
			gfnFisEtc.errorOccur("gfnFisMDMSCode", "Check parameter [mappingTcdInfo]");
			return;
		}
		
		var sMdmsTcd = "[";
		for(var i = 0; i < aMappingInfo.length; i++) {
			var mappingInfo = aMappingInfo[i];
			sMdmsTcd += mappingInfo.tcd;
			if(i == aMappingInfo.length - 1 ){
				sMdmsTcd += "]";
			} else { 
				sMdmsTcd += ",";
			}
		}
		
		fisOthSvcParam = fisOthSvcParam || []; 
		
		var copyObj = codeObject;
		MERGE_CALL.mergeCall({
		    callSysCd : "FIS",
		    param    : [
	            ["MDM_COMM_01_002", "CommonCode", {"sysCd" 	: "FIS", "cdTcds" : sMdmsTcd, "langCd" : window.CelloSession.getLangCd()} ],
		    ].concat(fisOthSvcParam),
		    callback : function(response) {
		     	var result = response.CommonCode.commonCodeList;
			 	
			 	for(var i=0; i< aMappingInfo.length;i++){
			 		var mappingInfo = aMappingInfo[i];
			 		if(copyObj[mappingInfo.variable] == undefined){								
			 			copyObj[mappingInfo.variable] = new Array();
			 		}
			 	}
			 	
			 	if( result != (null || undefined) ){
			 		for(var j=0; j<result.length; j++){
			 			var mdmsCode = result[j];
			 			var cdTcd = mdmsCode.cdTcd;
			 			for(var k=0; k < aMappingInfo.length; k++){
			 				var mappingInfo = aMappingInfo[k];
			 				if(cdTcd == mappingInfo.tcd){
			 					copyObj[mappingInfo.variable].push(mdmsCode);
			 				}
			 			} // end for k
			 		}
			 	}
			 	
			 	var othObj = codeObject["othMappingTcdInfo"];
			 	$.each(othObj, function( key, val){	
			 		$.each(response, function( idx, entry){
			 			if(val.variable == idx){
			 				
			 				var type = $.type(entry[val.tcd]);
			 				
			 				if( type === 'array' ){
			 					codeObject[val.variable] = codeObject[val.variable].concat(entry[val.tcd]);
			 				}else if( type === 'object' ){
			 					if( val.cd == undefined ){
			 						codeObject[val.variable] = entry[val.tcd];
			 					}else{
			 						var obj = entry[val.tcd];
			 						codeObject[val.variable] = obj[val.cd];
			 					}
			 				}else{
			 					alert("[gfnFisMDMSCode.getMergeCall] error : not exist type >> " + val.variable);
			 				}
			 				
			 				return true;
			 			}
			 		});
			 	}); // each end
			 	
		     }// callback end
		 });
	},
	/*
	 * Service Id 조회
	 * 
	 * @pSvcId : Service id
	 * 
	 * @return : aSvcId {svcId, svcNm}형태 Array
	 */
	getSvcId : function(){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisSvcTcdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_005',			    
			datatype: "json",          
	        datafields: [
						{ name: 'svcId', type: 'string' },   
						{ name: 'svcNm', type: 'string' } 
	                  
	                    ],
	        async : false
		});
		
		var aSvcId = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			aSvcId.push(dataSet.getRowObject(j));
		}
		
		return aSvcId;
	},
	getPatyPerCdName : function(lspId, relTcd, patyPerCdValCcd){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisTmdmCdPatyPerCdList",
			autorequest: false,
			localmode: false,
			events: [{
				ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
				efunc: function(e){}
			}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_07_002',			    
			datatype: "json",     
			data : {                                      
				lspId : lspId,
				relTcd : relTcd,
				patyPerCdValCcd : patyPerCdValCcd
			},   
			datafields: [
			             { name: 'patyPerCdVal', type: 'string' },   
			             { name: 'patyPerCdValNm', type: 'string' },
			             
			             ],
			             async : false
		});
		
		var patyPerCdName = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			patyPerCdName.push(dataSet.getRowObject(j));
		}
		
		return patyPerCdName;
	},
	getPatyPerCdNameByPatyId : function(patyId, patyPerCdValCcd){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisTmdmCdPatyPerCdList",
			autorequest: false,
			localmode: false,
			events: [{
				ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
				efunc: function(e){}
			}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_07_003',			    
			datatype: "json",     
			data : {                                      
				patyId : patyId,
				patyPerCdValCcd : patyPerCdValCcd
			},   
			datafields: [
			             { name: 'patyPerCdVal', type: 'string' },   
			             { name: 'patyPerCdValNm', type: 'string' }
			             ],
			             async : false
		});
		
		var patyPerCdName = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			patyPerCdName.push(dataSet.getRowObject(j));
		}
		
		return patyPerCdName;
	},
	getPatyPerCdNameByPatyId : function(patyId, patyPerCdValCcd){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisTmdmCdPatyPerCdList",
			autorequest: false,
			localmode: false,
			events: [{
				ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
				efunc: function(e){}
			}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_07_003',			    
			datatype: "json",     
			data : {                                      
				patyId : patyId,
				patyPerCdValCcd : patyPerCdValCcd
			},   
			datafields: [
			             { name: 'patyPerCdVal', type: 'string' },   
			             { name: 'patyPerCdValNm', type: 'string' }
			             ],
			             async : false
		});
		
		var patyPerCdName = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			patyPerCdName.push(dataSet.getRowObject(j));
		}
		
		return patyPerCdName;
	},
	getPatyPerCdNameByPatyIdList : function(patyIdList, patyPerCdValCcd){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisTmdmCdPatyPerCdList",
			autorequest: false,
			localmode: false,
			events: [{
				ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
				efunc: function(e){}
			}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_07_003',			    
			datatype: "json",     
			data : {                                      
				patyIdList : patyIdList,
				patyPerCdValCcd : patyPerCdValCcd
			},   
			datafields: [
			             { name: 'patyPerCdVal', type: 'string' },   
			             { name: 'patyPerCdValNm', type: 'string' },
			             { name: 'patyId', type: 'string' }
			             ],
			             async : false
		});
		
		var patyPerCdName = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			patyPerCdName.push(dataSet.getRowObject(j));
		}
		
		return patyPerCdName;
	},
	/*
	 * Detail Service Id 조회
	 * 
	 * @pSvcId : Service id
	 * 
	 * @return : aDetlSvcId {svcId, svcNm, detlSvcId, detlSvcNm}형태 Array
	 */
	getDetlSvcId : function(pSvcId){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisDetlSvcTcdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_001',
			data : {                                      
					svcId : pSvcId,   // Service Id					                         
					},          
			datatype: "json",          
	        datafields: [
						{ name: 'svcId', type: 'string' },   
						{ name: 'svcNm', type: 'string' },   
	                    { name: 'detlSvcId', type: 'string' },                           
	                    { name: 'detlSvcNm', type: 'string' }
	                    ],
	        async : false
		});
		
		var aDetlSvcId = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			aDetlSvcId.push(dataSet.getRowObject(j));
		}
		
		return aDetlSvcId;
	},
	

	/*
	 * Shpr_Biz_Unit_Id 조회
	 * 
	 * @pSvcId : Customer_Id
	 * 
	 * @return : aShprBizUnitId {custId, custNm, shprBizUnitId, shprBizUnitNm}형태 Array
	 */
	getShprBizUnitId : function(pCustId,inOutGbn){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisShprBizUnitIdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		
		
		dataSet.requestTransaction({
			
			//  url: '/cello/adm/integration/json/admLangService_selectLangList',
			url:'/cello/adm/integration/json/MDM_FIS_01_002',
			data : {                                      
					custId : pCustId,   // Service Id		
					relTcd : inOutGbn
					},          
			datatype: "json",          
	        datafields: [
						{ name: 'custId', type: 'string' },   
						{ name: 'custNm', type: 'string' },   
	                    { name: 'shprBizUnitId', type: 'string' },                           
	                    { name: 'shprBizUnitNm', type: 'string' },
	                    { name: 'relTcd', type: 'string' }
	                    ],
	        async : false
		});
		
		var aShprBizUnitId = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			aShprBizUnitId.push(dataSet.getRowObject(j));
		}
		
		return aShprBizUnitId;
	},
	
	
	
	/*
	 * Customer_Id 조회
	 * 
	 * @pSvcId : Lss_Id
	 * 
	 * @return : aCustId {lssId, custId, custNm, orderPatyId}형태 Array
	 */
	getcustId : function(pLssId, pRelTcd){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisCustIdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		
		
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_003',
			data : {                                      
					lssId : pLssId,   // Service Id	
					relTcd : pRelTcd
					},          
			datatype: "json",          
	        datafields: [ 
						{ name: 'lssId', type: 'string' },   
	                    { name: 'custId', type: 'string' },                           
	                    { name: 'custNm', type: 'string' },
	                    { name: 'orderPatyId', type: 'string' },
	                    { name: 'relTcd', type: 'string' }
	                    ],
	        async : false
		});
		
		var aCustId = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			aCustId.push(dataSet.getRowObject(j));
		}
		
		return aCustId;
	},
	
	/*
	 * Shipper Id 조회
	 * 
	 * @pSvcId : Lss_Id
	 * 
	 * @return : aShprId {lssId, shprid, shprNm}형태 Array
	 */
	
	getShprId : function(pLssId){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisShprIdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_004',
			data : {                                      
					lssId : pLssId,   // Service Id					                         
					},          
			datatype: "json",          
	        datafields: [ 
						{ name: 'lssId', type: 'string' },   
	                    { name: 'shprId', type: 'string' },                           
	                    { name: 'shprNm', type: 'string' }
	                    ],
	        async : false
		});
		
		var aShprId = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			aShprId.push(dataSet.getRowObject(j));
		}
		
		return aShprId;
	},
	
	/*
	 * W/H Code 조회
	 * 
	 * @pSvcId : Lss_Id
	 * 
	 * @return : aWhCd {lssId, whCd, whCdNm}형태 Array
	 */
	
	getWhCd : function(pLssId, pCfgNo, pPatyCd, pPatyId, pDirPrgsYn){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisWhCdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_01_001',
			data : {                                      
					lssId 		: pLssId,   	// lss Id	
					cfgNo 		: pCfgNo,   	// cfg No
					othInsVal1 	: pPatyCd,
					othInsVal2 	: pPatyId,
					dirPrgsYn   : pDirPrgsYn
				   },          
			datatype: "json",          
	        datafields: [ 
						{ name: 'lssId'		, type: 'string' },   
						{ name: 'cfgNo'		, type: 'string' },
	                    { name: 'whCd'		, type: 'string' },                           
	                    { name: 'whCdNm'	, type: 'string' },
	                    { name: 'othInsVal1', type: 'string' },
	                    { name: 'othInsVal2', type: 'string' }
	                    ],
	        async : false
		});
		
		var aWhCd = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			aWhCd.push(dataSet.getRowObject(j));
		}
		
		return aWhCd;
	},
	
	/*
     * getUomCode 조회
     * 
     * @pObj : UOM Code Type별 Array 및 Tcd Mapping정보를 가지고 있는 변수
     * 
	 * 
     */
	getUomCode : function(pObj){
		
		var aMappingUomCd = pObj["mappingUomCdInfo"];
		
		if(aMappingUomCd == undefined || aMappingUomCd.length < 0){
			gfnFisEtc.errorOccur("gfnFisMDMSCode", "Check parameter [mappingUomCdInfo]");
			return;
		}
		
		var aUomCd = new Array();
		
		for(var i=0; i<aMappingUomCd.length; i++){
			var mappingInfo = aMappingUomCd[i];
			
			aUomCd.push(mappingInfo.tcd);
		}
		
		
		var dataSet = AUI.createModule("dataset", {
    		id: "fisUomCodeList",
    		autorequest: false,
    		localmode: false,
    		events: [{
    					ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
    					efunc: function(e){}
    				}]
    	});
		
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_006',
			data : {
						uomTcds : aUomCd // 조회공통코드 TCD배열
				   },          
			datatype: "json",
	        datafields: [ 
							{ name: 'cd', type: 'string' },   
							{ name: 'cdNm', type: 'string' },
		                    { name: 'uomTcd', type: 'string' }                           
	                    ],
	        async : false
		});

		// sync방식으로 하기 때문에 호출 후 처리 가능
		for(var j=0; j<dataSet.getRowCount(); j++){
			var uomCode = dataSet.getRowObject(j);
			
			var uomTcd = uomCode.uomTcd;
			
			for(var k=0; k<aMappingUomCd.length; k++){
				var mappingInfo = aMappingUomCd[k];
				
				if(uomTcd == mappingInfo.tcd){
					pObj[mappingInfo.variable].push(uomCode);
				}
			} // end for k
		} // end for j

	},	
	/*
	 * TASK GROUP ID 조회
	 * 
	 * @pSvcId : Lss_Id
	 * 
	 * @return : taskGroup {lssId, taskGroupId, taskGroupNM}형태 Array
	 */
	
	getTaskGroup : function(pLssId, pCfgNo){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisTaskGroupList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_02_001',
			data : {                                      
					lssId : pLssId,   // lss Id	
					cfgNo : pCfgNo   // cfg No
				   },          
			datatype: "json",          
	        datafields: [						
	                    { name: 'taskGroupId', type: 'string' },                           
	                    { name: 'taskGroupNm', type: 'string' }
	                    ],
	        async : false
		});
		
		var taskGroup = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			taskGroup.push(dataSet.getRowObject(j));
		}
		
		return taskGroup;
	},
	/*
	 * Service Id 조회
	 * 
	 * @pSvcId : Service id
	 * 
	 * @return : aSvcId {svcId, svcNm}형태 Array
	 */
	getLaneCd : function(){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisLaneCdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_007',	
			data : {                                      
				depLocId : pDepLocId,   // lss Id	
				arrLocId : pArrLocId   // cfg No
			   },         
			datatype: "json",          
	        datafields: [
						{ name: 'laneCd', type: 'string' },   
						{ name: 'depLocId', type: 'string' } ,
						{ name: 'arrLocId', type: 'string' } 
	                  
	                    ],
	        async : false
		});
		
		var laneCdGroup = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			laneCdGroup.push(dataSet.getRowObject(j));
		}
		
		return laneCdGroup;
	},
	getLaneId : function(depLocId, arrLocId){
		
		var dataSet = AUI.createModule("dataset", {
			id: "laneList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_POP_03_001',
			data : {
				depLocId : depLocId,
				arrLocId : arrLocId,
				pOpen    : 'N',
				firstIndex : 0,
				recordCountPerPage : 1
			},
			datatype: "json",          
	        datafields: [ { name: 'laneCd', type: 'string' }  ],
	        async : false
		});
		
		return dataSet.getRowCount() == 0 ? {} : dataSet.getRowObject(0);
	},
	// MDM_POP_03_002
	
	getRouteCd : function(shprToPolLaneCd, polToPodLaneCd, podToCneeLaneCd){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisRouteCdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_007',
			data : {
				shprToPolLaneCd : shprToPolLaneCd,
				polToPodLaneCd  : polToPodLaneCd,
				podToCneeLaneCd : podToCneeLaneCd
			},
			datatype: "json",          
	        datafields: [ { name: 'routeCd', type: 'string' }  ],
	        async : false
		});
		
		
		return dataSet.getRowCount() == 0 ? {} : dataSet.getRowObject(0);
	},
	/*
	 * Lane CD 조회
	 * 
	 * @pDepLocId : POL ,  arrLocId : POD
	 * 
	 * @return : aSvcId {svcId, svcNm}형태 Array
	 */
	getLaneCd : function(pDepLocId,PArrLocId ){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisLaneCdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/adm/integration/json/MDM_FIS_01_008',	
			data : {
				depLocId : pDepLocId,
				arrLocId : PArrLocId
				
						                         
				},      
			datatype: "json",       
			
	        datafields: [
						{ name: 'laneCd', type: 'string' },   
						{ name: 'depLocId', type: 'string' } ,
						{ name: 'arrLocId', type: 'string' } 
	                  
	                    ],
	        async : false
		});
		
		var laneCdGroup = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			laneCdGroup.push(dataSet.getRowObject(j));
		}
		
		return laneCdGroup;
	},
	/*
	 *ULD_NO 조회
	 * 
	 * @pSvcId : Lss_Id
	 * 
	 * @return : uldNoArr {uldNo}형태 Array
	 */
	
	getUldNo : function(pLssId, pOrderNo){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisUldNoList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_03_001',
			data : {                                      
					lssId : pLssId,	
					orderNo : pOrderNo
				   },          
			datatype: "json",          
	        datafields: [
                 { name: 'cd', type: 'string' },
                 { name: 'cdNm', type: 'string' }
            ],
	        async : false
		});
		
		var uldNoArr = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			uldNoArr.push(dataSet.getRowObject(j));
		}
		
		return uldNoArr;
	}, 
	/***********************************************************************************************
	 * 함수명      : getLotPkgCaseCdList(lssId, fn_callback)
	 * 설명        : 입력받은 lssId에 해당하는 lotPkgCaseCd 반환 
	 * parameter   : lssId - 현재 사용자의 lssId (parent.session.lssId)
	 *               fn_callback(jsonData) - lotPkgCase code 조회 후 실행시킬 콜백함수로 jsonData에 결과물이 담긴다.
	 *
	 * return      : 없음.
	***********************************************************************************************/ 
	getLotPkgCaseCdList : function (whCd, lssId, bizTcd, shprId, plantCd)
	{
		var dataSet = AUI.createModule("dataset", {
			id: "fisLotPkgCaseCdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});
		
		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_04_001',
			data : {                                      
				 	whCd : whCd,
		            lssId : lssId,
		            bizTcd : bizTcd,
		            shprId : shprId,
		            plantCd : plantCd
				   },          
			datatype: "json",          
	        datafields: [
                 { name: 'lotPkgCaseCd', type: 'string' }
              
            ],
	        async : false
		});
		
		var lotPkgCaseCdArr = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			lotPkgCaseCdArr.push(dataSet.getRowObject(j));
		}		
		return lotPkgCaseCdArr;
	},
	/*
	 *NATION_CD 조회
	 * 
	 * @pSvcId : Lss_Id
	 * 
	 * @return : uldNoArr {uldNo}형태 Array
	 */
	getNationCd : function(pLssId){
		var result;
        $.requestTransaction({
            url: "/cello/fis/integration/json/MDM_FIS_01_009",
            data: {
            	fisTmdmPtPatyVo : {
                	patyId : pLssId
                }
            },
            success: function(response){
                result = response.fisPtPatyList;
            }, 
            fail: function(response){
            },    
            async: false
        });
        
		return result.nationCd;
	}, 
	/*
	 * OrderDocType 조회
	 * 
	 * @pSvcId : Lss_Id
	 * 
	 * @return : docType {cd, cdNm}형태 Array
	 */
	
	getOrderDocType : function(pLssId, pCustId, pShprBizUnitId){
		
		var dataSet = AUI.createModule("dataset", {
			id: "fisOrderDocTypeList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});

		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_05_001',
			data : {                                      
					lssId : pLssId,	
					custId : pCustId,
					shprBizUnitId : pShprBizUnitId
				   },
			datatype: "json",          
	        datafields: [ 
						{ name: 'cd', type: 'string' },   
						{ name: 'cdNm', type: 'string' }
	                    ],
	        async : false
		});
		
		var aDocType = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			aDocType.push(dataSet.getRowObject(j));
		}
		
		return aDocType;
	},
	getCfgCdTcd : function(pLssId, pCfgList){

		var dataSet = AUI.createModule("dataset", {
			id: "fisCfgCdTcdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});

		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_CD_06_001',
			data : {                                      
					lssId : pLssId,	
					cdTcdList : pCfgList
				   },
			datatype: "json",          
			datafields: [ 
						{ name: 'cd', type: 'string' },   
						{ name: 'cdNm', type: 'string' },
						{ name: 'cdTcd', type: 'string' },
						{ name: 'toNode', type: 'string' },
						{ name: 'cdVal', type: 'string' },
						{ name: 'dataVal', type: 'string' }
	                    ],
	        async : false
		});
		
		var cfgCdTcd = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			cfgCdTcd.push(dataSet.getRowObject(j));
		}
		
		return cfgCdTcd;
	},
	
	/*
	 * SEC GBM CD 가져오기
	 * gfnFisMDMSCode.getGbmCdTcd()
	 */
	getGbmCdTcd : function(){

		var dataSet = AUI.createModule("dataset", {
			id: "fisMatObOptiGbmCdList",
			autorequest: false,
			localmode: false,
			events: [{
						ename: AUI.DS_EVENT.LOADCOMPLETE,	//event name
						efunc: function(e){}
					}]
		});

		dataSet.requestTransaction({
			url:'/cello/fis/integration/json/FIS_OCM_01_005',
			data : {},
			datatype: "json",          
	        datafields: [ 
						{ name: 'cd', type: 'string' },   
						{ name: 'cdNm', type: 'string' }
	                    ],
	        async : false
		});
		
		var gbmCdTcd = [];
		
		for(var j=0; j<dataSet.getRowCount(); j++){
			gbmCdTcd.push(dataSet.getRowObject(j));
		}
		
		return gbmCdTcd;
	},
	
	
	/*
	 * DIM_CCD 코드를 FIS_DIM_CCD로 변환
	 * gfnFisMDMSCode.getFidDimCcd(dimCd)
	 */
	getFidDimCcd : function(dimCd){
		
		var fisDimCd;

		switch(dimCd){
		case '0' :	//CM / 6000
			fisDimCd = 6000;
			break;
		case '1' :	//CM / 7000
			fisDimCd = 7000;
			break;
		case '2' :	//CM / 7500
			fisDimCd = 7500;
			break;
		case '3' :	// CM / 8000
			fisDimCd = 8000;
			break;
		case '4' :	//INCH / 166
			fisDimCd = 166;
			break;
		case '5' :	//INCH / 366
			fisDimCd = 366;
			break;
		case '6' :	//CM / 5000
			fisDimCd = 5000;
			break;
		case '7' :	//M * 167 
			fisDimCd = 1000000/167;
			break;
		default:
			fisDimCd = 0;
			break;
			
		}
		
		return fisDimCd;
		
	},
	
	getPatyAddrNmFromCfg : function(id){
		var result;
        $.requestTransaction({
            url: "/cello/fis/integration/json/FIS_XXX_001",
            data: {
            	custId : id
            },
            success: function(response){
                result = response.fisObPatyAddrVo;
            }, 
            fail: function(response){
            },    
            async: false
        });
        
		return result;
	}, 
	
	
	
};


/*
 * Fis Common - DropDownList 관련 공통 메서드
 * 
 * 1.setItemByValue
 */
var gfnFisDropDwonList = {

	/*
	 * DropDwonList에 Value 기준으로 선택된 Item 변경
	 * 
	 * dropDownListId : DropDwonList ID
	 * value : 선택되길 원하는 Item의 Value 값
	 */
	setItemByValue : function(dropDownListId, value){
		var item = $(dropDownListId).jqxDropDownList('getItemByValue',value);
		$(dropDownListId).jqxDropDownList('selectItem',item);
	},
	
	checkItemByValue : function(dropDownListId, value){
		var item = $(dropDownListId).jqxDropDownList('getItemByValue',value);
		$(dropDownListId).jqxDropDownList('checkItem',item);
	}
};

var gfnFisDatasetHelper = {
	/* 
	 * AUI 기반 DATASET 접근 COLNAME으로 VALUE값을 가져올때 사용.
	 * arguments 
	 * obj 	   : dataset
	 * rowIdx  : row 인덱스
	 * colName : col 이름  
	 */		
	getCellByName : function(obj, rowIdx, colName)
	{
		var bDynamic = obj.dynamicmode();
		if(bDynamic)
		{
			if(obj.getDynamicRowCount() ==  0 || $.isEmptyObject(obj.getRowAllObject()))
			{
				return "";
			}
			else
			{
				return obj.getCell(rowIdx , obj.getColIndex(colName));
			}
		}
		else
		{
			if(obj.getRowCount() ==  0 || $.isEmptyObject(obj.getRowAllObject()))
			{
				return "";
			}
			else
			{
				return obj.getCell(rowIdx , obj.getColIndex(colName));
			}
		}
	}, 
	setPropertyDataSet : function(dsObj, columns){
		if(dsObj.getRowCount() > 0){			
			$.each(columns, function(key, val){			
				var idx 	 = dsObj.getColIndex(key),
				    realData = dsObj.getCell(0,idx);
				if(realData !== val){
					if(!gfnFisStr.isEmpty(realData) || !gfnFisStr.isEmpty(val)){
						dsObj.updateCell(0, idx, val);
						dsObj.updateRow (0, dsObj.getRow(0));
					}
				}
			});
			
		}else{	
			var arrColNames = dsObj.getColNames(),
				newRow	 	= [];
			
			$.each(arrColNames,function(idx,entry){
				if("undefined" == typeof(columns[entry])){
					newRow.push(null);
				}else{
					newRow.push(columns[entry]);
				}					
			});	
			dsObj.addRow(newRow);
		}
	}
	
};
/*
 * Fis Common - Util
 * 
 * 1. arrayFilter : array 형태의 값에 대한 Filter
 */
var gfnFisUtil = {
		
	/*
	 * array 형태의 값에 대한 Filter
	 * 
	 * @aTarget : 원본대상 array
	 * @aCondi : filter조건 EX) [{key: 'svcId', value: event.args.item.value}, {key:"detlSvcId", value:"S02" }]
	 * @pMode : AND | OR (default AND)
	 * 
	 * @return : filter된 Array
	 */
	arrayFilter : function(aTarget, aCondi, pMode){
		
		/*
		 * filter mode 결정
		 */
		var filterMode = "AND";
		
		if(pMode == null || pMode == undefined || pMode == "" || pMode == "AND"){
			filterMode = "AND";
		}
		else if(pMode == "OR"){
			filterMode = "OR";
		}
		else{
			filterMode = "AND";
		}
		
		
		
		var filteredArray = [];
		
		for(var i=0; i<aTarget.length; i++){
			
			var aObj = aTarget[i];
			var bResult = true;
			
			for(var j=0; j<aCondi.length; j++){
				var srchCondi = aCondi[j];
				var key = srchCondi["key"];
				
				var targetValue = "";
				var filterValue = srchCondi["value"];
				
				// aTarget Item 유형에 따른 targetValue 처리
				if(key == "" || key == null || key == undefined){
					targetValue = aObj;
				}
				else{
					targetValue = aObj[key];
				}
				
				/*
				 * filter mode에 따른 비교 로직
				 */
				if(filterMode == "AND"){
					if(targetValue != filterValue){
						bResult = false;
						break;
					}
				}
				else if(filterMode == "OR"){
					if(targetValue != filterValue){
						bResult = false;
					}
					else if(targetValue == filterValue){
						bResult = true;
						break;
					}
				}
				
			} // end for j
			
			if(bResult){
				filteredArray.push(aObj);
			}
			
		} // end for i
		
		return filteredArray;
	},

    /*
     * 입력된 date 값에 해당하는 년도에 있는 주차 리스트
     * 
     * @dateObj : Date 객체 ( ex. new Date() or new Date('1970') ...)
     * 
     * @return : 주차리스트가 담긴 Array
     */
    getWeekListOfYear: function(dateObj){
        var result;
        $.requestTransaction({
            url: "/cello/fis/integration/json/FIS_CO_06_001",
            data: {
                tfisTmPreBrVo : {
                    calDate : dateObj
                }
            },      //optional
            success: function(response){
                result = response.fisWeekInfoVoList;
            }, 
            fail: function(response){
            },    
            async: false
      });
      
      return result;
    },
    
    /*
     * 입력된 date 값에 해당하는 일자에 대한 주차 정보
     * 
     * @dateObj : Date 객체 ( ex. new Date() or new Date('1970') ...)
     * 
     * @return : 주차 정보 ( 주차, 년도 등등)
     *           1월 1일 내외의 데이터의 경우 전년도의 주차를 가지고 있는 경우가 있기 때문에
     *           그에 해당하는 년도도 같이 반환한다. ( 1971.1.1 은 1970년의 53주차 이다 )
     *           ex) weekVal: 33, yearVal: 44
     *           
     */
    getWeekInfoOfday: function(dateObj){
        var result;
        $.requestTransaction({
            url: "/cello/fis/integration/json/FIS_CO_05_001",
            data: {
                tfisTmPreBrVo : {
                    calDate : dateObj
                }
            },      //optional
            success: function(response){
                result = response.fisWeekInfoVo;
            }, 
            fail: function(response){
            },    
            async: false
      });
      
      return result;
    },
    
    /*
     * fromDate, toDate 간의 날짜 선후관계 체크
     * 
     * @fromDate : from 날짜
     * @toDate : to날짜
     * 
     * @return : fromDate > toDate 면 false, 아니면 true 
     *           
     */
    chkDateOrder : function (fromDate, toDate){
        
        if(!fromDate || !toDate){
            return true;
        };
        
        if(!(fromDate instanceof Date) || !(fromDate instanceof Date)){
            CelloMessage.alert("", "Should be instance of Date", CelloMessage.MESSAGE_TYPES.WARNING);
        }
        
        
        if(fromDate.getTime() > toDate.getTime()){
            return false;
        }else{
            return true;
        }
    },
    
    /*
     * 입력한 Id의 부모엘리먼트에서 seq 번째 span의 텍스트 문자를 가져오는 함수
     * 
     * @id : id값 (예: #ed_req)
     * @seq : 가져오고자 하는 텍스트가 속한 span의 순서 (0,1,2 ...)
     * 
     * @return : text값
     *           
     */
    getSpanTextOfParent : function (id, seq){
        if(gfnFisStr.isBlank(seq)){
            seq = 0;
        }
        return $(id).parent().find("span:eq("+seq+")").text();
    },
    
    getErrlist : function (errorlist) {
        var rString = "";
        
        if(Array.isArray(errorlist)){
            for(var i = 0, length = errorlist.length; i < length; ++i) {
                var errorObj = errorlist[i];

                for(var key in errorObj) {
                    
                    if(!Object.prototype.hasOwnProperty.call(errorObj,key)){
                        continue;
                    }
                    
                    rString += errorObj[key] + " ";
                }

                rString += "<br><br>";
            }
            return rString;
        }
        
        return rString;
    },
	
    /*
     * Cello Plus 기준 전자/비전자 구분 함수
     * @return : 전자 true, 비전자 false
     */
	isSecServerType : function(){
		
		var serverType = CelloSession.getSvrType();
		// 로컬 : LOCAL
		// 전자 : SEC_DEV, SEC_QA, SEC_ROLL, SEC_PROD
		// 비전자 : DEV, QA, ROLL, PROD
		
		if(serverType == null || serverType == "") {
			throw new CelloException("There is no server type property.");
		}
		
		if(serverType.indexOf("SEC_") == 0)	{
			return true;
		}
		else{
			return false;
		}
		
	},
	
	isNonSecServerType : function(){
		return ! gfnFisUtil.isSecServerType();
	},
	
	isSecServerTypebyShprId : function(shprId){
		var result;
				
		$.requestTransaction({
			url : '/cello/fis/integration/json/FIS_CD_09_001',
			data : {
				shprId : shprId, // lss Id
			},
			success : function(response){
				result = response.secServerType;
			},
			fail: function(response){
	        },   
			async : false
		});
		
		return result; 
	},
	
	isNonSecServerTypebyShprId : function(shprId){
		var result;
		
		$.requestTransaction({
			url : '/cello/fis/integration/json/FIS_CD_09_002',
			data : {
				shprId : shprId, // lss Id
			},
			success : function(response){
				result = response.secServerType;
			},
			fail: function(response){
	        },   
			async : false
		});
		
		return result; 
	},
	
	isSecAreaServerCcd : function() {
		
		var isSecAreaSvrCcd = false,
			areaSvrCcd 		= CelloSession.getAreaSvrCcd();	// HS (전자), HQ (비전자), EU (구주)
		
		if ("HS" == areaSvrCcd)
		{
			isSecAreaSvrCcd = true;
		}
		
		return isSecAreaSvrCcd; 
	},
    
	/**
	 * DA 업로드 시 동기화 서버 코드 반환 {"AREA_SVR_CCD" : "E"} 
	 * 
	 * 비전자/전자 -> 구주 : E
	 * 구주 -> 비전자 : H
	 * 구주 -> 전자   : S
	 * 구주 -> 전자구분 모를 경우 : H_S  
	 */
	getAreaSvrCcdForDA: function(shprId){
		var result;
		
		$.requestTransaction({
			url : '/cello/fis/integration/json/FIS_CD_09_003',
			data : {
				shprId : shprId, // lss Id
			},
			success : function(response){
				result = response.areaSvrCcdForDA;
			},
			fail: function(response){
	        },   
			async : false
		});
		
		return result; 
	},
	
	
    /*
     *  Cello Plus 비전자 특정 코드 분기 
     *  @return : 특정 비전자 true, 특정 전다 false
     */
    isSpecificNonSec : function(shprId){
    	
    	switch (shprId){
    	case FISCONSTANTS.PATY.FIS_SHPR_SEM_DSEM :
    	case FISCONSTANTS.PATY.FIS_SHPR_SEM_TSEM :
    	case FISCONSTANTS.PATY.FIS_SHPR_SEM_SHTEMT :
    	case FISCONSTANTS.PATY.FIS_SHPR_SEM_KUNSHAN :
    	case FISCONSTANTS.PATY.FIS_SHPR_SEM_E607 :
    	case FISCONSTANTS.PATY.FIS_SHPR_SEM_SEMV :
    	case FISCONSTANTS.PATY.FIS_SHPR_SEM_SEMPH :
    	case FISCONSTANTS.PATY.FIS_SHPR_SEM_SEMTHAI :
    		
   
    		return true;
    	}
    	
    	return false;
    },
    /*
     *  Cello Plus 비전자 특정 코드 분기 
     *  @return : 특정 비전자를 가지고 있는 거점
     */
    isSpecificNonSecByLssId : function(lssId){
    	
    	switch (lssId){
    	case FISCONSTANTS.LSS.FIS_LSS_SDSVN_T514 :
    	case FISCONSTANTS.LSS.FIS_LSS_SDSC_SZL_T612 :
    	case FISCONSTANTS.LSS.FIS_LSS_SDSC_TJL_T613 :
    	case FISCONSTANTS.LSS.FIS_LSS_SDSC_HZL_T614 :
    	case FISCONSTANTS.LSS.FIS_LSS_SDSPH_T516 :
    	case FISCONSTANTS.LSS.FIS_LSS_SDSTH_T517 :
    		return true;
    	}
    	
    	return false;
    },
    /*
     * Cello Plus 비전자 세아상역 구분 함수
     * 세아상역일 경우 true, 아닐 경우 false
     */
    isShprSaea : function(shprId){
    	
    	if(shprId == FISCONSTANTS.PATY.FIS_SHPR_SAEA1
    			|| shprId == FISCONSTANTS.PATY.FIS_SHPR_SAEA2){
    		return true;
    	}
    	
    	return false;
    },
    /*
     * Cello Plus 비전자 휴맥스 구분 함수
     * 휴맥스일 경우 true, 아닐 경우 false
     */
    isShprHumax : function(shprId){
    	
    	if(shprId == FISCONSTANTS.PATY.FIS_SHPR_HUMAX){
    		return true;
    	}
    	
    	return false;
    },
    /*
     * Cello Plus 비전자 휴맥스 계열사(Humax AutoMotive) 휴맥스 대표코드로 변환
     * 휴맥스일 경우 true, 아닐 경우 false
     */
    isShprHumaxAutoMotive : function(shprId){
    	
    	if(shprId == FISCONSTANTS.PATY.FIS_SHPR_HUMAX_AUTOMOTIVE){
    		return true;
    	}
    	
    	return false;
    },
    
    
    /*
     * Cello Plus 비전자 윌비스 구분 함수
     * 휴맥스일 경우 true, 아닐 경우 false
     */
    isShprWillbes : function(shprId){
    	
    	if(shprId == FISCONSTANTS.PATY.FIS_SHPR_WILLBES){
    		return true;
    	}
    	
    	return false;
    },
    
    isShprAtecSolution : function(shprId){
    	
    	if(shprId == FISCONSTANTS.PATY.FIS_SHPR_ATEC){
    		return true;
    	}
    	
    	return false;
    },
    
    //안씀18.04.02
    convertNumToEng : function(num){
    	
    	var sNum = gfnFisValidation.getComma(num);
    	
    	var units = ["THOUSAND", "MILLION", "BILLION", "TRILLION"];
    	var orders = ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FORTEEN", "FIFTEEN", "SIXTEEN", "SEVENTEEN", "EIGHTEEN", "NINETEEN"];
    	var tens = ["TWENTY", "THIRTY", "FORTY", "FIFTY", "SIXTY", "SEVENTY", "EIGHTY", "NINTY"];
    	
    	
    	var returnVal = '';
    	
    	var values = sNum.split(",");
    	for(var i in values)
		{
    		var unitString = '';
    		if(i<values.length - 1)
			{
    			unitString = " " + units[values.length - 2 - i];
			}
    		var previous = i > 0 ? values[i - 1] : 0;
    		var value = values[i];
    		
    		var sb2 = '';
    		if(previous > 0)
			{
    			sb2 += ' ' ;
			}
    		
    		var hundreds = parseInt(value / 100);
    		if(hundreds > 0)
			{
    			var unit = hundreds > 1 ? "HUNDREDS" : "HUNDRED";
    			var strHundred = orders[hundreds -1] + " " + unit;
    			
    			sb2 += strHundred;
    			sb2 += ' ';
			}
    		
    		var others = value - (hundreds * 100);
    		if(others > 0)
			{
    			var strtens = '';
    			if(others < 20)
				{
    				strtens = orders[others - 1];
    				if( (others < 10) && (hundreds > 0) )
					{
    					strtens = " " + strtens;
					}
				}
    			else
    			{
    				var tensIndex = parseInt(others / 10);
    				strtens = tens[tensIndex - 2];
    				var last = others - (tensIndex * 10);
    				if(last > 0)
    				{
    					var lastString = orders[last - 1];
    					strtens += " " + lastString;
    				}
    			}
    			sb2 += strtens;
			}
    		
    		returnVal += sb2;
    		if( unitString != '' )
			{
    			unitString = parseInt(value / 100) > 1 ? unitString + "S" : unitString;
    			returnVal += unitString;
			}
		}
    	
    	return returnVal;
    },
    
    /**
     * meta Id를 가지는 th 노드 essential 클래스 추가
     * @param {string, string} metaId 메타아이디, text 표시할 내용
     */
    addClassEssential : function(metaId, text){
    	$("th[metaID='"+metaId+"']").html('<span class="essential">'+text+'</span>');
    },
    
    /**
     * meta Id를 가지는 th 노드 essential 클래스 제거
     * @param {string, string} metaId 메타아이디, text 표시할 내용
     */
    removeClassEssential : function(metaId, text){
    	$("th[metaID='"+metaId+"']").html(text);
    },
    
    /**
     * jqxNumberInput 우클릭 이벤트인지 확인
     * @param event
     */
    _isNumberInputRightClick : function(event) {
    	var rightclick;
    	if ( ! event) {
    		return false;
    	}
    	
    	if (event.which) {
    		rightclick = (event.which == 3);
    	} else if (event.button) {
    		rightclick = (event.button == 2);
    	}
    	
    	return rightclick;
    },

    /**
     * Clear ContextMenu를 생성
     * @param owner (이벤트 호출된 jqxNumberInput)
     * @returns Clear ContextMenu
     */
    _createClearContextMenu : function($input) {

    	var contextDiv = "<div id='" + $input.attr("id") +  "_contextmenu'><ul><li id='clear'>Clear</li></ul></div>",
    		jqxContextMenu = $(contextDiv).jqxMenu({ width: 200, autoOpenPopup: false, mode: 'popup' });
    	
    	//bind itemclick event handler
    	jqxContextMenu.on("itemclick", function(even) {
    		var text = $(even.args).text();
    		if (text == "Clear") {
    			$input.jqxNumberInput('setDecimal', null);
    		}
    	});
    	
    	return jqxContextMenu; 
    },

    /**
     * number input type에 clear context menu 이벤트 핸들러
     * @param event
     */
    numberClearContextMenu : function(e) {

    	if (e.isTrigger) {
    		return ;
    	}
    	
    	var $input = $(e.currentTarget);
    	if ( ! $input.hasClass("jqx-numberinput")) {
    		return ;
    	}
    	
    	if (gfnFisUtil._isNumberInputRightClick(e)) {
    		var clearContextMenu = gfnFisUtil._createClearContextMenu($input),
    			scrollTop = $(window).scrollTop(),
    			scrollLeft = $(window).scrollLeft();

    		if ($input.jqxNumberInput('disabled')) {
    			return ;
    		}
    		
    		clearContextMenu.jqxMenu('open', parseInt(e.clientX) + 5 + scrollLeft, parseInt(e.clientY) + 5 + scrollTop);
    	}
    },

    /**
     * 특정 ENV 하단 jqxNumberInput에 모두 context menu 이벤트 설정
     * @param event
     */
    onNumberInputClearEvent : function(ENV_ID) {
    	if (ENV_ID === null || ENV_ID === undefined) {
    		$(document).find(".jqx-numberinput").on('mousedown', gfnFisUtil.numberClearContextMenu);	
    	} else {
    		$(ENV_ID).find(".jqx-numberinput").on('mousedown', gfnFisUtil.numberClearContextMenu);
    	}
    },

    /**
     * 팝업에 넘어오는 Date값이 Object형일 경우 강제 new Date() 처리 중인데
     * 이 경우 null일 때 발생하는 문제를 임시로 처리하기 위해 한 번 더 쌈
     * @param popupDateObj
     * @param convertFucn
     */
	tmpConvertTimeFuncForObj : function(popupDateObj, convertFunc) {

		if ($.isEmptyObject(popupDateObj)
		 || typeof popupDateObj == 'number'
		 || popupDateObj instanceof Date) {
			return convertFunc(popupDateObj);
		}
		
		return convertFunc(new Date(popupDateObj));
	},

    /**
     * @function
     * @memberof CelloUtil
     * @desc date를 formmating 한다
     * @param d
     *            {date} date 객체
     * @param f
     *            {string} format string
     * @returns {string} formated date string
     */
    formatDate : function(d, f) {
        if (!d.valueOf())
            return " ";
        var weekName = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
        return f.replace(/(yyyy|yy|MM|dd|E|hh|mm|ss|a\/p)/gi, function($1) {
            switch ($1) {
                case "yyyy":
                    return d.getFullYear();
                case "yy":
                    return (d.getFullYear() % 1000).zf(2);
                case "MM":
                    return (d.getMonth() + 1).zf(2);
                case "dd":
                    return d.getDate().zf(2);
                case "E":
                    return weekName[d.getDay()];
                case "HH":
                    return d.getHours().zf(2);
                case "hh":
                    return (( h = d.getHours() % 12) ? h : 12).zf(2);
                case "mm":
                    return d.getMinutes().zf(2);
                case "ss":
                    return d.getSeconds().zf(2);
                case "a/p":
                    return d.getHours() < 12 ? "오전" : "오후";
                default:
                    return $1;
            }
        });
    },
	

	/**
	 * CelloSession이 가지고 있는 shprId 목록을 String형식으로 반환한다.
	 * @returns {Array}
	 */
	getShprIdsBySession : function(){
		
		// 사용자가 선택한 SHPR 조회
		var shprIds = $.parseJSON(CelloSession.getShprIdList()),
			shprId = [];
		
		if ($.isEmptyObject(shprIds)) {
			return "";
		}
		
		// LSS에 해당하는 SHPR 정보 조회	
		var shprIdByLssObjArr = gfnFisMDMSCode.getShprId(CelloSession.getLssId()),
			shprIdByLssArr = [];
		
		for (var i = 0; i < shprIdByLssObjArr.length; i++) {
			shprIdByLssArr.push(shprIdByLssObjArr[i].shprId);
		}

		// 사용자가 선택한 SHPR에서 LSS에 해당하는 정보만 SET
		$.each(shprIds, function(i,e){
			if ($.inArray(e.cd, shprIdByLssArr) >= 0) {
				shprId.push(e['cd']);
			}
		});

		return shprId.join(',');
	},
	
	getLssIdsBySession : function(){
		// 사용자가 선택한 LSS_ID 조회
		var lssIds = $.parseJSON(CelloSession.getLssIdList());
		
		if ($.isEmptyObject(lssIds)) {
			return "";
		}
		
		return lssIds;
	},
	
	/**
	 * parameter -> FisOmHblEntry.js의  mixedMakePromisePattern 참조
	 * 
	 * Parameter Example
	 * mixedMakePromisePattern(
				//dataset request List
				[
				 {grd : GRD_TS, func : GRD_TS.onSearch}, 
				 {grd : GRD_CORRECTION_NOTICE, func : GRD_CORRECTION_NOTICE.onSearch}, 
				 {grd : GRD_CNTR, func : GRD_CNTR.onSearch}, 
				 {grd : GRD_MATERIAL, func : GRD_MATERIAL.onSearch}, 
				 {grd : GRD_CC, func : GRD_CC.onSearch}
				], 
				//requestTransaction 함수의 인자 Object의 배열
				[
				 {
		            url: URL_LIST.DOC_PNTR_SYNC_URL,
		            data: SYNC_MANAGER.docPartnerSyncSearchVo(paramResponse),
		            success: function(response){
		            	if(response.errorcode > -1){
		            		SYNC_MANAGER.syncDocPartnerWithShprConfig(response);
		            	}
		            	else{
							CelloMessage.alert('', response.message[0], 'warning');
		            	}
		            	
		            },
		            fail : function(response){
		            	
		            },
		         }
				],
				callbackFunction -> 위의 함수가 모두 실행되고 난뒤레 실행 될 함수);
		
	},*/
	
	mixedMakePromisePattern : function(gridList, nonGridFuncObjList, processFunction){
		//Validation
		if(gridList.length === 0 && nonGridFuncObjList.length === 0){
			throw "There is no request and dataset function";
			return;
		}
		
		//grid validation
		for(var i = 0, gridLength = gridList.length; i < gridLength; i += 1){
			if(!gridList[i].hasOwnProperty('grd') || !gridList[i].hasOwnProperty('func')){
				throw "grd or func is essential Param in Dataset List";
				return;
			}
		}
		
		//requestTransaction validatoin
		for(var i = 0, functionLength = nonGridFuncObjList.length; i < functionLength; i += 1){
			if(!nonGridFuncObjList[i].hasOwnProperty('url')){
				throw "url is essential param in requestTransaction Object";
				return;
			}
			
			if(!(nonGridFuncObjList[i].hasOwnProperty('success') && "function" === typeof nonGridFuncObjList[i].success)){
				throw "There is no success function or non function type. please check object Param";
				return;
			}
		}
		
		var me = this;
		
		me['triggerObj'] = {};
		me['triggerObj'].currCnt = 0;
		me['triggerObj'].maxCnt = gridList.length + nonGridFuncObjList.length;
			
		//로딩이 완료된 그리드의 갯수와 총 갯수가 맞으면 callback function 실행
		function checkCountFunction(){
			if(me['triggerObj'].currCnt == me['triggerObj'].maxCnt){
				processFunction();
			}
		}	
		
		//Dataset event 추가
		for(var i = 0, gridLength = gridList.length; i < gridLength; i += 1){
			//성공적인 응답에 대해서
			gridList[i].grd._dataset.eventon(AUI.DS_EVENT.LOADCOMPLETE, function(){
				//그리드가 검색될 때 마다 +1
				me['triggerObj'].currCnt += 1;
				checkCountFunction();
			});
			
			gridList[i].grd._dataset.eventon(AUI.DS_EVENT.TRANSACTION_ERROR, function(){
				throw "Occured transaction error in grid dataset function";
				//그리드가 검색될 때 마다 +1
				me['triggerObj'].currCnt += 1;
				checkCountFunction();
			});
			
		}
		
		//requestTransaction 함수 바꿔치기
		for(var i = 0, functionLength = nonGridFuncObjList.length; i < functionLength; i += 1){
			//function Object를 생성하지 않으면 함수 복사가 아니라
			//참조가 되어버려서 자기자신을 참조할때 recursive call이 무한대로 일어난다.
			var cloneFunc = function(){}
				,cloneFunc = nonGridFuncObjList[i].success; 
			
			//기존의 동작을 수행하고 trigger event 를 추가해준다.
			function replaceFunc(response){
				cloneFunc(response);
				
				me['triggerObj'].currCnt += 1;
				checkCountFunction();
			}	
			
			nonGridFuncObjList[i].success = replaceFunc;
			
			//Async false 이면 동기인데 이러면 내가 promise pattern을 만드는 의미 자체가 없어 지므로 
			//만약 async false 로 설정되어 있다면 바꿔줌
			if(nonGridFuncObjList[i].hasOwnProperty('async') && nonGridFuncObjList[i].async === false){
				nonGridFuncObjList[i].async = true;
			}
			
			//fail에 인자가 있는지 검사하고 function이 맞는지 type검사
			if(nonGridFuncObjList[i].hasOwnProperty('fail') && "function" === typeof nonGridFuncObjList[i].fail){
				//실패한 경우에 대해서
				var cloneFailFunc = function(){}
					,cloneFailFunc = nonGridFuncObjList[i].fail;
					
				function replaceFunc(response){
					cloneFunc(response);
						
					me['triggerObj'].currCnt += 1;
					checkCountFunction();
				}	
					
				nonGridFuncObjList[i].fail = replaceFunc;	
			}
		}
		
		//grid 함수 실행
		for(var i = 0, gridLength = gridList.length; i < gridLength; i += 1){
			//OnSearch 함수내에서 proxy를 썼을 경우 그냥 grdList[i].func()를 호출 해 버리면
			//this가 gridList로 넘어가기 때문에 proxy로 Grid context를 설정해야 한다.
			$.proxy(gridList[i].func, gridList[i].grd)();
		}
		
		//requestTransaction 함수 실행
		for(var i = 0, functionLength = nonGridFuncObjList.length; i < functionLength; i += 1){
			$.requestTransaction(nonGridFuncObjList[i]);
		}
		
		
	},
	
	/**
	 * 자신이 ComboBox에 따라 jqxWidget을 변경해주는 API
	 * 
	 * ComboBox 안에 담을 내용				
	 * menuComboBox = [{cd : "week", cdNm : Cello.getResource({termId:"SR_WEEK"})},
		               {cd : "date", cdNm : Cello.getResource({termId:"SR_DATE"})}]
		               
		ComboBox의 내용들과 연동할 jqxWidget들
		nodeList = [ENV.ID_CMB_SR_WEEK, ENV.ID_DAP_SR_DATE];
	 * 	
	 * 주의사항 : 
	 * 	1) 2개의 순서를 맞추어야 함.
	 *  2) nodeList의 1번째 오는 Widget은 Combobox와 연동할 jqxWidget중 html의 순서상 제일 앞의 node를 지정
	 *  	-> ComboBox가 node의 1번째 widget 앞에 생성되기 때문에
	 *  3) combobox와 연동할 jqxWidget 들은 html의 순서상 서로 인접해 있어야 함.
	 *  4) html 에서 줄바꿈을 다시 지정해주어야 함. 
	 *  	-> div class = "type4_area2 clear" -> 이 clear 부분을 옮겨주어야 한다.
	 *  	-> UI 모델러로 내릴 때 2 개이던 Widget이 콤보박스에 따라 1개로 보이므로 
	 *      -> 간격이 안맞는다. 
	 *  
	 * @param menuComboBox
	 * @param nodeList
	 * @param comboId
	 * @param initMenu
	 */
	comboboxConnectWithJqxWidget : function(menuComboBox, nodeList, comboId, initMenu){
		var menuList = menuComboBox
			,targetNodeList = nodeList
			//firstNode 앞에 Combobox를 만들거라서 노드 순서상 젤 처음오는 Widget ID를
			//nodeList에 0 번째에 넣어준다.
			,firstNode = nodeList[0];
		
		function removeTitle(targetNodeList){
			for(var i = 0, length = targetNodeList.length; i < length; i++){
				$(targetNodeList[i]).prev().css('display', 'none');
			}
		}
		
		function changeClass(targetNodeList){
			for(var i = 0, length = targetNodeList.length; i < length; i++){
				$(targetNodeList[i]).parent().attr('class', 'type4_area1');
			}
		}
		
		function onCreateNode(insertTargetNode, targetNodeList, menuList, comboId){
			var localDoc = document
				,divNode = $('<div style = "width : 80px"><div id = ' + comboId + ' class="fL"></div></div>')
				,insertTarget = $(insertTargetNode).parent();
				
				divNode.insertBefore(insertTarget);
				$("#" + comboId).jqxDropDownList({ width : '90px', height : '17px', selectedIndex : 0, source : menuList, valueMember : 'cd' ,displayMember : 'cdNm'});
			
				onShowElement(insertTargetNode, targetNodeList);
		}
		
		function onShowElement(targetNode, targetNodeList){
			var target = $(targetNode).parent();
			
			for(var i = 0, length = targetNodeList.length; i < length; i++){
				$(targetNodeList[i]).parent().css('display', 'none');
			}
			
			target.css('display', 'block');
		}
		
		removeTitle(targetNodeList);
		changeClass(targetNodeList);
		
		onCreateNode(firstNode, targetNodeList, menuList, comboId);
		
		//change event
		$('#' + comboId).on('change', function(){
			var currentVal = $('#' + comboId).jqxDropDownList('val');
			
			for(var i = 0, menuLen = menuList.length; i < menuLen; i += 1){
				if(currentVal === menuList[i].cd){
					onShowElement(targetNodeList[i], targetNodeList);
					break;
				}
			}
		});
		
		//처음에 보여줄 Widget
		if(initMenu === undefined || initMenu === null){
			$('#' + comboId).jqxDropDownList('val', menuList[0]);
		}
		else{
			$('#' + comboId).jqxDropDownList('val', initMenu);
		}
	},

	filterArrayByKey: function(target, key){
		
	},
	
	getFnForSort : function ( columnToCompare ) {
		
		return function (a, b) {
		    return a[columnToCompare].localeCompare( b[columnToCompare] );
		};
	},
	
	getUseGcd : function () {
		
		var useGcd = "";
		var celloObj = Cello.getParam();
		
        if ( celloObj == undefined || celloObj.useGcd == undefined ) {
        	
        	useGcd = window.CelloSession.getUseGcd();       
        } 
        else {
        	
        	useGcd = celloObj.useGcd;
        }
        
        return useGcd;
	},
	
	/**
	 * Entry 화면 전체높이 조절
	 * ex)  gfnFisUtil.resizeHeight('924px');
	 * @param height
	 */
	resizeHeight: function(height){
		 //화면 스크롤 크기 조절
		var currentMenuId = window.CelloSession.getRscId();
		var menuObj = $("iframe[id^='ifm_"+currentMenuId+"']", parent.document.body)[0]; 
		menuObj.style.cssText +='; height: '+height;
	},
	
	currying : function ( fn ) {
	    
	    var slice = Array.prototype.slice,
	        stored_args = slice.call(arguments, 1);
	    
	    return function () {
	      
	      var new_args = slice.call(arguments),
	          args = stored_args.concat(new_args);
	      
	      return fn.apply(null, args);
	    };
	},
	
	getCdNmByCommonCodeList : function(codeList, cd, valueMember, displayMember){
		
		var valueMember = valueMember || 'cd';
		var displayMember = displayMember || 'cdNm'; 
		var result = '';
		
		$.each(codeList, function(i,e){
			if(e[valueMember] == cd){
				result = e[displayMember];
			}
		});
		
		return result;
	},
	
	/**
	 * span 버튼 disable화
	 * @param btnId
	 */
	disableButton : function(btnId){
        var saveBtnClassName = "btn_pc"; //btn_pc btn_ml5
        $(btnId    ).removeClass    (saveBtnClassName);
        $(btnId    ).addClass        (saveBtnClassName + "_dim"); //원래 className에 _dim을 붙입니다.
        $(btnId    ).off("click");
    },
    /**
     * span 버튼 disable화 제거
     * @param btnId
     * @param func
     */
    enableButton : function(btnId, func){
       var saveBtnClassName = "btn_pc"; //btn_pc btn_ml5

       var className = $(btnId).attr('class');

       String.prototype.contains = function (str)
       {
             return (this.indexOf(str) !== -1);
       };

       if (!className.contains("_dim")){
           return;
       }

       $(btnId).removeClass(saveBtnClassName + "_dim");
       $(btnId).addClass(saveBtnClassName);
       $(btnId).on("click", func);
   },
   
   sortArray : function(arrayList, compareField){

	   var compare = function(a,b){
		   if (a[compareField] < b[compareField])
			   return -1;
		   if (a[compareField] > b[compareField])
			   return 1;
		   return 0;
	   };
	   
	   return arrayList.sort(compare);
   },
   
   /**
     * 버튼 이벤트 시, 기존 트랜잭션 조회 함수 추가 (프록시 처리된 버튼 사용 시 유의)
     * @param eventFunc : Button Event Function
     */
   chkTrxFunc : function(eventFunc) {
   		return function() {
			if (CelloUtil.isTrxExists()) {
				CelloMessage.alert("Info.", "processing service request.....", "warning");
				return;
			}
				
			eventFunc();
		};
   },
   
   /**
    * 입력한 값의 Byte 계산
    * @param bindObjID : 계산된 Byte 값을 binding 할 Control ID 
    *        src       : Byte 계산할 데이터 값
    */
   getByteLength : function(bindObjID, src) {
       //for 문의 초기식에선 BYTE 값에을 넣어줄 byte와 스트링 탐색할때 사용할 임시변수 i를 0으로 초기화시킨다.
       var byte = 0;
       var i    = 0;
       var c    = '';

       //c에 현재 위치의 유니코드 값을 charCodeAt() 항수를 사용해서 가져온다.
       //만약 스트링 전체를 탐색했다면 이부분에서 실패하고 for문이 종료될 것이다.
       //c에 현재 위치의 유니코드 값을 가져왔다면, 이어서 바이트 계산을 비트 연산으로 진행한다.
       for(byte = i = 0;c = src.charCodeAt(i++);) {
           //2048(2^11)로 나누었을때 몫이 있으면 2048보다 큰 유니코드이므로 3바이트,
           //그보다 작은데 128(2^7)로 나누었을 때 몫이 있으면 128보다 큰 유니코드 이므로 2바이트,
           //나머지 경우엔 1바이트를 할당하는 방식으로 비트 연산을 활용
           byte += c>>11 ? 3 : c>>7?2:1
       }

       if(bindObjID != null && bindObjID !== undefined) { bindObjID.text(byte); }

       //마지막으로, 계산이 완료되면 바이트 값인 byte를 리턴
       return byte;
   }
};

var gfnFisTab = {
		
	// _getTabItem : Alias Name으로 Id를 가져오는 함수가 별도로 없어, 일단 ADM으로 직접 접근하도록 임시 작성 처리.
	_getTabItem : function(aliasNm) {
		
		var tabItemDeferred = $.Deferred();
        $.requestTransaction({
            data : {
                aliasNm : aliasNm
            },
            url : "/cello/adm/integration/json/ADM_ATH_25_005",
            success : function(result) {
            	var returnObj = null;
                if (result.errorcode == 0) {
                	if ($.isEmptyObject(result.rscId) || result.rscId.length == 0) {
                		CelloMessage.alert('', aliasNm + ' is invalid Alias Name.', 'alert');
                	} else{
                		returnObj = {  
                    		id    : result.rscId,
                            value : document.location.protocol + "//" + document.location.host + "/cello/" + result.sysCd.toLowerCase() + result.scrnCmpntId,
                            sysid : result.sysCd,
                            label : result.rscNm,
                            subId : ''
                        };
                	}
                }
                
                tabItemDeferred.resolve(returnObj);
            }
        });
        
        return tabItemDeferred.promise();
    },
    
    /**
	 * addTabByAlias : Tab을 Alias로 호출.
	 *                 열려있는 탭의 경우 전처리가 필요하여 공통 호출 함수를 감싸 작성.
	 * @param 	{aliasNm}		ADM > Authority > Environment Setup > Alias Info Setup에 있는 Alias Name
	 * 			{paramObj}		해당 TAB을 오픈하며 넘길 파라미터 Object
	 * 			{preOpenTabFunc}열려있는 탭 전처리가 필요한 경우 해당 전처리 Function
	 */
    addTabByAlias : function(aliasNm, paramObj, preOpenTabFunc) {
    	
    	// preOpenTabFunc : 전처리 함수가 없으면, Alias로 Id 조회해 올 필요가 없다.
    	if ( preOpenTabFunc === undefined || preOpenTabFunc === null
    	  || typeof preOpenTabFunc != "function" ) {
    		
    		commonLayout.addTabByAlias(aliasNm, paramObj);
    		return ;
    	}
    			
    	$.when(
			gfnFisTab._getTabItem(aliasNm)	
			
    	).done( function(tabItem) {
    	
    		if ($.isEmptyObject(tabItem) || $.isEmptyObject(tabItem.id)) {
        		return ; // TAB ID가 없으면 아무것도 처리할 수 없다.
        	}
        	
        	var tabObj = $("#ifm_"+ tabItem.id, parent.document.body);
        	if ( ! $.isEmptyObject(tabObj) && tabObj.length > 0) {
        		// 열린 탭이 있는 경우, 전처리 함수 호출하여 처리
    			preOpenTabFunc(tabObj[0].contentWindow)();	
        	}

        	commonLayout.addTabByAlias(aliasNm, paramObj);	
    	});
    },
};

var gfnFisValidation = 
{
	/***********************************************************************************************
	* 함수명      : makeGrdMandatory(funtion)
	* 설명        : GRID 필수 값 체크 validation 함수 생성. 필드 명은 해당 컬럼에 맵핑되어 있는 MetaId로 구해온다.
	* 사용예      : gfnFisValidation.makeGrdMandatory(this._columns, ["tsNodeCd","tsCarrId", "trnsMnsNm"]); 
	**********************************************************************************************
	**/ 
	makeGrdMandatory : function(arrColumns, arrMandatoryFields){
		$.each(arrColumns, function(idx, entry){
			$.each(arrMandatoryFields, function(idx, mandatoryField){
				if(entry["datafield"] === mandatoryField){
					var addObject = {
						validation: function(cell, value){
							var value = Object.prototype.toString.call(value) === "[object Object]" ? value.value : value;
//							alert(value);
//							if(value == null || value == undefined || value == ""){
							// 2014.11.17 value값으로 " "공백만 들어온 경우도 있어 isBlank처리
							if(gfnFisStr.isBlank(value)){
//								return {result: false, message: Cello.getResource({termId:"MDTR"})};
								var meta 	= gfnFisGrid.getColAttribute(arrColumns, entry["datafield"], "metaID");
								// metaID 가 없는 경우 text 값을 사용하도록..
								var metaNm = gfnFisGrid.getColAttribute(arrColumns, entry["datafield"], "text");
								
								if(!gfnFisStr.isBlank(meta)){
									metaId 	= gfnMessage.getMetaId(meta),
									metaIdx = gfnMessage.getMetaIdx(meta);
								
									metaNm 	= Cello.getResource({termId : metaId, index : metaIdx});
								}
								
								var msg  = Cello.getResource({
									termId 		: gfnContants.MESSAGE.REQUIRED.termId, 
									alt 		: gfnContants.MESSAGE.REQUIRED.alt, 
									args		: [metaNm]
								});
								return {result: false, message: msg};
							}else{
								return true;
							}
						}
					};
					$.extend(entry, addObject);
				}
			}
			
			);
		});
	},
	
	/*
	 * 그리드 내 mandatory 체크 function 삽입.
	 * 
	 * @arrColumns : 원본 columns array
	 * @arrMandatoryFields : 필수 항목 체크할 array
	 * 
	 * 
	 */
	makeGrdMinMax : function(arrColumns, arrMinMaxFields){
		
		$.each(arrColumns, function(idx, entry){
			$.each(arrMinMaxFields, function(idx, minMaxField){
				
				if(entry["datafield"] === minMaxField.column){
					var addObject = {
						validation: function(cell, obj){
							var type = $.type(obj);
							if( ( type === "number" &&obj<minMaxField.min)){	
									return {result: false, message: "Limit Number of dyas should be greater than " + minMaxField.min};								
								} else if ( type === "number" && obj>minMaxField.max){	
									
									return {result: false, message: "Limit Number of dyas should be less than "+ minMaxField.max};								
								}
						
							return true;
						}
					};
					$.extend(entry, addObject);
				}
			});
		});
	},
	checkMandatory : function(obj, arrMandatoryFields ){
		var bExit = false;
		$.each(obj._dataset.getRowAllObject(), function(idx, entry){
			$.each(arrMandatoryFields, function(key, val){
			
				if(gfnFisStr.isBlank(entry[val])){
					obj._grid.jqxGrid('begincelledit',	idx, val);
					obj._grid.jqxGrid('endcelledit', 	idx, val, false);
					bExit = true;
					return false;
				}
			});
		});
		
		if(bExit){
			return false;
		}else{
			return true;
		}
	},
	
	rtnMandatoryFieldNm : function(obj, arrMandatoryFields ){
		var rtnMandatoryField ="";
		$.each(obj._dataset.getRowAllObject(), function(idx, entry){
			$.each(arrMandatoryFields, function(key, val){
				if(gfnFisStr.isBlank(entry[val])){
					rtnMandatoryField += gfnFisGrid.getColAttribute(obj._columns, val, "text") + ",";
				}
				
			});
		});
		
		var rtnMandatoryField2 =rtnMandatoryField.substring(0, rtnMandatoryField.length-1);
		return rtnMandatoryField2;		
		
	},
	
	
	checkMinMax : function(obj, arrMandatoryFields){
		var bExit = false;
		$.each(obj._dataset.getRowAllObject(), function(idx, entry){
			
			$.each(arrMandatoryFields, function(key, val){
				if(entry[val]<arrMandatoryFields[key].min|| entry[val]>arrMandatoryFields[key].max){
					obj._grid.jqxGrid('begincelledit',	idx, val);
					obj._grid.jqxGrid('endcelledit', 	idx, val, false);
					bExit = true;
					return false;					
				}
			});
		});
		
		if(bExit){			
			return false;
		}else{
			return true;
		}
	},
	 /**
     * [A-Z0-9_-.]만 입력 가능하도록, 공백 허용 안함.
     * HBL_NO, MBL_NO 등의 NO성 데이터 체크 처리.
     * @param {string} inStr 입력문자열
     * @returns {boolean} 허용된 문자열인 경우 => true, 그 외에는 false
     */
     isNo : function(inStr) {
    	var pattern = /(^[A-Z0-9\_\-\.]+$)/;
        if (!pattern.test(inStr)){
           return false;
        }else{
           return true;
    	}
     },
     
	 /**
      * [A-Z0-9_-.,]만 입력 가능하도록, 공백 허용 안함.(콤마 허용)
      * LOT_NO, DO_NO 등의 NO성 데이터를 복수 입력시 체크 처리.
      * @param {string} inStr 입력문자열
      * @returns {boolean} 허용된 문자열인 경우 => true, 그 외에는 false
      */
      isMultiNo : function(inStr) {
     	var pattern = /(^[A-Z0-9\_\-\.,]+$)/;
         if (!pattern.test(inStr)){
            return false;
         }else{
            return true;
     	}
      },
     /**
      * [A-Za-z0-9,._-/();]만 입력 가능하도록, 공백 허용.
      * @param {string} inStr 입력문자열
      * @returns {boolean} 허용된 문자열인 경우 => true, 그 외에는 false
      */
     isName : function(inStr) {
     	var pattern = /(^[A-Za-z0-9\,\.\_\-\/\(\)\;\s]+$)/;
         if (!pattern.test(inStr)) { 
        	 return false; 
         }else { 
        	 return true; 
         }
     },
     
     /**
      * [A-Z0-9]만 입력 가능하도록, 공백 허용 안함.
      * @param {string} inStr 입력문자열
      * @returns {boolean} 허용된 문자열인 경우 => true, 그 외에는 false
      */
     isCode : function(inStr) {
     	var pattern = /(^[A-Z0-9]+$)/;
        if (!pattern.test(inStr)){
            return false;
        }else{
        	return true;
     	}
     },
     
     /**
      * 000-0000-0000 형태로 입력 가능하도록
      * @param {string} inStr 입력문자열
      * @returns {boolean} 허용된 문자열인 경우 => true, 그 외에는 false
      */
     isPhoneNo : function(inStr) {
    	 var pattern = /^\d{3}-\d{3,4}-\d{4}$/;
    	 if (!pattern.test(inStr)){
    		 return false;
    	 }else{
    		 return true;
    	 }
     },
	
	
     /**
      * 그리드 validator 필수값 체크
      * @param {string} columnNm 오류메시지 출력 문자열
      * @returns {function} grid validator function required 
      */
     fnRequired : function(columnNm) {
    	 return function(cell, value){
 			var colNm = columnNm || "";
 			
 			if( gfnFisStr.isBlank(value) ){
 				// {0}은(는) 필수입력 항목입니다.
 				return {result: false, message: Cello.getResource({termId:"C00018", args:[ colNm ]})};
 			}
 			/*
 			if(value != Cello.Replace_Symbol(value)){
 				// {0} 형식이 잘못되었습니다. ({1})
 				return {result: false, message: Cello.getResource({termId:"C00017", args:[ colNm, "Not Symbols" ]})};
 			}
 			*/
 			return true;
 		};	 
     },
     
     /**
      * 그리드 validator dropdown용 필수값 체크
      * @param {string} columnNm 오류메시지 출력 문자열
      * @returns {function} grid validator function required dropdown 
      */
     fnRequiredDropdown : function(columnNm) {
    	 return function(cell, value){
    		var colNm = columnNm || "";
			var value = Object.prototype.toString.call(value) === "[object Object]" ? value.value : value;
			
			if(value === null || value === undefined || value == ""){
				// {0}은(는) 필수입력 항목입니다.
				return {result: false, message: Cello.getResource({termId:"C00018", args:[ colNm ]})};
			}
			return true;
		};
     },
     
     /**
      * 그리드 validator Min Max 체크
      * @param {number, number, string} min 최소값, max 최대값, columnNm 오류메시지 출력 문자열
      * @returns {function} grid validator function min, max 
      */
     fnMinMax : function(min, max, columnNm) {
    	 if (min === null || min === undefined) {
    		 return function() {throw "grid validation error.";};
    	 }
    	 
    	 if (max === null || max === undefined) {
    		 return function() {throw "grid validation error.";};
    	 }
    	 
    	 var colNm = columnNm || "";
    	 
    	 return function(cell, value) {
			if (value === null || value === undefined || value == "") {
				return true;
			}
			
			// 14.08.20 형식이 잘못된 값의 경우 input replace(geteditorvalue)로 변경되어 validation에서 제거
			/*var pattern = /(^[0-9]+$)/;
			if (!pattern.test(value)) {
				// {0} 형식이 잘못되었습니다. ({1})
				return {result: false, message: Cello.getResource({termId:"C00017", args:[colNm, "Number"]})};
			}*/
			
			if( value < min || value > max ) {
				// {0} ~ {1} 사이 값을 입력해 주십시오.
				return {result: false, message: Cello.getResource({termId:"C00036", args:[min, max]})};
			}
			return true;
		};
     },
     
     /**
      * 그리드 validator 양수 체크
      */
     chkGrdPositiveNumber : function(cell, value){
		if (value < 0) {
			return { result : false, message :Cello.getResource({termId:"C70035",args: ['0'],alt:'It is greater than 0'}) };
		}
		return true;
	},
     
     /** 
     * 중문 입력 가능 Validation을 위해 상수 선언
     */
     REG_EXP : (function() {
     	/* CHINESE REGULAR EXPRESS UNICODE **
     	 * CJK Unified Ideographs (U+4E00 - U+9FD5)
     	 * CJK Unified Ideographs Extension A (U+3400 - U+4DB5)
     	 * CJK Unified Ideographs Extension B (U+20000 - U+2A6D6)
     	 * CJK Unified Ideographs Extension C (U+2A700 - U+2B734)
     	 * CJK Unified Ideographs Extension D (U+2B740 - U+2B81D)
     	 * CJK Unified Ideographs Extension E (U+2B820 - U+2CEAF)
     	 * CJK Compatibility Ideographs (U+F900 – U+FA6D / U+FA70 - U+FAD9)
     	 */
     	var chinesExp = "\u4E00-\u9FCC\u3400-\u4DB5\u20000-\u2A6D6\u2A700-\u2B734\u2B740-\u2B81D\u2B820-\u2CEAF\uF900-\uFA6D\uFA70-\uFAD9";
     	
     	var regExp = {
     		_REPLACE_NO_WITH_CHINA : (function() {
     			return new RegExp("(^[A-Z0-9\,\/\\" + chinesExp + "]+$)"); 
     		}()),
     		_REPLACE_NM_WITH_CHINA : (function() {
     			return new RegExp("(^[A-Za-z0-9\.\,\\_\\-\/\(\)\;\s\#" + chinesExp + "]+$)");
     		}()),
     		_REPLACE_NM_WITH_KOR_CHINA : (function() {
     			return new RegExp("(^[가-힣A-Za-z0-9\.\,\\_\\-\/\(\)\;\s" + chinesExp + "]+$)");
     		}())
     	};
     	
     	return regExp;
     	
     }()),
     /**
      * [A-Z0-9_-.] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_NoWithSpace: function(inStr){
    	 var pattern = /(^[A-Z0-9\s\_\/\-\.]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr.trim();
     },
     /**
      * [A-Z0-9_-.] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_NoWithSpace_2: function(inStr){
    	 var pattern = /(^[A-Z0-9\s\_\/\-\.\(\)]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr.trim();
     },
     
     /**
      * [A-Z0-9_-.] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_NoWithSpace_3: function(inStr){
    	 var pattern = /(^[A-Z0-9\s\_\/\-\.\(\)\#]+$)/;
    	 var outStr = "";
    	 var atStr = "";
    	 var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }
    	 
    	 return outStr.trim();
     },
     /**
      * [A-Z0-9_-.] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_No: function(inStr){
    	 var pattern = /(^[A-Z0-9\_\/\-\.]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     
     /**
      * [A-Z0-9_] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_No_1: function(inStr){
    	 var pattern = /(^[A-Z0-9\_]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     
     /**
      * [A-Z0-9_-] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_No_2: function(inStr){
    	 var pattern = /(^[A-Z0-9\s\_\-\/]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr.trim();
     },
     /**
      * [A-Z0-9/] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_No_3: function(inStr){
    	 var pattern = /(^[A-Z0-9\/]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     
     /**
      * [A-Z0-9_-/.중국어] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_NoWithChina : function(inStr) {
    	 var pattern = gfnFisValidation.REG_EXP._REPLACE_NO_WITH_CHINA;
    	 var outStr = "";
    	 var atStr = "";
    	 var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }

    	 return outStr;
     },
     byteLength: function(str,maxSize){
    	 // Byte 가 최대 사이즈를 넘지 않는 str index를 return해준다. 
    	var byteSize =0;

    	for(var i=0; i< str.length ; i++){
    		var c = escape(str.charAt(i));
    		
    		/*
    		 * byte가 maxSize를 넘으면, (예 maxSize가 35면 35 Byte가지인 것이다.)
    		 * 음수를 return하면 안되므로, 방어적코딩으로 i >0 커야 한다. 
    		 * */
    		if(byteSize > maxSize && i >0){

    			return i-1;
    		}
    
    		if(c.length ==1){
    			//영여,숫자인 경우 length size를 1으로 해준다. utf-8 기준 
    			byteSize ++;
    		}else if(c.indexOf('%u') != -1){
    			//중국어,한글인 경우 length size를 3으로 해준다. utf-8 기준 
    			byteSize +=3;
    		}else if(c.indexOf('%') != -1){
    			byteSize +=(c.length/3);
    		}
    		
    
    	}
    	return str.length;
    	 
     },
     
     /**
      * [A-Z0-9_-.,] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_MultiNo: function(inStr){
    	 var pattern = /(^[A-Z0-9\s\_\/\-\.,]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }
		
		var arrStr = outStr.split(","),
			tmpStr = [];
		
		for( var i = 0 ; i < arrStr.length ; i++)
		{
			if(gfnFisStr.isBlank(arrStr[i]))
			{
				continue;
			}
			
			tmpStr.push(arrStr[i]);// 빈값 빼고, tmparr에 담자
		}
        return tmpStr.toString().trim();
     },
     
     /**
      * [A-Z0-9_-.,] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_MultiNoWithSpace: function(inStr){
    	 var pattern = /(^[A-Z0-9\s\_\/\-\.\,]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }
		
		var arrStr = outStr.split(","),
			tmpStr = [];
		
		for( var i = 0 ; i < arrStr.length ; i++)
		{
			if(gfnFisStr.isBlank(arrStr[i]))
			{
				continue;
			}
			
			tmpStr.push(arrStr[i].trim());// 빈값 빼고, tmparr에 담자
		}
        return tmpStr.toString();
     },
     
     replace_MultiNoWithSpaceWithoutUppercase: function(inStr){
    	 var pattern = /(^[a-zA-Z0-9\s\_\/\-\.\,]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr;
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }
		
		var arrStr = outStr.split(","),
			tmpStr = [];
		
		for( var i = 0 ; i < arrStr.length ; i++)
		{
			if(gfnFisStr.isBlank(arrStr[i]))
			{
				continue;
			}
			
			tmpStr.push(arrStr[i].trim());// 빈값 빼고, tmparr에 담자
		}
        return tmpStr.toString();
     },
     
     replace_MultiNoWithChina: function(inStr){
    	 var pattern =gfnFisValidation.REG_EXP._REPLACE_NO_WITH_CHINA;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }
		
		var arrStr = outStr.split(","),
			tmpStr = [];
		
		for( var i = 0 ; i < arrStr.length ; i++)
		{
			if(gfnFisStr.isBlank(arrStr[i]))
			{
				continue;
			}
			
			tmpStr.push(arrStr[i]);// 빈값 빼고, tmparr에 담자
		}
        return tmpStr.toString();
     },
     
     /**
      * [A-Za-z0-9,._-/();] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_Name: function(inStr){
    	 var pattern = /(^[A-Za-z0-9\,\.\_\-\/\(\)\;\s]+$)/;
    	 var outStr = "";
         var atStr = "";

		 for(var i=0; i<inStr.length ; i++) {
			 atStr = inStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += inStr[i];
		     }
		 }
		 outStr = $.trim(outStr);
         return outStr;
     },
     
     /**
      * [A-Za-z0-9,._-/();중국어] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_NameWithChina : function(inStr) {
    	 
    	 var pattern = gfnFisValidation.REG_EXP._REPLACE_NM_WITH_CHINA;
    	 var outStr = "";
    	 var atStr = "";
    	 
    	 for(var i=0; i<inStr.length ; i++) {
			 atStr = inStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += inStr[i];
		     }
		 }

    	 return outStr;
     },
     
     /**
      * [가-힣A-Za-z0-9,._-/();중국어] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_NameWithKorChina : function(inStr) {
    	 
    	 var pattern = gfnFisValidation.REG_EXP._REPLACE_NM_WITH_KOR_CHINA;
    	 var outStr = "";
    	 var atStr = "";
    	 
    	 for(var i=0; i<inStr.length ; i++) {
			 atStr = inStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += inStr[i];
		     }
		 }

    	 return outStr;
     },
     
     /**
      * [한글A-Za-z0-9,._-/();] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_NameWithKo: function(inStr){
    	 var pattern = /(^[가-힣A-Za-z0-9\,\.\_\-\/\(\)\;\s]+$)/;
    	 var outStr = "";
    	 var atStr = "";
    	 
    	 for(var i=0; i<inStr.length ; i++) {
    		 atStr = inStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += inStr[i];
    		 }
    	 }
    	 outStr = $.trim(outStr);
    	 return outStr;
     },
     /**
      * [A-Z0-9] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_Code: function(inStr){
    	 var pattern = /(^[A-Z0-9\-\_\/]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     /**
      * [A-Z0-9] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_Code1: function(inStr){
    	 var pattern = /(^[A-Z0-9]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     /**
      * [A-Z0-9*-_/] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_CodeWithStar: function(inStr){
    	 var pattern = /(^[A-Z0-9\*\-\_\/]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     /**
      * [한글A-Z0-9,-,_] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_CodeWithKo: function(inStr){
    	 var pattern = /(^[가-힣A-Z0-9\-\_]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     
     /**
      * [한글A-Z0-9,-,_] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_CodeWithKoAndBracket: function(inStr){
    	 var pattern = /(^[가-힣A-Z0-9\-\_\(\)]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     
     /**
      * [A-Z0-9,] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_MultiCode: function(inStr){
    	 var pattern = /(^[A-Z0-9,]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
		 for(var i=0; i<upStr.length ; i++) {
			 atStr = upStr.charAt(i);
		     if(pattern.test(atStr)){
		    	 outStr += upStr[i];
		     }
		 }

         return outStr;
     },
     /**
      * [0-9] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_Number : function(inStr){
    	 var pattern = /(^[0-9]+$)/;
    	 var outStr = "";
    	 var atStr = "";
    	 var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }
    	 
    	 return outStr;
     },
     replace_BigDecimal : function(inStr){
    	 var pattern = /(^[0-9\.]+$)/;
    	 var outStr = "";
    	 var atStr = "";
    	 var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }
    	 
    	 return outStr;
     },
     /**
      * [0-9\-] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_TelFax_Number : function(inStr){
    	 var pattern = /(^[0-9\-]+$)/;
    	 var outStr = "";
    	 var atStr = "";
    	 var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }
    	 
    	 return outStr;
     },
     
     /**
      * [0-9\-] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_TelNumber : function(inStr){
    	 var pattern = /(^[0-9\-\+\(\)]+$)/;
    	 var outStr = "";
    	 var atStr = "";
    	 var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }
    	 
    	 return outStr;
     },
     
     /**
      * [A-Za-z0-9,._-/();] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_UpperName: function(inStr){
    	 var pattern = /(^[A-Za-z0-9\,\.\_\-\/\(\)\:\;\s]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }
    	 outStr = $.trim(outStr);
         return outStr;
     },
     replace_UpperNameMRN: function(inStr){
    	 var pattern = /(^[A-Za-z0-9\,\.\_\/\(\)\:\;\s]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }
    	 outStr = outStr.replace(/^-+/g, function(match) {
   		  	return Array(match.length + 1).join('');
    	 });
    	 outStr = $.trim(outStr);    	 
         return outStr;
     },
     /**
      * [A-Z] 제외한 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_UpperEng: function(inStr){
         var pattern = /(^[A-Z]+$)/;
         var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
         
         for(var i=0; i<upStr.length ; i++) {
             atStr = upStr.charAt(i);
             if(pattern.test(atStr)){
                 outStr += upStr[i];
             }
         }

         return outStr;
     },
     /**
      * 대문자치환 데이타를 반환
      * @param {string} inStr 입력문자열
      * @returns {string} 제거된 문자열 반환
      */
     replace_UpperChar: function(inStr){
         var outStr = inStr.toUpperCase();
         outStr = $.trim(outStr);
         return outStr;
     },
     replace_UpperTrimName: function(inStr){
    	 var pattern = /(^[A-Za-z0-9\,\.\_\-\/\(\)\;]+$)/;
    	 var outStr = "";
         var atStr = "";
         var upStr = inStr.toUpperCase();
    	 
    	 for(var i=0; i<upStr.length ; i++) {
    		 atStr = upStr.charAt(i);
    		 if(pattern.test(atStr)){
    			 outStr += upStr[i];
    		 }
    	 }
         return outStr;
     },
     
     replace_Email : function(inStr){
    	 var pattern = /^([0-9a-zA-Z_\.-]+)@([0-9a-zA-Z_-]+)(\.[0-9a-zA-Z_-]+){1,2}$/; 
    	 var outStr = "";
    	 
		 if(pattern.test(inStr)){
			 outStr += inStr;
		 }else{
			 outStr = "";
		 }
			 
    	 
    	 return outStr;
     },
     
     replace_EmailArr : function(inStr){
    	 var inStrArr = inStr.split(",");
    	 var pattern = /^([0-9a-zA-Z_\.-]+)@([0-9a-zA-Z_-]+)(\.[0-9a-zA-Z_-]+){1,2}$/; 
    	 var outStr = "";
    	 for(var idx = 0; idx < inStrArr.length; idx++){
			 if(pattern.test(inStrArr[idx])){
				 if("" == outStr){
					 outStr += inStrArr[idx];
				 }else{
					 outStr += ("," + inStrArr[idx]);
				 }
			 }else{
				 outStr += "";
			 }
    	 }
    	 
    	 return outStr;
     },
     
     chkCodeType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_Code($(selector).val()));
					
				}
				return true;
			}
		};
	},
	chkMultiCodeType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_MultiCode($(selector).val()));
				}
				return true;
			}
		};
	},
	chkNameType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_Name($(selector).val()));
				
				}
				return true;
			}
		};
	},
	chkUpperNameType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_UpperName($(selector).val()));
				
				}
				return true;
			}
		};
	},
	chkUpperNameTypeMRN : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_UpperNameMRN($(selector).val()));
				
				}
				return true;
			}
		};
	},
	chkUpperEngType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_UpperEng($(selector).val()));
					
				}
				return true;
			}
		};
	},
	chkUpperNameWithChinaType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_NameWithChina($(selector).val()));
				
				}
				return true;
			}
		};
	},
	chkUpperCharType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_UpperChar($(selector).val()));
				
				}
				return true;
			}
		};
	},
	chkUpperCase : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val($(selector).val().toUpperCase());
				
				}
				return true;
			}
		};
	},
	chkUpperTrimNameType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_UpperTrimName($(selector).val()));
				
				}
				return true;
			}
		};
	},
	chkNumberType : function(input, length) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				// 받고싶은 소수점 자리까지 잘라준다.
				var value = $(selector).val();
				if(value != "") {
					if(value.indexOf(".") > -1){
						var intValue = value.split(".")[0];
						var pointValue = value.split(".")[1];
						var outStr = "";
						var decimalValue = "";
						
						for(var i=0; i<length ; i++) {
							outStr += pointValue[i];
						}
						
						if( gfnFisStr.isBlank(outStr)) {
							decimalValue = intValue;
						}
						else {
							decimalValue = intValue + "." + outStr;
						}
					}else{
						decimalValue = value;
					}
					$(selector).val(gfnFisValidation.replace_BigDecimal(decimalValue));
				}
				return true;
			}
		};
	},
	chkNoType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_NoWithSpace($(selector).val()));
					
				}
				return true;
			}
		};
	},
	chkNo2Type : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_No_2($(selector).val()));
					
				}
				return true;
			}
		};
	},
	chkNo3Type : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_NoWithSpace_2($(selector).val()));
					
				}
				return true;
			}
		};
	},
	chkNo4Type : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_NoWithSpace_3($(selector).val()));
					
				}
				return true;
			}
		};
	},
	chkMultiNoType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_MultiNo($(selector).val()));
				}
				return true;
			}
		};
	},
	chkTelFaxNoType : function(input) {
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var selector = arguments[0].selector;
				if($(selector).val()!="") {
					$(selector).val(gfnFisValidation.replace_TelFax_Number($(selector).val()));
				}
				return true;
			}
		};
	},
	validCdNm : function(input, input2) {
		return {
			input : input2,
			message : 'Required field',
			action : 'keyup, blur',
			 rule: function() {
				 
					if($(input).val()!="") {
						if($(input2).val()==""){
							return false;
						} else {
							return true;
						}
					}
					return true;
			 }
		};
	},

	/**
	 * 조회조건 필수값 체크
	 * @param 	{inputId}	Replace 할 INPUT명 (ex. ENV.ID_IPT_CARR_ID_CD)
	 * 			
	 * @returns 필수값 입력 여부 
	 */
	chkMandatoryType : function(inputId, position, action) {
		var position = position || 'right';
		var action = action || 'focusout';
		
		return {
			input : inputId,
			message : Cello.getResource({termId:"C70018"}),
			position : position,
			action : action,
			rule: 'required'
		};
	},
	
	// Textarea 라인 별 최대 길이 체크
	chkTextareaLineSize : function(inputId, size, position) {
		return {
			input : inputId,
			message : Cello.getResource({termId: "M000049",args:["70"]}),
			position : position,
			action : 'focusout',
			rule: function() {				 
				var text = $(inputId).val();
				console.log("text="+text);
				if (text!=""){
					var arr = text.split("\n");
							
					for(var i=0 ; i<arr.length; i++){
						if(arr[i].length > size){
							return false;
						}
					}
				}
				return true;
			}
		};
				
	},
	
	chkDropdwonMandatory : function(inputId, position) {
		var position = position || 'right';
		
		return {
			input : inputId,
			message : Cello.getResource({termId:"C70018"}),
			position : position,
			action : 'focusout',
			rule: function(){
				if( $(inputId).jqxDropDownList('val') == "" ){
					return false;
				} else {
					return true;
				}
			}
		};
	},
	chkDateMandatory : function(inputId, position) {
		var position = position || 'right';
		
		return {
			input : inputId,
			message :Cello.getResource({termId:"C70018"}),
			position : position,
			action : 'focusout',
			rule: function(){
				var inputDate = $(inputId).jqxDateTimeInput('getDate');
				if( inputDate === undefined || inputDate === null ){
					return false;
				} else {
					return true;
				}
			}
		};
	},
	chkDoubleDateMandatory : function(inputId, position) {
		var position = position || 'right';
		
		return {
			input : inputId,
			message :Cello.getResource({termId:"C70018"}),
			position : position,
			action : 'focusout',
			rule: function(){
				
				var dateFrom = $(inputId).jqxDoubleCalendar('getFromDate');
				var dateTo = $(inputId).jqxDoubleCalendar('getToDate');
				
				if(dateFrom == null || dateTo == null)
				{
					return false;
				}
				
				return true;
			}
		};
	},
	chkNumberMandatoryType : function(inputId) {
		return {
			input : inputId,
			message : Cello.getResource({
							termId 		: gfnContants.MESSAGE.REQUIRED.termId, 
							alt 		: gfnContants.MESSAGE.REQUIRED.alt, 
							args		: ['Positive number']
				}),
			action : 'focusout',
			rule: function(){
				if( $(inputId).jqxNumberInput('val') == 0 ){
					return false;
				} else {
					return true;
				}
			}
		};
	},
	
	chkNumberMandatoryTypeNotNull : function(inputId) {
		return {
			input : inputId,
			message : Cello.getResource({
				termId 		: gfnContants.MESSAGE.REQUIRED.termId, 
				alt 		: gfnContants.MESSAGE.REQUIRED.alt, 
				args		: ['Positive number']
			}),
			action : 'focusout',
			rule: function(){
				if( $(inputId).jqxNumberInput('val') === null || $(inputId).jqxNumberInput('val') == 0 ){
					return false;
				} else {
					return true;
				}
			}
		};
	},
	chkPositiveNumber : function(inputId) {
		return {
			input : inputId,
			message :  Cello.getResource({
					termId 		: gfnContants.MESSAGE.REQUIRED.termId, 
					alt 		: gfnContants.MESSAGE.REQUIRED.alt, 
					args		: ['Positive number']
			}),
			action : 'focusout',
			rule: function(){
				if( $(inputId).jqxNumberInput('val') === null || $(inputId).jqxNumberInput('val') >= 0 ){
					return true;
				} else {
					return false;
				}
			}
		};
	},
	
	chkNullDate : function(inputId){
		return {
			input : inputId,
			message : Cello.getResource({termId:"M000070", args: [Cello.getResource({termId : "STAT_DATE"}), Cello.getResource({termId : "END_DATE"})]}),
			action : 'search',
			rule: function(){
				var dateFrom = $(inputId).jqxDoubleCalendar('getFromDate');
				var dateTo = $(inputId).jqxDoubleCalendar('getToDate');
				
				if((dateFrom == null && dateTo != null) ||
				   (dateTo == null && dateFrom != null))
				{
					return false;
				}
				
				return true;
			}
		};
	},
	
	/**
	 * 조회조건 Replace 함수
	 * @param 	{string}	Replace 할 INPUT명 (ex. ENV.ID_IPT_CARR_ID_CD)
	 * 			{string}	Replace 적용할 공통함수 명 (gfnFisValidation 내에 있어야 함) (ex. "replace_Code")
	 * @returns {function} input focustout 시 replace 함수
	 */
	fnReplace : function (inputId, replaceFuncNm) {
		return {
			input : inputId,
			action : 'focusout',
			rule: function(){
				if ( $(inputId).val()!="" ) {
					$(inputId).val(gfnFisValidation[replaceFuncNm]($(inputId).val()));
				}
				return true;
			}
		};
	},
	/**
	 * Multi 조회조건 Replace 및 각 길이 체크 함수
	 * @param 	{string}	Replace 할 INPUT명 (ex. ENV.ID_IPT_CARR_ID_CD)
	 * 			{string}	Replace 적용할 공통함수 명 (gfnFisValidation 내에 있어야 함) (ex. "replace_Code")
	 * 			{number}	각 글자 별 길이 maxLength
	 * @returns {function} Multi 조회조건 focus out시 Replace 및 각 길이 체크 함수
	 */
	fnReplaceWithChkMultiMaxLength : function (inputId, replaceFuncNm, eachMaxLength) {
		var locEachMaxLength = eachMaxLength || 50;
		return {
			input : inputId,
			action : 'focusout',
			message: Cello.getResource({termId:"M000049", args:[locEachMaxLength]}),
			rule: function(){
				var inputVal = $(inputId).val();
				if (inputVal != "") {
					$(inputId).val( gfnFisValidation.replace_MultiNo(inputVal) );
				}
				
				var splitedValue = inputVal.split(',');
				for(var i = 0; i < splitedValue.length; i++) {
					if (splitedValue[i].length > locEachMaxLength) {				
						return false;
					}
				}
				return true;
			}
		};
	},
	/**
	 * Multi 조회조건 Replace 및 각 길이 체크 함수
	 * @param 	{string}	Replace 할 INPUT명 (ex. ENV.ID_IPT_CARR_ID_CD)
	 * 			{string}	Replace 적용할 공통함수 명 (gfnFisValidation 내에 있어야 함) (ex. "replace_Code")
	 * 			{number}	각 글자 별 길이 maxLength
	 * @returns {function} Multi 조회조건 change시 Replace 및 각 길이만큼 잘라서 return해준다.
	 */
    chkMultiNoTypeWithLength : function(input, replaceFuncNm, eachMaxLength) {
    	if(replaceFuncNm == null || replaceFuncNm == ""){
    		replaceFuncNm = "replace_MultiNo";
    	}
    	
    	if(eachMaxLength == null || eachMaxLength == ""){
    		eachMaxLength = 50;
    	}
    	
		return {
			input : input,
			action : 'focusout',
			rule: function(){
				var inputVal = $(input).val();
				if (inputVal != "") {
					$(input).val(gfnFisValidation[replaceFuncNm](inputVal));
				}
				
				var list = $(input).val().toString().split(',');
				var newData ="";
				for(var i=0; i< list.length ; i++){
					if(list[i].length > eachMaxLength){
						list[i]=list[i].substring(0, eachMaxLength);
					}
				}
				
				for(var i=0 ; i<list.length ;i++ ){
					if(i==list.length-1){
						newData +=list[i];
					}else{
						newData +=list[i]+",";
					}
				}
				
				$(input).val(newData);
				return true;
			}
		};
	},
	/**
	 * 
	 * gfnFisValidation.replace_MultiNo 으로 치환한 후
	 * Multi 조회조건내 한개 조건당 길이 50 및 5000개 이하만 가능. (구분자 : ',')
	 * 
	 * @param 	{string}	체크 할 INPUT명 (ex. ENV.ID_IPT_CARR_ID_CD)
	 * @returns {function} Multi 조회조건 focusout시 Replace 및 각 길이만큼 잘라서 return해준다.
	 */
    chkMultiNoTypeWithLengthAndNumber : function(input, replacefn, seq, splitLength, minLengthOfEachText, maxLengthOfEachText) {
		return {
			input : input,
			action : 'focusout',
			message : '',
			rule: function(){
			    var msg_1 
			      , msg_2
			      , replacedVal = '';
			    var listSplit, rulesObjArr = [];
			    var rulesObj = {};
			    var listSplitLength, rulesObjArrLength = 0;
			    
			    var inputVal = $(input).val();
			    
				if (gfnFisStr.isBlankNotTrim(inputVal)) {
					return true;
				}
				
				if (typeof replacefn === "function") {
				    replacedVal = replacefn(inputVal);
				} else if (typeof replacefn === "string") {
				    replacedVal = gfnFisValidation[replacefn](inputVal);
			    } else {
    				replacedVal = gfnFisValidation.replace_MultiNoWithSpace(inputVal);
				}
				
				$(input).val(replacedVal);
				listSplit = $(input).val().toString().split(',');
				
				listSplitLength = listSplit.length;
			    rulesObjArr = $($(this)[0].ownerElement).jqxValidator('rules');
			    rulesObjArrLength = rulesObjArr.length;
			     
			    var arrSeq = 0;
			    if(gfnFisStr.isBlank(seq)){
			        seq = 0;
			    }
			    
			    for(var i=0;i<rulesObjArrLength; i++){
			        if(rulesObjArr[i].input == input){
			            if(arrSeq == seq){
    			            rulesObj = rulesObjArr[i];
    			            break;
			            } else {
			                arrSeq++;
			            }
			        }
			    }
			    
			    
			    if(gfnFisStr.isBlank(splitLength)){
			    	splitLength = 5000;
			    }
			    
			    if(listSplitLength > splitLength){
				    rulesObj.message = Cello.getResource({termId:"C00021", args:[Cello.getResource({termId:"MUL_SRCH_COND_NCNT"}),splitLength]});
                    return false;
				}
				
				for(var i=listSplitLength; i--;){
					//MAX LENGTH
					if(gfnFisStr.isBlank(maxLengthOfEachText)){
						maxLengthOfEachText = 50;
				    }
					if(listSplit[i].length > maxLengthOfEachText){
					    rulesObj.message = Cello.getResource({termId:"C00021", args:[Cello.getResource({termId:"EACH_SRCH_COND_LEN"}),maxLengthOfEachText]});//{0} must be less than {1}.
					    return false;
					}

					//MIN LENGTH
					if(gfnFisStr.isBlank(minLengthOfEachText)){
						minLengthOfEachText = 0;
					}
					if(listSplit[i].length < minLengthOfEachText){//4보다 작으면 오류
						rulesObj.message = Cello.getResource({termId:"C00035", args:[Cello.getResource({termId:"EACH_SRCH_COND_LEN"}), minLengthOfEachText]});//{0} must be greater than {1}.
						return false;
					}
				}
				
				return true;
			}
		};
	},
	
	chkMultiNoTypeWithLengthAndNumberWithNoUpperCase : function(input, replacefn, seq, splitLength, minLengthOfEachText, maxLengthOfEachText) {
		return {
			input : input,
			action : 'focusout',
			message : '',
			rule: function(){
			    var msg_1 
			      , msg_2
			      , replacedVal = '';
			    var listSplit, rulesObjArr = [];
			    var rulesObj = {};
			    var listSplitLength, rulesObjArrLength = 0;
			    
			    var inputVal = $(input).val();
			    
				if (gfnFisStr.isBlankNotTrim(inputVal)) {
					return true;
				}
				
				if (typeof replacefn === "function") {
				    replacedVal = replacefn(inputVal);
				} else if (typeof replacefn === "string") {
				    replacedVal = gfnFisValidation[replacefn](inputVal);
			    } else {
    				replacedVal = gfnFisValidation.replace_MultiNoWithSpaceWithoutUppercase(inputVal);
				}
				
				$(input).val(replacedVal);
				listSplit = $(input).val().toString().split(',');
				
				listSplitLength = listSplit.length;
			    rulesObjArr = $($(this)[0].ownerElement).jqxValidator('rules');
			    rulesObjArrLength = rulesObjArr.length;
			     
			    var arrSeq = 0;
			    if(gfnFisStr.isBlank(seq)){
			        seq = 0;
			    }
			    
			    for(var i=0;i<rulesObjArrLength; i++){
			        if(rulesObjArr[i].input == input){
			            if(arrSeq == seq){
    			            rulesObj = rulesObjArr[i];
    			            break;
			            } else {
			                arrSeq++;
			            }
			        }
			    }
			    
			    
			    if(gfnFisStr.isBlank(splitLength)){
			    	splitLength = 5000;
			    }
			    
			    if(listSplitLength > splitLength){
				    rulesObj.message = Cello.getResource({termId:"C00021", args:[Cello.getResource({termId:"MUL_SRCH_COND_NCNT"}),splitLength]});
                    return false;
				}
				
				for(var i=listSplitLength; i--;){
					//MAX LENGTH
					if(gfnFisStr.isBlank(maxLengthOfEachText)){
						maxLengthOfEachText = 50;
				    }
					if(listSplit[i].length > maxLengthOfEachText){
					    rulesObj.message = Cello.getResource({termId:"C00035", args:[Cello.getResource({termId:"EACH_SRCH_COND_LEN"}),maxLengthOfEachText]});//{0} must be greater than {1}.
					    return false;
					}

					//MIN LENGTH
					if(gfnFisStr.isBlank(minLengthOfEachText)){
						minLengthOfEachText = 0;
					}
					if(listSplit[i].length < minLengthOfEachText){//4보다 작으면 오류
						rulesObj.message = Cello.getResource({termId:"C00021", args:[Cello.getResource({termId:"EACH_SRCH_COND_LEN"}), minLengthOfEachText]});//{0} must be less than {1}.
						return false;
					}
				}
				
				return true;
			}
		};
	},
	
	/**
	 * 조회조건 날짜 기간 확인 함수
	 * @param 	{string}	체크할 INPUT ID (ex. ENV.ID_DAP_INS_DTM)
	 * 			{string}	validation에 표기할 INPUT명
	 * 			{number}	validation 검증할 개월 수
	 * 			{string}	validation에 표기할 INPUT명 대체 값
	 * 			{string}	validation에 표기할 INPUT명 Index 값
	 * 			{string}	validation position
	 * @returns {function} input change 시 날짜 개월 확인 함수
	 */
	fnCheckMonthPeriod : function(inputId, inputNm, periodMonth, altInputNm, inputNmIdx, position) {
		// TODO : Object로 받을 걸...... 일단 index가 필요하여 처리
		inputNmIdx	= inputNmIdx	|| 1;
		position	= position		|| "right";
		
		var inputNm = Cello.getResource({termId: inputNm, index : inputNmIdx, alt : altInputNm}),
			limitDiffDays = 31;
		
		switch (periodMonth) {
		case 0.25 : 
			limitDiffDays = 7;
			break;
		case 0.5 : 
			limitDiffDays = 14;
			break;
		case 1 :
			limitDiffDays = 31;
			break;
		case 7 :
			limitDiffDays = 45;
			break;
		case 2 :
			limitDiffDays = 62;
			break;
		case 3 :
			limitDiffDays = 90;
			break;
		case 3.2 :
			limitDiffDays = 92;
			break;
		case 6 :
			limitDiffDays = 180;
			break;
		case 12 : 
			limitDiffDays = 365;
			break;
		default :
			limitDiffDays = periodMonth * 30;
			break;
		}
		
		return {
			input : inputId,
			message : Cello.getResource({termId :gfnContants.termId_21, args : [inputNm, limitDiffDays],
											alt : "The search period of " + inputNm + " is possible up to " + limitDiffDays + " day(s)."}),
			action : 'change',
			position : position,
			rule: function(input){
				var dateFrom 	= $(input).jqxDoubleCalendar('getFromDate'),
					dateTo 		= $(input).jqxDoubleCalendar('getToDate');
				
				if (dateFrom === undefined || dateFrom === null || dateTo === undefined || dateTo === null) {
					return true;
				}
				
				dateFrom 	= Date.UTC(dateFrom.getFullYear()	, dateFrom.getMonth()	, dateFrom.getDate());
				dateTo		= Date.UTC(dateTo.getFullYear()		, dateTo.getMonth()		, dateTo.getDate());
				
				var diffDays = (dateTo - dateFrom) / (1000 * 60 * 60 * 24);
				diffDays = Math.floor(diffDays);
				if (diffDays >= limitDiffDays) {
					return false;
				}
				
				/* 2014. 10. 27. 기간 체크 ( 1개월(31), 2개월(62), 3개월(90), 6개월(120) )으로 변경
				var dateToLimit = new Date(dateFrom);
				dateToLimit.setMonth(dateToLimit.getMonth() + periodMonth);
				if (dateToLimit.getDate() < dateFrom.getDate()) {
					// 계산한 날짜가 더 작을 경우 전 달의 마지막 날로 셋팅
					// 01월 31일에서 1달을 더할 경우 3월로 계산되나 전 달의 마지막으로 02월 28일로 셋팅
					dateToLimit.setDate(0);
				}
				dateToLimit.setHours(23);
				dateToLimit.setMinutes(59);
				dateToLimit.setSeconds(59);
				dateToLimit.setMilliseconds(999);
				
				if(dateTo > dateToLimit){
			    	return false;
				}*/
				
			    return true; 
			}
		};
	},
	fnCheckMonthPeriod2 : function(inputId, inputNm, periodMonth, altInputNm, inputNmIdx) {
		// TODO : Object로 받을 걸...... 일단 index가 필요하여 처리
		inputNmIdx = inputNmIdx || 1;
		
		var inputNm = Cello.getResource({termId: inputNm, index : inputNmIdx, alt : altInputNm}),
			limitDiffDays = 31;
		
		switch (periodMonth) {
		case 1 :
			limitDiffDays = 31;
			break;
		case 2 :
			limitDiffDays = 62;
			break;
		case 3 :
			limitDiffDays = 90;
			break;
		case 6 :
			limitDiffDays = 180;
			break;
		default :
			limitDiffDays = periodMonth * 30;
			break;
		}
		
		return {
			input : inputId,
			message : Cello.getResource({termId :gfnContants.termId_21, args : [inputNm, limitDiffDays],
											alt : "The search period of " + inputNm + " is possible up to " + limitDiffDays + " day(s)."}),
			action : 'valuechanged',
			rule: function(input){
				var dateFrom 	= $(input).jqxDoubleCalendar('getFromDate'),
					dateTo 		= $(input).jqxDoubleCalendar('getToDate');
	
			
				var diffDays = (dateTo - dateFrom) / (1000 * 60 * 60 * 24);
		
				if (diffDays > limitDiffDays) {
					return false;
				}
			    return true; 
			}
		};
	},
	/**
	 * 조회조건 날짜 기간 확인 함수
	 * @param 	{string}	체크할 INPUT ID (ex. ENV.ID_DAP_INS_DTM)
	 * 			{number}	validation 검증할 개월 수
	 * 			{boolean}	max 날짜를 오늘날짜로 할 것인지 체크
	 * @returns {function} input change 시 날짜 개월 확인 함수
	 */
	fnSetMonthPeriod : function(inputId,periodMonth, maxToday) {
		var limitDiffDays = 31;
		return function(e) { 
		
			switch (periodMonth) {
			case 1 :
				limitDiffDays = 31;
				break;
			case 2 :
				limitDiffDays = 62;
				break;
			case 3 :
				limitDiffDays = 89;
				break;
			case 6 :
				limitDiffDays = 180;
				break;
			default :
				limitDiffDays = periodMonth * 30;
				break;
			}

			//현재 dateFrom을 년도를 숫자키보드를 입력할경우, To년도보다 높으면 다시 
			// 원래대로 돌아가는 문제가 발생한다.
			var changed = e.args.changed;
			if ("from" == changed) {
			
				if (e.args.fromDate === undefined || e.args.fromDate === null) {
					$(inputId).jqxDoubleCalendar("setToDate", null);
					
				}else{
					var dateFrom 	= $(inputId).jqxDoubleCalendar('getFromDate');
					var dateTo 		= $(inputId).jqxDoubleCalendar('getToDate');
					
					var dateTemp = dateFrom;
					dateTemp.setTime(dateFrom.getTime()+(1000 * 60 * 60 * 24 * limitDiffDays));
					
					if(maxToday){
						var todayDate = new Date();
						if(dateTemp > todayDate){
							dateTemp = todayDate;
						}
					}
					
//					$(inputId).jqxDoubleCalendar("setRangeMonth", periodMonth);
					$(inputId).jqxDoubleCalendar("setToDate",dateTemp);
				}
			}else if("to"==changed){

				if (e.args.toDate === undefined || e.args.toDate === null) {
					$(inputId).jqxDoubleCalendar("setFromDate"	, null);
				}
			}
		};
		
		
	},
	/**
	 * 조회조건 Double Calendar 필수 값이 아닌 경우 한 쪽 Null 값 처리 시 쌍으로 처리
	 * @param 	{string}	체크할 INPUT ID (ex. ENV.ID_DAP_INS_DTM)
	 * @returns {function}	조회조건 Double Calendar 필수 값이 아닌 경우 Null 값 처리 이벤트 함수
	 */
	fnSetNullDoubleCalWhenValueChanged : function(inputId) {
		return function(e) { 
			var changed = e.args.changed;          //to가 바뀌었는지 from 이 바뀌었는지(String)
			if ("from" == changed) {
				if (e.args.fromDate === undefined || e.args.fromDate === null) {
					$(inputId).jqxDoubleCalendar("setToDate"	, null);
				}
			} else {
				if (e.args.toDate === undefined || e.args.toDate === null) {
					$(inputId).jqxDoubleCalendar("setFromDate"	, null);
				}
			}
		};
	},
	/**
	 * 조회조건 Double Calendar 필수 값이 아닌 경우 한 쪽만 입력 시 Validation
	 * @param 	{string}	체크할 INPUT ID (ex. ENV.ID_DAP_INS_DTM)
	 * @returns {function}	조회조건 Double Calendar 필수 값이 아닌 경우 Validation 함수
	 */
	fnCheckNullDoubleCal : function (inputId) {
		return {
			input : inputId,
			message : Cello.getResource({termId:gfnContants.termId_20, args: [Cello.getResource({termId : "STAT_DATE"}), Cello.getResource({termId : "END_DATE"})]}),
       	 	action : 'search',
			rule : function(input) {
				var dateFrom 	= $(input).jqxDoubleCalendar('getFromDate'),
				 	dateTo 		= $(input).jqxDoubleCalendar('getToDate');
				
				if ((dateFrom === undefined || dateFrom === null) && (dateTo != undefined || dateTo != null)) {
					return false;
				}
				if ((dateFrom != undefined || dateFrom != null) && (dateTo === undefined || dateTo === null)) {
					return false;
				}
				 
				return true;
			}
		};
	},
	fnCheckDateOrder : function(inputId, inputId2, inputId3, nDay){
		return {
			input : inputId,
			action : 'change',
			message : '',
			rule: function(){
				var rulesObj = {};
			    var rulesObjArr = [];
			    
			    rulesObjArr = $($(this)[0].ownerElement).jqxValidator('rules');
			    
			    for(var i=0;i<rulesObjArr.length; i++){
			        if(rulesObjArr[i].input == inputId){
			            rulesObj = rulesObjArr[i];
			            break;
			        }
			    }
			    
			    var onbdDtm = "";
			    var etaDtm = "";
			    
			    if(inputId.indexOf('onbdDtm') > -1){
			    	onbdDtm = $(inputId).jqxDateTimeInput('getDate');
			    	if(inputId2.indexOf('eta') > -1){
			    		etaDtm = $(inputId2).jqxDateTimeInput('getDate');
			    		ataDtm = $(inputId3).jqxDateTimeInput('getDate');
			    	}else{
			    		etaDtm = $(inputId3).jqxDateTimeInput('getDate');
			    		ataDtm = $(inputId2).jqxDateTimeInput('getDate');
			    	}
			    }else if(inputId2.indexOf('onbdDtm') > -1){
			    	onbdDtm = $(inputId2).jqxDateTimeInput('getDate');
			    	if(inputId.indexOf('eta') > -1){
			    		etaDtm = $(inputId).jqxDateTimeInput('getDate');
			    		ataDtm = $(inputId3).jqxDateTimeInput('getDate');
			    	}else{
			    		etaDtm = $(inputId3).jqxDateTimeInput('getDate');
			    		ataDtm = $(inputId).jqxDateTimeInput('getDate');
			    	}
			    }else{
			    	onbdDtm = $(inputId3).jqxDateTimeInput('getDate');
			    	if(inputId.indexOf('eta') > -1){
			    		etaDtm = $(inputId).jqxDateTimeInput('getDate');
			    		ataDtm = $(inputId2).jqxDateTimeInput('getDate');
			    	}else{
			    		etaDtm = $(inputId2).jqxDateTimeInput('getDate');
			    		ataDtm = $(inputId).jqxDateTimeInput('getDate');
			    	}
			    }
			    			    
			    var nBefDays = "";
			    
			    if($.isEmptyObject((onbdDtm))){
			    	return true;
			    }
			    
		    	nBefDays = new Date(onbdDtm.getFullYear(), onbdDtm.getMonth(), onbdDtm.getDate()-nDay);
		    	
		    	if(!gfnFisUtil.chkDateOrder(nBefDays, etaDtm)){
		    		if(inputId.indexOf('onbdDtm') > -1){
		    			rulesObj.message = Cello.getResource({termId:"C00076", args:['Onbd Date', 'ETA']});
		    		}else{
		    			rulesObj.message = Cello.getResource({termId:"C00150", args:['ETA', 'Onbd Date']});
		    		}
		    		return false;
		    	}
		    	
		    	if(!gfnFisUtil.chkDateOrder(nBefDays, ataDtm)){
		    		if(inputId.indexOf('onbdDtm') > -1){
		    			rulesObj.message = Cello.getResource({termId:"C00076", args:['Onbd Date', 'ATA']});
		    		}else{
		    			rulesObj.message = Cello.getResource({termId:"C00150", args:['ATA', 'Onbd Date']});
		    		}
		    		return false;
		    	}
		    	
		    	return true;
			}
		};
	},
	/**
	 * geteditorvalue에 반영할 Replace 작업 함수
	 * @param 	{string} Replace 적용할 공통함수 명 (gfnFisValidation 내에 있어야 함) (ex. "replace_Code")
	 * @returns {function} geteditorvalue에 반영할 Replace 작업 Function
	 */
	replaceGrdValFunc : function(replaceFuncNm) { 
		return function(row, cellvalue, editor) {
			
			var editorvalue = editor.val();
			
			//Function이 중국어를 다루는 경우.
			if(replaceFuncNm=='replace_NoWithChina'){
				 // 전기 일 경우에만 사용하는 거라서 저기; Truck NO때문에 35라고 상수값을 입력한 것이다.
				
		    	 var subStrLength = gfnFisValidation.byteLength(editorvalue,35);
		    	 var temp = editorvalue;
		    	 editorvalue = temp.substring(0,subStrLength);
			}
			var outStr = gfnFisValidation[replaceFuncNm](editorvalue);
			
			editor.val(outStr);
	        return outStr;
		};
	},
	
	chkGrdNoType : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_No(newvalue);
		}
	},
	
	chkGrdNoTypeWithSpace : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_NoWithSpace(newvalue);
		}
	},
	
	chkGrdNmType : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_Name(newvalue);
		}
	},
	chkGrdCdType : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_Code(newvalue);
		}
	},
	chkGrdCdType1 : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_Code1(newvalue);
		}
	},
	chkGrdOnlyNoType : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_Number(newvalue);
		}
	},
	chkGrdUpperNmType : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_UpperChar(newvalue);
		}
	},
	chkGrdUpperNameType : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_UpperName(newvalue);
		}
	},
	chkGrdUpperNameTypeMRN : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_UpperNameMRN(newvalue);
		}
	},
	chkGrdUpperTrimNameType : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue != "") {
			return gfnFisValidation.replace_UpperTrimName(newvalue);
		}
	},
	chkMinus : function(row, datafield, columntype, oldvalue, newvalue) {
		if(newvalue < 0) {
			return 0;
		}
		return newvalue;
	},
	
	/**
     * 도량값에 따른 도량형 코드 validator
     * @param {envId, envId, envId,string} 도량값 Id, code Id, 툴팁띄울위치 Id, 파싱을 하지 못할 경우 대체 fieldName
     * @returns {function} add validator rule{input, message, action, rule}
     */
	
	chkWeightCode : function(weightId, codeId, tooltipShowingId, alter){
		var fieldNm = "";
		
		if(alert != null && alter != "" && alter != undefined){
			fieldNm = alter;
		}
		else{
			if($(weightId).parent().parent().prev().text() != null){
				fieldNm = $(weightId).parent().parent().prev().text();
			}
			else{
				fieldNm = alter;
			}
		}
	
		fieldNm = fieldNm + " " + Cello.getResource({termId:"CD"});
		
		return{
			input: tooltipShowingId,
			action : 'submit',
    		message: Cello.getResource({termId:"MDTR"}) + " " + Cello.getResource({termId:"FIELD"}), 
    		rule: function(){
    			
    			if($(weightId).val() == null ||$(weightId).val() == 0){
    				return true;
    			}
    			
    			if($(codeId).val() == null || $(codeId).val() == ""){
    				return false;
    			}
    				
    			return true;
    		}
		};
	},
	
	chkEssentialWeightCdInGrid : function(GRD, cell, weightField){
		if(cell == undefined){
			return false;
		}
	
		var weightValue = GRD._grid.jqxGrid('getcellvalue', cell.row, weightField);
		var cdValue = GRD._grid.jqxGrid('getcellvalue', cell.row, cell.datafield);
		
		if(weightValue == undefined || weightValue == null || weightValue == "" || weightValue == 0){
			return true;
		}
		
		if(weightValue > 0 &&(cdValue == null || cdValue == 0 || cdValue == "")){
			return {result : false, message : Cello.getResource({termId:"MDTR"}) + " " + Cello.getResource({termId:"FIELD"})};
		}
		
		return true;
	},
	chkEssentialWeightCdInGridForMdmValidate : function(GRD, cell,value, weightField){
		if(cell == undefined){
			return false;
		}
	
		var weightValue = GRD._grid.jqxGrid('getcellvalue', cell.row, weightField);
		var cdValue = value;
		
		if(weightValue == undefined || weightValue == null || weightValue == "" || weightValue == 0){
			return true;
		}
		
		if(weightValue > 0 &&(cdValue == null || cdValue == 0 || cdValue == "")){
			return {result : false, message : Cello.getResource({termId:"MDTR"}) + " " + Cello.getResource({termId:"FIELD"})};
		}
		
		return true;
	},
	
	
	chkCodeNmWhenExistCode : function(codeId, codeNm, position){
		return{
			input: codeNm,
			action : 'submit',
			position : position,
    		message: Cello.getResource({termId:"MDTR"}) + " " + Cello.getResource({termId:"FIELD"}), 
    		rule: function(){
    			
    			
    			if( gfnFisStr.isNotEmpty($(codeId).val()) && gfnFisStr.isEmpty($(codeNm).val()) ){
    				return false;
    			}
    			
    			return true;
    		}
		};
	},
	hideTooltipCdValueChanged : function(weightId, codeId, tooltipShowingId, validator){

		return{
			input: codeId,
			action : 'blur',
    		rule: function(){
    			
    			if($(weightId).val() == null ||$(weightId).val() == 0){
    				$(validator).jqxValidator('hideHint', tooltipShowingId);
    			}
    			
    			if($(codeId).val() == null || $(codeId).val() == ""){
    			
    			}
    			else{
    				$(validator).jqxValidator('hideHint', tooltipShowingId);
    			}
    				
    			return true;
    		}
		};
	},
	/*
	 * 그리드의 특정 필드에 동일한 데이터가 들어오면 dup
	 * */
	checkDuplicated : function(grdId, objDatafield){
		var objList = [];
		var rowCount = $(grdId).jqxGrid('getrows').length;
		for(var i=0; i<rowCount; i++){
			objList.push($(grdId).jqxGrid('getcellvalue', i, objDatafield));
		}
		
		var unqList = [];
		$.each(objList, function(i, e){
			if($.inArray(e, unqList) == -1){
				unqList.push(e);
			}
		});
		
		if(objList.length != unqList.length){
			return false;
		}
		return true;
	},
	
	getComma : function(str) {
		str = String(str);
		return str.replace(/(\d)(?=(?:\d{3})+(?!\d))/g, '$1,');
	},
	
	getUnComma : function(str) {
		str = String(str);
		return str.replace(/[^\d]+/g, '');
	},
	
	getDateTime : function(inDays){
		
		var times = 1000 * 60 * 60 * 24 * inDays;
		
		return times;
	},
	
	//chkHblNoPrefix(ENV.ID_IPT_MBL_NO_CD, svcId, ENV.ID_IPT_CARR_CD_CD)
	/** Carrier 에 따라 MBL No prefix 체크
	 * 1 HBL-> mbl entry의 MBL NO
	 * 2.3PL HBL-> portal hbl entry의 MBL NO
	 * 3.MBL SINGLE -> hbl entry의 HBL NO CHANGE
	 */
	chkHblNoPrefix : function(mblNo, svcId, carrCd, hblYn){
		var errMsg = "";
		
		//해상일경우 - Carrier로 MBL Prefix 체크
        if(gfnFisStr.isEqualOneofAll(svcId, ['VSL'])){
        	$.requestTransaction({
        		url : "/cello/fis/integration/json/FIS_CD_08_001",
        		data : {
        			carrCd : carrCd
        		},
        		success : function(response)  {
        			if(response.errorcode > -1){
        				var mdmCdVslVo = response.fisTmdmMcBlRulCfgVo;
        				
        				if(mdmCdVslVo != null){
        					if(mblNo.indexOf(mdmCdVslVo.preChrVal) == -1){
        						errMsg += "The prefix of MBL No is invalid. ["+mdmCdVslVo.preChrVal+"]<br>";
        					}
        					
        					if(mblNo.length < mdmCdVslVo.fromLen || mblNo.length > mdmCdVslVo.toLen){
        						errMsg += "The Length of MBL No is invalid ["+mdmCdVslVo.fromLen+"~"+mdmCdVslVo.toLen+"].<br>";
        					}
        				}
        			}else{
        				return;
        			}
        		},
        		async : false
        	});
        }else if("N" == hblYn && gfnFisStr.isEqualOneofAll(svcId, ['AIR']) && gfnFisStr.isEmpty(carrCd)){
        	$.requestTransaction({
        		url : "/cello/fis/integration/json/FIS_CD_08_001",
        		data : {
        			mblNo : mblNo
        		},
        		success : function(response)  {
        			if(response.errorcode > -1){
        				var carrVo = response.fisCarrVo;
        				
        				if(carrVo != null){
        					var carrId = carrVo.carrRepCd;
        					var carrNm = carrVo.carrNm;
        					
    						errMsg = carrId + ":" + carrNm;
        				}
        			}else{
        				return;
        			}
        		},
        		async : false
        	});
        }
        
        return errMsg;
	},
	/**
	 * Check jqxDateTimeInput
	 * -inputId : DateInput ID (ENV.ID_DAP_ONBD_DTM)
	 * -month : possible month (6)
	 */
	chkDateInputPeriod : function(inputId, month){
    	return{
    		input : inputId,
    		message : Cello.getResource({termId:gfnContants.termId_26, args:[month]}),// The input date is possible up to {0} month(s).
    		action : 'keyup, blur',
    		rule: function(){

    			var chkDtm = $(inputId).jqxDateTimeInput('getDate');
    			
    			if( chkDtm == undefined || chkDtm == null ){
    				return true;
    			}
    			
    			var minDtm = new Date();
    				minDtm.setMonth(minDtm.getMonth() - month);
    			
    			var maxDtm = new Date();
    				maxDtm.setMonth(maxDtm.getMonth() + month);
    			
    			if( chkDtm > maxDtm || chkDtm < minDtm ){
    				return false;
    			}
    			
    			return true;
    		}
    	};
    },
    
    /**
	 * Check datetimeinput in Grid
	 * -how to use
	  			,validation: function(cell, value){
					return gfnFisValidation.chkGrdDatePeriod(value, 3);
				}
				
	   -value : new value
	 * -month : possible month (6)
     */
    chkGrdDatePeriod : function(value, month){
    	
    	var chkDtm = value;

    	if( chkDtm == undefined || chkDtm == null ){
    		return true;
    	}
		
		var minDtm = new Date();
			minDtm.setMonth(minDtm.getMonth() - month);
		
		var maxDtm = new Date();
			maxDtm.setMonth(maxDtm.getMonth() + month);
		
		if( chkDtm > maxDtm || chkDtm < minDtm ){
			return {result: false, message:  Cello.getResource({termId:gfnContants.termId_26, args:[month]}),};// The input date is possible up to {0} month(s).
		}
		
		return true;
    },
    
};

var gfnExcel = {

	/*
	 * serviceId    : Excel Download 할  Service Mappong ID. ex) "OMS-EOM-04-014" 
	 * jsonParam    : 조회조건.              ex) GRD_IDRLIST.createSearchVo() 
	 * datasetName  : 데이터셋명칭.           ex) GRD_IDRLIST._datasetName
	 * columns      : 컬럼명칭.              ex) GRD_IDRLIST._columns
	 * sheetName    : Excel 파일에서의 시트명칭. ex) 'sheet1'
	 * saveFileName : Excel 파일명.         ex) 'Inbound Delivery'
	 */		
	onDownload : function(serviceId, jsonParam, datasetName, columns, sheetName, saveFileName) 
	{
		var url = "/cello/fis/fisCommonCtrl/excel/download.do";

		jsonParam.serviceId	   = serviceId;
		jsonParam.datasetName  = datasetName;
		jsonParam.sheetName	   = sheetName;
		jsonParam.saveFileName = saveFileName;
		
		EXCEL_DOWNLOAD.exportExcel(
			url, //url
			jsonParam,
			columns //columns
        );
	},
	/*
     * comment      : File에 대한 Comment    ex) 'Date Format : YYYYMMDD / Time Format : HHMM'
     * */ 
    onDownloadComment : function(serviceId, jsonParam, datasetName, columns, sheetName, saveFileName, comment) 
	{
		var url = "/cello/fis/fisCommonCtrl/excel/download.do";

		jsonParam.serviceId	   = serviceId;
		jsonParam.datasetName  = datasetName;
		jsonParam.sheetName	   = sheetName;
		jsonParam.saveFileName = saveFileName;
		jsonParam.comment      = comment;
		
		EXCEL_DOWNLOAD.exportExcel(
			url, //url
			jsonParam,
			columns //columns
        );
	},
	/*
	 * serviceId    : Excel Download 할  Service Mappong ID. ex) "OMS-EOM-04-014" 
	 * jsonParam    : 조회조건.              ex) GRD_IDRLIST.createSearchVo() 
	 * datasetName  : 데이터셋명칭.           ex) GRD_IDRLIST._datasetName
	 * columns      : 컬럼명칭.              ex) GRD_IDRLIST._columns
	 * sheetName    : Excel 파일에서의 시트명칭. ex) 'sheet1'
	 * saveFileName : Excel 파일명.         ex) 'Inbound Delivery'
	 * groupInfo    :
	 */
	onExcelDownload : function(serviceId, datasetId, params, colsInfo, fileName, groupInfo)
	{
		var url = "/cello/fis/fisCommonCtrl/excel/download2.do";

		var excelCsvVO = function(serviceId, datasetId, params, colsInfo, fileName, groupInfo ) {
	        var actionVO = {
	            serviceId  : serviceId,
	            datasetId  : datasetId,
	            columnInfo : colsInfo,
	            fileName   : fileName,
	            groupInfo  : groupInfo
	        };

	        var paramVO = params;

	        var excelCsvVO = {
	            actions : actionVO,
	            params  : paramVO
	        };

	        return JSON.stringify(excelCsvVO);
	    } (serviceId, datasetId, params, colsInfo, fileName, groupInfo);

	    var dummyFrm = $(
	            '<form id="__excel_csv_frm__" name="__excel_csv_frm__" style="display: none;">' +
	            '<input type="hidden" name="__excel_vo__" value=""/>' +
	            '<input type="hidden" name="CelloSessionId" value="'  + sessionStorage.getItem("CelloSessionId") + '"/>' +
	            '<input type="hidden" name="CelloLangCd" value="'     + sessionStorage.getItem("CelloLangCd")    + '"/>' +
	            '<input type="hidden" name="rscId" value="'           + sessionStorage.getItem("rscId") + '"/>'  +
	            //'<iframe id="__iframe_for_excel_csv_download__" frameBorder="0" name="__iframe_for_excel_download__" scrolling="no" style="visible:false"></iframe>' +
	            '</form>'
	    );

	    dummyFrm.appendTo('body');

	    $('#__excel_csv_frm__').one("submit", function() {
	        this.action = url;
	        this.method = "POST";
	        //this.target = "__iframe_for_excel_csv_download__";
	        this.__excel_vo__.value = excelCsvVO;
	    }).trigger("submit");
	},

	/*
	 * serviceId    : Excel Download 할  Service Mappong ID. ex) "OMS-EOM-04-014" 
	 * jsonParam    : 조회조건.              ex) GRD_IDRLIST.createSearchVo() 
	 * datasetName  : 데이터셋명칭.           ex) GRD_IDRLIST._datasetName
	 * columns      : 컬럼명칭.              ex) GRD_IDRLIST._columns
	 *   ㅜ                      , color : "red", , color : "green 넘겨주면 색상을 입혀준다.
	 * sheetName    : Excel 파일에서의 시트명칭. ex) 'sheet1'
	 * saveFileName : Excel 파일명.         ex) 'Inbound Delivery'
	 * groupinfo    :
	 * eventHandlerObj : download 버튼 이벤트 제어 추가 (한 번 다운로드 시 해당 다운로드가 끝날 때 까지 클릭 불가능) ex) {	targetId : ENV.ID_BTN_EXL_DOWN,	targetFn : GRD_BR_LIST.onExcelDownload }
	 * headerIdx    : Header의 인덱스를 입력하면 배경색이 GREEN으로 변경된다. ex) "13,14" (cntrl에서 ,로 split하기 때문) 인덱스 0부터 시작함
	 *                group으로 묶여있는 필드의 경우 18, 19 둘다 적어줘야 한다.(셀 병합된 위의 컬럼은 18만 적어줘도 적용된다.)
	 * comment		: confidential 다음행에 입력할 comment ex)"code : name"
	 */
	onDownloadGroup : function(serviceId, jsonParam, datasetName, columns, sheetName, saveFileName
			, groupinfo, eventHandlerObj, headerIdx, comment)
	{
        var url = "/cello/fis/fisCommonCtrl/excel/download.do";

        jsonParam.serviceId    = serviceId;
        jsonParam.datasetName  = datasetName;
        jsonParam.sheetName    = sheetName;
        jsonParam.saveFileName = saveFileName;
        jsonParam.headerIdx    = headerIdx;
		jsonParam.comment      = comment;

        var extractColumns = gfnExcel.onRemoveOtherProperty(columns);
        var groupExtractColums = gfnExcel.onRemoveOtherPropertyInGroupColumns(groupinfo);

        var excelVO = {
            params     : jsonParam,
            columnInfo : extractColumns,
            groupInfo  : groupExtractColums,
            fileName   : saveFileName,
            headerIdx  : headerIdx
        };

        var $iframe,
            iframe_doc,
            iframe_html;

        if (($iframe = $('#__iframe_for_excel_download__')).length === 0) {
            $iframe = $("<iframe id='__iframe_for_excel_download__'" +
                    " style='display: none' src='about:blank'></iframe>"
            ).appendTo("body");
        }

        iframe_doc = $iframe[0].contentWindow || $iframe[0].contentDocument;
        if (iframe_doc.document) {
            iframe_doc = iframe_doc.document;
        }

        iframe_html =
            "<form id='ruswjrsdf_excel_frm__' name='__excel_frm__' style='display: none;' action='" + url +"' method='post'>" +
            "<input type='hidden' name='__excel_vo__' value='"    + JSON.stringify(excelVO) + "'/>" +
            "<input type='hidden' name='browserUid' value='"      + Cello.getBrowserUid()   + "'/>" +
            "<input type='hidden' name='cellosessionkey' value='" + sessionStorage.getItem("CelloSessionKey") + "'/>" +
            "</form>";

        iframe_doc.open();
        iframe_doc.write(iframe_html);
        
        if ( eventHandlerObj !== null && eventHandlerObj !== undefined && ! $.isEmptyObject(eventHandlerObj) ) {
        	
        	gfnExcel._excelDownloadWithRequestHandler(eventHandlerObj, iframe_doc);
        	
        } else {

        	$(iframe_doc).find('form').submit();	
        } 
    },
    /*
     * 다건의 Sheet로 다운로드 시 사용
     * ex) FisObSrList.js - GRD_SRLIST.onExcelDimDownload()
     * 
     * serviceId    : Excel Download 할  Service Mappong ID. ex) "OMS-EOM-04-014" 
     * jsonParam    : 조회조건.              ex) GRD_IDRLIST.createSearchVo() 
     * saveFileName : Excel 파일명.         ex) 'Inbound Delivery'
     * sheetData(datasetName, sheetName, columns, groupinfo )
     * eventHandlerObj : download 버튼 이벤트 제어 추가 (한 번 다운로드 시 해당 다운로드가 끝날 때 까지 클릭 불가능) ex) {	targetId : ENV.ID_BTN_EXL_DOWN,	targetFn : GRD_BR_LIST.onExcelDownload }
     * headerIdx    : Header의 인덱스를 입력하면 배경색이 GREEN으로 변경된다. ex) "13,14" (cntrl에서 ,로 split하기 때문) 인덱스 0부터 시작함
     *                group으로 묶여있는 필드의 경우 18, 19 둘다 적어줘야 한다.(셀 병합된 위의 컬럼은 18만 적어줘도 적용된다.)
	 * comment		: confidential 다음행에 입력할 comment ex)"code : name"
     */
    onDownloadSheet : function(jsonParam, saveFileName, sheetData, eventHandlerObj, headerIdx, comment)
    {
    	var url = "/cello/fis/fisCommonCtrl/excel/downloadSheet.do";
    	
    	jsonParam.saveFileName = saveFileName;
    	jsonParam.headerIdx    = headerIdx;
    	
    	for( var i = 0 ; i < sheetData.length ; i++){
			var sheet = sheetData[i];
			sheet.columninfo = gfnExcel.onRemoveOtherProperty(sheet.columninfo);
			sheet.groupinfo = gfnExcel.onRemoveOtherPropertyInGroupColumns(sheet.groupinfo);
		}
    	
    	var excelVO = {
    			params     : jsonParam,
    			sheetData  : sheetData //datasetName, sheetName, columninfo, groupinfo
    	};
    	
    	var $iframe,
    	iframe_doc,
    	iframe_html;
    	
    	if (($iframe = $('#__iframe_for_excel_download__')).length === 0) {
    		$iframe = $("<iframe id='__iframe_for_excel_download__'" +
    				" style='display: none' src='about:blank'></iframe>"
    		).appendTo("body");
    	}
    	
    	iframe_doc = $iframe[0].contentWindow || $iframe[0].contentDocument;
    	if (iframe_doc.document) {
    		iframe_doc = iframe_doc.document;
    	}
    	
    	iframe_html =
    		"<form id='ruswjrsdf_excel_frm__' name='__excel_frm__' style='display: none;' action='" + url +"' method='post'>" +
    		"<input type='hidden' name='__excel_vo__' value='"    + JSON.stringify(excelVO) + "'/>" +
    		"<input type='hidden' name='browserUid' value='"      + Cello.getBrowserUid()   + "'/>" +
    		"<input type='hidden' name='cellosessionkey' value='" + sessionStorage.getItem("CelloSessionKey") + "'/>" +
    		"</form>";
    	
    	iframe_doc.open();
    	iframe_doc.write(iframe_html);
    	
    	if ( eventHandlerObj !== null && eventHandlerObj !== undefined && ! $.isEmptyObject(eventHandlerObj) ) {
    		
    		gfnExcel._excelDownloadWithRequestHandler(eventHandlerObj, iframe_doc);
    		
    	} else {
    		
    		$(iframe_doc).find('form').submit();	
    	} 
    },
    _excelDownloadWithRequestHandler : function(eventHandlerObj, iframe_doc) {
    	
    	var targetId	= eventHandlerObj.targetId,
    		targetFn	= eventHandlerObj.targetFn;

    	
    	var errFn        = function() {
             CelloMessage.alert('System Message', "File is downloading...", 'warning');
         };
         
	   $(targetId).off();
	   $(targetId).on('click', errFn);

    	
    	var postData	= $(iframe_doc).find('form').serializeArray();
    	var formURL		= $(iframe_doc).find('form').attr("action");
    	
    	var xhr = new XMLHttpRequest();
    	xhr.open('POST', formURL, true);
    	xhr.responseType = 'arraybuffer';
    	
    	xhr.onload = function () {
    	
    		$(targetId).off();
    		$(targetId).on('click', targetFn);
    		
    		if (this.status === 200) {
    			var filename = "";
    			var disposition = xhr.getResponseHeader('Content-Disposition');
    			if (disposition && disposition.indexOf('ATTachment') !== -1) {
    				var filenameRegex = /Filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    				var matches = filenameRegex.exec(disposition);
    				if (matches != null && matches[1]) filename = matches[1].replace(/['"]/g, '');
    			}
    			var type = xhr.getResponseHeader('Content-Type');

    			var blob = new Blob([this.response], { type: type });
    			if (typeof window.navigator.msSaveBlob !== 'undefined') {
    				// IE workaround for "HTML7007: One or more blob URLs were revoked by closing the blob for which they were created. These URLs will no longer resolve as the data backing the URL has been freed."
    				window.navigator.msSaveBlob(blob, filename);
    			} else {
    				var URL = window.URL || window.webkitURL;
    				var downloadUrl = URL.createObjectURL(blob);

    				if (filename) {
    					// use HTML5 a[download] attribute to specify filename
    					var a = document.createElement("a");
    					// safari doesn't support this yet
    					if (typeof a.download === 'undefined') {
    						window.location = downloadUrl;
    					} else {
    						a.href = downloadUrl;
    						a.download = filename;
    						document.body.appendChild(a);
    						a.click();
    					}
    				} else {
    					window.location = downloadUrl;
    				}

    				setTimeout(function () { URL.revokeObjectURL(downloadUrl); }, 100); // cleanup
    			}
    		}
    	};
    	xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');	// TODO 이거 확인 필요.
    	xhr.send($.param(postData));
    },
    onRemoveOtherProperty : function(param)
    {
        var groupInfo =[];

        var length = param.length;
        for(var i = 0; i < length ; i++) {
        	if(param[i].text===''){
        		continue;
        	}
        	
        	// param[i].datafield === param[i].displayfield ? "" : param[i].displayfield 
        	// 위에처럼 조건을 넣어준 이유는 GRD._grid.jqxGrid('columns').records를 사용할 경우 displayfield에 값이 없으면 datafield를 넣어주고 있어서
        	// FisCommonCtrl에서 포맷이 적용되지 않는 문제가 있어 어쩔 수 없이 코딩함.. 더 좋은 방법이 있다면 수정해주세요
        	
            var temp = {
                    name   : param[i].name,
                    text   : param[i].text,
                    hidden : param[i].hidden,
                    datafield : param[i].datafield,
                    cellsalign : param[i].cellsalign,
                    width : param[i].width,
                    cellsformat : param[i].cellsformat,
                    displayfield : param[i].datafield == param[i].displayfield ? "" : param[i].displayfield,
                    columngroup : param[i].columngroup,
                    datavalidlist : param[i].datavalidlist,
                    headercolor : param[i].headercolor,
                    headerfontcolor : param[i].headerfontcolor,
            };
            
            groupInfo.push(temp); 
        }

        return groupInfo;
    },
    onRemoveOtherPropertyInGroupColumns : function(param)
    {
        var groupInfo =[];

        //name ,text이 외의 property를 제거 해준다 -> columns와 circular Exception 이 난당 json Stringfy 할때
        if(param != undefined){
        	var length = param.length;
        	for(var i = 0; i < length ; i++) {
        		var temp = {
        				name : param[i].name,
        				text : param[i].text
        		};
        		
        		groupInfo.push(temp); 
        	}
        }

        return groupInfo;
    },
	
	/*
	 * 엑셀다운로드All 시 배치로 실행(비동기)
	 * 1.jsonParam    : 조회조건.                  ex) GRD_IDRLIST.createSearchVo() 
	 * 2.saveFileName : Excel 파일명.             ex) 'Inbound Delivery'
	 * 3.sheet 정보 (svcId, cntSvcId, datasetName, sheetName, columninfo, groupinfo)
	 * 4.배치 classPath
	 */
	onExcelDownloadByBatch : function(jsonParam, saveFileName, sheetData, classPath)
	{
		jsonParam.saveFileName = saveFileName;
		
		for( var i = 0 ; i < sheetData.length ; i++){
			var sheet = sheetData[i];
			sheet.columninfo = gfnExcel.onRemoveOtherProperty(sheet.columninfo);
			sheet.groupinfo = gfnExcel.onRemoveOtherPropertyInGroupColumns(sheet.groupinfo);
		}
		
		var paramVo = {
			params 	   : jsonParam,
			sheetData  : sheetData
		};

		$.requestTransaction({
			url  : "/cello/fis/integration/json/FIS_CO_07_001",//공통
			data : {
				classPath  : classPath,
				params : JSON.stringify(paramVo)
			},
			success: function(result){
				if( result.errorcode == 0 ){
					CelloMessage.slidingAlert("Request succeed. Please check the Push Notice.");	// {0} Succeed.
				}else{
					CelloMessage.alert("", "It has been already processed.<br>Please try again after 3 min.", "check");
				}
			},
			async: false
		});
	},

	/*
	 * excelFileList   :
	 * serviceId       : 
	 * dataParam       : 
	 * callbackFn      :
	 * isNotSlidingMsg : 에러 발생시 detail alert로 보여주고 싶을때 사용, 에러가 발생하지 않았으면 sliding으로 성공 알려줌 
	 * BUT!!! 엑셀 업로드시 에러발생하지 않았다면 slidingMsg를 보여주고 싶지않아서 boolean이 아닌 String으로 "true"를 넘겨줘서 사용
	 * "true"인자가 들어오면 에러가 발생할때만 alert.....
	 */
	onUpload : function(excelFileList, serviceId, dataParam, callbackFn, isNotSlidingMsg)
	{
		//make service request url by parameter(serviceId)
		var reqUrl = "/cello/fis/integration/json/" + serviceId;

		//excelFileList에 추가....
		var jsonExcelFileList = {
			excelFileList : excelFileList,
			dataParam     : dataParam
		};

		$.requestTransaction({
			url : reqUrl,
			data : JSON.stringify(jsonExcelFileList),
			async : false,
			success: function(response) {
	        	if(response.errormsg == undefined) {
	        		if (isNotSlidingMsg) {
	        			if(response.errorlist.length == 0) {
	        				// string으로 "true"주면 sliding처리 하지 않는다.
	        				if(typeof isNotSlidingMsg == "boolean" ) {
	        					CelloMessage.slidingAlert(response.message[0]);	
	    	        		}
	        			} else {
	        				var errorStr = gfnFisUtil.getErrlist(response.errorlist);
	        				CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
	        			}
	        		} else {
	        			CelloMessage.slidingAlert(response.message[0]);	
	        		}
	        	} else {
	        		CelloMessage.alert('SystemAlert', response.errormsg, 'warning');
	        		return;
	        	}

	        	if (typeof callbackFn === "function") {
	        		callbackFn(response);
	        	}
			},
			fail : function(response) {
			} 
		});
	},
	//onUpload 함수에서 에러 리스트 발생시에도 callbackFn 타도록 변경한 함수
	onUploadReturn : function(excelFileList, serviceId, dataParam, callbackFn, isNotSlidingMsg)
	{
		//make service request url by parameter(serviceId)
		var reqUrl = "/cello/fis/integration/json/" + serviceId;

		//excelFileList에 추가....
		var jsonExcelFileList = {
			excelFileList : excelFileList,
			dataParam     : dataParam
		};

		$.requestTransaction({
			url : reqUrl,
			data : JSON.stringify(jsonExcelFileList),
			async : false,
			success: function(response) {
	        	if(response.errormsg == undefined) {
	        		if (isNotSlidingMsg) {
	        			if(response.errorlist.length == 0) {
	        				// string으로 "true"주면 sliding처리 하지 않는다.
	        				if(typeof isNotSlidingMsg == "boolean" ) {
	        					CelloMessage.slidingAlert(response.message[0]);	
	    	        		}
	        			} else {
	        				var errorStr = gfnFisUtil.getErrlist(response.errorlist);
	        				CelloMessage.alert("", response.message[0], CelloMessage.MESSAGE_TYPES.DETAIL, errorStr);
	        			}
	        		} else {
	        			CelloMessage.slidingAlert(response.message[0]);	
	        		}
	        	} else {
	        		CelloMessage.alert('SystemAlert', response.errormsg, 'warning');
	        	}

	        	if (typeof callbackFn === "function") {
	        		callbackFn(response);
	        	}
			},
			fail : function(response) {
			} 
		});
	},

	 /* 엑셀업로드 시 배치로 실행(비동기)
	 * excelFileList	: 엑셀파일을 업로드 후 받아온 DOC ID  
	 * classPath		: Excel Upload 할  배치명 
	 * dataParam		: 기타 파라미터 
	 * callbackFn		: 업로드 수행 후 실행함수
	 */
	onUploadByBatch : function(excelFileList, classPath, dataParam, callbackFn)
	{
		var paramVo = {
			excelFileList : excelFileList,
			dataParam : dataParam
		};

		$.requestTransaction({
			url  : "/cello/fis/integration/json/FIS_CO_07_002",		  
			data : {
				classPath : classPath,//화면별로 상이
				params : JSON.stringify(paramVo),
			},
			success: function(response){
				if( response.errorcode == 0 ){
					CelloMessage.slidingAlert("Request succeed. Please check the Push Notice.");	// {0} Succeed.
					
		        	if (typeof callbackFn === "function") {
		        		callbackFn(response);
		        	}
		        	
				}else{
					CelloMessage.alert("", "It has been already processed.<br>Please try again after 3 min.", "check");
				}
			},
			async: false
		});
	},
	/*******************************************************************************
	 * 1.1 gfnFisExcelTemplateDownload
	 * 개요 : Excel Template Download
	 * 파라미터 : serviceId, tmpltAliasNm, jsonParam, columns, datasetName, rowIdx, colIdx
	 * 리턴값 
	 *******************************************************************************/
	gfnFisExcelTemplateDownload: function(serviceId, tmpltAliasNm, jsonParam, columns, datasetName, colSize, rowIdx, colIdx, eventHandlerObj) {
		if(serviceId == null || serviceId == ""){
    		console.log("excel donwnload service id is null...plz check your code");
    		return;
    	}		
		if(tmpltAliasNm == null || tmpltAliasNm == ""){
    		console.log("excel template alias name is null...plz check your code");
    		return;
    	}
    	if(jsonParam == null || typeof(jsonParam) == "undefined"){
    		console.log("excel download parameter is null...plz check your code");
    		return;
    	}    	
    	
    	var url = "/cello/fis/fisCommonCtrl/excel/template.do";
    	jsonParam.serviceId     = serviceId;
    	jsonParam.datasetName   = datasetName;
    	jsonParam.tmpltAliasNm  = tmpltAliasNm;
    	jsonParam.saveFileName  = tmpltAliasNm;
    	jsonParam.colSize        = colSize;
    	jsonParam.rowIdx        = rowIdx;
    	jsonParam.colIdx        = colIdx;

        var excelVO = {
            params : jsonParam,
            columnInfo : columns
        };    	
        
        var $iframe, iframe_doc, iframe_html;  
        //if (($iframe = $('#__iframe_for_excel_download__')).length === 0) {
            $iframe = $("<iframe id='__iframe_for_excel_download__'" +
                    " style='display: none' src='about:blank'></iframe>"
            ).appendTo("body");
        //}       
        
        iframe_doc = $iframe[0].contentWindow || $iframe[0].contentDocument;
        if (iframe_doc.document) {
            iframe_doc = iframe_doc.document;
        }

        iframe_html =
            "<form id='__excel_frm__' name='__excel_frm__' style='display: none;' action='" +url +"' method='post'>" +
            "<input type='hidden' name='__excel_vo__' value='"+JSON.stringify(excelVO)+"'/>" +
            "<input type='hidden' name='CelloSessionId' value='" + sessionStorage.getItem("CelloSessionId") + "'/>" +
            "<input type='hidden' name='CelloLangCd' value='" + sessionStorage.getItem("CelloLangCd") + "'/>" +
            "<input type='hidden' name='rscId' value='" + sessionStorage.getItem("rscId") + "'/>" +
            "<input type='hidden' name='browserUid' value='" + Cello.getBrowserUid() + "'/>" +
            "<input type='hidden' name='cellosessionkey' value='" + sessionStorage.getItem("CelloSessionKey") + "'/>" +            
            "</form>";
        
        iframe_doc.open();
        iframe_doc.write(iframe_html);
        
        if ( eventHandlerObj !== null && eventHandlerObj !== undefined && ! $.isEmptyObject(eventHandlerObj) ) {
        	gfnExcel._excelDownloadWithRequestHandler(eventHandlerObj, iframe_doc);     
		}else{
			$(iframe_doc).find('form').submit();
		} 
        
        CelloMessage.slidingAlert("Now excelfile is downloading",function(){},3000);
    }, 	
	

};

var gfnPopup = {
	changeHistory : function(basicKeyNm, basicKeyVal, basicKeyVo){
		var hstPopup = CELLO_POPUP.createPopup({
		    name: 'FisChgHstP01',
		    url: '/cello/fis/html/fis/comn/pop/FisChgHstP01.html',
		    title: 'Change History',
		    width: '800',
		    height:'550',
		    popupArgs: {
		    	basicKeyNm : basicKeyNm,
		    	basicKeyVal: basicKeyVal,
		    	basicKeyVo : basicKeyVo
		    },
		    closeCallback: function(result){
		    	CELLO_POPUP.destroyPopup("FisChgHstP01");
		    },	
		    destroyCallback: function(result){}
		});
		hstPopup.show();
	},
	/**
	 * 조회조건 팝업 함수
	 * @param 	{iptId}			팝업 콜백 시 입력될 INPUT명 (ex. ENV.ID_IPT_CB_ID_CD)
	 * 			{popupId}		오픈할 팝업 ID (ex. "MdmPopLspSrch01")
	 * 			{passingObj}	팝업에 넘길 조회조건 (ex. {patyId : "PARTYID01"})
	 * 			{returnNum}		팝업 콜백 결과 값 중 INPUT 값에 넣을 순서 ( default : 0 )
	 * 			{isPopupOpen}	팝업을 오픈할 지, 아니면 공통코드 값만 확인할 지 ( default : true )
	 * 			{isMultiSelectPopup} 팝업이 멀티 팝업인지 ( default : false )
	 * @returns {function} Popup Open 함수
	 */
	fnOnSearchPopup : function (iptId, popupId, passingObj, returnNum, isPopupOpen, isMultiSelectPopup) {
		var isPopupOpenFlag = (isPopupOpen === null || isPopupOpen === undefined ? true : isPopupOpen),
			isMultiSelectPopupFlag = (isMultiSelectPopup === null || isMultiSelectPopup === undefined ? false : isMultiSelectPopup),
			returnNum		= returnNum || 0;
		
		var searchCallback = function (result){	 
			if($.isEmptyObject(result) || $.isEmptyObject(result.popResult)){
				$(iptId).val("");
			} else{
				
				if (isMultiSelectPopupFlag && result.popResult.length > 1){
					
					var popResults = result.popResult[0][returnNum];
					for (var i = 1; i < result.popResult.length; i++) {
						popResults += ",";
						popResults += result.popResult[i][returnNum];
					}
					$(iptId).val(popResults);
				} else {
					$(iptId).val(result.popResult[0][returnNum]);	
				}
			}    			
			CELLO_POPUP.destroyPopup(popupId); 		       	
		};
		
		if(!CELLO_POPUP.hasPopup(popupId)){
			gfn_popup(popupId, isPopupOpenFlag, isMultiSelectPopupFlag, passingObj, searchCallback);
		}
	},
	
	/**
	 * 조회조건 팝업 함수 (Id에 해당하는 명 포함)
	 * @param 	{iptId}			팝업 콜백 시 입력될 INPUT명 (ex. ENV.ID_IPT_CB_ID_CD)
	 * 			{iptNmId}		팝업 콜백 시 입력될 INPUT Name명 (ex. ENV.ID_IPT_CB_ID_NM)
	 * 			{popupId}		오픈할 팝업 ID (ex. "MdmPopLspSrch01")
	 * 			{passingObj}	팝업에 넘길 조회조건 (ex. {patyId : "PARTYID01"})
	 * 			{returnNum}		팝업 콜백 결과 값 중 INPUT 값에 넣을 순서 ( default : 0 )
	 * 			{returnNmNum}	팝업 콜백 결과 값 중 INPUT NM 값에 넣을 순서 ( default : 0 )
	 * 			{isPopupOpen}	팝업을 오픈할 지, 아니면 공통코드 값만 확인할 지 ( default : true )
	 * @returns {function} Popup Open 함수
	 */
	fnOnSearchPopupWithNm : function (iptId, iptNmId, popupId, passingObj, returnNum, returnNmNum, isPopupOpen) {
		var isPopupOpenFlag = (isPopupOpen === null || isPopupOpen === undefined ? true : isPopupOpen),
			returnNum		= returnNum || 0,
			returnNmNum		= returnNmNum || 0;
		
		var searchCallback = function (result){	 
			if($.isEmptyObject(result) || $.isEmptyObject(result.popResult)){
				$(iptId).val("");
				$(iptNmId).val("");
			} else{
				$(iptId).val(result.popResult[0][returnNum]); 
				$(iptNmId).val(result.popResult[0][returnNmNum]);
			}    			
			CELLO_POPUP.destroyPopup(popupId); 		       	
		};
		
		if(!CELLO_POPUP.hasPopup(popupId)){
			gfn_popup(popupId, isPopupOpenFlag, false, passingObj, searchCallback);
		}
	},
	
	/**
	 * 조회조건 팝업 함수 (Id에 해당하는 명 포함)
	 * @param 	{iptId}			팝업 콜백 시 입력될 INPUT명 (ex. ENV.ID_IPT_CB_ID_CD)
	 * 			{iptNmId}		팝업 콜백 시 입력될 INPUT Name명 (ex. ENV.ID_IPT_CB_ID_NM)
	 * 			{iptAddrId}		팝업 콜백 시 입력될 INPUT Address명 (ex. ENV.ID_IPT_CB_ID_ADDR)
	 * 			{popupId}		오픈할 팝업 ID (ex. "MdmPopLspSrch01")
	 * 			{passingObj}	팝업에 넘길 조회조건 (ex. {patyId : "PARTYID01"})
	 * 			{returnNum}		팝업 콜백 결과 값 중 INPUT 값에 넣을 순서 ( default : 0 )
	 * 			{returnNmNum}	팝업 콜백 결과 값 중 INPUT NM 값에 넣을 순서 ( default : 0 )
	 * 			{returnAddrNum}	팝업 콜백 결과 값 중 INPUT Address명 값에 넣을 순서 ( default : 0 )
	 * 			{isPopupOpen}	팝업을 오픈할 지, 아니면 공통코드 값만 확인할 지 ( default : true )
	 * @returns {function} Popup Open 함수
	 */
	fnOnSearchPopupWithNmAddr : function (iptId, iptNmId, iptAddrId, popupId, passingObj, returnNum, returnNmNum, returnAddrNum, isPopupOpen) {
		var isPopupOpenFlag = (isPopupOpen === null || isPopupOpen === undefined ? true : isPopupOpen),
		returnNum		= returnNum || 0,
		returnNmNum		= returnNmNum || 0,
		returnAddrNum	= returnAddrNum || 0;
		
		var searchCallback = function (result){	 
			if($.isEmptyObject(result) || $.isEmptyObject(result.popResult)){
				$(iptId).val("");
				$(iptNmId).val("");
				$(iptAddrId).val("");
			} else{
				$(iptId).val(result.popResult[0][returnNum]); 
				$(iptNmId).val(result.popResult[0][returnNmNum]);
				$(iptAddrId).val(result.popResult[0][returnAddrNum]);
			}    			
			CELLO_POPUP.destroyPopup(popupId); 		       	
		};
		
		if(!CELLO_POPUP.hasPopup(popupId)){
			gfn_popup(popupId, isPopupOpenFlag, false, passingObj, searchCallback);
		}
	},
	
	/**
	 * 조회조건 팝업 함수(그리드 내 입력 후 검색 가능)
	 * @param 	{datafield}		팝업 콜백 시 입력될 datafield (ex. shprId)
	 * 			{popupId}		오픈할 팝업 ID (ex. "MdmPopLspSrch01")
	 * 			{passingObj}	팝업에 넘길 조회조건 (ex. {patyId : "PARTYID01"})
	 * 			{returnNum}		팝업 콜백 결과 값 중 INPUT 값에 넣을 순서 ( default : 0 )
	 * 			{isPopupOpen}	팝업을 오픈할 지, 아니면 공통코드 값만 확인할 지 ( default : true )
	 * 			{isMultiSelectPopup} 팝업이 멀티 팝업인지 ( default : false )
	 * @returns {function} Popup Open 함수
	 */
	fnOnGridPopup : function (gridNm, row, datafield, popupId, passingObj, returnNum, isPopupOpen) {
		var isPopupOpenFlag = (isPopupOpen === null || isPopupOpen === undefined ? true : isPopupOpen),
			returnNum		= returnNum || 0;
		
		var searchCallback = function (result){	 
			
			if($.isEmptyObject(result) || $.isEmptyObject(result.popResult)){
				gridNm._grid.jqxGrid("setcellvalue", row, datafield, "");
			} else {
				gridNm._grid.jqxGrid("setcellvalue", row, datafield, result.popResult[0][returnNum]);
			}
			
			if(!isPopupOpen){
				gridNm._grid.jqxGrid('setcolumnproperty',datafield,'editable',false);
				gfnLoading.hideLoading();
	    	}
			CELLO_POPUP.destroyPopup(popupId); 		       	
		};
		
		if(!CELLO_POPUP.hasPopup(popupId)){
			gfn_popup(popupId, isPopupOpenFlag, false, passingObj, searchCallback);
		}
	},

	/**
	 * 조회조건 팝업 함수(그리드 내 입력 후 검색 가능)
	 * @param 	{grid}			팝업 콜백할 그리드명
	 * 			{row}			팝업 콜백할 그리드 row
	 * 			{datafield}		팝업 콜백 시 입력될 INPUT명 (ex. ENV.ID_IPT_CB_ID_CD)
	 * 			{datafieldNm}	팝업 콜백 시 입력될 INPUT Name명 (ex. ENV.ID_IPT_CB_ID_NM)
	 * 			{popupId}		오픈할 팝업 ID (ex. "MdmPopLspSrch01")
	 * 			{passingObj}	팝업에 넘길 조회조건 (ex. {patyId : "PARTYID01"})
	 * 			{returnNum}		팝업 콜백 결과 값 중 INPUT 값에 넣을 순서 ( default : 0 )
	 * 			{returnNmNum}	팝업 콜백 결과 값 중 INPUT NM 값에 넣을 순서 ( default : 0 )
	 * 			{isPopupOpen}	팝업을 오픈할 지, 아니면 공통코드 값만 확인할 지 ( default : true )
	 * @returns {function} Popup Open 함수
	 */
	fnOnGridPopupWithNm : function (gridNm, row, datafield, datafieldNm, popupId, passingObj, returnNum, returnNmNum, isPopupOpen, callBackfnc) {
		var isPopupOpenFlag = (isPopupOpen === null || isPopupOpen === undefined ? true : isPopupOpen),
			returnNum		= returnNum || 0,
			returnNmNum		= returnNmNum || 0;
		
		var searchCallback = function (result){	 

			if($.isEmptyObject(result) || $.isEmptyObject(result.popResult)){
				gridNm._grid.jqxGrid('setcellvalue', row, datafield, '');
				gridNm._grid.jqxGrid('setcellvalue', row, datafieldNm, '');
			} else{
				gridNm._grid.jqxGrid("setcellvalue", row, datafield, result.popResult[0][returnNum]);
				gridNm._grid.jqxGrid("setcellvalue", row, datafieldNm, result.popResult[0][returnNmNum]);
				
				callBackfnc && callBackfnc(result.popResult[0][returnNum]);
			}    	

			if(!isPopupOpenFlag){
				gridNm._grid.jqxGrid('setcolumnproperty',datafield,'editable',false);
				gfnLoading.hideLoading();
	    	}
			
			CELLO_POPUP.destroyPopup(popupId); 		       	
		};
		
		
		if(!CELLO_POPUP.hasPopup(popupId)){
			gfn_popup(popupId, isPopupOpenFlag, false, passingObj, searchCallback);
		}
	},
	
	/**
	 * 팝업 INPUT 버튼클릭 / BLUR / ENTER KEY 이벤트 셋팅 함수
	 * @param 	{inputId}			입력될 INPUT명 (ex. ENV.ID_IPT_CB_ID_CD)
	 * 			{getPopupObjFunc}	INPUT ID별로 팝업 Object를 가져올 수 있는 함수 ( * 는 필수 항목 )
	 * 			getPopupObjFunc : function(envIptId) {
	 * 				switch (envIptId) {
     *   			case ENV.ID_IPT_SHPR_ID_CD : 
     *	 				return {
     *						 inputId 	   : INPUT ID 				(ex. ENV.ID_IPT_TOT_CWT_UNIT_CD)
	 *			  			 inputIdx 	   : INPUT RETURN INDEX 		(ex. 1)
	 *					   * btnId		   : INPUT 팝업 버튼 ID			(ex. ID_BTN_TOT_CWT_UNIT_CD_POPUP)
	 *					   * popupId 	   : INPUT 팝업 ID				(ex. "MdmPopUOMCdSrchP01")
	 *					   * inputObjId    : INPUT 넘길 Object Id		(ex. "uomCd")
	 * 				  		 inputNm 	   : INPUT NAME ID			(ex. ENV.ID_IPT_PODEL_NODE_ID_CD_NM)
	 * 				  		 inputNmIdx    : INPUT NAME RETURN INDEX	(ex. 3)
	 * 				  		 inputAddr 	   : INPUT ADDRESS ID			(ex. ENV.ID_IPT_PODEL_NODE_ID_CD_ADDRESS)
	 * 				  		 inputAddrIdx  : INPUT ADDRESS RETURN INDEX	(ex. 3)
	 * 				  		 popupArgObj:POPUP의 INPUT외 추가 조건 		(ex. { uomTcd : 'MASS' })
	 * 					};
	 * 					break;
	 *	  			}
     *			}
	 * @returns {event 셋팅} 버튼클릭 / BLUR / ENTER KEY 이벤트 셋팅
	 */
	setPopup : function(inputId, getPopupObjFunc) {

		var popupObj = getPopupObjFunc(inputId);
		if ($.isEmptyObject(popupObj)) {
			return;
		}
		
		var poupFunc = null;
		if ($.isEmptyObject(popupObj.inputNm)) {	// CODE만
			popupFunc = function(isOpenFlag) {
				return function() {
					if ( ! isOpenFlag && gfnFisStr.isBlank($(inputId).val())) {
						return ;
					}
					
					$(inputId).val(gfnFisValidation.replace_Code($(inputId).val()));
					
					var popArgObj = popupObj.popupArgObj || {},
						inputIdx = popupObj.inputIdx || 0;

					popArgObj[popupObj.inputObjId] = $(inputId).val();
					
					gfnPopup.fnOnSearchPopup(inputId, popupObj.popupId, popArgObj, inputIdx, isOpenFlag);	
				};
			};
		} else if($.isEmptyObject(popupObj.inputAddr)){		// CODE + NAME
			popupFunc = function(isOpenFlag) {
				return function() {
					if ( ! isOpenFlag && gfnFisStr.isBlank($(inputId).val())) {
						$(popupObj.inputNm).val("");
						return ;
					}
					
					$(inputId).val(gfnFisValidation.replace_Code($(inputId).val()));
					
					var popArgObj = popupObj.popupArgObj || {},
						inputIdx = popupObj.inputIdx || 0;

					popArgObj[popupObj.inputObjId] = $(inputId).val();
					
					gfnPopup.fnOnSearchPopupWithNm(inputId, popupObj.inputNm, popupObj.popupId, popArgObj, inputIdx, popupObj.inputNmIdx, isOpenFlag);	
				};
			};
		} else {		// CODE + NAME + ADDRESS
			popupFunc = function(isOpenFlag) {
				return function() {
					if ( ! isOpenFlag && gfnFisStr.isBlank($(inputId).val())) {
						$(popupObj.inputNm).val("");
						return ;
					}
					
					$(inputId).val(gfnFisValidation.replace_Code($(inputId).val()));
					
					var popArgObj = popupObj.popupArgObj || {},
						inputIdx = popupObj.inputIdx || 0;

					popArgObj[popupObj.inputObjId] = $(inputId).val();
					
					gfnPopup.fnOnSearchPopupWithNmAddr(inputId, popupObj.inputNm, popupObj.inputAddr, popupObj.popupId, popArgObj, inputIdx, popupObj.inputNmIdx, popupObj.inputAddrIdx, isOpenFlag);	
				};
			};
		}
		
		$(popupObj.btnId).on('click', popupFunc(true));
		$(inputId).on('blur', popupFunc(false));
		
		var keydownFunc = popupFunc(false);
		$(inputId).on('keydown', function(e) { if(e.keyCode == 13) { keydownFunc(); }});
	},
	
	/**
	 * Alert 출력
	 * @param 	{object}	메세지 OBJ (ex. gfnContants.MESSAGE.REQUIRED)
	 * 			{array}		메세지 대체 값에 들어갈 array {0}, {1}...
	 * 			{string}	메세지 타입 (default : warning)
	 */
	fnAlertMessage : function(msgObj, argsArr, msgType) {
		var localMsgType = msgType || "warning",
			localArgsArr = argsArr || [],
			msg		= Cello.getResource({termId : msgObj.termId, alt : msgObj.alt, args: localArgsArr });
		CelloMessage.alert("", msg, localMsgType);
	},
	
	/**
	 * Confirm 출력
	 * @param 	{object}	메세지 OBJ (ex. gfnContants.MESSAGE.REQUIRED)
	 * 			{function}	Confirm 시 실행할 callback function
	 * 			{array}		메세지 대체 값에 들어갈 array {0}, {1}...
	 * 			{desc}		Confirm 메시지 Description (optional)
	 */
	fnConfirmMessage : function(msgObj, callbackFn, argsArr, desc, title) {
		var localArgsArr = argsArr || [],
			localDesc	 = desc	   || "",
			localTitle	 = title   || "Confirm",
			msg		= Cello.getResource({termId : msgObj.termId, alt : msgObj.alt, args: localArgsArr });
		
		CelloMessage.confirm(localTitle, msg, localDesc, callbackFn);
	},
	
	/**
	 * Tab Open
	 * @param 	{object}	treeItem Object (id, url, label..)
	 * 			{object}	tab Open 시 addItem에 들어가는 object (passingValue, menuId..)
	 * 			{function}	tab이 열려있을 시 event 호출할 함수 (형태 : function (cWindow, tabArgsObj))
	 */
	fnOpenTab : function(tabObj, tabArgsObj, tabOpenedFn) { 
		var treeItem = {
			id		: tabObj.id,
			value	: tabObj.url,
			sysid	: 'FIS',
			label	: tabObj.label
		};
		
		var openedTabObj = $("#ifm_" + tabObj.id, parent.document.body);
		if (openedTabObj.length > 0) {
			
			var cWindow = openedTabObj[0].contentWindow;
			tabOpenedFn(cWindow, tabArgsObj);
		}
		parent.commonLayout.addItem(treeItem, tabArgsObj);
	},
	
	
	openDocPrgsPopup: function(orderNo, prgsCcd){
		var popup = CELLO_POPUP.createPopup({
			name: 'FisDocPrgsInfoP01',
			url: '/cello/fis/html/fis/comn/pop/FisDocPrgsInfoP01.html',
			title: 'Document Progress Info.',
			popupArgs: {
				stdDocId : orderNo, 
				prgsCcd : prgsCcd
				},
			closeCallback: function(result){
				if(result !== undefined && result !== null && result != ""){
					CELLO_POPUP.destroyPopup(name);
				}
			},
			destroyCallback: function(result){
			}
		});
		popup.show();
	},
	
	/**
	 * CelloMessage.choice를 커스텀마이징 (2017.01.20)
	 * 1. 메세지가 있을경우 일반 choice창으로 뜸(일반choice와 다른점은 두번째버튼의 색깔이 블랙)
	 * 2. 메세지가 없을경우 버튼을 정중앙에 위치 
	 *  ex) gfnPopup.fnChoicePop( 'title','message','버튼1', fnButtonEvent1,'버튼2', fnButtonEvent1 );
	 *  
	 *  gfnPopup.fnChoicePop(title,"",
				[{name:btn1, callback:OB_SR_FUNC.onIodCwtExcelDownload},, 
				,{name:btn2, callback:OB_SR_FUNC.onIodCwtExcelUpload}] );
	 */
	//fnChoicePop : function(title, message, btn_1, callback_1, btn_2, callback_2) {
	fnChoicePopup : function(title, message, btnObjParam) {
		var btnObjArr  = [];
		
		for( var i = 0 ; i < btnObjParam.length ; i++ ){
			var btnObj = {};
			
			if ( typeof btnObjParam[i].callback != 'function') {
				throw "argument callback has to be a function";
			} else if (btnObjParam[i].callback === undefined) {
				throw "argument callback is undefined";
			}
			
			var divHtml = $("<button name = '"+btnObjParam[i].name+"'>").addClass(CelloMessage.POPUP_CSS_MAP.POPUP_BUTTON);
			if( i != btnObjParam.length - 1 ){
				divHtml.addClass(CelloMessage.CSS_MAP.MARGIN_RIGHT_5PX);
			}
			btnObj.divHtml	= divHtml.html(btnObjParam[i].name);
			btnObj.name		= btnObjParam[i].name;
			btnObj.callback	= btnObjParam[i].callback;
			
			btnObjArr.push(btnObj);
		}
		/**********************
         * arguments validation
         **********************/
		var message = CelloMessage._replaceMessage(message);
        var bodyWidth = $(document.body).width();
        var bodyHeight = $(document.body).height();

        /*****************
         * popup structure
         *****************/
        //build popup structure
        //popup wrapper
        var divConfirm = CelloMessage._buildWrapper(CelloMessage.MESSAGE_TYPES.CHOICE, bodyWidth, bodyHeight);

        //popup components
        var divHeader = CelloMessage._buildHeader(title);
        var divContent = $("<div>").addClass(CelloMessage.POPUP_CSS_MAP.POPUP_CONTENT).css("background-color", "white");
        
        //메세지가 있을경우
        var divConfirmBtnArea;
        if(gfnFisStr.isNotEmpty(message)){
        	divConfirmBtnArea = $("<div>").addClass(CelloMessage.POPUP_CSS_MAP.POPUP_BUTTON_WRAPPER);//버튼을 오른쪽정렬
        
        	for( var idx in btnObjArr){ //버튼추가
        		divConfirmBtnArea.append(btnObjArr[idx].divHtml);
        	}
        		
            var divMessageArea = $("<div>").addClass(CelloMessage.POPUP_CSS_MAP.POPUP_MESSAGE_AREA).addClass(CelloMessage.CSS_MAP.TEXT_CENTER_ALIGN).append($("<strong>").html(message));
            divContent.append(divMessageArea);
            
            divConfirmBtnArea.addClass(CelloMessage.POPUP_CSS_MAP.POPUP_BUTTON_WRAPPER);//메세지랑 버튼 간격주기 위해
        }
        //메세지 없을경우
        else
        {
        	divConfirmBtnArea = $("<div>").css("text-align", "center");//버튼을 정중앙에 정렬
        	
        	for( var idx in btnObjArr){	//버튼추가
        		divConfirmBtnArea.append(btnObjArr[idx].divHtml);
        		
        	}
        }
        
        divContent.append(divConfirmBtnArea);
        var aClose = CelloMessage._buildRtCloseBtn(CelloMessage.MESSAGE_TYPES.CONFIRM);

        divConfirm.append(divHeader).append(divContent).append(aClose);

        //event handler - button
        for( var idx in btnObjArr){	//버튼추가
        	
        	divContent.find("button[name='"+btnObjArr[idx].name+"']").click({result : true}, gfnPopup._fnChoicePopupCallback(btnObjArr[idx]));
    	}
        //event handler - Close
        aClose.click({result : false}, function(e) {
            e.preventDefault();

            $(document).find("#" + CelloMessage.SELECTORS.ID_CONFIRM + ", #" + CelloMessage.SELECTORS.ID_SCREEN).hide();
            $(document).find("#" + CelloMessage.SELECTORS.ID_CONFIRM + ", #" + CelloMessage.SELECTORS.ID_SCREEN).remove();
        });

        //ui block screen
        var divScreen = CelloMessage._buildScreen(bodyWidth, bodyHeight);

        divScreen.show();
        divConfirm.show();

        $(document.body).append(divScreen);
        $(document.body).append(divConfirm);

    },
    
    _fnChoicePopupCallback: function(btnObj) {
    	
    	return function(e) {
    		e.preventDefault();
			
			$(document).find("#" + CelloMessage.SELECTORS.ID_CONFIRM + ", #" + CelloMessage.SELECTORS.ID_SCREEN).hide();
			$(document).find("#" + CelloMessage.SELECTORS.ID_CONFIRM + ", #" + CelloMessage.SELECTORS.ID_SCREEN).remove();

			btnObj.callback(e);
    	};
    }
	
};

/***********************************************************************************************
* 함수명      : fn_checkItem(obj)
* 설명       : parameter로 받은 Grid에서 체크된 row번호들을 return한다
* parameter : obj(check값 조사할 Grid Html요소)
* 사용예      : fn_checkItem(ENV.ID_GRD)
***********************************************************************************************/ 
function fn_checkItem(obj){
	var chkcnt = $(obj).jqxGrid('selectedrowindexes');
	var chkItem = [];
	
	for(var i in chkcnt){
	   if(chkcnt[i] != -1){ // 전체선택 시 -1
		   chkItem.push(chkcnt[i]); // 체크한 rowindex만 리턴해준다.
	   }
	}
	
	return chkItem;
};

var gfnContants = {
    termId_1 	: "C00009", // 저장할 내용이 없습니다.  There is no content to save.
    termId_2 	: "C00003", // 저장하시겠습니까?
    termId_3 	: "C00042", // {0}이(가) 없습니다.  {0} does not exist.
    termId_4 	: "C00017", // {0} 형식이 잘못되었습니다. ({1})
    termId_5 	: "C00052", // {0} 경우에만 가능 합니다.  Only Possible for {0}.
    termId_6 	: "C00013", // {0}이(가) 유효하지 않습니다.<BR>확인바랍니다.
    termId_7 	: "C00014", // {0}을(를) 입력해 주십시오.
    termId_8 	: "C00008", // 전송하시겠습니까?
    termId_9 	: "C00004", // 저장되었습니다.
    termId_10 	: "C00100", // 취소하시겠습니까?
    termId_11 	: "C00055",	// 계속진행하시겠습니까?
    termId_12 	: "C00005",	// 삭제하시겠습니까?
    termId_13 	: "C00015",	// {0}을(를) 선택해 주십시오.  Please select {0}.
    termId_14	: "C00024",	// 2개 이상 초과 선택할 수 없습니다.  Unable to exceed two or more selections.
    termId_15	: "C00043",	// 더이상 입력할수 없습니다.
    termId_16	: "C00071",	// The search period of {0} is possible up to {1} month(s).
    termId_17	: "C00018",	// {0}은(는) 필수입력 항목입니다.  {0} is mandatory.
    termId_18	: "C00036",	// {0}~{1} 사이 값을 입력해 주십시오.  Please input the value between {0} and {1}.
    termId_19	: "C00076",	// {0} must be earlier than {1}.
    termId_20	: "M000070",// Please select {0} or {1}.
    termId_21	: "C00070",// The search period of {0} is possible up to {1} day(s).
    termId_22	: "C00141",// {0} is impossible to be searched.
    termId_23	: "C70141",// It is impossible to be searched.
    termId_24	: "C00054",// Modified data exists.
    termId_25	: "C00150",// {0} must be later than {1}.
    termId_26	: "M101502",// The input date is possible up to {0} month(s).
    termId_27	: "M101503",// The input date is possible up to {0} year(s).
    
    // alt (대체 문자열) 등록
    MESSAGE : {
		REQUIRED 	: {
			termId  : "C00018",
			alt		: "{0} is mandatory." 
		},
		NO_CONTENT_SAVE	: {
			termId  : "C00009",
			alt		: "There is no content to save."
		},
		ONLY_POSSIBLE	: {
			termId  : "C00052",
			alt		: "Only Possible for {0}."
		},
		NO_SELECT	: {
			termId  : "C00015",
			alt		: "Please select {0}."
		},
		EMPTY		: {
			termId  : "C00042",
			alt		: "{0} does not exist."
		},
		TOO_MANY	: {
			termId  : "C00024",
			alt		: "Unable to exceed two or more selections."
		},
		INVALID_DATA : {
			termId  : "C00013",
			alt		: "{0} is an invalid data."
		},
		SEND_SUCCESS: {
			termId  : "C00086",
			alt		: "{0} successfully sent." 
		},
		CHECK : {
			termId  : "C00060",
			alt		: "Please Check {0}." 
		},
		UNABLE_INPUT : {
			termId  : "C00043",
			alt		: "Unable to input." 
		},
		CONFIRM_SAVE : {
			termId  : "C00003",
			alt		: "Do you want to save?"
		},
		CONFIRM_PROCEED : {
			termId	: "C00055",
			alt		: "Do you want to proceed?"
		},
		CONFIRM_CANCEL : {
			termId	: "C00100",
			alt		: "Do you want to cancel?"
		},
		COMPARE_LESS : {
			termId  : "C00021",
			alt		: "{0} must be less than {1}." 
		},
		COMPARE_GREATER : {
			termId  : "C00035",
			alt		: "{0} must be greater than {1}." 
		},
		CREATE : {
			termId  : "M000043",
			alt		: "Do you want to create?"
		},
		DELETE_IMPOSSIBLE : {
			termId  : "C00061",
			alt		: "{0} is impossible to be deleted."
		},
		UPDATE_IMPOSSIBLE : {
			termId  : "C00059",
			alt		: "{0} is impossible to be modified."
		},
		NOT_REGISTERED : {
			termId  : "C00030",
			alt		: "{0} has been not registered."
		},
		SAVE_IMPOSSIBLE : {
			termId  : "C70062",
			alt		: "It is impossible to be saved."
		},
		SEARCH_FIRST : {
			termId  : "C00037",
			alt		: "Search the data first."
		},
		NUMBER_BETWEEN : {
			termId  : "C00036",
			alt		: "Please input the value between {0} and {1}."
		},
		DUPLICATED : {
			termId  : "C00027",
			alt		: "{0} is duplicated."
		},
		PLEASE_INPUT : {
			termId 	: "C00014",
			alt		: "Please input {0}."
		},
		AFTER_SAVING : {
			termId 	: "M000086",
			alt		: "Please proceed after saving."
		},
		LESS_THAN : {
			termId  : "C70021",
			alt		: "It must be less than {0}." 
		},
		GREATER_THAN : {
			termId  : "C70035",
			alt		: "It must be greater than {0}." 
		},
		EARLIER_THAN : {
			termId  : "C00076",
			alt		: "{0} must be earlier than {1}."
		},
		IMPOSSIBLE_SEARCH : {
			termId  : "C70141",
			alt		: "It is impossible to be searched."
		},
		NO_AUTH : {
			termId  : "C00148",
			alt		: "You have no authority."
		},
		MUST_BE : {
			termId  : "DESC-00631",
			alt		: "{0} must be {1}."
		}
	}
};

/***********************************************************************************************
* 함수명      : gfnSetGridClassName(funtion)
* 설명        : 셀선택 가이드 적용. addrow 부분은 처리 안되어 있음. 
* 				editValidFunc 의 형식은 첫인자 row index, 두번째 인자 datafield 명칭은 무조건 있어야 함.
* 사용예      : fn_setClassName(GRD_INVOICE_LIST, this._columns, editValidFunc, ["funcScd", "ediScd"]);
**********************************************************************************************
**/ 
var gfnSetGridClassName = function(grdObj, columns, validateFunc, arrDiableField, arrLinkUnderline){
	var addObj = {},
		validateFunc = validateFunc || true, 
		arrDiableField = arrDiableField || [], 
		arrLinkUnderline = arrLinkUnderline || [],
	    enableObj = {
			cellclassname: function(row, column, value) {
				if(validateFunc.call(undefined, row, column)){
					return CelloGrid.editedCellRemark(grdObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, row), 'edit') + gfnFisGrid.getLinkClassNameStr(column, arrLinkUnderline);
				}else{
					return CelloGrid.editedCellRemark(grdObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, row)) + gfnFisGrid.getLinkClassNameStr(column, arrLinkUnderline);  
				}
			}
		},
		disableObj = {
			cellclassname: function(row, column, value) {
				return CelloGrid.editedCellRemark(grdObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, row)) + gfnFisGrid.getLinkClassNameStr(column, arrLinkUnderline);     
			}
		};
	
	$.each(columns, function(idx, obj){
		if(arrDiableField.indexOf(obj["datafield"]) > -1){ // cellsrenderer ?대㈃?쒕룄, edit媛? 遺덇??ν븳 寃껊룄 ?덇린 ?뚮Ц??. 援щ━??..
			addObj = disableObj;	
		}else{
			if(obj.hasOwnProperty("editable")){
				if(obj["editable"]){
					addObj = enableObj;
				}else{
					if(obj.hasOwnProperty("cellsrenderer")){
						addObj = enableObj;
					}else{
						addObj = disableObj;				
					}
				}
			}else{
				addObj = enableObj;
			}
		}
		
		$.extend(obj, addObj);
	});
};

/***********************************************************************************************
* 함수명      : gfnSetGridClassNameWithEnableField(funtion)
* 설명        : gfnSetGridClassName 와는 반대로 수정가능한 필드를 제공. (수정불가필드가 많을 사용.) 
**********************************************************************************************
**/ 
var gfnSetGridClassNameWithEnableField = function(grdObj, columns, validateFunc, arrEnableField){
	var addObj = {},
		validateFunc = validateFunc || true, 
		arrEnableField = arrEnableField || [], 
	    enableObj = {
			cellclassname: function(row, column, value) {
				if(validateFunc.call(undefined, row, column)){
					return CelloGrid.editedCellRemark(grdObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, row), 'edit');
				}else{
					return CelloGrid.editedCellRemark(grdObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, row));  
				}
			}
		},
		disableObj = {
			cellclassname: function(row, column, value) {
				return CelloGrid.editedCellRemark(grdObj._dataset.status(AUI.DS_STATUS.STAT_ROWEDITTYPE, row));     
			}
		};
	
	$.each(columns, function(idx, obj){
		if(arrEnableField.indexOf(obj["datafield"]) > -1){ // cellsrenderer 이면서도, edit가 불가능한 것도 있기 때문에. 구리다..
			if(obj.hasOwnProperty("editable")){
				if(obj["editable"]){
					addObj = enableObj;
				}else{
					if(obj.hasOwnProperty("cellsrenderer")){
						addObj = enableObj;
					}else{
						addObj = disableObj;				
					}
				}
			}else{
				addObj = enableObj;
			}
		}else{
			addObj = disableObj;	
		}
		
		$.extend(obj, addObj);
	});
};

var gfnMessage = {
	/***********************************************************************************************
	* 함수명      : combineWord(funtion)
	* 설명        : 여러 단어를 조합하여, 사용할때, 공백값과 단어 연결.
	* 사용예      : gfnMessage.combineWord(["DEP","PORT"])
	**********************************************************************************************
	**/ 
	combineWord : function(arrWordId)
	{
		var resultStr = "";
		for(var i = 0 ; i < arrWordId.length ; i++)
		{
			if( i != 0)
			{
				resultStr = resultStr.concat(" ");
			}
			
			resultStr = resultStr.concat(Cello.getResource({termId: arrWordId[i]}));	
		}
		
		return resultStr;
		
	}, 
	getMetaId : function(metaId)
	{
		if( metaId == null || metaId == undefined || metaId == ""){
			throw "MetaId is Not Found.";
		}
		var arrMetaId = metaId.split("#");
		
		if(arrMetaId.length !== 2){
			throw "MetaId Format invalid.";
		}
		
		return metaId.split("#")[0];
	},
	getMetaIdx : function(metaId)
	{
		if( metaId == null || metaId == undefined || metaId == ""){
			throw "MetaId is Not Found.";
		}
		var arrMetaId = metaId.split("#");
		
		if(arrMetaId.length !== 2){
			throw "MetaId Format invalid.";
		}
		
		return metaId.split("#")[1];
	}
};

/**************************************************************
 * gfnRequestSplit : request splitter 관련 함수
 **************************************************************/
var gfnRequestSplit = {

	/**************************************************************
	 * disableRequestSplit : 화면 파라미터 requestSplitYn 'N' 세팅 여부 (임시로 사용을 막기 위함)
	 **************************************************************/
	disableRequestSplit : function() {
		
		var obj = Cello.getParam();
    	if ( ! $.isEmptyObject(obj) && obj.hasOwnProperty("requestSplitYn"))
		{
    		if ("N" == obj.requestSplitYn)
			{
    			return true;
			}
    		else
			{
    			return false;
			}
		}
    	else
		{
    		return false;
		}
	},
	/**************************************************************
	 * getRequestSplitCount : Request Split 관련 화면 파라미터 ajaxCount, blockCount 조회
	 **************************************************************/
	getRequestSplitCount : function(defaultSplitCntObj) {
		
		var ajaxCount	= 2,
			blockCount	= 2;
		if ( ! $.isEmptyObject(defaultSplitCntObj))
		{
			ajaxCount	= defaultSplitCntObj.hasOwnProperty("ajaxCount") ? defaultSplitCntObj.ajaxCount : ajaxCount;
			blockCount	= defaultSplitCntObj.hasOwnProperty("blockCount") ? defaultSplitCntObj.blockCount : blockCount;
		}
	
		var obj = Cello.getParam();
		if ( ! $.isEmptyObject(obj))
		{
			ajaxCount	= obj.hasOwnProperty("ajaxCount") ? obj.ajaxCount : ajaxCount;
			blockCount	= obj.hasOwnProperty("blockCount") ? obj.blockCount : blockCount;
		}
		
		return {
			 ajaxCount	: ajaxCount
			,blockCount : blockCount
		}
	},
	/***********************************************************************************
	 * getMsgAndErrorList 	: Request Splitter 사용으로 분리된 Response 메시지를 묶음 처리하여 전달 받음
	 * return example
	 * 		errorlist 	: [
	 * 						"[HBL No. : TBL190222D088] [MBL No. : TBL190222D088] Please check Customer, Shpr Biz Unit."
	 *                     ,"[HBL No. : TBL190222D089] [MBL No. : TBL190222D089] Please check Customer, Shpr Biz Unit."
	 *                     ,"[HBL No. : TBL190222D100] [MBL No. : TBL190222D100] Please check Customer, Shpr Biz Unit."
	 *                    ]
	 * 		message		: "2/5 BLs are Successfully released." 
	 ***********************************************************************************/
	getMsgAndErrorList : function (responseArr)
	{
		var errorlist  	= [],
			message		= "";
			
		var messageCnt 	= 0,
			messageTotalCnt = 0;
		
		if ($.isEmptyObject(responseArr))			
		{
			return {
				errorlist 	: errorlist,
				message		: message
			}
		}
		
		for (var key in responseArr)
		{
			var response = responseArr[key];
			if (response.errorcode > -1)
			{
				for (var errorKey in response.errorlist)
				{
					errorlist.push(response.errorlist[errorKey]);	
				}
				
				message 		= response.message[0];
				messageCnt 		+= Number(message.substring(0, message.indexOf("/")));
				messageTotalCnt += Number(message.substring(message.indexOf("/")+1, message.indexOf(" ")));
			}
			else
			{
				errorlist.push(response.errormsg);	
			}
		}

		if (messageTotalCnt != 0)
		{
			message = message.substring(message.indexOf(" "));
			message = messageCnt + "/" + messageTotalCnt + message;
		}
		else
		{
			message = messageCnt + " partially completed.";
		}

		return {
			errorlist 	: errorlist,
			message		: message
		};
	}
}

/***********************************************************************************************
* 함수명      : combineWord(funtion)
* 설명        : 여러 단어를 조합하여, 사용할때, 공백값과 단어 연결.
* 사용예      : gfnMessage.combineWord(["DEP","PORT"])
**********************************************************************************************
**/ 
var gfnLoading = {
	SELECTORS:{
		ID_ALERT: "fis_cello_alert",
		ID_CONFIRM: "fis_cello_confirm",
		ID_SCREEN: "fis_cello_screen",
		ID_LOADING: "fis_cello_loading"
	},
	_buildScreen: function(width, height){
        var divScreen = $("<div>");
        divScreen.attr("id", this.SELECTORS.ID_SCREEN).css(this.POPUP_SCREEN_STYLE);
            
        return divScreen;
    },
    POPUP_SCREEN_STYLE: {
        backgroundColor: "#cccccc",
        opacity: 0.4,
        zIndex: 8500,
        display: "none",
        position: "absolute",
        left: 0,
        top: 0,
        width: '100%',
        height: '100%'
    },
	LOADING_IMAGE_STYLE: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -26,
        marginRight: -26,
        zIndex: 8501
    },
	showLoading: function(){
        var screen 		= this._buildScreen(),
        	pscreen 	= this._buildScreen(), // parent widow에 append 하기 위한 객체 생성.
        	loadingImg 	= $("<img class='loading' src='/cello/web/images/common/loading-0.png'>")
				            .attr("id", this.SELECTORS.ID_LOADING)
				            .css(this.LOADING_IMAGE_STYLE);
        screen.show();
        pscreen.show();
        loadingImg.show();
        
        $(parent.document.body).append(pscreen);
        $(parent.document.body).append(loadingImg);
        
        $(document.body).append(screen);
    },
    /**
     * UI loading image 제거 
     */
    hideLoading: function(){
    	while( $(parent.document).find("#fis_cello_screen", "#fis_cello_loading").length > 0){
    		$('#fis_cello_screen', 	parent.document).remove();
            $('#fis_cello_loading', parent.document).remove();
    	}
    	while( $(document).find("#fis_cello_screen", "#fis_cello_loading").length > 0){
    		$('#fis_cello_screen', 	document).remove();
    	}
    	
//        $('#fis_cello_screen', 	parent.document).remove();
//        $('#fis_cello_loading', parent.document).remove();
//        $('#fis_cello_screen', 	parent.document).remove();
        
    }
};


var gfnLoadingAsync = {
		SELECTORS:{
			ID_ALERT: "fis_cello_alert",
			ID_CONFIRM: "fis_cello_confirm",
			ID_SCREEN: "fis_cello_screen",
			ID_LOADING: "fis_cello_loading"
		},
		_buildScreen: function(width, height){
	        var divScreen = $("<div>");
	        divScreen.attr("id", this.SELECTORS.ID_SCREEN).css(this.POPUP_SCREEN_STYLE);
	            
	        return divScreen;
	    },
	    POPUP_SCREEN_STYLE: {
	        backgroundColor: "#cccccc",
	        opacity: 0.4,
	        zIndex: 8500,
	        display: "none",
	        position: "absolute",
	        left: 0,
	        top: 0,
	        width: '100%',
	        height: '100%'
	    },
		LOADING_IMAGE_STYLE: {
	        position: 'absolute',
	        top: '50%',
	        left: '50%',
	        marginLeft: -26,
	        marginRight: -26,
	        zIndex: 8501
	    },
		showLoading: function(){
	        var screen 		= this._buildScreen(),
	        	pscreen 	= this._buildScreen(), // parent widow에 append 하기 위한 객체 생성.
	        	loadingImg 	= $("<img class='loading' src='/cello/web/images/common/loading-0.png'>")
					            .attr("id", this.SELECTORS.ID_LOADING)
					            .css(this.LOADING_IMAGE_STYLE);
	        screen.show();
	        pscreen.show();
	        loadingImg.show();
	        
	        //$(parent.document.body).append(pscreen);
	        //$(parent.document.body).append(loadingImg);
	        
	        $(document.body).append(screen);
	    },
	    /**
	     * UI loading image 제거 
	     */
	    hideLoading: function(){
	    	
	    	
//	    	$(parent.document).find("#fis_cello_screen", "#fis_cello_loading");
	    	
//	    	$('#fis_cello_screen', 	document).remove();
//	    	$('#fis_cello_loading', document).remove();
	    	while( $(document).find("#fis_cello_screen", "#fis_cello_loading").length > 0){
	    		$('#fis_cello_screen', 	document).remove();
	    		$('#fis_cello_loading', document).remove();
	    	}
	    }
	};





/***********************************************************************************************
* 함수명      : Date.format()
* 설명        : Date 객체에 format() 메소드를 프로토타입으로 선언
* 사용예      : new Date().format("yyyy년 MM월 dd일 a/p hh시 mm분 ss초")
* 				new Date().format("yyyy-MM-dd")		- 2015-04-27
* 				new Date().format("yyyy-MM-dd E")	- 2015-04-27 월요일
**********************************************************************************************/
Date.prototype.format = function(f) {
    if (!this.valueOf()) return " ";
 
    var weekName = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
    var d = this;
     
    return f.replace(/(yyyy|yy|MM|dd|E|hh|mm|ss|a\/p)/gi, function($1) {
        switch ($1) {
            case "yyyy": return d.getFullYear();
            case "yy": return (d.getFullYear() % 1000).zf(2);
            case "MM": return (d.getMonth() + 1).zf(2);
            case "dd": return d.getDate().zf(2);
            case "E": return weekName[d.getDay()];
            case "HH": return d.getHours().zf(2);
            case "hh": return ((h = d.getHours() % 12) ? h : 12).zf(2);
            case "mm": return d.getMinutes().zf(2);
            case "ss": return d.getSeconds().zf(2);
            case "a/p": return d.getHours() < 12 ? "오전" : "오후";
            default: return $1;
        }
    });
};

String.prototype.string = function(len){var s = '', i = 0; while (i++ < len) { s += this; } return s;};
String.prototype.zf = function(len){return "0".string(len - this.length) + this;};
Number.prototype.zf = function(len){return this.toString().zf(len);};


/***********************************************************************************************
* 함수명      : gfnEmailPopup.emailSendPopup()
* 설명        : 이메일 팝업 생성
* 사용예      : emailSendPopup("", subject, recpList, content, callback, atchFileGrpNo,  "sender@samsung.com");
**********************************************************************************************/
var gfnEmailPopup = {
		
		/**
		 * 이메일 발송 팝업(ADM 이메일 팝업에서 Customizing) 
		 * @param notiRecpSeqNo {String}  	//통보수신자 일련번호 //optional
		 * @param subject {String} 			//메일제목
		 * @param recpList {jsonArray} 		//수신인리스트
		 * @param content {String} 			//본문내용
		 * @param destroy {String} 			//콜백
		 * @param atchFileGrpNo {String} 	//첨부파일그룹번호
		 * @param sndrEmailAddr {String} 	//발신인 메일주소
		 */
        emailSendPopup : function(notiRecpSeqNo, subject, recpList, content, destroy, atchFileGrpNo, sndrEmailAddr, extnlEmailSndYn, editable){
        
        	function _compareType(object, type){
				return Object.prototype.toString.call(object) === "[object " + type + "]";
			}
        	
        	//소멸함수가 없으면 			
			if(arguments[4] === undefined || !_compareType(arguments[4], "Function")){
				destroy = function(){};
			}
			
			var obj = {
				notiRecpSeqNo 	: notiRecpSeqNo,
				argsSubject 	: subject,
				argsRecpList 	: recpList,
				argsContent 	: content,
                argsAtchFileGrpNo : atchFileGrpNo,
                argsSndrEmailAddr : sndrEmailAddr,
                extnlEmailSndYn   : extnlEmailSndYn,
                editable : editable
			};

			var popupName = 'emailSendPopup';
			if(!CELLO_POPUP.hasPopup(popupName)){
				var pop = CELLO_POPUP.createPopup({
					name: popupName,
					url: '/cello/fis/html/fis/comn/pop/FisEmailSendPopup.html',
					title: 'Email Send',
					popupArgs: obj,
					width: 1000,
					height: 800,

					closeCallback: function(result){
						if(result!=null&&result!=""){
						}
					},
					destroyCallback: destroy
				});
			}else{
				var pop = CELLO_POPUP.getPopup(popupName);
			}
			pop.show();
		}
};
/***********************************************************************************************
 * 함수명      : gfnSmsPopup.smsSendPopup()
 * 설명        : 문자 팝업 생성
 * 사용예      : gfnSmsPopup.smsSendPopup('0264841234', null, null, SMS_FUNC.smsCallback)
 **********************************************************************************************/
var gfnSmsPopup = {
		
	/**
	 * 문자 발송 팝업 
	 * @param sender {String}  			//발신자 (0264841234 만 허용)
	 * @param recpList {jsonArray} 		//수신인리스트
	 * @param content {String} 			//본문내용(미정)
	 * @param destroy {String} 			//콜백
	 */
	smsSendPopup : function(sender, recpList, content, destroy){
		
		function _compareType(object, type){
			return Object.prototype.toString.call(object) === "[object " + type + "]";
		}
		
		//소멸함수가 없으면 			
		if(arguments[3] === undefined || !_compareType(arguments[3], "Function")){
			destroy = function(){};
		}
		
		var obj = {
				argsSender 		: sender,
				argsRecpList 	: recpList,
				argsContent 	: content
		};
		
		var popupName = 'smsSendPopup';
		if(!CELLO_POPUP.hasPopup(popupName)){
			var pop = CELLO_POPUP.createPopup({
				name: popupName,
				url: '/cello/fis/html/fis/comn/pop/FisSmsSendPopup.html',
				title: 'SMS Send',
				popupArgs: obj,
				width: 600,
				height: 500,
				
				closeCallback: function(result){
					if(result!=null&&result!=""){
					}
				},
				destroyCallback: destroy
				
			});
		}else{
			var pop = CELLO_POPUP.getPopup(popupName);
		}
		pop.show();
	}
};

var gfnFile = {
	// basicKeyNm, basicKeyVal, docCtgryCd에 따라 최신 docId를 구해 와 file을 다운로드 한다 
	 callDownload : function(basicKeyNm, basicKeyVal, docCtgryCd){
		 $.requestTransaction({
 			url: "/cello/fis/integration/json/FIS_DAM_01_006",
 			data:{
 				basicKeyNm : basicKeyNm,
 				basicKeyVal : basicKeyVal, 
 				docCtgryCd : docCtgryCd
 			},
 			success: function(response){
 				if (response.errorcode > -1) {
 					if(response.selectOneDocId != ""){
 						FILE_DOWNLOAD.callDownload(response.selectOneDocId);
 					}else{
 						CelloMessage.alert("Error", "File does not exist.", "warning");
 					}
 				} else {
 					CelloMessage.alert("Error", response.errormsg, "warning");
 				}
 			}
 		});
	 }	
};

/*
 * Grid 상에서 사용하는 On Grid 팝업
 * 간단한 내용 처리
 */
var gfnFisOnGridPopup = {
	
	_gridPopupDivId : "div_fis_on_grid_popup",
	
	_selGridPopupDivId : "#div_fis_on_grid_popup",
	
	_width : null,
	
	_height : null,
	
	_createDiv : function(){
		
		if($(gfnFisOnGridPopup._selGridPopupDivId).length == 0){			
			var divHtml = "<div id='" + gfnFisOnGridPopup._gridPopupDivId + "'></div>";
			$("body").append(divHtml);
			
			gfnFisOnGridPopup._setJqxMenu();
		}
	},
	
	_setJqxMenu : function(){
		
		var dfWidth  = 200;
		var dfHeight = 58;
		
		if(gfnFisOnGridPopup._width == null){
			gfnFisOnGridPopup._width = dfWidth;
		}
		
		if(gfnFisOnGridPopup._height == null){
			gfnFisOnGridPopup._height = dfHeight;
		}
		$(gfnFisOnGridPopup._selGridPopupDivId).jqxMenu({ width: gfnFisOnGridPopup._width, height: gfnFisOnGridPopup._height, autoOpenPopup: false, mode: 'popup'});
	},
	
	_inputContext : function(htmlSrc){
		$(gfnFisOnGridPopup._selGridPopupDivId).empty();
		$(gfnFisOnGridPopup._selGridPopupDivId).append(htmlSrc);
	},
	
	_convertContents : function(conData){
		// TO-DO
		var contents ="";
		if(conData.contentsType == "custom")
		{	
			contents = conData.customerData;
		}
		else if(conData.contentsType == "str")
		{	
			contents = "<ul><li>"+conData.stringValue+"</li><ul>";
		}
		else if(conData.contentsType == "arr")
		{	   
			var datafieldsArr = [];
			var dataArr = [];
			for (var i = 0; i < conData.columnInfo.length; i++) {
				datafieldsArr.push(conData.columnInfo[i]);
			}
			for (var i = 0; i < conData.dataList.length; i++) {
				dataArr.push(conData.dataList[i]);
			}
			var $table = "<table><thred><tr>";
			var $tbody = "<tbody>";
			var $tr = "<tr>";
			var $th ="";
			var $td ="";
			for(var i=0; i<datafieldsArr.length; i++){             
				var col = datafieldsArr[i].metaID;
				var metaNm 	= Cello.getResource({termId : col,index:1});
				var colNm = "";
				colNm = "<th><center>"+metaNm+"&nbsp;&nbsp;"+"</center></th>";  
				$th = $th + colNm+"&nbsp;";

            }
			$table = $table+$th+"</thred>"+$tbody;
			for(var i=0; i<dataArr.length; i++)
			{	
				$td= $td+$tr;
				for(var j=0; j<datafieldsArr.length; j++)
				{
					var col = datafieldsArr[j].colID;
					var data = dataArr[i][col];
					var dataIn = "";
					dataIn = "<td><center>"+data+"</center></td>";
					$td =$td+dataIn;	
				}
				$td = $td+"</tr>";
            }
			
			$table=$table+$td+"</tbody></table>";

			contents =$table;

		}
     	
		return contents;
	},


	open : function(xPoint, yPoint, width, height, contents){

		gfnFisOnGridPopup._width = width;
		gfnFisOnGridPopup._height = height;
		
		gfnFisOnGridPopup._createDiv();
		
		var htmlSrc = gfnFisOnGridPopup._convertContents(contents);
		gfnFisOnGridPopup._inputContext(htmlSrc);
		
		$(this._selGridPopupDivId).jqxMenu('open', xPoint, yPoint);
	}
	
	
	
};


function gfnMakeMDMCodeAjaxSetting(async, mode, modeSysCd, modeCdTcd, modeLssId, modePrntCdTcd, modePrntCd){

	var mUrl = null;
	var mData = null;
	if(mode == 1){
		mUrl = '/cello/fis/integration/json/MDM_COMM_01_001';
		mData = {
					sysCd: modeSysCd,
					cdTcd : modeCdTcd,
					langCd : window.CelloSession.getLangCd(),
					lssId : modeLssId
			    };
	}else if(mode == 2){ 
		mUrl = '/cello/fis/integration/json/MDM_COMM_01_002';
		mData = {
					sysCd : modeSysCd,
				   cdTcds : modeCdTcd,
				   langCd : window.CelloSession.getLangCd(),
					lssId : modeLssId
			    };
	}else if(mode == 3){ 
		mUrl = '/cello/fis/integration/json/MDM_COMM_01_003';
		mData = {
					sysCd: modeSysCd,
					cdTcd : modeCdTcd, //조회공통코드 TCD
					langCd : window.CelloSession.getLangCd(),
					lssId : modeLssId,
					prntCdTcd : modePrntCdTcd,
					prntCd : modePrntCd
				
				};
	}
	
	var ajaxSetting = {
	    	url: mUrl,
	    	type: 'post', 
			contentType: "application/json; charset=UTF-8",
		    data: JSON.stringify(mData),
	        dataType : 'json',
		    async: async,	 
		}; 
	return ajaxSetting;
}

function gfnGetCmbValue(cmbID){
	var value = $(cmbID).val();

	var data = new Array();

	if($(cmbID).jqxDropDownList('checkboxes')){ //checkbox일 경우		
		var items = $(cmbID).jqxDropDownList('getCheckedItems');

		if(items != null && items !== undefined) {
			for(var i = 0; i < items.length; i++) {
				data.push(items[i].value);
			}
		}

		if(data.length == 0) {			
			var items = $(cmbID).jqxDropDownList('getItems');

			if(items != null && items !== undefined) {
				for(var i = 0; i < items.length; i++){
					data.push(items[i].value);
				}
			}
		}
		return data;
	} 
	
	 
	if(value == null || value == '' || value.length == 0){ // index 0 이 null일 경우
		var items = $(cmbID).jqxDropDownList('getItems');
		
		if(typeof items == 'undefined' || items.length == 0){
			return null;
		}
		
		if(items.length == 1 && items[0].value.trim().length == 0){
			return null;
		}

		for(var i = 0; i < items.length; i++){
			if(items[i].value == null || items[i].value == '' || items[i].value.length == 0){
				continue;
			}else{
				data.push(items[i].value);
			}
		}
		return data;
	}else{
		data.push(value);
		return data;
	}	
}

var gfnFisSearchConditionManager = {

		/**
		 * CelloComponent.searchConditionManager
		 * customGetSetter Multi Dropdown용
		 * { id : ENV.ID_CMB_ORDER_PRCSS_SCD, getSetter : gfnFisSearchConditionManager.multiDropdownGetSetter }
		 */
		multiDropdownGetSetter : {
			get : function(id){
				var items		= $("#"+id).jqxDropDownList('getCheckedItems'),
					valueArr	= [];
				
				$.each(items, function (key, value) {
					valueArr.push(value.value);
				});

				return valueArr.toString();
			},
			set : function(id, val){
				var valueArr = val.split(",");
				for (var i = 0; i < valueArr.length; i++) {
					$("#"+id).jqxDropDownList('checkItem', valueArr[i]);	
				}
			}
		}
	};

var gfnFisWeekUtil = {
		
	/**
	 *  올해의 첫번째 주차를 구한다.
	 */
	gfnFisWeeksInYear : function(year) {
		var month = 11, day = 31, week;
		// Find week that 31 Dec is in. If is first week, reduce date until
		// get previous week.
		do {
			d = new Date(year, month, day--);
			week = gfnFisWeekUtil.gfnFisWeekNumber(d);
		} while (week == 1);
		return week;
	},	
	
	/**
	 * 특정 날짜의 주차를 구한다.
	 */
	gfnFisWeekNumber : function(d) {
	    // Copy date so don't modify original
		if(d == null || d==undefined){
			d = new Date(+d);
		}
	    d.setHours(0,0,0);
	    // Set to nearest Thursday: current date + 4 - current day number
	    // Make Sunday's day number 7
	    d.setDate(d.getDate() + 4 - (d.getDay()||7));
	    // Get first day of year
	    var yearStart = new Date(d.getFullYear(),0,1);
	    // Calculate full weeks to nearest Thursday
	    var weekNo = Math.ceil(( ( (d - yearStart) / 86400000) + 1)/7);
	    // Return array of year and week numberf
	    return weekNo;
	}
	
};

