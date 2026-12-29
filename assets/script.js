Papa.parse("./table/leaderboard.csv", {
  download: true,
  header: true,
  skipEmptyLines: true,
  complete: function(results) {
    if (results.errors && results.errors.length) {
      document.getElementById("wrap").innerHTML =
        "<p>Could not read the leaderboard CSV: " +
        esc(results.errors[0].message) + "</p>";
      return;
    }

    var data = results.data.slice().filter(function(row) {
      return String(row.nickname || "").trim() !== "";
    });

    data.sort(function(a, b) {
      var scoreA = Number(a.total_score) || 0;
      var scoreB = Number(b.total_score) || 0;
      if (scoreB !== scoreA) return scoreB - scoreA;

      var correctA = Number(a.total_correct) || 0;
      var correctB = Number(b.total_correct) || 0;
      if (correctB !== correctA) return correctB - correctA;

      var timeA = Date.parse(a.finished_at_utc) || Number.MAX_SAFE_INTEGER;
      var timeB = Date.parse(b.finished_at_utc) || Number.MAX_SAFE_INTEGER;
      return timeA - timeB;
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

    function formatTime(value) {
      var date = new Date(value);
      if (Number.isNaN(date.getTime())) return "";
      return date.toLocaleString();
    }

    function render(rows) {
      if (!rows.length) {
        document.getElementById("wrap").innerHTML =
          '<p>No leaderboard entries match your search.</p>';
        return;
      }

      var tbody = "";
      rows.forEach(function(row) {
        var rank = data.indexOf(row) + 1;
        var nickname = String(row.nickname || "").trim();
        var score = Number(row.total_score) || 0;
        var correct = Number(row.total_correct) || 0;

        tbody += "<tr>";
        tbody += "<td>" + rank + "</td>";
        tbody += "<td>" + esc(nickname) + "</td>";
        tbody += "<td>" + score.toLocaleString() + "</td>";
        tbody += "<td>" + correct + "</td>";
        tbody += "</tr>";
      });

      document.getElementById("wrap").innerHTML =
        '<table style="border-collapse:collapse;width:100%;">' +
        "<thead><tr><th>#</th><th>Nickname</th><th>Score</th><th>Correct</th></tr></thead>" +
        "<tbody>" + tbody + "</tbody></table>";
    }

    var input = document.getElementById("q");
    input.addEventListener("input", function() {
      var term = input.value.trim().toLowerCase();
      if (!term) {
        render(data);
        return;
      }

      render(data.filter(function(row) {
        return String(row.nickname || "").toLowerCase().includes(term);
      }));
    });

    render(data);
  },
  error: function(error) {
    document.getElementById("wrap").innerHTML =
      "<p>Could not load the leaderboard CSV.</p>";
    console.error(error);
  }
});