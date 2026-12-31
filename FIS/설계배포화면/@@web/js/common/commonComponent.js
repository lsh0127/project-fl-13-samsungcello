/*
 * created on 2014/04/28
 * commonComponent.js
 * Cello 5.0 Common Component
 */

/*
 * JqWidgets Input Extension
 * Multi Input
 * @author sun.yang
 */

(function(window) {
    /**
     @namespace
     @name CelloComponent
     @desc cello 공통컴포넌트
     */
    var _Cello_Component = {

        /**
         @function
         @memberof CelloComponent
         @desc 멀티라인 입력 input box 생성
         @example
         $(ENV.ID_BTN_MSG_NO).on('click', CelloComponent.openMultiInputWindow);
         */
        openMultiInputWindow : function(e) {
            var sepRegExp = /\s*[,;]{1,}\s*|\s{2,}|[\r\n]+/g;
            var data = e.data || {};
            var maxElemLength = data.maxElemLength || -1;
            var maxStrLength = data.maxLength || -1;
            var maxRows = data.maxRows; 
            var $btn = $(this), $ipt = $btn.siblings("input[type='text']");
            if ($("#multiInput" + $ipt.attr("id")).length > 0) {
                $("#multiInput" + $ipt.attr("id")).jqxWindow("destroy");
            }
            var $windowDiv = $("<div/>").attr("id", "multiInput" + $ipt.attr("id")).append($("<div/>").css({
                "background-color" : "#dcdcdc",
                "fontWeight" : "bold"
            }));
            var basePosition = {};
            if(data.top && data.left){
                basePosition.x =  data.left;
                basePosition.y =  data.top;
            }else{
                basePosition.x =  $btn.offset().left + $btn.width();
                basePosition.y =  $btn.offset().top;
            }
            var $textarea = $("<textarea style='width:calc(100% - 20px); height:calc(100% - 45px); resize:none; margin-bottom:10px;'/>");
            
            var applyData = function() {
                var newVal = $content.find("textarea").val().trim().replace(sepRegExp, ',').replace(/,\s*$/, "");
                if (newVal != $ipt.val()) {
                    var evt = $.Event("change");
                    evt.args = {
                        oldValue : $ipt.val(),
                        newValue : newVal
                    };
                    $ipt.val(newVal);
                    $ipt.trigger(evt);
                }
                $windowDiv.jqxWindow("destroy");
                $ipt.focus();
            };
            
            $textarea.on("keyup", function(e) {
                e.stopPropagation();
                if (e.altKey && e.key == "5"){
                  applyData();
                  return;
                }
                
                
                var val = $(this).val();
                if (maxStrLength > 0 && val.length > maxStrLength) {
                    val = val.substr(0, maxStrLength);
                    $(this).val(val);
                }
                var valArr = val.split(sepRegExp);
                if (valArr != null && valArr.length > 0 && maxElemLength > 0) {
                    var valLength = valArr.length;
                    if (valLength > maxElemLength) {
                        var maxStr = "";
                        var sepArr = val.match(sepRegExp);
                        for (var i = 0; i < maxElemLength; i++) {
                            maxStr += valArr[i];
                            if (i < maxElemLength - 1) {
                                maxStr += sepArr[i];
                            }
                        }
                        $(this).val(maxStr);
                    }
                }
            });            
            $textarea.on("mouseup mousedown keydown", function(e){
                  e.stopPropagation();                
            });
            
            var $button = $("<input type='button' value='Apply' id='btn_multiinput_apply' style='margin:10 auto;'/>").jqxButton({
                height : '20px',
                width : '50px'
            });
            
            var $removebutton = $("<input type='button' value='Remove' id='btn_multiinput_remove' style='margin:10 auto;' class='btn_ml5'/>").jqxButton({
                height : '20px',
                width : '65px'
            });            
                        
            var $content = $("<div/>").css("text-align", "center").append($textarea).append($button).append($removebutton);
            $windowDiv.append($content);

            var coordinatePosition = function() {
                var bottom = basePosition.y + $windowDiv.jqxWindow("height");
                var right = basePosition.x + $btn.width() + $windowDiv.jqxWindow("width");
                if (bottom > $(document.body).height() && right > $(document.body).width()) {
                    $windowDiv.jqxWindow("move", basePosition.x + $btn.width() - $windowDiv.jqxWindow("width"), basePosition.y - $windowDiv.jqxWindow("height") + $btn.height());
                } else if (bottom > $(document.body).height()) {
                    $windowDiv.jqxWindow("move", basePosition.x + $btn.width(), basePosition.y - $windowDiv.jqxWindow("height") + $btn.height());
                } else if (right > $(document.body).width()) {
                    $windowDiv.jqxWindow("move", basePosition.x - $windowDiv.jqxWindow("width"), basePosition.y + $btn.height());
                }
            };

            $windowDiv.jqxWindow({
                title : "Multi Input",
                minHeight : 100,
                minWidth : 150,
                height : 200,
                width : 300,
                resizable : true,
                draggable : true,
                position : basePosition,
                initContent : function() {
                    coordinatePosition();

                    if ($.type($ipt.val()) === "string") {
                        $content.find("textarea").focus().val($ipt.val().replace(sepRegExp, '\n'));
                    }
                    $windowDiv.on('open', function() {
                        coordinatePosition();
                        if ($.type($ipt.val()) === "string") {
                            $content.find("textarea").focus().val($ipt.val().replace(sepRegExp, '\n'));
                        }
                    });
                    $windowDiv.on('closed', function() {

                        var closeAnimationDuration = $windowDiv.jqxWindow('closeAnimationDuration');
                        setTimeout(function() {
                            $windowDiv.jqxWindow("move", basePosition.x + $btn.width(), basePosition.y);
                        }, closeAnimationDuration);
                    });
                    $content.on("keyup", function(){
                      e.stopPropagation();
                      if (e.altKey && e.key == "5"){
                        applyData();
                      }
                    });
                    $content.find("input[id='btn_multiinput_apply']").on("click", applyData);
                    $content.find("input[id='btn_multiinput_remove']").on("click", function() {
                        $ipt.val('');
                        $windowDiv.jqxWindow("destroy");
                        $ipt.focus();
                    });
                    
                    CelloUtil.bindHotKey(5, applyData);
                }
            });
        },

        WEEK_CALENDAR : {
            CALENDAR_WIDTH : 250,
            CALENDAR_HEIGHT : 250,
            DURATION_SLIDE : 300,
            CSS_CLASS_WEEK_ROW_HOVER : "jqx-fill-state-hover",
            CSS_CLASS_WEEK_ROW_SELECTED : "jqx-calendar-cell-selected",
            PREFIX_CALENDER_ID : "WeekCalendar",
            PREFIX_CALENDER_ROW_HEADER_VIEW : "calendarRowHeaderView",
            PREFIX_CELL_TABLE_VIEW : "cellTableView",

            openWeekCalendar : function($btn, $ipt) {
                var me = _Cello_Component.WEEK_CALENDAR;
                var id = me.PREFIX_CALENDER_ID + $ipt.attr("id");

                var weekVal = $ipt.val();
                if (!/^[0-9]{6,6}$/.test(weekVal)) {
                    $ipt.val("");
                }
                if ($("#" + id).length > 0) {
                    var calDate = $("#" + id).jqxCalendar("getDate");
                    me._destroyCalendar(id);
                } else {
                	me._createCalendar(id, $btn, $ipt, calDate);
                }
            },

            _createCalendar : function(id, $btn, $ipt, calDate) {
                var me = this;
                var position = me._coordinatePosition(id, $btn);

                var $calendarContainer = $("<div/>").css({
                    width : me.CALENDAR_WIDTH + 50,
                    height : me.CALENDAR_HEIGHT + 50,
                    position : "absolute",
                    left : position.left,
                    top : position.top,
                    opacity : 0.0,
                    zIndex : 99999 //얼마만큼 해야하지
                    //display: "none" //display none 내부에서 calendar가 호출될시 에러 발생(버그로 추정)
                });

                var $calendarEventPreventer = $("<div/>").css({
                    width : me.CALENDAR_WIDTH + 50,
                    height : me.CALENDAR_HEIGHT + 50,
                    position : "absolute",
                    left : position.left,
                    top : position.top,
                    opacity : 0.0,
                    zIndex : 100000 //얼마만큼 해야하지
                });

                var $calendar = $("<div/>").attr("id", id);
                $(document.body).append($calendarContainer);
                $(document.body).append($calendarEventPreventer);
                $calendarContainer.append($calendar);
                $calendar.jqxCalendar({
                    width : me.CALENDAR_WIDTH,
                    height : me.CALENDAR_HEIGHT,
                    showWeekNumbers : true,
                    enableHover : false,
                    //dayOfNewWeek : 6,
                    firstDayOfWeek : 1,
                    enableAutoNavigation : false
                });
                if (calDate != null && calDate != undefined) {
                    $calendar.jqxCalendar('setDate', calDate);

                }
                $calendarContainer.hide();
                $calendarContainer.css("opacity", 1.0);
                //이상 2줄 + $calendarContainer css의 opacity 0 은 display none 내부에서 calendar가 호출될시 에러 발생(버그로 추정)우회를 위함.

                me._selectWeek(id, $ipt.val());
                $calendarContainer.slideDown(me.DURATION_SLIDE, function() {
                    me._init(id);
                    me._bindCloseEvent(id);
                    me._selectWeek(id, $ipt.val());
                    $calendarEventPreventer.remove();
                });

                //handler
                $calendar.on("backButtonClick", function() {
                    me._removeWeekSelection(id);
                });
                $calendar.on("nextButtonClick", function() {
                    me._removeWeekSelection(id);
                });
                $calendar.on("viewChange", function() {
                    me._removeWeekSelection(id);
                });
                $calendar.on("change", function(e) {
                    var jsDate = e.args.date;
                    if ($calendar.find(".jqx-calendar-cell-month").length > 0) {//if month view
                        var $tr = $("#" + me.PREFIX_CELL_TABLE_VIEW + id + " tbody tr").has("td." + me.CSS_CLASS_WEEK_ROW_SELECTED);
                        $tr.find("td").addClass(me.CSS_CLASS_WEEK_ROW_SELECTED);

                        var idx = $("#" + me.PREFIX_CELL_TABLE_VIEW + id + " tbody tr").index($tr);
                        var $weekTableRow = $("#" + me.PREFIX_CALENDER_ROW_HEADER_VIEW + id).find("tr .jqx-reset").eq(idx);
                        $weekTableRow.addClass(me.CSS_CLASS_WEEK_ROW_SELECTED).attr("style", "background-color: #8dc22c !important");
                        $weekTableRow.find("div").addClass(me.CSS_CLASS_WEEK_ROW_SELECTED);

                        var weekNumber = $weekTableRow.text();
                        if ($ipt.val() != weekNumber) {
                            var event = jQuery.Event("change");
                            event.args = {
                                oldValue : $ipt.val(),
                                newValue : weekNumber
                            };
                            $ipt.val(weekNumber);
                            $ipt.trigger(event);
                        }

                        me._close(id);
                        $ipt.focus();
                        e.preventDefault();
                        e.stopPropagation();
                        return false;
                    }
                });
            },

            _destroyCalendar : function(id) {
                var $calendar = $("#" + id);
                var $calendarContainer = $calendar.parent();
                $calendar.jqxCalendar("destroy");
                $calendarContainer.remove();
            },

            _coordinatePosition : function(id, $btn) {
                var me = _Cello_Component.WEEK_CALENDAR;
                var top = $btn.offset().top + $btn.height();
                var left = $btn.offset().left + $btn.width();
                var bottom = top + me.CALENDAR_HEIGHT;
                var right = left + me.CALENDAR_WIDTH;
                if (bottom > $(document.body).height() && right > $(document.body).width()) {

                    top -= me.CALENDAR_HEIGHT;
                    left -= me.CALENDAR_WIDTH;

                } else if (bottom > $(document.body).height()) {

                    top -= me.CALENDAR_HEIGHT;
                } else if (right > $(document.body).width()) {

                    left -= me.CALENDAR_WIDTH;
                }

                return {
                    top : top,
                    left : left
                };
            },

            _selectWeek : function(id, value) {
                var me = this;
                var tr = $("#" + id).find("td.jqx-calendar-cell-today.jqx-calendar-cell-month").parent();
                $("#" + id).find("td.jqx-calendar-cell-today.jqx-calendar-cell-month").removeClass("jqx-calendar-cell-today").removeClass("jqx-calendar-cell-selected").removeClass("jqx-fill-state-pressed").attr("aria-selected", false);

                var $tr = $("#" + me.PREFIX_CELL_TABLE_VIEW + id + " tbody tr").has("td." + me.CSS_CLASS_WEEK_ROW_SELECTED);
                $tr.find("td").addClass(me.CSS_CLASS_WEEK_ROW_SELECTED);
                var idx = $("#" + me.PREFIX_CELL_TABLE_VIEW + id + " tbody tr").index($tr);
                if (idx > -1) {
                    var $weekTableRow = $("#" + me.PREFIX_CALENDER_ROW_HEADER_VIEW + id).find("tr td.jqx-reset").eq(idx);
                    $weekTableRow.addClass(me.CSS_CLASS_WEEK_ROW_SELECTED).attr("style", "background-color: #8dc22c !important");
                    $weekTableRow.find("div").addClass(me.CSS_CLASS_WEEK_ROW_SELECTED);
                }

            },

            _init : function(id) {
                var me = this;
                $("#" + me.PREFIX_CALENDER_ROW_HEADER_VIEW + id).find("tr .jqx-reset").each(function(idx, val) {
                    var $weekTableRow = $(this);
                    var rowOffset = $weekTableRow.position();
                    var $selectionDiv = $("<div/>").css({
                        width : me.CALENDAR_WIDTH,
                        height : $weekTableRow.height() + 4,
                        position : "absolute",
                        left : rowOffset.left,
                        top : rowOffset.top - 2,
                        opacity : 0.0
                    });
                    $selectionDiv.hover(function(e) {//in
                        if ($("#" + id).find(".jqx-calendar-cell-month").length < 1) {
                            $selectionDiv.hide();
                            $(document.elementFromPoint(e.clientX, e.clientY)).hover();
                            $selectionDiv.show();
                        } else {
                            $weekTableRow.addClass(me.CSS_CLASS_WEEK_ROW_HOVER);
                            $("#" + me.PREFIX_CELL_TABLE_VIEW + id + " tbody tr").eq(idx).find("td").addClass(me.CSS_CLASS_WEEK_ROW_HOVER);
                            $selectionDiv.css("cursor", "pointer");
                        }
                    }, function(e) {//out
                        if ($("#" + id).find(".jqx-calendar-cell-month").length < 1) {
                            $selectionDiv.hide();
                            $(document.elementFromPoint(e.clientX, e.clientY)).hover();
                            $selectionDiv.show();
                        } else {
                            $weekTableRow.removeClass(me.CSS_CLASS_WEEK_ROW_HOVER);
                            $("#" + me.PREFIX_CELL_TABLE_VIEW + id + " tbody tr").eq(idx).find("td").removeClass(me.CSS_CLASS_WEEK_ROW_HOVER);
                        }
                    });
                    $selectionDiv.on("mousedown", function(e) {
                        if ($("#" + id).find(".jqx-calendar-cell-month").length < 1) {//forward mousedown event to lower layer
                            $selectionDiv.hide();
                            $(document.elementFromPoint(e.clientX, e.clientY)).mousedown();
                            $selectionDiv.show();
                        } else {
                            var weekNumber = $weekTableRow.text();
                            var $ipt = $("#" + id.replace(me.PREFIX_CALENDER_ID, ""));
                            var $td = $("#" + me.PREFIX_CELL_TABLE_VIEW + id + " tbody tr").eq(idx).find("td");
                            var $tdInternalValue = $td.not(".jqx-calendar-cell-othermonth");

                            if ($tdInternalValue.length < 1) {
                                $tdInternalValue = $td;
                            }
                            if ($tdInternalValue.eq(0).hasClass(me.CSS_CLASS_WEEK_ROW_SELECTED)) {
                                me._close(id);
                            } else {
                                $("#" + id).find("." + me.CSS_CLASS_WEEK_ROW_SELECTED).removeClass(me.CSS_CLASS_WEEK_ROW_SELECTED).attr("style", "");
                                $tdInternalValue.eq(0).mousedown();
                            }

                        }
                    });

                    $("#" + id).append($selectionDiv);
                });
            },
            _removeWeekSelection : function(id) {
                var me = this;
                $("#" + id).find("td.jqx-calendar-cell-today.jqx-calendar-cell-month").removeClass("jqx-calendar-cell-today").removeClass("jqx-calendar-cell-selected").removeClass("jqx-fill-state-pressed").attr("aria-selected", false);
                $("#" + id).find(".jqx-calendar-cell-month." + me.CSS_CLASS_WEEK_ROW_SELECTED).removeClass(me.CSS_CLASS_WEEK_ROW_SELECTED).attr("style", "");
                $("#" + me.PREFIX_CALENDER_ROW_HEADER_VIEW + id).find("." + me.CSS_CLASS_WEEK_ROW_SELECTED).removeClass(me.CSS_CLASS_WEEK_ROW_SELECTED).attr("style", "");
            },

            _close : function(id, callback) {
                var me = this;
                $("#" + id).parent().slideUp(me.DURATION_SLIDE, callback);
                me._unbindCloseEvent(id);
            },
            _bindCloseEvent : function(id) {
                var me = this;
                $(document).on("click." + id, function(e) {
                    if ($(e.target).parents("#" + id).size() == 0) {
                        me._close(id);
                    }
                });
            },
            _unbindCloseEvent : function(id) {
                var me = this;
                $(document).off("click." + id);
            }
        },

        /**
         @function
         @memberof CelloComponent
         @desc 버튼에서 onclick으로 달릴때 사용
         @example  $("#weekinput").jqxInput({
         width : "110px",
         height : "15px"
         });
         $("#weekinputbtn").click(CelloComponent.openWeekCalendar); //달력 아이콘 버튼의 click이벤트에 openWeekCalendar를 적용
         */
        openWeekCalendar : function() {
            var openerBtn = this;
            var $btn = $(openerBtn), $ipt = $btn.siblings("input[type='text']");
            _Cello_Component.WEEK_CALENDAR.openWeekCalendar($btn, $ipt);
        }
    };
    
    
    /**
     * @namespace
     * @name CelloComponent.searchConditionManager 
     * @author : 이민재
     * @version : 1.0
     * @desc 검색조건 저장 및 재사용 API
     * Exaple code는 AdmSearchConditionSaveAndLoadExample.js, .html 참조
     * @example
     *   CelloComponent.searchConditionManager({buttonAreaPlaceHolderId : 'searchConditionSavePlaceHolder'});
     */
    _Cello_Component.searchConditionManager = function(options){
    	
    	var op = $.extend({targetComponents:[],customGetSetter:[]}, options);
    	var $savePopup, $loadPopup, $screen;
    	var zIndexes = {save:1000, load:1000, screen:999};
    	
    	var URL = {
    		SAVE : "/cello/adm/integration/json/ADM_PSN_02_012",
    		LOAD : "/cello/adm/integration/json/ADM_PSN_02_011",
    		LOADLIST : '/cello/adm/integration/json/ADM_PSN_02_013',
    		DELETE : "/cello/adm/integration/json/ADM_PSN_02_006",
    	};
    	
    	function init(){
    		showButtonArea();
    	};
    	
    	function showScreen(flag){
    		if(!$screen){
    			$screen = $("<div>");

    			$screen.attr("name", "searchConditionPopupScreen");
    			$screen.css({
    	            backgroundColor : "#cccccc",
    	            opacity : 0.4,
    	            zIndex : zIndexes.screen,
    	            display : "none",
    	            position : "absolute",
    	            left : 0,
    	            top : 0,
    	            width : '100%',
    	            height : '100%'
    	        });
    	        
    	        $(document.body).append($screen);
    		}
    		if(flag){
    			$screen.show();
    		} else {
    			$screen.hide();
    		}
    	}
    	
    	/**
	   	 @function
	   	 @memberof CelloComponent.searchConditionManager
	   	 @desc 검색조건 저장 팝업 호출
	   	 */
    	function showSavePopup(){
    		
    		if($loadPopup){
    			$loadPopup.jqxWindow('close');
    		}
    		
    		if(!$savePopup){
    			var title = [Cello.getResource({termId:"SRCH", alt : "Search"}),
    						Cello.getResource({termId:"COND", alt : "Condition"}),
    						Cello.getResource({termId:"SAVE", alt : "Save"})].join(' ');
  
    			var parameter = {width:300, zIndex : zIndexes.save, title: title, theme : 'personalize'};
    			$savePopup = savePopupRenderer();   
    			$savePopup.jqxWindow(parameter);
    			$savePopup.on('close', function(){
    				showScreen(false);
    				
    			});
    		}
    		$savePopup.find('#scNameInput').val('');
    		$savePopup.find('#scNameInput').focus();
    		$savePopup.jqxWindow('open');
    		showScreen(true);
    	}
    	
    	/**
	   	 @function
	   	 @memberof CelloComponent.searchConditionManager
	   	 @desc 검색조건 불러오기 팝업 호출
	   	 */
    	function showLoadPopup(){
    		if($savePopup){
    			$savePopup.jqxWindow('close');
    		}
    		
    		if($loadPopup){
    			$loadPopup.jqxWindow('close');
    			$loadPopup.jqxWindow('destroy');
    		}
    		var scList = loadValuesListFromServer();
    		$loadPopup = loadPopupRenderer(scList);  
    		var title = [Cello.getResource({termId:"SRCH", alt : "Search"}),
 						Cello.getResource({termId:"COND", alt : "Condition"}),
						Cello.getResource({termId:"LOAD", alt : "Load"})].join(' ');

    		$loadPopup.jqxWindow({width:400, maxHeight : 400, zIndex : zIndexes.load, title: title, theme : 'personalize'})
    				  .on('close', function(){
								showScreen(false);
							});
    		$loadPopup.jqxWindow('open');
    		showScreen(true);
    	}
    	
    	/**
	   	 @function
	   	 @memberof CelloComponent.searchConditionManager
	   	 @desc 팝업 호출 버튼 표시하기. options에 지정된 buttonAreaPlaceHolderId에 팝업호출 버튼을 표시하여준다.
	   	 */
    	function showButtonArea(){
    		if(!op.buttonAreaPlaceHolderId)
    			return;
    		var $ph = $("#"+op.buttonAreaPlaceHolderId);
    		$ph.html('');
    		var $saveBtn = $("<span>").addClass('toppsnsave');
    		var $loadBtn  = $("<span>").addClass('toppsnload');

    		
    		$saveBtn.click(showSavePopup);
    		$loadBtn.click(showLoadPopup);
    		
    		$ph.append($saveBtn).append($loadBtn);
    	}
    	
    	function savePopupRenderer(){
    		var $bodyWrap = $("<div>");
    		var $body = $("<div>");
    		var $inputArea = $('<div>').addClass('contentAreaRow')  ;
  
    		var $input = $('<input>').attr('id', 'scNameInput').jqxInput({
																			width : '85%', 
																			height : '21px',
																			minLength : 0,
																			maxLength : 50,
																			placeHolder : Cello.getResource({termId:"TITLE",alt:'Title.'}),
																		});
    		
    		
    		
    		var $buttonArea = $('<div>').addClass('btngrid_right');
//    		var $saveBtn = $("<span>").addClass('btn_cc btn_ml5').append(Cello.getResource({termId : "SAVE",alt : 'SAVE'}));
    		var $saveBtn = $("<span>").addClass('btn_popup btn_popup_save');
    		$saveBtn.click(function(){
	    			var searchConditionName = $input.val();
	        		if(!searchConditionName){
	        			var title   = "" + "<br<br>";
	        			var message = title + Cello.getResource({termId:"C00060", args:[Cello.getResource({termId:"TITLE"}) + " " + Cello.getResource({termId:"FIELD"})]});
	        			var type    = "check";
	        			
	        			CelloMessage.alert(title, message, type);
	        			return;
	        		}
	    			
	    			saveValuesOnServer(searchConditionName);
    			});
    		$input.keydown(function(event){
    			if(event && event.keyCode && event.keyCode == 13){
    				$saveBtn.click();
    			}
    		});
    		$buttonArea.append($saveBtn); 
    		$inputArea.append($input).append($buttonArea);
    		$body.append($inputArea);
    		$bodyWrap.append($body);
    		return $bodyWrap ;
    	};

    	
    	function loadPopupRenderer(scList){
    		var $body = $("<div>");
    		
    		var $listArea = $("<div>");
    		
    		if(scList.length == 0){
//    			Cello.getResource({termId:"M101456",alt:'name'})
    			var $sc = $('<div>').addClass('contentAreaRow').append(Cello.getResource({termId:"M101456",alt:'name'}))
    								.css('text-align', 'center');
    			$listArea.append($sc);
    		}
    		
    		for(var i = 0 ; i < scList.length; i++){
    			var sc = scList[i];
    			var $sc = $('<div>').addClass('contentAreaRow')  ;
    			var $input = $('<input>').val(sc.scrnCmpntId).attr('disabled', 'false').css('height', '21px').css('width', '80%');
    			var $buttonArea = $('<div>').addClass('btngrid_right');
    			var $delButton = $("<span>").addClass('btn_popup btn_popup_delete')
    										  .click(function(name){return function(){
    											  CelloMessage.confirm(
      													Cello.getResource({termId:"DEL_REQ",alt:'Delete Request.'}), 
      													Cello.getResource({termId:"C0005",alt:'Do you want to delete ?'}), '', 
      													function(result) {
  	    													if (result) {
  	    														deleteValuesOnServer(name); 
  	    													}
      												});
    										  };}(sc.scrnCmpntId));
    			var $loadButton = $("<span>").addClass('btn_popup btn_popup_load').click(function(name){ 
													return function(){ loadValuesFromServer(name);}; }(sc.scrnCmpntId) 
												);
    			$buttonArea.append($loadButton).append($delButton);
    			$sc.append($input).append($buttonArea);
    			$listArea.append($sc);
    			
    		}
    		
    		
    		
    		$body.append($listArea);
    		return $body ;
    	};
    	
    	var inputHandlers = {};
    	inputHandlers['input'] = inputHandlers['text']  = inputHandlers['default'] 
    				=	{ get : function(id){
    						return $("#"+id).val();
    					},
    				  set : function(id, val){
    					  $("#"+id).val(val);
    				  }};
    	inputHandlers['combo'] = inputHandlers['dropdown']	
    				= { get : function(id){
							return $("#"+id).val();
						},
						set : function(id, val){
						  if(val == ''){
							  $("#"+id).jqxDropDownList('selectIndex', 0);
						  } else {
							  $("#"+id).val(val);
						  }
					  }};
    	inputHandlers['datetime'] = inputHandlers['date'] 
    				= { get : function(id){
    						var date = $("#"+id).jqxDateTimeInput("getDate");
							return (date == null)? '':date;
						},
						set : function(id, val){
							try{
								var date = new Date(val);
								$("#"+id).jqxDateTimeInput('setDate', date);
							} catch(e){
								console.error('Exception raised while parsing date String [' + val + '] for id ['+ id + ']');
							}
						}};
    	inputHandlers['doubleCalendar'] 	
    				= { get : function(id){
    						var fromDate = $("#"+id).jqxDoubleCalendar('getFromDate');
    						var toDate = $("#"+id).jqxDoubleCalendar('getToDate');
    					
							return {
								fromDate :  (fromDate == null)? '':fromDate,
								toDate :  (toDate == null)? '':toDate,
							};
						},
						set : function(id, val){
						  try{
								var fromdate = new Date(val.fromDate);
								var todate = new Date(val.toDate);
								
								$("#"+id).jqxDoubleCalendar('setFromDate', fromdate);
								$("#"+id).jqxDoubleCalendar('setToDate', todate);
							} catch(e){
								console.error('Exception raised while parsing date String [' + val.fromDate + ', '+ val.toDate+ '] for id ['+ id + ']');
							}
					  }};
			
    	function trimOptionValues(){
    		for(var i = 0 ; i < op.targetComponents.length; i++){
    			var comp = op.targetComponents[i];
    			comp.id = comp.id.replace('#', '');
    			op.targetComponents[comp.id] = comp;
    		}
    		for(var i = 0 ; i < op.customGetSetter.length; i++){
    			var getset = op.customGetSetter[i];
    			getset.id = getset.id.replace('#', '');
    			op.customGetSetter[getset.id] = getset;
    		}
    	}
    	
    	function extractValueFromForm(){
    		trimOptionValues();
    		var values = [];
    		for(var i = 0 ; i < op.targetComponents.length; i++){
    			var comp = op.targetComponents[i];
    			

    			if($("#"+comp.id).size() == 0){
    				console.error('Coponent with given id [' + comp.id + '] cant be found');
    				continue;
    			}
    			
    			var handler = op.customGetSetter[comp.id] && op.customGetSetter[comp.id].getSetter;
    			if(!handler){
    				handler = inputHandlers[comp.type] || inputHandlers['default'];
    			}
    			values.push({
    				id : comp.id,
    				value : handler.get(comp.id)
    			});
    		}
    		
    		return values;
    	};
    	
    	function loadValuesOnForm(vals){
    		trimOptionValues();
    		
    		for(var i = 0 ; i < op.targetComponents.length; i++){
    			var comp = op.targetComponents[i];
    			if(!vals[comp.id]){
    				vals[comp.id] = {id:comp.id, value:''};
    				vals.push(vals[comp.id]);
    			}
    		}
    		
    		if(op.onBeforeLoadValuesOnForm){
    			op.onBeforeLoadValuesOnForm(vals);
    		}
    		
    		for(var i = 0 ; i < vals.length; i++){
    			var comp = vals[i];
    			
    			if($("#"+comp.id).size() == 0){
    				console.error('Coponent with given id [' + comp.id + '] cant be found');
    				continue;
    			}
    			
    			var handler = op.customGetSetter[comp.id] && op.customGetSetter[comp.id].getSetter;
    			if(!handler){
    				var type = (op.targetComponents[comp.id] && op.targetComponents[comp.id].type)?op.targetComponents[comp.id].type:'default';
    				handler = inputHandlers[type] ;
    			}
    			handler.set(comp.id, comp.value);

    		}
    	}
    	
    	
    	
    	function saveValuesOnServer(searchConditionName){
    		
    		
    		var vals = extractValueFromForm();

   			var paramData = {
    				insPersonId	: CelloSession.getUserId(),
					prsnCcd  	:"SRCH_CNDT",
                    prsnObjCcd	:"PRS",
                 	prsnObjId  	: CelloSession.getUserId(),
                 	rscId      	: CelloSession.getRscId(),
					reqType    	: "Admin",
					scrnCmpntId	:searchConditionName,
					options:[],	
    		};
   			
   			for(var i = 0 ; i < vals.length; i++){
   				var valStr = JSON.stringify( vals[i].value );
   				paramData.options.push({
   					isDefault:true,
   					isEssential:false,
   					length:valStr.length,
   					name:vals[i].id,
   					title:valStr,
   					order:i,
   				});
   			}
   			
   			
   			$.requestTransaction(
   	                {url:URL.SAVE, 
   	                 data:paramData, 
   	                 success:function(res){
   	                        if(res.errorcode =='0'){
   	                            $savePopup.jqxWindow('close');
   	                            CelloMessage.slidingAlert(Cello.getResource({
									termId : 'C00004',
									alt : 'Successfully saved.'
								}));
   	                        }
   	                     }
   	                 }
   	            );
    		
    		
    	};
    	
    	function deleteValuesOnServer(searchConditionName){
    		$.requestTransaction(
                    {url:URL.DELETE, 
                     data:{
    					prsnCcd:"SRCH_CNDT",
                        prsnObjCcd:"PRS",
                     	prsnObjId  : CelloSession.getUserId(),
                     	rscId      : CelloSession.getRscId(),
    					reqType    : "Admin",
    					scrnCmpntId: searchConditionName,
                     	}, 
                     success:function(res){
                            if(res.errorcode =='0'){
                                // 
                            	CelloMessage.slidingAlert(Cello.getResource({
									termId : 'C00006',
									alt : 'Successfully deleted.'
								}));
                            	showLoadPopup();
                            }
                         }
                     }
                );
    		
    	};
    	
    	function loadValuesFromServer(searchConditionName){
    		
    			$.requestTransaction(
    	                {url:URL.LOAD, 
    	                 data:{
    						prsnCcd		:"SRCH_CNDT",
    	                    prsnObjCcd	:"PRS",
    	                 	prsnObjId  	: CelloSession.getUserId(),
    	                 	rscId      	: CelloSession.getRscId(),
    						reqType    	: "Admin",
    						scrnCmpntId:searchConditionName,
    	                 	}, 
    	                 success:function(res){
    	                        if(res.errorcode =='0'){
    	                        	var vals = res.options;
    	                            for(var i = 0; i < vals.length; i++){
    	                            	vals[i].id = vals[i].name;

    	                            	try{
    	                    				vals[i].value = JSON.parse(vals[i].title);
    	                    			} catch (e){
    	                    				console.error('Component id : ' + vals[i].name + ', exception rasise while parsing ' + vals[i].title);
    	                    				vals[i].value = '';
    	                    			};
    	                    			
    	                    			vals[vals[i].id] = vals[i];
    	                    			
    	                            }
    	                            
    	                            loadValuesOnForm(vals);
    	                            $loadPopup.jqxWindow('close');
    	                        }
    	                     }
    	                 }
    	            );
    			
    		};
    		
    	function loadValuesListFromServer(){
    		var result = [];
    		$.requestTransaction({
	    			url : URL.LOADLIST,
	    			async : false,
	    			data : {
	    		            prsnCcd : 'SRCH_CNDT',
			    			prsnObjCcd : 'PRS',
			    			prsnObjId : CelloSession.getUserId(),
			    			rscId : CelloSession.getRscId()
	    		        },
	    		    success : function(res){
	    		    	result = res.tadmCmUiPrsnInstancVoList;
	    		    }
    			});
    		
    		return result;
    	};
    	
    	
    	/**
	   	 @function
	   	 @memberof CelloComponent.searchConditionManager
	   	 @desc buttonAreaPlaceHolderId설정한다. 팝업 호출 버튼들 표시할 위치 
	   	 */
    	function setButtonAreaPlaceHolderId(option){ op.buttonAreaPlaceHolderId = option; };
    	
    	/**
	   	 @function
	   	 @memberof CelloComponent.searchConditionManager
	   	 @desc 검색조건 저장 대상 컴포넌트들의 정보를 설정, 각각의 컴포넌트 ID와 타입의 정보를 설정한다.
	   	 @param targetCompoents {Array} 검색조건 저장 대상 컴포넌트 목록
	   	 @example CelloComponent.searchConditionManager({buttonAreaPlaceHolderId : 'searchConditionSavePlaceHolder'}).
    							.setTargetComponents([{id : ENV.ID_IPT_PRSN_ID },
    	                    {id : ENV.ID_IPT_RSC_ID },
    	                    {id : ENV.ID_IPT_OBJ_ID },
    	                    {id : ENV.ID_CMB_OBJ_CLS, type: 'combo'},
    	                    {id : 'cmb_prsnCcd', type: 'combo'},
    	                    {id : 'cmb_prsnCcd_sub', type: 'combo'},
    	                    {id : 'dap_errDate', type: 'doubleCalendar'},
    	                    {id : 'dap_executeDtm', type: 'date'},
    	                    {id : 'really_long_id_welldoitalleverything_onourown_wedontneed'},
    	                    {id : 'badData'}
    	                    ]);
	   	 
	   	 */
    	function setTargetComponents(option){ op.targetComponents = option; };
    	
    	/**
	   	 @function
	   	 @memberof CelloComponent.searchConditionManager
	   	 @desc 컴포넌트의 값을 추출할 getSetter의 커스텀 설정
	   	 @param customGetSetter {Array} 커스텀 getSetter
	   	 @example CelloComponent.searchConditionManager({buttonAreaPlaceHolderId : 'searchConditionSavePlaceHolder'}).
   							.setCustomGetSetter([{ id : ENV.ID_IPT_PRSN_ID ,
   												  getSetter :  
			   												 { get : function(id){
										    						return $("#"+id).val() + '~ hello';
										    					},
										    				  set : function(id, val){
										    					  $("#"+id).val(val);
										    				  }
												}]);
	   	 
	   	 */
    	function setCustomGetSetter(option){ op.customGetSetter = option; };
    	
    	
    	/**
	   	 @function
	   	 @memberof CelloComponent.searchConditionManager
	   	 @desc 저장된 값을 화면의 검색 폼에 불러오기 전에 이벤트처리, 값에 따른 검색 layout의 변경이 필요한 경우. 이 이벤트 시점에 저장된 값으로 판단하여 변경한다.
	   	 @param callback {Function} 이벤트 처리 콜백함수
	   	 @example CelloComponent.searchConditionManager({buttonAreaPlaceHolderId : 'searchConditionSavePlaceHolder'}).
  							.setOnBeforeLoadValuesOnForm(function(vals){
													    	if(vals['cmb_prsnCcd'].value == 'GRID'){
													    		$("#cmb_prsnCcd").val('GRID');
													    		$("#cmb_prsnCcd_sub").show();
													    	} else {
														    	$("#cmb_prsnCcd_sub").hide();
													    	}
													    });
	   	 
	   	 */
    	function setOnBeforeLoadValuesOnForm(option){ op.onBeforeLoadValuesOnForm = option; };
    	
    	
    	init();
    	
    	function chainStyleWrapper(f){
    		return function(){
    			f.apply(this, arguments);
    			return this;
    		};
    		
    	};
    	
    	return {
    		showButtonArea 	: chainStyleWrapper(showButtonArea),
    		showSavePopup	: chainStyleWrapper(showSavePopup),
    		showLoadPopup	: chainStyleWrapper(showLoadPopup),
    		setButtonAreaPlaceHolderId	: chainStyleWrapper(setButtonAreaPlaceHolderId),
        	setTargetComponents	: chainStyleWrapper(setTargetComponents),
        	setCustomGetSetter	: chainStyleWrapper(setCustomGetSetter),
        	setOnBeforeLoadValuesOnForm : chainStyleWrapper(setOnBeforeLoadValuesOnForm),
    	};
    };
    
    
    
    
    window.CelloComponent = _Cello_Component;
})(window);

/**
 *@namespace
 *@name $.jqx._jqxNumberInput
 *@desc Cello Plus jqxNumberInput Extension
 *      url : \{cello root\}/cello/web/js/common/commonUtil.js
 */
$.extend($.jqx._jqxNumberInput.prototype, {
    /**
     *@function
     *@memberof $.jqx._jqxNumberInput     
     *@description Formating Decimal Formations from Session Setting
     */	
  	cello_setNumberFormat : function() {
	    _me = this;
			_me.decimalSeparator = CelloSession.getDecFmtCd().substring(9,10);
			_me.groupSeparator = CelloSession.getDecFmtCd().substring(1,2);
			_me.refresh();
	  }
});