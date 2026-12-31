
var ID_GRD_1 = {
    _grid: null,
    _columns: null,

    createGrid : function() {
        this._makeColumns();

        var data = new Array();
        var dropdownMenu = ["option1", "option2", "option3", "option4", "option5"];
        var productNames = ["Black Tea", "Green Tea", "Caffe Espresso", "Doubleshot Espresso", "Caffe Latte", "White Chocolate Mocha"];
        var priceValues = ["2.25", "1.5", "3.0", "3.3", "4.5", "3.6", "3.8"];

        for (var i = 0; i < 3; i++) {
            var row = {};
            var productindex = Math.floor(Math.random() * productNames.length);
            var price = parseFloat(priceValues[productindex]);
            var quantity = 1 + Math.round(Math.random() * 10);

            row["df1"] = '';
            row["df2"] = dropdownMenu[Math.floor(Math.random() * dropdownMenu.length)];
            row["df3"] = productNames[productindex];
            row["df4"] = '';
            row["df5"] = quantity;
            row["df6"] = price;

            data[i] = row;
        }
        var source = {
            localdata: data,
            datatype: "array"
        };
        var dataAdapter = new $.jqx.dataAdapter(source, {
            loadComplete: function (data) { },
            loadError: function (xhr, status, error) { }
        });
        
        this._grid = $(ENV.ID_GRD_1).jqxGrid({
            width: '100%',
            height: 175,
            columnsheight: 38,
            rowsheight: 38,

            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: true,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            enableHeaderTooltips: true,

            columns: this._columns,
            source: dataAdapter,
        });
    },

    _makeColumns: function() {
        this._columns = [
            { text: 'Route ID', width: 100, align: 'center', cellsalign: 'left', datafield: 'df1', threestatecheckbox:true, columntype: 'checkbox' },
            { text: 'Route Name', width: 100, align: 'center', cellsalign: 'left', datafield: 'df2', columntype: 'dropdownlist' },
            { text: 'Route Description', width: 160, align: 'center', cellsalign: 'center', datafield: 'df3', columntype: 'textbox' },
            { text: 'Route Type', width: 160, align: 'center', cellsalign: 'center', datafield: 'df4', columntype: 'datetimeinput', cellsformat: 'd' },
            { text: 'Route Group ID', width: 160, align: 'center', cellsalign: 'center', datafield: 'df5', columntype: 'numberinput',
                initeditor: function (row, cellvalue, editor) {
                    editor.jqxNumberInput({ decimalDigits: 0 });
                }
            },
            { text: 'Price',  width: 80, cellsalign: 'right', datafield: 'df6', cellsformat: 'c2', columntype: 'numberinput',
                initeditor: function (row, cellvalue, editor) {
                    editor.jqxNumberInput({ digits: 3 });
                }
            }
        ];
    },
};

var LayoutViewModel = {
    init: function() {
        var fromDtm = new Date(),
            toDtm	= new Date();
        fromDtm.setDate	(fromDtm.getDate() - 30);
        toDtm.setDate	(toDtm.getDate() + 30);

        var sourceDropdown = [ 'option1', 'option2', 'option3', 'option4', 'option5', 'option6', 'option7'];



        $(ENV.ID_IPT_TEMP_GRID_1).jqxInput({ });
        $(ENV.ID_CMB_TEMP_GRID_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_IPT_TEMP_GRID_MULTIINPUT_1).jqxInput({ });
        $(ENV.ID_BTN_TEMP_GRID_MULTIINPUT_1).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_DAP_TEMP_GRID_DATE_1).jqxDateTimeInput({ });

    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();

        ID_GRD_1.createGrid();
    });
});
