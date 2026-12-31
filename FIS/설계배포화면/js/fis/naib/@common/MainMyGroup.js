
var LayoutViewModel = {
    init: function() {
        var sourceDropdown = [ 'option1', 'option2', 'option3', 'option4', 'option5', 'option6', 'option7'];

        $(ENV.ID_CMB_FIELD_COMBO_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();
    });
});
