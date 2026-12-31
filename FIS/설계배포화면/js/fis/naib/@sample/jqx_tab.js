
var LayoutViewModel = {
    init: function() {
        $(ENV.ID_TAB_1).jqxTabs({ width: '100%', theme: 'summer' });
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();
    });
});
