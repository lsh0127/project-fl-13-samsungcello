/*
 * cello 공통팝업
 */

(function(window) {
    /*
     *@namespace
     *@name CELLO_POPUP
     *@desc 첼로 공통 팝업
     url : \{cello root\}/cello/web/js/common/commonPopup.js
     */
    var CELLO_POPUP = {
        URL_MAP : {
            EXCEPTION_LOC_LIST : ["/cello/adm/", "/cello/adm/login.int", "/cello/adm/login.ext", "/cello/adm/login.mts", "/", "/cello/adm/joinUs.int", "/cello/adm/joinUs.ext"]
        },
        CSS_MAP : {
            MARGIN_RIGHT_5PX : "mr5",
            TEXT_CENTER_ALIGN : "tC"
        },

        POPUP_CSS_MAP : {
            POPUP_WRAPPER : "pop_wrap",
            POPUP_HEADER : "pop_haeder",
            POPUP_CONTENT : "pop_cont",
            POPUP_MESSAGE_TITLE : "message_title",
            POPUP_MESSAGE_CONTENT : "message_cont",
            POPUP_X_BUTTON : "close",
            POPUP_MESSAGE_AREA : "message_area",
            POPUP_BUTTON_WRAPPER : "btn_wrap",
            POPUP_BUTTON_NORMAL : "pop_btn_normal",
            POPUP_BUTTON : "pop_btn",
            POPUP_FOOTER : "pop_footer",
            POPUP_CLOSE_WRAPPER : "close_wrap",
            POPUP_CLOSE_BUTTON : "foot_close",
            POPUP_ALERT_WARNING : "pop_text warning",
            POPUP_ALERT_CHECK : "pop_text check"
        },

        POPUP_SRC_MAP : {
            //POPUP_X_BUTTON: "/cello/web/images/common/pop_close02.gif"
            POPUP_X_BUTTON : "/cello/web/images/common/pop_close.png"
        },

        CONSTANT : {
            ZINDEX_STEP : 10
        },

        popups : {},

        _activePopup : null,

        zIndex : 1000,

        /**
         *@function
         *@memberof CELLO_POPUP
         *@description popup화면의 생성
         *@param prop {object} popup의 property들
         *@param prop.name {sring} popup 화면의 이름, popup 화면을 찾을때 사용한다.
         *@param prop.url {string} popup으로 보여줄 화면 경로
         *@param prop.title {string} title
         *@param prop.useTitleResource {boolean} title을 서버에 저장된 resource(Adm > resource > Popup title setup)을 사용할 것인지 여부, 기본값 true
         *@param prop.width {number} 넓이
         *@param prop.height {number} 높이
         *@param prop.popupArgs {object} popup 호출 parameter
         *@param prop.closeCallback {function} popup close event 발생시 callback
         *@param prop.destroyCallback {function} popup destroy event 발생시 callback
         @return {CelloPopup} 생성된 cello popup 객체
         *@example var pop = CELLO_POPUP.createPopup({
         name: 'emailSendPopup',
         url: '/cello/adm/html/adm/cmm/email/AdmEmailSendPopup.html',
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
         *
         */
        createPopup : function(prop) {

            if (prop.useTitleResource == undefined) {
                prop.useTitleResource = true;
            }
            if (prop.useTitleResource) {
                this._getPopupTitleFromResource(prop.url, function(title) {
                    if(title){
                        prop.title = title;
                        if (CELLO_POPUP.popups[prop.name]) {
                            CELLO_POPUP.popups[prop.name].setTitle(prop.title);
                        }
                    }                        
                });
            }

            prop.name = prop.name.replace(/ /g, "_");

            //define caller information
            if (prop.caller === undefined) {
                var callerObj = this._defineCaller();

                prop.caller = callerObj.caller;
                prop.callerRscId = callerObj.callerRscId;
            }

            if (window.parent != window) {
                return window.parent.CELLO_POPUP.createPopup(prop);
            }

            //check popup property
            var propCheckResult = this._verifyProperty(prop);
            if (!propCheckResult.result) {
                throw propCheckResult.message;
            }

            try {
                this.popups[prop.name] = new CelloPopup(prop, this.zIndex);
                this._setActivePopup(this.popups[prop.name]);

                this.zIndex += this.CONSTANT.ZINDEX_STEP;

                return this.popups[prop.name];
            } catch(e) {
                throw "popup creation failed";
            }
        },

        /**
         *@function
         *@memberof CELLO_POPUP
         *@description popup화면의 종료, 화면을 닫고(close), 관련 resource를 해제한다.
         *@param name {strong} popup 이름, 생성시 지정한 이름
         @return {CelloPopup} cello popup 객체
         *@example CELLO_POPUP.destroyPopup('emailSendPopup');
         */
        destroyPopup : function(name) {
            if (window.parent != window) {
                return window.parent.CELLO_POPUP.destroyPopup(name);
            }

            var name = name.replace(/ /g, "_");
            if (this.popups[name] !== undefined && this.popups[name] !== null) {
                var popup = this.popups[name];
                popup.destroy();

                //this.popups[name] = null;

                delete this.popups[name];

                this._setActivePopup(this._getFrontPopup());

                return true;
            }

            throw "the popup doesn't exist";
        },

        /**
         *@function
         *@memberof CELLO_POPUP
         *@description 생성된 popup 객체를 가져온다..
         *@param name {strong} popup 이름, 생성시 지정한 이름
         */
        getPopup : function(name) {
            if (window.parent != window) {
                return window.parent.CELLO_POPUP.getPopup(name);
            }

            var name = name.replace(/ /g, "_");
            if (this.popups[name] !== undefined && this.popups[name] !== null) {
                return this.popups[name];
            }

            throw "the popup doesn't exist";
        },

        /**
         *@function
         *@memberof CELLO_POPUP
         *@description 지정된 이름으로 생성된 popup 존재여부 확인
         *@param name {strong} popup 이름, 생성시 지정한 이름
         *@return {boolean} 생성된 popup 존재여부
         */
        hasPopup : function(name) {
            if (window.parent != window) {
                return window.parent.CELLO_POPUP.hasPopup(name);
            }
            var name = name.replace(/ /g, "_");

            return this.popups.hasOwnProperty(name);
        },

        /**
         *@function
         *@memberof CELLO_POPUP
         *@description 활성화된 팝업 존재여부 확인
         @return {boolean}
         */
        hasAnyPopup : function() {
            if (window.parent != window) {
                return window.parent.CELLO_POPUP.hasAnyPopup();
            }

            for (var key in this.popups) {
                if (this.popups.hasOwnProperty(key)) {
                    return true;
                }
            }

            return false;
        },

        /**
         *@function
         *@memberof CELLO_POPUP
         *@description 활성화된 팝업 객체를 가져온다.
         *@return {CelloPopup} 활성화된 popup
         */
        getActivePopup : function() {
            return this._activePopup;
        },

        /**
         *@function
         *@memberof CELLO_POPUP
         *@description 활성화된 팝업들을 닫는다.
         */
        clearPopups : function() {
            if (window != window.parent) {
                return window.parent.CELLO_POPUP.clearPopups();
            }

            if ($.isEmptyObject(this.popups)) {
                return;
            }
            for (var name in this.popups) {
                if (!this.popups.hasOwnProperty(name)) {
                    continue;
                }

                this.destroyPopup(name);
                delete this.popups[name];
            }
        },

        _setActivePopup : function(popup) {
            this._activePopup = popup;
        },

        /**
         * verify popup properties
         * implement this method if there are more conditions
         * @param {Object} props
         * @return {Object} result
         */
        _verifyProperty : function(prop) {
            if (prop.name === undefined || prop.name === null) {
                return {
                    result : false,
                    message : "property 'name' is undefined"
                };
            }

            if (prop.url === undefined || prop.url === null) {
                return {
                    result : false,
                    message : "property 'url' is undefined"
                };
            }

            if (this.popups[prop.name] !== undefined && this.popups[prop.name] !== null) {
                return {
                    result : false,
                    message : "the popup with a same name already exists"
                };
            }

            return {
                result : true,
                message : ''
            };
        },

        _bringPopupFront : function(popup) {
            if (this.popups[popup.name] == undefined) {
                this._activePopup = null;
                return;
            }

            //bring popup front
            if (popup.zIndex + this.CONSTANT.ZINDEX_STEP == this.zIndex) {
                //popup is already placed at the front. so do nothing
            } else {
                //popup is placed at the back
                //bring it front
                popup.zIndex = this.zIndex;
                this.zIndex += this.CONSTANT.ZINDEX_STEP;
                popup.$popup.css("z-index", popup.zIndex);

                this._activePopup = popup;
            }
        },

        _defineCaller : function() {
            var caller = null, callerRscId = null;

            var isGnb = window == window.parent ? true : false;

            if (isGnb) {
                //the call is from gnb
                var activePopup = this.getActivePopup();

                if (activePopup === null) {
                    //the call is from gnb itself
                    caller = window;
                    if (window.hasOwnProperty("Cello") && Cello.hasOwnProperty("getQuery")) {
                        callerRscId = Cello.getQuery("rscId");
                    }
                    if (callerRscId == "" || callerRscId == null) {
                        callerRscId = "CELLOHOME_POPUP";
                    }
                } else {
                    //the call is from other popups
                    caller = this.getPopup(activePopup.name);
                    callerRscId = caller.getRscId();
                }
            } else {
                //the caller is an iframe
                caller = window;
                if (window.hasOwnProperty("Cello") && Cello.hasOwnProperty("getQuery")) {
                    callerRscId = Cello.getQuery("rscId");
                }
            }

            return {
                caller : caller,
                callerRscId : callerRscId
            };
        },

        _getFrontPopup : function() {
            var frontPopup = null;

            for (var key in this.popups) {
                if (frontPopup == null) {
                    frontPopup = this.popups[key];

                    continue;
                }

                var divPopup = frontPopup.$popup;
                if (!divPopup.is(":visible")) {
                    continue;
                }

                if (this.popups[key].zIndex > frontPopup.zIndex) {
                    frontPopup = this.popups[key];
                }
            }

            return frontPopup;
        },

        _getPopupTitleFromResource : function(url, callback) {

            if (!url || !callback) {
                return;
            }

            var langCd = CelloSession.getLangCd();

            function selectTitleByLangCd(popupTitle) {
                if (!popupTitle || popupTitle.length == 0) {
                    callback('');
                }

                var popupTitle_langCdSelected = '';

                for (var i = 0; i < popupTitle.length; i++) {
                    if (popupTitle[i].langCd == langCd && popupTitle[i].titleTcd == 'TITLE') {
                        popupTitle_langCdSelected = popupTitle[i];
                    }
                }

                if (!popupTitle_langCdSelected) {
                    popupTitle_langCdSelected = popupTitle[0];
                }

                var title = (popupTitle_langCdSelected && popupTitle_langCdSelected.titleNm) ? popupTitle_langCdSelected.titleNm : '';

                callback(title);
            }


            $.requestTransaction({
                url : "/cello/adm/integration/json/ADM_ATH_10_005",
                data : {
                    popUrlAddr : url,
                    titleTcd : ""
                },
                success : function(res) {
                    if (res.errorcode == '0') {
                        selectTitleByLangCd(res.popupTitle);
                    }
                }
            });

        }
    };

    window.CELLO_POPUP = CELLO_POPUP;
})(window);

/**
 *@class
 @name CelloPopup
 @memberof CELLO_POPUP
 @description
 팝업 객체. CELLO_POPUP 내부적으로 사용함.
 일반적인 상황에서 직접 생성하지 않고, CELLO_POPUP 을 통해서 생성/소멸등 사용한다. {@link CELLO_POPUP}
 */
function CelloPopup(prop, zIndex) {
    if (!(this instanceof CelloPopup)) {
        return new CelloPopup(prop, zIndex);
    }

    this.name = prop.name;
    this.url = prop.url;
    this.title = prop.title || this.url;
    this.closeCallback = prop.closeCallback;
    this.destroyCallback = prop.destroyCallback;
    this.zIndex = zIndex;
    //TODO: modaless will be deprecated
    this.modal = (prop.modal === undefined ? true : prop.modal);
    this.fileName = this._extractFileName(prop.url);
    this.setPopupArgs(prop.popupArgs || {});
    this.result = {};
    this.parent = prop.caller;
    this.parentRscId = prop.callerRscId;
    this._panelType = 'jqxpanel';

    this.hideCloseButton = prop.hideCloseButton;

    this._copyProperties(prop);

    if (this._urlInExceptionList(window.location.href)) {
        this._init();
    } else {
        var me = this;
        this._requestAuth();
    }
}

CelloPopup.prototype = {
    CONSTANT : {
        HEADER_SUFFIX : "Header",
        CONTENT_SUFFIX : "Content",
        FOOTER_SUFFIX : "Footer",
        SCREEN_SUFFIX : "Screen",
        CLOSER_SUFFIX : "Closer",
        HEIGHT_FOOTER : 21,
        HEIGHT_HEADER : 34,
        HEIGHT_CONTENT_PADDING : 40,
        POPUP_TOP : 30,
        DEFAULT_WIDTH : 800,
        DEFAULT_HEIGHT : 600
        //MAX_HEIGHT : 700
    },
    backgroundColor : "white",
    position : "absolute",
    display : 'none',

    _init : function() {
        this._captureGlobalNamespace();

        this._initLayout();

        this.$popup = $("<div name='" + this.name + "'>").css({
            backgroundColor : this.backgroundColor,
            position : this.position,
            border : this.border,
            display : this.display,
            left : this.left,
            top : this.top,
            zIndex : this.zIndex,
            width : this.width,
            height : this.height
        }).addClass(CELLO_POPUP.POPUP_CSS_MAP.POPUP_WRAPPER);

        /* stopping event propagation to jqxGrid */
        this.$popup.on("keydown", function(e) {
            e.stopPropagation();
        });
        /* stopping event propagation to jqxGrid */

        this.$popup.data("celloPopup", $.extend({}, this));
        //Deallocate memory : 1
        this.popup = (this.$popup)[0];
        //Deallocate memory : 2

        this._appendHeader();
        this._appendContent();
        this._appendFooter();

        if (this.hideCloseButton != true) {
            this._appendCloser();
        }
        this._appendScreen();

        $(document.body).append(this.$popup);
    },

    _initLayout : function() {
        var bodyWidth = 0, bodyHeight = 0, popupWidth = 0, popupHeight = 0, popupTop = 0, popupLeft = 0, popupFooter = false;

        bodyWidth = $(document.body).width();
        //bodyHeight =  $(document.body).height();
        //this.height = this.prop.height ? (this.prop.height > this.CONSTANT.MAX_HEIGHT ? this.CONSTANT.MAX_HEIGHT : this.prop.height) || this.CONSTANT.DEFAULT_HEIGHT;

        var MAX_HEIGHT;
        var MAX_WIDTH;
        try {
            MAX_HEIGHT = parseInt($(parent.window).height()) - 120;
            MAX_WIDTH = parseInt($(parent.window).width()) - 100;
        } catch(e) {
            MAX_HEIGHT = 700;
            MAX_WIDTH = 1920;
        }

        if (this.prop.width !== undefined && this.prop.width !== null) {
            popupWidth = parseInt(this.prop.width > MAX_WIDTH ? MAX_WIDTH : this.prop.width);
        } else {
            popupWidth = this.CONSTANT.DEFAULT_WIDTH;
        }

        if (this.prop.height !== undefined && this.prop.height !== null) {
            popupHeight = parseInt(this.prop.height > MAX_HEIGHT ? MAX_HEIGHT : this.prop.height);
        } else {
            popupHeight = this.CONSTANT.DEFAULT_HEIGHT;
        }

        popupLeft = bodyWidth / 2 - popupWidth / 2;
        popupTop = this.CONSTANT.POPUP_TOP;
        popupFooter = (this.prop.footer == true ? true : false);

        this.width = popupWidth;
        this.height = popupHeight;
        this.top = popupTop;
        this.left = popupLeft;
        this.footer = popupFooter;
    },

    setTitle : function(title) {
        this.title = title || this.url;
        if (this.$headerDiv) {
            this.$headerDiv.find("#title" + this.name).text(this.title);
        }
    },

    show : function(type) {
        if (!this.$popup) {
            return;
        }
        $(document.body).find(".jqx-validator-hint").hide();

        this.$popup.show();

        var modal = this.modal;
        if (type !== undefined && type !== null) {
            modal = (type == 'modal' ? true : false);
        }

        if (modal) {
            this.$screen.show();
        }
    },

    close : function(type) {
        if (!this.$popup) {
            return;
        }
        this.$popup.hide();
        this.$screen.hide();

        this.closeCallback(this.result);
        $(document.body).find(".jqx-validator-hint").show();
    },

    destroy : function() {
        if (!this.$popup) {
            return;
        }
        this.destroyCallback(this.result);
        this.popup = null;
        this._destroyResources();
    },

    saveResult : function(result) {
        if (!this.result) {
            this.result = {};
        }

        if (Object.prototype.toString.call(result) !== "[object Object]") {
            throw "the type of result has to be Javascript Object";
        }

        for (var key in result) {
            this.result[key] = result[key];
        }
    },

    getResult : function() {
        return this.result;
    },

    setPopupArgs : function(popupArgs) {
        if (Object.prototype.toString.call(popupArgs) !== "[object Object]") {
            throw "the type of result has to be Javascript Object";
        }

        if (!this.popupArgs) {
            this.popupArgs = {};
        }

        for (var key in popupArgs) {
            this.popupArgs[key] = popupArgs[key];
        }
    },

    setPopupArg : function(key, value) {
        if (!this.popupArgs) {
            this.popupArgs = {};
        }

        this.popupArgs[key] = value;
    },

    getPopupArgs2 : function(key) {
        if (key === undefined || key === null) {
            return this.popupArgs || {};
        } else {
            return this.popupArgs.hasOwnProperty(key) ? this.popupArgs[key] : null;
        }
    },

    getPopupArgs : function(key) {
        if (key === undefined || key === null) {
            return this.popupArgs || {};
        } else {
            return this.popupArgs[key] || null;
        }
    },

    getRscId : function() {
        return this.rscId;
    },

    getFileName : function() {
        return this.fileName;
    },

    getParentRscId : function() {
        return this.parentRscId;
    },

    _appendHeader : function() {
        var me = this;

        // make header division
        var $headerDiv = $("<div>");
        $headerDiv.attr("name", this.name + this.CONSTANT.HEADER_SUFFIX);
        $headerDiv.addClass(CELLO_POPUP.POPUP_CSS_MAP.POPUP_HEADER).css({
            "-webkit-user-select" : "none",
            "cursor" : "default"
        });

        this.$headerDiv = $headerDiv;

        // adding title span on header division
        var $h1Title = $("<h1>" + this.title + "</h1>").attr("id", "title" + me.name);
        $headerDiv.append($h1Title);

        // adding drag event handlers for popup drag action
        $headerDiv.mousedown(function(e) {
            return me._popupHeaderMouseDownHandler(me, e);
        });

        $(document).on("mousemove.celloPopup_" + this.name, function(e) {//Deallocate memory : 5
            return me._popupHeaderMouseMoveHandler(me, e);
        });

        $(document).on("mousemove.celloPopup_" + this.name, function(e) {//Deallocate memory : 5
            return me._popupHeaderDragHandler(me, e);
        });

        $(document).on("mouseup.celloPopup_" + this.name, function(e) {//Deallocate memory : 5
            return me._popupHeaderMouseUpHandler(me, e);
        });

        this.$popup.append($headerDiv);
    },

    _popupHeaderMouseDownHandler : function(self, event) {
        //set mouse position
        self._mousePosition = {
            x : event.pageX,
            y : event.pageY
        };

        self._isMouseDown = true;
        self._isDragging = false;

        CELLO_POPUP._bringPopupFront(self);
    },

    _popupHeaderMouseMoveHandler : function(self, event) {
        if (self._isMouseDown && !self._isDragging) {
            var pageX = event.pageX, pageY = event.pageY;

            if ((pageX + 3 < self._mousePosition.x || pageX - 3 > self._mousePosition.x) || (pageY + 3 < self._mousePosition.y || pageY - 3 > self._mousePosition.y)) {
                self._isDragging = true;

                $(document.body).addClass('jqx-disableselect');
            }
        }
    },

    _popupHeaderDragHandler : function(self, event) {
        if (self._isDragging) {
            var pageX = event.pageX, pageY = event.pageY, displaceX = pageX - self._mousePosition.x, displaceY = pageY - self._mousePosition.y;

            if (self.left + displaceX + self.width < $(document).width() && self.left + displaceX > 0) {
                self.$popup.css("left", self.left + displaceX);
            }

            if (self.top + displaceY + self.height < $(document).height() && self.top + displaceY > 0) {
                self.$popup.css("top", self.top + displaceY);
            }
        }
    },

    _popupHeaderMouseUpHandler : function(self, event) {
        if (self._isDragging) {
            self.left = self.$popup.coord().left;
            self.top = self.$popup.coord().top;
        }

        self._isDragging = false;
        self._isMouseDown = false;

        $(document.body).removeClass('jqx-disableselect');
    },

    _popupContentMouseDownHandler : function(self, event) {
        CELLO_POPUP._bringPopupFront(self);
    },

    _appendContent : function() {
        var me = this;

        // make content division
        var $contentDiv = $("<div>"), heightNotContent = 0;
        if (this.footer == true) {
            heightNotContent = this.CONSTANT.HEIGHT_FOOTER + this.CONSTANT.HEIGHT_HEADER + this.CONSTANT.HEIGHT_CONTENT_PADDING;
        } else {
            heightNotContent = this.CONSTANT.HEIGHT_HEADER + this.CONSTANT.HEIGHT_CONTENT_PADDING;
        }

        $contentDiv.attr("name", this.name + this.CONSTANT.CONTENT_SUFFIX);
        $contentDiv.addClass(CELLO_POPUP.POPUP_CSS_MAP.POPUP_CONTENT).css({
            height : this.height - heightNotContent,
            position : 'relative'
        });

        // load popup content(html file) with file path
        $contentDiv.load(this.url, function() {
            $(this).trigger("aftercontentload");
            me._savePopupNamespace();
        });

        //TODO: click on content and creating popup crashes
        /*
         $contentDiv.on('mousedown.celloPopup', function(e) {
         return me._popupContentMouseDownHandler(me, e);
         });
         */

        if (this._panelType == 'jqxpanel') {
            var $jqxPanelDiv = $("<div>");

            $jqxPanelDiv.attr("name", this._panelType + "_" + this.name);
            $jqxPanelDiv.css("border-width", 0);
            $jqxPanelDiv.jqxPanel({//Deallocate memory : 3
                width : this.width,
                height : this.height - heightNotContent + this.CONSTANT.HEIGHT_CONTENT_PADDING,
                autoUpdate : true
            });
            $contentDiv.css("height", "");
            $jqxPanelDiv.jqxPanel("append", $contentDiv);
            $jqxPanelDiv.find(".jqx-scrollbar").on("valueChanged", function() {//why..? //Deallocate memory : 4
                for (var key in ENV) {
                    if (!ENV.hasOwnProperty(key)) {
                        continue;
                    }

                    var comp = $contentDiv.find(ENV[key]);

                    if (comp.length == 0) {
                        continue;
                    }

                    if (comp.attr("role") != 'combobox') {
                        continue;
                    }

                    if (!comp.jqxDropDownList("isOpened")) {
                        continue;
                    }

                    comp.jqxDropDownList("close");
                }
            });
            this.$popup.append($jqxPanelDiv);
            return;
        }

        this.$popup.append($contentDiv);
    },
    _appendFooter : function() {
        if (this.footer == false) {
            return;
        }

        var me = this;

        var $divFooter = $("<div name='" + this.CONSTANT.FOOTER_SUFFIX + "'>");
        $divFooter.addClass(CELLO_POPUP.POPUP_CSS_MAP.POPUP_FOOTER);

        var $closeWrapper = $("<div class='" + CELLO_POPUP.POPUP_CSS_MAP.POPUP_CLOSE_WRAPPER + "'>");
        $closeWrapper.append("<a href class='" + CELLO_POPUP.POPUP_CSS_MAP.POPUP_CLOSE_BUTTON + "'>" + "Close" + "</a>").click(function(e) {
            e.preventDefault();

            CELLO_POPUP.destroyPopup(me.name);
        });

        $divFooter.append($closeWrapper);
        this.$popup.append($divFooter);
    },
    _appendCloser : function() {
        var me = this;

        var $aClose = $("<a href class='" + CELLO_POPUP.POPUP_CSS_MAP.POPUP_X_BUTTON + "'>").append($("<img src='" + CELLO_POPUP.POPUP_SRC_MAP.POPUP_X_BUTTON + "' alt='close'>").click(function(e) {
            e.preventDefault();

            CELLO_POPUP.destroyPopup(me.name);
        }));

        this.$popup.append($aClose);
    },
    _appendScreen : function() {
        // make screen that blocks user interaction with parent page
        var $screenDiv = $("<div>");
        // var bodyWidth = $(document.body).width(),
        // bodyHeight = $(document.body).width();

        $screenDiv.attr("name", this.name + this.CONSTANT.SCREEN_SUFFIX);
        $screenDiv.css({
            backgroundColor : "#cccccc",
            opacity : 0.4,
            zIndex : this.zIndex - 1,
            display : "none",
            position : "absolute",
            left : 0,
            top : 0,
            // width: bodyWidth,
            // height: bodyHeight
            width : '100%',
            height : '100%'
        });

        this.$screen = $screenDiv;
        this.screen = (this.$screen)[0];

        $(document.body).append(this.$screen);
    },

    _copyProperties : function(prop) {
        if (!this.prop) {
            this.prop = {};
        }

        if ( typeof prop != "object") {
            throw "type of properties has to be object";
        }

        for (var key in prop) {
            if (!prop.hasOwnProperty(key)) {
                continue;
            }
            this.prop[key] = prop[key];
        }
    },

    _extractFileName : function(url) {
        var path = url.split("?")[0], splitPath = path.split("/"), fileName = splitPath[splitPath.length - 1];

        return fileName;
    },

    _requestAuth : function() {
        var parentRscId = this.parentRscId, fileName = this.fileName, splitUrl = this.url.split("/"), cmpntId = splitUrl[splitUrl.length - 1], sysCd = this.parentRscId ? this.parentRscId.substring(0, 3) : '', me = this;

        $.ajax({
            //url: CELLO_POPUP.URL_MAP.REQ_POP_AUTH_INFO,
            url : Cello.CONSTANT.URL_MAP.REQ_AUTH_POP,
            type : 'post',
            contentType : "application/json; charset=UTF-8",
            dataType : 'json',
            async : false,
            data : JSON.stringify({
                browserUid : Cello.getBrowserUid(),
                prntRscId : parentRscId,
                sysCd : sysCd,
                //fileName: fileName
                scrnCmpntId : cmpntId,
                sessionKey : sessionStorage.getItem("CelloSessionKey")
            }),
            success : function(r) {
                if (r.hasOwnProperty("errorcode")) {
                    if (r.errorcode == "0") {
                        me.rscId = r.rscId;
                        me._titleList = r.titleList || [];
                        me._subTitleList = r.subTitleList || [];
                        me._btnCmpntList = r.btnCmpntList || [];

                        me._init();
                        me._applyAuth();
                    } else {
                        CELLO_POPUP.destroyPopup(me.name);
                    }
                }
            },
            error : function(r) {
            }
        });
    },

    _applyAuth : function() {
        var me = this;
        me.$popup.find("." + CELLO_POPUP.POPUP_CSS_MAP.POPUP_CONTENT).on("aftercontentload", function() {
            me.resetAuthority();
        });
    },

    resetAuthority : function() {
        var me = this;
        var CONST_STR_TITLE = 'title', CONST_STR_SUBTITLE = 'subtitle', CONST_STR_BUTTON = 'btn_';

        var titles = me.$popup.find("[id^='" + CONST_STR_TITLE + "']"), subTitles = me.$popup.find("[id^='" + CONST_STR_SUBTITLE + "']"), buttons = me.$popup.find("[id^='" + CONST_STR_BUTTON + "']");

        titles.each(Cello._getTitleManipFunc(me._titleList, CONST_STR_TITLE));
        subTitles.each(Cello._getTitleManipFunc(me._subTitleList, CONST_STR_SUBTITLE));
        if (me._btnCmpntList && me._btnCmpntList.length != 0) {
            buttons.each(Cello._getBtnManipFunc(me._btnCmpntList));
        }
    },

    _urlInExceptionList : function(url) {
        var ctx = window.location.origin, page = window.location.pathname;
        /*
         if(page == "/") {
         return true;
         }
         */
        for (var i = 0; i < CELLO_POPUP.URL_MAP.EXCEPTION_LOC_LIST.length; ++i) {
            if (CELLO_POPUP.URL_MAP.EXCEPTION_LOC_LIST.indexOf(page) != -1) {
                return true;
            }
        }

        return false;
    },
    _destroyResources : function() {
        var _me = this;
        delete _me.$title;

        _me.$popup.off();
        _me.$screen.off();
        $(document).off(".celloPopup_" + _me.name);
        _me.$popup.find("." + CELLO_POPUP.POPUP_CSS_MAP.POPUP_CONTENT).off();

        $("[name=" + _me._panelType + "_" + _me.name + "]").find(".jqx-scrollbar").off();

        var $panel = _me.$popup.find("[name=" + _me._panelType + "_" + _me.name + "]");
        $panel.jqxPanel('disabled', true);

        //버튼 off
        var $closeBtn = _me.$popup.find("a." + CELLO_POPUP.POPUP_CSS_MAP.POPUP_X_BUTTON);
        $closeBtn.off();
        $closeBtn.children().off();
        $closeBtn.children().remove();
        $closeBtn.remove();

        //popup destroy 구현했으면 destory

        $panel.find("script").remove();

        _me.$popup.find("." + CELLO_POPUP.POPUP_CSS_MAP.POPUP_HEADER).off();
        _me.$popup.find("." + CELLO_POPUP.POPUP_CSS_MAP.POPUP_HEADER).removeData();
        _me.$popup.find("." + CELLO_POPUP.POPUP_CSS_MAP.POPUP_HEADER).remove();
        _me.$popup.removeData();

        setTimeout(_me._destroyWidgets.bind(this), 0);
    },

    _destroyWidgets : function() {
        var _me = this;
        var win = window;
        var widgetkey, envobj, postdestroywidgets, widgetinst, chkwidget;
        var $panel = _me.$popup.find("div[name=" + _me._panelType + "_" + _me.name + "]");

        if (_me.__POPUP_ENV) {
            envobj = _me.__POPUP_ENV;
            postdestroywidgets = [];
            for (var wid in envobj) {
                widgetkey = envobj[wid];
                chkwidget = win.$(widgetkey).data();

                widgetinst = chkwidget ? chkwidget.jqxWidget : null;

                if (widgetinst && (widgetinst.widgetName == 'jqxPanel' || widgetinst.widgetName == 'jqxWindow' || widgetinst.widgetName == 'jqxScrollView' || widgetinst.widgetName == 'jqxTabs')) {
                    postdestroywidgets.push(widgetinst);
                    continue;
                }

                if (widgetinst && widgetinst.destroy) {
                    win.$(widgetkey).off();
                    widgetinst.destroy();
                    var $menuWrapper = $(widgetkey.replace("#", "#menuWrappergridmenu"));
                    if ($menuWrapper > 0) {
                        $menuWrapper.find("*").removeData();
                        $menuWrapper.removeData();
                        $menuWrapper.remove();
                    }

                } else {
                    win.$(widgetkey).off();
                    win.$(widgetkey).removeData();
                }

            }
            for (var px = 0, pmax = postdestroywidgets.length; px < pmax; px++) {
                widgetinst = postdestroywidgets[px];

                if (widgetinst && widgetinst.destroy) {
                    win.$(widgetkey).off();
                    widgetinst.destroy();
                } else {
                    win.$(widgetkey).off();
                    win.$(widgetkey).removeData();
                }
            }
            postdestroywidgets.splice(0, postdestroywidgets.length);
        }

        $panel.jqxPanel("destroy");
        _me.$popup.remove();
        _me.$screen.remove();
        $(document.body).find(".jqx-validator-hint").show();

        if (window.hasOwnProperty("CELLO_SYSTEM_POPUP") && CELLO_SYSTEM_POPUP.hasOwnProperty("_bindUnloadEvent")) {
            CELLO_SYSTEM_POPUP._bindUnloadEvent();
        }
        _me._clearGlobalNamespace();
    },

    _captureGlobalNamespace : function() {
        var me = this;
        var envObj = {};

        if (window.hasOwnProperty("ENV")) {
            $.extend(envObj, window.ENV);
            me.ENV = envObj;
        }

        me.__GLOBAL_VAR_LIST = [];
        for (var i in window) {
            if (window.hasOwnProperty(i)) {
                me.__GLOBAL_VAR_LIST.push(i);
            }
        }
    },

    _savePopupNamespace : function() {
        var me = this;
        var envObj = {};
        if (window.hasOwnProperty("ENV")) {
            for (var i in window.ENV) {
                if (window.ENV.hasOwnProperty(i)) {
                    var isMatched = false;
                    for (var j in me.ENV) {
                        if (i == j) {
                            isMatched = true;
                            break;
                        }
                    }
                    if (isMatched == false) {
                        envObj[i] = window.ENV[i];
                    }
                }
            }
            delete me.ENV;
            me.__POPUP_ENV = envObj;
            me.__POPUP_GLOBAL_NAMESPACE = [];
        }

        if (me.hasOwnProperty("__GLOBAL_VAR_LIST")) {
            for (var i in window) {
                if (window.hasOwnProperty(i)) {
                    var isMatched = false;
                    for (var j in me.__GLOBAL_VAR_LIST) {
                        if (me.__GLOBAL_VAR_LIST[j] == i) {
                            isMatched = true;
                            break;
                        }
                    }
                    if (isMatched == false) {
                        me.__POPUP_GLOBAL_NAMESPACE.push(i);
                    }
                }
            }
        }
    },

    _clearGlobalNamespace : function() {
        var _me = this;
        if (_me.hasOwnProperty("__POPUP_GLOBAL_NAMESPACE")) {
            for (var i in _me.__POPUP_GLOBAL_NAMESPACE) {
                var key = _me.__POPUP_GLOBAL_NAMESPACE[i];
                if (key != "ENV") {
                    try {
                        //delete window[key];
                    } catch(e) {

                    }
                }
            }
        }

        if (_me.hasOwnProperty("__POPUP_ENV") && window.hasOwnProperty("ENV")) {
            for (var i in _me.__POPUP_ENV) {
                if (window.ENV.hasOwnProperty(i)) {
                    try {
                        delete window.ENV[i];
                    } catch(e) {

                    }
                }
            }
        }
    }
};
