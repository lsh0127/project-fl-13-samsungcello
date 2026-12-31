
$(window).on('load', function(){
    preLoad();
})

function preLoad(){
    ui_icoDropdown();
    inputFocus();

    ui_searchAreaToggle();
    ui_searchMoreToggle();
    
    ui_progressBtnWrap();

    ui_fieldDlRowspan();
    ui_accordion();
}

// 
var ui_accordion = function(){
    var $obj = $('.accordion');

    $obj.each(function(){
        var $this = $(this);
        var $btn = $this.find('.accBtn');

        $btn.click( function(){
            var $item = $(this).closest('.acc_item')
            if ($item.hasClass('is_active')) {
               $item.removeClass('is_active');
            } else {
               $item.addClass('is_active');
            }
        });
    });
}

// input 포커스
var inputFocus = function(){
    var $inpMulti = $('.multiinput_box input.jqx-input');

    $inpMulti.each(function(){
        var $this = $(this);
        $this.on({
            focusin: function(){
                $this.closest('.multiinput_box').addClass('is_focus');
            },
            focusout: function(){
                $this.closest('.multiinput_box').removeClass('is_focus');
            }
        })
    })
}

// dlist rowspan
var ui_fieldDlRowspan = function(){
    var $target = $('dl dd[rowspan]');

    $target.each(function(){
        var $this = $(this);
        var idx = $this.parents('.row').index();
        var val = parseInt($this.attr('rowspan'));
        var sum = 0;
        var gap = 16; //.row 와 input 의 height 값 차이 

        for(var i = idx; i <= val; i ++){
            var hgt = $this.parents('dl').find('.row').eq(i).outerHeight();
            sum += hgt; 
        };
        
        $this.css({'position' : 'relative'});
        $this.find('.rowspan_box').css({'height' : sum - gap});
        $this.closest('.col').css({'border' : 'none'});
    });
}

//loaction search
var ui_searchAreaToggle = function(){
    var $btn = $('.naib .tophide');
    $btn.click( function(){
        if ($btn.hasClass('is_active')) {
            $(this).removeClass('is_active');
            $('.search_wrap').slideDown('fast');
        } else {
            $(this).addClass('is_active');
            $('.search_wrap').slideUp('fast');
        }
    });
}

// 검색영역 더보기
var ui_searchMoreToggle = function(){
    var $btn = $('.search_more');
    $btn.click( function(){
        var $wrap = $(this).parents('.search_wrap');
        var $toggleArea = $wrap.find('.search_inner');

        if ($wrap.hasClass('is_active')) {
            $wrap.removeClass('is_active').find('.search_more').html('More Option');
            $toggleArea.slideUp('fast');
            // $('.search_set_over').hide();
        } else {
            $wrap.addClass('is_active').find('.search_more').html('Less Option');
            $toggleArea.slideDown('fast');
        }
    });
}

//dropdwon list
var ui_icoDropdown = function(){
    $('.iconDropdown').each(function(){
        var $this = $(this);

        $this.on('click', function(){
            var $list = $this.find('.list');
            if($this.parents('.pop_wrap').length){
                var parentWdh = $this.parents('.pop_wrap').outerWidth();
            } else {
                var parentWdh = $(window).outerWidth();
            }

            if($this.hasClass('is_active')){
                $this.removeClass('is_active');
            } else {
                $('.iconDropdown').removeClass('is_active');
                $this.addClass('is_active');
                
                var listLeft = $list.offset().left;
                var listWdh = $list.outerWidth();
                
                // 화면 우측에 위치할 경우 좌측정렬로
                if((listLeft + listWdh) > parentWdh){
                    $this.addClass('is_right');
                }
                
                // 영역밖 클릭시 닫기
                $('html').click(function(e){
                    if($(e.target).parents('.iconDropdown').length < 1){
                        $('.iconDropdown').removeClass('is_active');
                    }
                });
            }
        });
    });
}

//progress_btn_list
var ui_progressBtnWrap = function(){
    $('.progress_btn_wrap').each(function(){
        var $this = $(this);
        var $item = $this.find('.inner_box li button');
        var $btnMore = $this.find('.btn_box button');

        $item.each(function(){
            var showLine = 2;
            var limit = parseInt($(this).parents('li').innerHeight()) * showLine;
            var top = $(this).position().top;
            
            if(top > limit){
                $(this).parents('li').addClass('item_hide');
            }
        });

        if ($this.find('.item_hide').length){
            var hiddenItemLen = $this.find('.item_hide').length;
            
            $btnMore.find('.count').text(hiddenItemLen);
            $btnMore.on('click', function(){
                if($this.hasClass('is_active')){
                    $this.removeClass('is_active');
                    $(this).find('.count').show();
                } else {
                    $this.addClass('is_active');
                    $(this).find('.count').hide();
                }
            });
            $btnMore.show(); //20230324 개발요청 : 버튼 사라지고 나서 함수 재 호출시 버튼이 나타나지 않는 현상
        } else {
            $btnMore.hide();
        }
    });
}
