Papa.parse("./table/leaderboard.csv", {
  download: true,
  header: true,
  skipEmptyLines: true,
  complete: function(results) {
    var data = results.data.slice();
    var cols = results.meta.fields || [];

    data.sort(function(a, b) {
      var scoreDifference = Number(b.total_score || 0) - Number(a.total_score || 0);
      if (scoreDifference !== 0) return scoreDifference;

      var timeA = Date.parse(a.finished_at_utc);
      var timeB = Date.parse(b.finished_at_utc);
      return timeA - timeB;
    });

    data.forEach(function(row, index) {
      row.rank = index + 1;
    });

    function esc(value) {
      return String(value == null ? "" : value).replace(/[&<>"']/g, function(character) {
        if (character === "&") return "&amp;";
        if (character === "<") return "&lt;";
        if (character === ">") return "&gt;";
        if (character === '"') return "&quot;";
        return "&#39;";
      });
    }

    function render(rows) {
      var thead = "<tr><th>#</th>";
      cols.forEach(function(column) {
        thead += "<th>" + esc(column) + "</th>";
      });
      thead += "</tr>";

      var tbody = "";
      rows.forEach(function(row) {
        tbody += "<tr><td>" + row.rank + "</td>";
        cols.forEach(function(column) {
          tbody += "<td>" + esc(row[column]) + "</td>";
        });
        tbody += "</tr>";
      });

      document.getElementById("wrap").innerHTML =
        '<table style="border-collapse:collapse;width:100%;"><thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table>';
    }

    var input = document.getElementById("q");
    input.addEventListener("input", function() {
      var term = input.value.trim().toLowerCase();
      if (!term) {
        render(data);
        return;
      }

      render(data.filter(function(row) {
        return cols.some(function(column) {
          return String(row[column] == null ? "" : row[column]).toLowerCase().includes(term);
        });
      }));
    });

    render(data);
  }
});