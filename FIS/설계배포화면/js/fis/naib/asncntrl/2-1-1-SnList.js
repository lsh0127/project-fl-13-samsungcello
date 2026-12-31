
var ID_GRD_1 = {
    _grid: null,
    _columns: null,

    createGrid : function() {
        this._makeColumns();

        var data = new Array();
        var firstNames = ["Andrew", "Nancy", "Shelley", "Regina", "Yoshi", "Antoni"];
        var lastNames = ["Fuller", "Davolio", "Burke", "Murphy", "Nagase"];
        var productNames = ["Black Tea", "Green Tea", "Caffe Espresso", "Doubleshot Espresso", "Caffe Latte", "White Chocolate Mocha"];
        var priceValues = ["2.25", "1.5", "3.0", "3.3", "4.5", "3.6", "3.8"];

        for (var i = 0; i < 10; i++) {
            var row = {};
            var productindex = Math.floor(Math.random() * productNames.length);
            var price = parseFloat(priceValues[productindex]);
            var quantity = 1 + Math.round(Math.random() * 10);

            row["df1"] = firstNames[Math.floor(Math.random() * firstNames.length)];
            row["df2"] = lastNames[Math.floor(Math.random() * lastNames.length)];
            row["df3"] = productNames[productindex];
            row["df4"] = price;
            row["df5"] = quantity;
            row["df6"] = firstNames[Math.floor(Math.random() * firstNames.length)];
            row["df7"] = lastNames[Math.floor(Math.random() * lastNames.length)];
            row["df8"] = productNames[productindex];
            row["df9"] = price;
            row["df10"] = price * quantity;
            row["df11"] = firstNames[Math.floor(Math.random() * firstNames.length)];
            row["df12"] = lastNames[Math.floor(Math.random() * lastNames.length)];
            row["df13"] = productNames[productindex];
            row["df14"] = price;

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
            height: '478',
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
            { text: 'Route ID', width: 100, align: 'center', cellsalign: 'left', datafield: 'df1' },
            { text: 'Route Name', width: 100, align: 'center', cellsalign: 'left', datafield: 'df2' },
            { text: 'Route Description', width: 160, align: 'center', cellsalign: 'center', datafield: 'df3' },
            { text: 'Route Type', width: 160, align: 'center', cellsalign: 'center', datafield: 'df4' },
            { text: 'Route Group ID', width: 160, align: 'center', cellsalign: 'center', datafield: 'df5' },
            { text: 'Route Group Name', width: 120, align: 'center', cellsalign: 'right', datafield: 'df6' },
            { text: 'Route Group Description', width: 120, align: 'center', cellsalign: 'right', datafield: 'df7' },
            { text: 'Region Name', width: 140, align: 'center', cellsalign: 'right', datafield: 'df8' },
            { text: 'From Node ID', width: 140, align: 'center', cellsalign: 'right', datafield: 'df9' },
            { text: 'From Node Name', width: 180, align: 'center', cellsalign: 'center', datafield: 'df10' },
            { text: 'From node type', width: 180, align: 'center', cellsalign: 'center', datafield: 'df11' },
            { text: 'From Node ID2', width: 140, align: 'center', cellsalign: 'right', datafield: 'df12' },
            { text: 'From Node Name2', width: 180, align: 'center', cellsalign: 'center', datafield: 'df13' },
            { text: 'From node type2', width: 180, align: 'center', cellsalign: 'center', datafield: 'df14' },
        ];
    },
};

var LayoutViewModel = {
    init: function() {
        var sourceDropdown = [ 'option1', 'option2', 'option3'];
        var fromDtm = new Date(),
            toDtm	= new Date();
        fromDtm.setDate	(fromDtm.getDate() - 30);
        toDtm.setDate	(toDtm.getDate() + 30);

        $(ENV.ID_IPT_SEARCH_1).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_2).jqxInput({ });

        $(ENV.ID_IPT_SEARCH_POP_1).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_2).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_3).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_4).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_5).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_6).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_7).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_8).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_9).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_10).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_11).jqxInput({ });

        $(ENV.ID_IPT_SEARCH_PLUS_1).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_1).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_2).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_2).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_3).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_3).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_4).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_4).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_5).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_5).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_6).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_6).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_7).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_7).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_8).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_8).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_9).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_9).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_10).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_10).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_11).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_11).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_12).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_12).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_13).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_13).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_14).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_14).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_15).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_15).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_16).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_16).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_17).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_17).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_PLUS_18).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_PLUS_18).on('click', CelloComponent.openMultiInputWindow);

        $(ENV.ID_CMB_SEARCH_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_2).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_3).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_4).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_5).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_6).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_7).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_8).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_9).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_CMB_SEARCH_10).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });

        $(ENV.ID_DAP_SEARCH_PERIOD_1).jqxDoubleCalendar({ showWeekNumbers: true, fromValue: fromDtm, toValue: toDtm });
        $(ENV.ID_DAP_SEARCH_PERIOD_2).jqxDoubleCalendar({ showWeekNumbers: true, fromValue: fromDtm, toValue: toDtm });
        $(ENV.ID_DAP_SEARCH_PERIOD_3).jqxDoubleCalendar({ showWeekNumbers: true, fromValue: fromDtm, toValue: toDtm });
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();

        ID_GRD_1.createGrid();
    });
});
