/**
 *@namespace
 *@name EXCEL_DOWNLOAD
 *@desc 첼로  엑셀 다운로드  API
 url : \{cello root\}/cello/web/js/common/commonExcel.js
 */
var EXCEL_DOWNLOAD = {

    /**
     * Cello 5.0 Excel Export (CSV) function to make a exCelCsVO
     * @param serviceId 	{string}	//required
     * @param datasetId 	{String}	//required
     * @param params 		{vo}	//required
     * @param colsInfo 		{vo}	//required
     */
    makeParamsForExcelCsv : function(serviceId, datasetId, params, colsInfo, fileName) {

        var actionVO = {
            serviceId : serviceId,
            datasetId : datasetId,
            columnInfo : colsInfo,
            fileName : fileName
        };

        var paramVO = params;

        var excelCsvVO = {
            actions : actionVO,
            params : paramVO
        };

        return JSON.stringify(excelCsvVO);
    },

    /**
     * Cello 5.0 Excel Export (CSV) function
     * @param serviceId 	{string}	//required
     * @param datasetId 	{String}	//required
     * @param params 		{vo}	//required
     * @param colsInfo 		{vo}	//required
     */
    exportExcelCsv : function(serviceId, datasetId, params, colsInfo) {

        var excelCsvVO = EXCEL_DOWNLOAD.makeParamsForExcelCsv(serviceId, datasetId, params, colsInfo, EXCEL_DOWNLOAD.returnCurFileName());

        var $iframe, iframe_doc, iframe_html;

        if (( $iframe = $('#__iframe_for_excel_download__')).length === 0) {
            $iframe = $("<iframe id='__iframe_for_excel_download__'" + " style='display: none' src='about:blank'></iframe>").appendTo("body");
        }

        iframe_doc = $iframe[0].contentWindow || $iframe[0].contentDocument;
        if (iframe_doc.document) {
            iframe_doc = iframe_doc.document;
        }

        iframe_html = "<form id='__excel_csv_frm__' name='__excel_csv_frm__' style='display: none;' action='/cello/adm/excel/csv/download.do' method='post'>" + "<input type='hidden' name='__excel_csv_vo__' value='" + excelCsvVO + "'/>" + "<input type='hidden' name='browserUid' value='" + Cello.getBrowserUid() + "'/>" + "<input type='hidden' name='cellosessionkey' value='" + sessionStorage.getItem("CelloSessionKey") + "'/>" + "</form>";

        iframe_doc.open();
        iframe_doc.write(iframe_html);
        iframe_doc.close();
        $(iframe_doc).find('form').submit();

    },

    /**
     * Cello 5.0 Excel Export function
     * @param url 	{string}	//required
     * @param params 	{vo}	//required
     * @param colsInfo 		{vo}	//required
     */
    exportExcel : function(url, params, colsInfo) {

        var excelVO = {
            params : params,
            columnInfo : colsInfo,
            fileName : EXCEL_DOWNLOAD.returnCurFileName()
        };

        var $iframe, iframe_doc, iframe_html;

        if (( $iframe = $('#__iframe_for_excel_download__')).length === 0) {
            $iframe = $("<iframe id='__iframe_for_excel_download__'" + " style='display: none' src='about:blank'></iframe>").appendTo("body");
        }

        iframe_doc = $iframe[0].contentWindow || $iframe[0].contentDocument;
        if (iframe_doc.document) {
            iframe_doc = iframe_doc.document;
        }

        iframe_html = "<form id='__excel_frm__' name='__excel_frm__' style='display: none;' action='" + url + "' method='post'>" + "<input type='hidden' name='__excel_vo__' value='" + JSON.stringify(excelVO) + "'/>" + "<input type='hidden' name='browserUid' value='" + Cello.getBrowserUid() + "'/>" + "<input type='hidden' name='cellosessionkey' value='" + sessionStorage.getItem("CelloSessionKey") + "'/>" + "</form>";

        iframe_doc.open();
        iframe_doc.write(iframe_html);
        iframe_doc.close();
        $(iframe_doc).find('form').submit();

    },

    returnCurFileName : function() {
        var fullUrl = location.href;
        var fileNameTmp = fullUrl.slice(fullUrl.lastIndexOf("/") + 1, fullUrl.indexOf("?"));
        var onlyFilName = fileNameTmp.slice(0, fileNameTmp.lastIndexOf("."));
        return onlyFilName;
    }
};
