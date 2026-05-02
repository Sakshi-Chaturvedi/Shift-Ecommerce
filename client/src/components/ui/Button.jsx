export default function Button({ children, className = '', variant = 'primary', ...props }) {
  const baseClasses = "font-label px-12 py-5 text-sm uppercase tracking-[0.2em] transition-all duration-300 hover:tracking-[0.3em]";
  const variants = {
    primary: "bg-primary hover:bg-primary-dim text-white",
    secondary: "bg-transparent border-b border-outline-variant/20 hover:border-outline-variant text-on-surface",
    white: "bg-white text-primary hover:bg-surface-bright"
  };
  
  return (
    <button 
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
