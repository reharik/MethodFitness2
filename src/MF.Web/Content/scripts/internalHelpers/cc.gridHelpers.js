
// A list column marked .FormatValue(GridColumnFormatter.Phone) is drawn as a tel: link,
// the same way the grid's own "email" formatter draws a mailto: link. The number is shown
// as it was typed; the link carries only its digits (and a leading +).
$.fn.fmatter.phone = function(cellval, opts) {
    if($.fmatter.isEmpty(cellval)) {
        return $.fn.fmatter.defaultFormat(cellval, opts);
    }
    var number = String(cellval).replace(/[^0-9+]/g, "");
    // too few digits to be a phone number (a note typed into the field, say): leave it as text
    if(number.replace("+", "").length < 7) { return cellval; }
    return "<a href=\"tel:" + number + "\">" + cellval + "</a>";
};

cc.gridMultiSelect = (function(){
    return {
        getCheckedBoxes: function(gridContainerName) {
            var name = gridContainerName?"#"+gridContainerName: "#gridContainer";
            var ids = [];
            $($(name).jqGrid('getGridParam', 'selarrrow')).each(function(idx, item) { ids.push(item) });
            return ids;
        }
    }
}());

cc.gridHelper= (function(){
    return {
        adjustSize: function($gridSelector){
            var $el = $gridSelector.parents(".content-inner:eq(0)");
            var h = $(window).height()-$("#main-header").height();
            $el.height(h-80);
            $gridSelector.setGridHeight($el.height()-31  );
            $gridSelector.setGridWidth($el.width()-2);
        },
        adjustSortStyles: function(index,iCol,sortorder) {
            $('.ui-jqgrid th').removeClass('is-sorted');
            $('.ui-jqgrid th[aria-selected="true"]').addClass('is-sorted');
        },
        getCheckedBoxes: function($gridContainer) {
            var ids = [];
            $($gridContainer.jqGrid('getGridParam', 'selarrrow')).each(function(idx, item) { ids.push(item) });
            return ids;
        },
        // Phones: makes each column just wide enough for its heading and its widest value,
        // so a date column is narrow and a name column is as wide as the longest name.
        // Used where the list scrolls sideways (see shrinkToFit in jquery.cc.grid.js);
        // on a desktop the columns stretch to fill the screen and this is not called.
        fitColumnsToContent: function($grid) {
            var table = $grid[0];
            if (!table || !table.grid || !table.p) return;
            var MIN = 44, MAX = 240, CELL_PADDING = 14, HEADER_PADDING = 34, ROWS_MEASURED = 2000;
            var columns = table.p.colModel, headers = table.grid.headers, cols = table.grid.cols;
            var pen = document.createElement("canvas").getContext("2d");
            var fontOf = function(el) {
                var s = window.getComputedStyle(el);
                return s.fontStyle + " " + s.fontWeight + " " + s.fontSize + " " + s.fontFamily;
            };
            var textWidth = function(text) { return Math.ceil(pen.measureText($.trim(text)).width); };
            var rows = table.rows;   // rows[0] is jqGrid's own sizing row
            var last = Math.min(rows.length, ROWS_MEASURED + 1);
            var cellFont = rows.length > 1 ? fontOf(rows[1].cells[0]) : null;
            var total = 0;
            for (var i = 0; i < columns.length; i++) {
                if (columns[i].hidden) continue;
                var width;
                if (columns[i].name === "cb") {
                    width = MIN;   // the tick box
                } else {
                    pen.font = fontOf(headers[i].el);
                    width = textWidth($(headers[i].el).text()) + HEADER_PADDING;
                    if (cellFont) pen.font = cellFont;
                    for (var r = 1; r < last; r++) {
                        var cell = rows[r].cells[i];
                        if (!cell) continue;
                        var picture = cell.getElementsByTagName("img")[0];
                        var needed = (picture ? (picture.width || 20) : textWidth(cell.textContent || "")) + CELL_PADDING;
                        if (needed > width) width = needed;
                    }
                    width = Math.max(MIN, Math.min(MAX, width));
                }
                columns[i].width = width;
                headers[i].width = width;
                headers[i].el.style.width = width + "px";
                if (cols[i]) cols[i].style.width = width + "px";
                total += width;
            }
            table.p.tblwidth = total;
            $("table:first", table.grid.hDiv).css("width", total + "px");
            $(table).css("width", total + "px");
            // Headings and cells carry different padding, so the same width draws differently
            // in each; nudge every heading to the width its column of cells actually came out at.
            for (var h = 0; h < columns.length; h++) {
                if (columns[h].hidden || !cols[h]) continue;
                var drawnOver = headers[h].el.offsetWidth - cols[h].offsetWidth;
                if (drawnOver !== 0) headers[h].el.style.width = (columns[h].width - drawnOver) + "px";
            }
            $("table:first", table.grid.hDiv).css("width", table.offsetWidth + "px");
        }
    }
}());




