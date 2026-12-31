
var LayoutViewModel = {
    init: function() {
        var fromDtm = new Date(),
            toDtm	= new Date();
        fromDtm.setDate	(fromDtm.getDate() - 30);
        toDtm.setDate	(toDtm.getDate() + 30);
        
        var sourceDropdown = [ 'option1', 'option2', 'option3', 'option4', 'option5', 'option6', 'option7'];

        // 
        $(ENV.ID_IPT_FIELD_SINGLE_1).jqxInput({ });
        $(ENV.ID_CMB_FIELD_COMBO_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_IPT_FIELD_POP_1).jqxInput({ });
        $(ENV.ID_IPT_FIELD_MULTIINPUT_1).jqxInput({ });
        $(ENV.ID_BTN_FIELD_MULTIINPUT_1).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_DAP_FIELD_DATE_1).jqxDateTimeInput({ });
        $(ENV.ID_NUM_FIELD_1).jqxNumberInput({ decimalDigits: 0 ,digits: 3, min: 0, max: 1000 });
        $(ENV.ID_FILE_FIELD_1).jqxFileUpload();

         // detail
         $(ENV.ID_IPT_FIELD2_1).jqxInput({ });
         $(ENV.ID_IPT_FIELD2_2).jqxInput({ });
         $(ENV.ID_CMB_FIELD2_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
         $(ENV.ID_FILE_FIELD2_1).jqxFileUpload();
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();
    });
});
