
var LayoutViewModel = {
    init: function() {
        var sourceDropdown = [ 'option1', 'option2', 'option3'];

        $(ENV.ID_CMB_FIELD_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_FIELD_2).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_FIELD_3).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        
        $(ENV.ID_IPT_FIELD_POP_1).jqxInput({ });
        $(ENV.ID_IPT_FIELD_POP_2).jqxInput({ });
        $(ENV.ID_IPT_FIELD_POP_3).jqxInput({ });
        $(ENV.ID_IPT_FIELD_POP_4).jqxInput({ });
        $(ENV.ID_IPT_FIELD_POP_5).jqxInput({ });

        $(ENV.ID_IPT_FIELD_1).jqxInput({ });
        $(ENV.ID_IPT_FIELD_2).jqxInput({ });
        $(ENV.ID_IPT_FIELD_3).jqxInput({ });
        $(ENV.ID_IPT_FIELD_4).jqxInput({ });
        $(ENV.ID_IPT_FIELD_5).jqxInput({ });
        $(ENV.ID_IPT_FIELD_6).jqxInput({ });
        $(ENV.ID_IPT_FIELD_7).jqxInput({ });
        $(ENV.ID_IPT_FIELD_8).jqxInput({ });
        $(ENV.ID_IPT_FIELD_9).jqxInput({ });
        $(ENV.ID_IPT_FIELD_10).jqxInput({ });
        $(ENV.ID_IPT_FIELD_11).jqxInput({ });
        $(ENV.ID_IPT_FIELD_12).jqxInput({ });
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();
    });
});
