var RequestSplitter = {
	failCnt: 0,
	successCnt: 0,
	processingCnt: 0,
	index: -1,	
	arrays: null,
	startTime : null,	
	progressBarBG: null,
	progressBar: null,
	countId: null,
	procsssingId: null,
	rowCount: null,
	blockCount: null,
	responseList: null,
	requestWindow : null,
	init: function(){
		RequestSplitter.startTime = new Date();
	    RequestSplitter.successCnt = 0;
	    RequestSplitter.failCnt = 0;
	    RequestSplitter.processingCnt = 0;
	    RequestSplitter.index = -1;
	    RequestSplitter.arrays = new Array();
	    RequestSplitter.responseList = new Array();	    
	},
	
	makeProgressBar: function(frame, rowCount){
		// parent.window.toggleHasNewCheckerPoller( false );
		var requestWindow;
		var rscId = window.CelloSession.getRscId();
		var id = 'requestSplitter_' +rscId;
				
		requestWindow = parent.document.body;
		if(sessionStorage.getItem('cello.ui.framework') == 'v'){
			requestWindow = $(requestWindow).find('#app')			
		}
			
		var html = "<div></div>";
		var $html = $(html);
		$html.attr('id', id)
		$(requestWindow).prepend($html);
		
		RequestSplitter.requestWindow = requestWindow;
		$(requestWindow).find('#'+id).css('width', $(requestWindow).css('width'));
		$(requestWindow).find('#'+id).css('height', $(requestWindow).css('height'));
		$(requestWindow).find('#'+id).css('left', $(requestWindow).css('left'));
		$(requestWindow).find('#'+id).css('top', $(requestWindow).css('top'));
				
		
		$(requestWindow).find('#'+id).css('backgroundColor', 'white');		
		$(requestWindow).find('#'+id).css('opacity', '0.7');	
		$(requestWindow).find('#'+id).css('position', 'absolute');
		$(requestWindow).find('#'+id).css('zIndex', '9999');		
		
		
		var progressBarBG = id + '_progressBarBG';
		var progressBar = id + '_progressBar';
		var count = id + '_count';
		var procsssingText = id + 'procsssingText';
		
		//progressbar bg			
		//$(requestWindow).find("#content" + rscId).append("<span id='"+ progressBarBG + "'" + " style='z-index: 9999; width: 200px; height: 10px; background-color: #e4e5e7; border-radius: 4px;'></span>");		
		
		var spanProgressBarBGHtml = "<span style='z-index: 9999; width: 200px; height: 10px; background-color: #e4e5e7; border-radius: 4px;'></span>";
		var $spanProgressBarBGHtml= $(spanProgressBarBGHtml);
		$spanProgressBarBGHtml.attr('id', progressBarBG)
		$(requestWindow).prepend($spanProgressBarBGHtml);
		
		$(requestWindow).find('#'+ progressBarBG).css( 'position', 'absolute' );				 
		$(requestWindow).find('#'+ progressBarBG).css({'left':'50%'});		
		$(requestWindow).find('#'+ progressBarBG).css({'top':'50%'});
		
		//progressbar					
		//$(requestWindow).find("#content" + rscId).append("<span id='"+ progressBar + "'" + " style='z-index: 10000; width: 0px; height: 10px; background-color: #7ed321; border-radius: 4px;'></span>");
		var spanProgressBarHtml = "<span style='z-index: 10000; width: 0px; height: 10px; background-color: #7ed321; border-radius: 4px;'></span>";
		var $spanProgressBarHtml= $(spanProgressBarHtml);
		$spanProgressBarHtml.attr('id', progressBar)
		$(requestWindow).prepend($spanProgressBarHtml);
		
		
		$(requestWindow).find('#'+ progressBar).css( 'position', 'absolute' );				 
		$(requestWindow).find('#'+ progressBar).css({'left':'50%'});		
		$(requestWindow).find('#'+ progressBar).css({'top':'50%'});

		//count		
		//$(requestWindow).find("#content" + rscId).append("<span id='"+ count + "'" + " style='z-index: 10000; width: 200px; height: 14px; text-align: center; font-family: Arial; font-size: 12px; font-weight: normal; font-style: normal; font-stretch: normal; line-height: normal; letter-spacing: -0.6px; color: #75777b;'></span>");
		var countHtml = "<span style='z-index: 10000; width: 200px; height: 14px; text-align: center; font-family: Arial; font-size: 12px; font-weight: normal; font-style: normal; font-stretch: normal; line-height: normal; letter-spacing: -0.6px; color: #75777b;'></span>";
		var $countHtml= $(countHtml);
		$countHtml.attr('id', count)
		$(requestWindow).prepend($countHtml);
		
		$(requestWindow).find('#'+ count).css( 'position', 'absolute' );				 
		$(requestWindow).find('#'+ count).css({'left':'50%'});		
		$(requestWindow).find('#'+ count).css({'top': '50%'});
		$(requestWindow).find('#'+ count).css({'margin-top': '16px'});		
		
		//procsssingText
		//$(requestWindow).find("#contents" + rscId).append("<span id='"+ procsssingText + "'" + " style='z-index: 10000; width: 200px; height: 16px; text-align: center; font-family: Arial; font-size: 14px; font-weight: bold; font-style: normal; font-stretch: normal; line-height: normal; letter-spacing: -0.7px; color: #3c3e41;'></span>");
		
		var procsssingTextHtml = "<span style='z-index: 10000; width: 200px; height: 16px; text-align: center; font-family: Arial; font-size: 14px; font-weight: bold; font-style: normal; font-stretch: normal; line-height: normal; letter-spacing: -0.7px; color: #3c3e41;'></span>";
		var $procsssingTextHtml= $(procsssingTextHtml);
		$procsssingTextHtml.attr('id', procsssingText)
		$(requestWindow).prepend($procsssingTextHtml);
		
									    
		$(requestWindow).find('#'+ procsssingText).css( 'position', 'absolute' );				 
		$(requestWindow).find('#'+ procsssingText).css({'left':'50%'});		
		$(requestWindow).find('#'+ procsssingText).css({'top': '50%'});
		$(requestWindow).find('#'+ procsssingText).css({'margin-top': '-20px'});		
		
		$(requestWindow).find('#'+ procsssingText).text('Processing...0%');
		$(requestWindow).find('#'+ count).text('0 / ' + rowCount);
		RequestSplitter.RequestSplitterId = id; 
		RequestSplitter.progressBarBG = progressBarBG;
		RequestSplitter.progressBar = progressBar;
		RequestSplitter.countId = count;
		RequestSplitter.procsssingId = procsssingText;
		return requestWindow;
	},
	
	changeProgressingBar : function(){
		var cnt = RequestSplitter.successCnt + RequestSplitter.failCnt;
		var blockCount = RequestSplitter.blockCount;
	  	var length = RequestSplitter.arrays.length;
	  	var requestWindow = RequestSplitter.requestWindow;
	  	
		$(requestWindow).find('#'+ RequestSplitter.procsssingId).text('Processing...' + Math.floor(cnt/length * 100) + '%');
		if(Math.floor(cnt/length * 100) == 100){
			$(requestWindow).find('#'+ RequestSplitter.countId).text(RequestSplitter.rowCount +' / ' + RequestSplitter.rowCount);
		}else{
			$(requestWindow).find('#'+ RequestSplitter.countId).text(blockCount * cnt +' / ' + RequestSplitter.rowCount);
		}
		
		$(requestWindow).find('#'+ RequestSplitter.progressBar).css('width', Math.floor(cnt/length * 200)  + 'px');
		
		
		if( Math.floor(cnt/length * 100) == 100){
			
			$(requestWindow).find('#'+ RequestSplitter.RequestSplitterId).fadeOut(3000, function(){
				$(requestWindow).find('#'+ RequestSplitter.RequestSplitterId).remove();
			});
			$(requestWindow).find('#'+ RequestSplitter.progressBarBG).fadeOut(3000, function(){
				$(requestWindow).find('#'+ RequestSplitter.progressBarBG).remove();
			});
			$(requestWindow).find('#'+ RequestSplitter.progressBar).fadeOut(3000, function(){
				$(requestWindow).find('#'+ RequestSplitter.progressBar).remove();
			});
			$(requestWindow).find('#'+ RequestSplitter.countId).fadeOut(3000, function(){
				$(requestWindow).find('#'+ RequestSplitter.countId).remove();
			});
			$(requestWindow).find('#'+ RequestSplitter.procsssingId).fadeOut(3000, function(){
				$(requestWindow).find('#'+ RequestSplitter.procsssingId).remove();
			});			
			// parent.window.toggleHasNewCheckerPoller( true );
			RequestSplitter.callBack(RequestSplitter.responseList);
		}
	
		
	},
	
	makeAjaxCall : function(url, param){    		
		var ajaxSetting = {
			url: url,
	    	data: param,       		    
	    	async: true,
	    	success: function(response){	    		 	    	
	    		RequestSplitter.successCnt++;
	    		RequestSplitter.processingCnt--;		    			    	
	    		RequestSplitter.index++;
	    		RequestSplitter.responseList.push(response);
	    		RequestSplitter.changeProgressingBar();	    		
	    		
	    		if(RequestSplitter.index < RequestSplitter.arrays.length){	    				
	    			 $.requestTransaction(RequestSplitter.arrays[RequestSplitter.index]);		    			 
	    		}
	    		
	    	},
	    	error: function(response){	    	  	
	    	   	RequestSplitter.failCnt++;
	    	   	RequestSplitter.processingCnt--;	  
	    	   	RequestSplitter.index++;
	    	   	RequestSplitter.responseList.push(response);
	    	   	RequestSplitter.changeProgressingBar();	    	   	
	    	   	if(RequestSplitter.index < RequestSplitter.arrays.length){	    	
	    			$.requestTransaction(RequestSplitter.arrays[RequestSplitter.index]);	    			
	    		}
	    		
	    	}
	   	};
	   	return ajaxSetting;
	},	
	
	call: function(url, param, data, ajaxCnt, blockCount, frame, callBack) {	
		RequestSplitter.callBack = callBack;
		RequestSplitter.init();
		
		var blockKey, blockData;
	    $.each(data, function(key, value){	    	
	    	blockKey = key
	    	blockData = value;
	    });
	    RequestSplitter.rowCount = blockData.length;
	    RequestSplitter.blockCount = blockCount;
	    this.makeProgressBar(frame, blockData.length);		
		var temp = new Array();
		
	    for(var i = 1; i <= blockData.length; i++){	    		    	
	    	if(i % blockCount == 0){	    			    	   
	    		temp.push(blockData[i-1]);	    		
	    		var tempParam = JSON.parse(JSON.stringify(param)); 
	    		tempParam[blockKey] = temp;	
	    		RequestSplitter.arrays.push(this.makeAjaxCall(url, tempParam));
	    		temp = new Array();	    		
	    	}else{
	    		temp.push(blockData[i-1]);	    		
	    		if(i == blockData.length && temp.length > 0){
	    			var tempParam = JSON.parse(JSON.stringify(param)); 
		    		tempParam[blockKey] = temp;	    			 		
	    			RequestSplitter.arrays.push(this.makeAjaxCall(url, tempParam));
	    		}
	    	}	    		    		    	
	    }	    
	    
	    for(var i = 0; i < ajaxCnt; i++){
	    	RequestSplitter.index++;	    	
	    	$.requestTransaction(RequestSplitter.arrays[i]);	
	    	if(RequestSplitter.arrays.length == i+1){	    		
	    		break;
	    	}
	    }
	    
   }
};