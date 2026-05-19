import { Link } from "react-router-dom";

//  Spinner
export function Spinner({ size = "md" }) {
  const s = { sm: "w-4 h-4 border-2", md: "w-8 h-8 border-4", lg: "w-12 h-12 border-4" }[size];
  return (
    <div className={`${s} border-blue-200 border-t-blue-600 rounded-full animate-spin`} />
  );
}

export function LoadingScreen() {
  return (
    <div className="flex items-center justify-center min-h-64 w-full">
      <Spinner size="lg" />
    </div>
  );
}

//  ErrorAlert 
export function ErrorAlert({ message, onRetry }) {
  return (
    <div className="m-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center justify-between text-sm">
      <span>⚠️ {message}</span>
      {onRetry && (
        <button onClick={onRetry} className="ml-4 underline hover:no-underline font-medium">
          Дахин оролдох
        </button>
      )}
    </div>
  );
}

//  Button 
export function Button({
  children, onClick, type = "button",
  variant = "primary", size = "md",
  disabled = false, loading = false, className = "",
}) {
  const base = "inline-flex items-center gap-1.5 font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 cursor-pointer";
  const sizes   = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-6 py-2.5 text-base" };
  const variants = {
    primary:   "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-400",
    secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-300",
    danger:    "bg-red-600 text-white hover:bg-red-700 focus:ring-red-400",
    success:   "bg-green-600 text-white hover:bg-green-700 focus:ring-green-400",
    ghost:     "bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-gray-300",
    outline:   "border border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-300",
  };
  return (
    <button type={type} onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${sizes[size]} ${variants[variant]} ${(disabled || loading) ? "opacity-60 cursor-not-allowed" : ""} ${className}`}>
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}

//  Badge 
export function Badge({ children, color = "blue" }) {
  const colors = {
    blue:   "bg-blue-100 text-blue-700",
    green:  "bg-green-100 text-green-700",
    yellow: "bg-yellow-100 text-yellow-800",
    red:    "bg-red-100 text-red-700",
    purple: "bg-purple-100 text-purple-700",
    gray:   "bg-gray-100 text-gray-600",
    orange: "bg-orange-100 text-orange-700",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color] || colors.gray}`}>
      {children}
    </span>
  );
}

//  Modal 
export function Modal({ open, onClose, title, children, width = "max-w-lg" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${width} mx-4 max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-800 text-base">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none w-8 h-8 flex items-center justify-center">&times;</button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

//  ConfirmModal 
export function ConfirmModal({ open, onClose, onConfirm, title, message, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title || "Баталгаажуулах"}>
      <p className="text-gray-600 text-sm mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onClose}>Болих</Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>Устгах</Button>
      </div>
    </Modal>
  );
}

//  Form fields 
export function Input({ label, error, className = "", ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <input {...props}
        className={`border rounded-lg px-3 py-2 text-sm outline-none transition-colors
          ${error ? "border-red-400 focus:border-red-500" : "border-gray-300 focus:border-blue-500"}
          disabled:bg-gray-50`} />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

export function Textarea({ label, error, rows = 4, className = "", ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <textarea rows={rows} {...props}
        className={`border rounded-lg px-3 py-2 text-sm outline-none resize-none transition-colors
          ${error ? "border-red-400 focus:border-red-500" : "border-gray-300 focus:border-blue-500"}
          disabled:bg-gray-50`} />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

export function Select({ label, error, options = [], placeholder, className = "", ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <select {...props}
        className={`border rounded-lg px-3 py-2 text-sm outline-none bg-white transition-colors
          ${error ? "border-red-400" : "border-gray-300 focus:border-blue-500"}
          disabled:bg-gray-50`}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}

//  PageHeader 
export function PageHeader({ title, subtitle, actions, breadcrumbs }) {
  return (
    <div className="mb-6">
      {breadcrumbs && (
        <div className="flex items-center gap-1 text-xs text-gray-400 mb-2 flex-wrap">
          {breadcrumbs.map((b, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span>/</span>}
              {b.to
                ? <Link to={b.to} className="hover:text-blue-600 transition-colors">{b.label}</Link>
                : <span className="text-gray-600 font-medium">{b.label}</span>}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-blue-700">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}

//  Card 
export function Card({ children, className = "" }) {
  return <div className={`bg-white rounded-2xl shadow-sm p-5 ${className}`}>{children}</div>;
}

//  EmptyState 
export function EmptyState({ title = "Мэдээлэл байхгүй", subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-4xl mb-3">📭</div>
      <div className="text-gray-600 font-medium">{title}</div>
      {subtitle && <div className="text-gray-400 text-sm mt-1">{subtitle}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

//  Table 
export function Table({ columns, data, onRowClick, emptyText }) {
  if (!data || data.length === 0) return <EmptyState title={emptyText || "Мэдээлэл байхгүй"} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-gray-100">
            {columns.map((col) => (
              <th key={col.key}
                className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, ri) => (
            <tr key={row.id ?? ri}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-gray-50 transition-colors ${onRowClick ? "cursor-pointer hover:bg-blue-50" : "hover:bg-gray-50"}`}>
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-sm text-gray-700">
                  {col.render ? col.render(row[col.key], row, ri) : (row[col.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

//  AccessDenied 
export function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-5xl mb-4">🔒</div>
      <h2 className="text-xl font-bold text-gray-700 mb-2">Хандах эрхгүй байна</h2>
      <p className="text-gray-500 text-sm">Энэ хуудсыг харах эрх таньд байхгүй байна.</p>
      <Link to="/team5" className="mt-6 text-blue-600 text-sm hover:underline">← Буцах</Link>
    </div>
  );
}
