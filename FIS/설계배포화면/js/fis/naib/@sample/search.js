
var LayoutViewModel = {
    init: function() {
        var fromDtm = new Date(),
            toDtm	= new Date();
        fromDtm.setDate	(fromDtm.getDate() - 30);
        toDtm.setDate	(toDtm.getDate() + 30);

        var sourceDropdown = [ 'option1', 'option2', 'option3', 'option4', 'option5', 'option6', 'option7'];

        $(ENV.ID_IPT_SEARCH_SINGLE_1).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_SINGLE_2).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_SINGLE_3).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_SINGLE_4).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_SINGLE_5).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_SINGLE_6).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_SINGLE_7).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_SINGLE_8).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_SINGLE_9).jqxInput({ });
        $(ENV.ID_CMB_SEARCH_COMBO_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_COMBO_2).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_IPT_SEARCH_MULTIINPUT_1).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_MULTIINPUT_1).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_MULTIINPUT_2).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_MULTIINPUT_2).on('click', CelloComponent.openMultiInputWindow);

        $(ENV.ID_IPT_SEARCH_POP_1).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_2).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_3).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_4).jqxInput({ });

        $(ENV.ID_DAP_SEARCH_DATE_1).jqxDateTimeInput({ });
        $(ENV.ID_DAP_SEARCH_DATE_2).jqxDateTimeInput({ });
        $(ENV.ID_DAP_SEARCH_PERIOD_1).jqxDoubleCalendar({ showWeekNumbers: true, fromValue: fromDtm, toValue: toDtm });

        $(ENV.ID_NUM_SEARCH_1).jqxNumberInput({ decimal: 400 });
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();
    });
});
