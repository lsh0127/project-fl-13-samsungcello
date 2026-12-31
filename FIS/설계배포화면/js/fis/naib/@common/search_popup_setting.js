
var LayoutViewModel = {
    init: function() {
        var data1 = [
            { html: "<div class='set_txt'>Shipper ID</div>"},
            { html: "<div class='set_txt'>LSP ID</div>"},
            { html: "<div class='set_txt'>LSP Name</div>"},
            { html: "<div class='set_txt'>LSP SCAC</div>"},
         ];
        var data2 = [
            { html: "<div class='set_txt'>LSP Type</div>"},
            { html: "<div class='set_txt'>USE YN</div>"},
            { html: "<div class='set_txt'>Identify No.</div>"},
            { html: "<div class='set_txt'>Nation Cd</div>"},
            { html: "<div class='set_txt'>City Cd</div>"},
            { html: "<div class='set_txt'>City Nm</div>"},
            { html: "<div class='set_txt'>LSP Asset Type</div>"},
            { html: "<div class='set_txt'>LSP Type</div>"},
            { html: "<div class='set_txt'>USE YN</div>"},
            { html: "<div class='set_txt'>Identify No.</div>"},
            { html: "<div class='set_txt'>Nation Cd</div>"},
            { html: "<div class='set_txt'>City Cd</div>"},
            { html: "<div class='set_txt'>City Nm</div>"},
            { html: "<div class='set_txt'>LSP Asset Type</div>"},
        ];
        
        $("#listBoxA").jqxListBox({ allowDrop: true, allowDrag: true, source: data1, width: 420, height: 164,});
        $("#listBoxB").jqxListBox({ allowDrop: true, allowDrag: true, source: data2, width: 420, height: 243,});
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();
    });
});
