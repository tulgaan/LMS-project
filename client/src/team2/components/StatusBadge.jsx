const styles = {
  "Шалгасан": "bg-emerald-100 text-emerald-700 border-emerald-200",
  "Илгээсэн": "bg-blue-100 text-blue-700 border-blue-200",
  "Засах боломжтой": "bg-amber-100 text-amber-700 border-amber-200",
};

const StatusBadge = ({ status }) => (
  <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${styles[status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
    {status || "Төлөвгүй"}
  </span>
);

export default StatusBadge;
