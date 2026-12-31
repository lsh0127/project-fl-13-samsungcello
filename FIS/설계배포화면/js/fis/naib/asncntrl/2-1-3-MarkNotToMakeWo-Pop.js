
var LayoutViewModel = {
    init: function() {
        var sourceDropdown = [ 'option1', 'option2', 'option3'];
        
        $(ENV.ID_CMB_FIELD_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();
    });
});
