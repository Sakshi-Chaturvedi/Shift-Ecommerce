export default function Input({ label, type = 'text', className = '', ...props }) {
  return (
    <div className={`relative ${className}`}>
      <input 
        type={type}
        className="block w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 text-on-surface focus:ring-0 focus:border-primary transition-colors peer placeholder-transparent"
        placeholder={label}
        {...props}
      />
      <label className="absolute left-0 -top-3.5 text-outline text-[10px] font-label uppercase tracking-widest transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-[10px] peer-focus:text-primary">
        {label}
      </label>
    </div>
  );
}
