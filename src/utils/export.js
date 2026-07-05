export const exportCSV = (data) => {

    const headers = ["ID", "Title", "Severity", "Status", "Date"];

    const rows = data.map(item => [
        item.complaint_id,
        item.title,
        item.severity,
        item.status,
        item.created_at
    ]);

    let csvContent =
        "data:text/csv;charset=utf-8,"
        + [headers, ...rows]
            .map(e => e.join(","))
            .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "soc_incidents.csv");
    document.body.appendChild(link);

    link.click();
};
