
var LayoutViewModel = {
    init: function() {
        var fromDtm = new Date(),
            toDtm	= new Date();
        fromDtm.setDate	(fromDtm.getDate() - 30);
        toDtm.setDate	(toDtm.getDate() + 30);

        var sourceDropdown = [ 'option1', 'option2', 'option3', 'option4', 'option5', 'option6', 'option7'];

        $(ENV.ID_IPT_TEMP_SINGLE_1).jqxInput({ });

        $(ENV.ID_CMB_TEMP_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });

        $(ENV.ID_IPT_TEMP_POP_1).jqxInput({ });

        $(ENV.ID_IPT_TEMP_MULTIINPUT_1).jqxInput({ });
        $(ENV.ID_BTN_TEMP_MULTIINPUT_1).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_TEMP_MULTIINPUT_2).jqxInput({ });
        $(ENV.ID_BTN_TEMP_MULTIINPUT_2).on('click', CelloComponent.openMultiInputWindow);

        $(ENV.ID_DAP_TEMP_DATE_1).jqxDateTimeInput({ });

        $(ENV.ID_DAP_TEMP_PERIOD_1).jqxDoubleCalendar({ showWeekNumbers: true, fromValue: fromDtm, toValue: toDtm });

        $(ENV.ID_NUM_TEMP_1).jqxNumberInput({ decimalDigits: 0 ,digits: 3, min: 0, max: 1000 });
        
        $(ENV.ID_FILE_TEMP_1).jqxFileUpload();
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();
    });
});
