$(function(){
    $('.button_toggle_list').addClass('is_active');
    $('.work_list > li').addClass('is_active');
    $('.inner_list > li.page .kind').text('page');
    $('.inner_list > li.popup .kind').text('popup');

    $('.inner_list > li').each(function(){
        var $this = $(this);
        var root = $this.parents('li').find('.title_box .root').text();
        var file = $this.find('.file').text();

        if($this.hasClass('comm')){
            $this.find('.file a').attr('href', './' + file + '.html');
        } else {
            $this.find('.file a').attr('href', './' + root + file + '.html');
        };
        $this.find('.file').on({
            mouseenter: function(){
                var url = $this.find('.file a').attr('href');
                $('.preview iframe').attr('src', url);
                $('.preview').show();
            },
            mouseleave: function(){
                $('.preview').hide();
            }
        });

        // 최신업데이트 표시 - index.html에서 날짜추가
        // var latestArr = ['2023-03-10', '2023-03-14'];
        var $date = $this.find('.date').text();
        function checkLatest(){
            for(idx in latestArr){
                // console.log(latestArr[idx]);
                if(latestArr[idx] === $date){
                    $this.addClass('new_page' + idx);
                }
            }
        }
        checkLatest();
    });

    $('.work_list .title_box').on('click', function(){
        var $li = $(this).closest('li');
        if($li.hasClass('is_active')){
            $li.removeClass('is_active');
        } else {
            $li.addClass('is_active');
        }
    });

    $('.button_toggle_list').on('click', function(){
        if($(this).hasClass('is_active')){
            $(this).removeClass('is_active');
            $('.work_list > li').removeClass('is_active');
        } else {
            $(this).addClass('is_active');
            $('.work_list > li').addClass('is_active');
        }
    });

    $('.count_box').each(function(){
        var $this = $(this);
        if($this.hasClass('whole')){
            var countAll = $('.inner_list li').length,
                countFin = $('.inner_list li.fin').length,
                countIng = $('.inner_list li.ing').length,
                countWait = $('.inner_list li.wait').length,
                countComm = $('.inner_list li.comm').length,
                countKeep = $('.inner_list li.keep').length,
                countDel = $('.inner_list li.del').length;
        } else {
            var countAll = $this.closest('li').find('.inner_list li').length,
                countFin = $this.closest('li').find('.inner_list li.fin').length,
                countIng = $this.closest('li').find('.inner_list li.ing').length,
                countWait = $this.closest('li').find('.inner_list li.wait').length,
                countComm = $this.closest('li').find('.inner_list li.comm').length,
                countKeep = $this.closest('li').find('.inner_list li.keep').length,
                countDel = $this.closest('li').find('.inner_list li.del').length;
        }

        var totalAll = countFin + countIng + countWait + countComm + countKeep + countDel;
        var totalFin = countFin + countComm + countKeep + countDel;
        var totalIng = countIng + countWait;

        $this.find('.total').text(totalAll + ' / ' + totalFin + ' / ' + totalIng);
        $this.find('.all').text(countAll);
        $this.find('.fin').text(countFin);
        $this.find('.ing').text(countIng);
        $this.find('.wait').text(countWait);
        $this.find('.comm').text(countComm); 
        $this.find('.keep').text(countKeep);
        $this.find('.del').text(countDel);
    });

    $('[filter]').each(function(){
        var $this = $(this);
        var $condition = $this.attr('filter');

        $this.change(function(){
            var $selected = $(this).find('option:selected').text();

            $('[filter]').not($(this)).find('option:eq(0)').prop('selected', true);
            $('.inner_list li').hide();
            $('.t_body [class=' + $condition + ']').each(function(){
                var $this = $(this);
                var $li = $this.parent('li');
                var $text = $this.text();

                if($text == $selected){
                    $li.show();
                };
            });

            if($this.val() === 'all'){
                $('.inner_list li').show();
            }
        });
    });
});