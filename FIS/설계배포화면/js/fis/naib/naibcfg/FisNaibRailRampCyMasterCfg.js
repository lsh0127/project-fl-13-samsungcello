
var ID_GRD_1 = {
    _grid: null,
    _columns: null,

    createGrid : function() {
        this._makeColumns();
        // this._makeColumnGroups();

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
            height: '935',
            editable: true,
            columnsmenu: true,
            columnsresize: true,
            sortable: true,
            filterable: true,
            columnsheight: 38,
            rowsheight: 38,
            altrows: true,
            altstart: 1,
            autoshowcolumnsmenubutton: true,
            enableHeaderTooltips: true,

            columns: this._columns,
            columngroups: this._columnGroups,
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

var ID_GRD_2 = {
    _grid: null,
    _columns: null,

    createGrid : function() {
        this._makeColumns();
        // this._makeColumnGroups();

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
        
        this._grid = $(ENV.ID_GRD_2).jqxGrid({
            width: 'calc(100%)',
            height: '157',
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
            columngroups: this._columnGroups,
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

var ID_GRD_3 = {
    _grid: null,
    _columns: null,

    createGrid : function() {
        this._makeColumns();
        // this._makeColumnGroups();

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
        
        this._grid = $(ENV.ID_GRD_3).jqxGrid({
            width: '100%',
            height: '157',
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
            columngroups: this._columnGroups,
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

        $(ENV.ID_IPT_SEARCH_INPUT_1).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_INPUT_2).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_INPUT_3).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_INPUT_4).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_INPUT_5).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_INPUT_6).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_INPUT_7).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_INPUT_8).jqxInput({ });
        $(ENV.ID_CMB_SEARCH_COMBO_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
        $(ENV.ID_IPT_SEARCH_POP_1).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_POP_2).jqxInput({ });
        $(ENV.ID_IPT_SEARCH_MULTIINPUT_1).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_MULTIINPUT_1).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_MULTIINPUT_2).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_MULTIINPUT_2).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_MULTIINPUT_3).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_MULTIINPUT_3).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_SEARCH_MULTIINPUT_4).jqxInput({ });
        $(ENV.ID_BTN_SEARCH_MULTIINPUT_4).on('click', CelloComponent.openMultiInputWindow);
        $(ENV.ID_IPT_DETAIL_INPUT_1).jqxInput({ });
        $(ENV.ID_IPT_DETAIL_INPUT_2).jqxInput({ });
        $(ENV.ID_IPT_DETAIL_INPUT_3).jqxInput({ });
        $(ENV.ID_CMB_DETAIL_COMBO_1).jqxDropDownList({ source: sourceDropdown, selectedIndex: 0, });
    },
};

$(document).ready(function() {
    $.when(
    ).done(function(){
        LayoutViewModel.init();

        ID_GRD_1.createGrid();
        ID_GRD_2.createGrid();
        ID_GRD_3.createGrid();
    });
});
