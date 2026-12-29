function Button({
  children,
  className,
  variant = "primary",
  disabled = false,
  type = "button",
  onClick,
}) {
  const variants = {
    primary:
      "cursor-pointer px-4 py-2 mr-1 bg-brand hover:bg-brand-hover active:bg-brand-hover",
    danger:
      "cursor-pointer px-4 py-2 mr-1 bg-red-600 hover:bg-red-700 active:bg-red-700",
    navbar:
      "cursor-pointer px-4 py-2 mr-1 bg-navbar hover:bg-navbar-hover active:bg-navbar-hover font-bold",
    icon: "cursor-pointer p-2 bg-surface hover:bg-surface-hover active:bg-surface-hover",
  };

  const disabledStyles = `cursor-not-allowed bg-gray-600 text-gray-400 ${
    variant !== "icon" ? "px-4 py-2 mr-1" : "p-2"
  }`;

  return (
    <button
      className={`rounded-md text-text-primary transition-colors focus-visible:outline-2 focus-visible:outline-white ${disabled ? disabledStyles : variants[variant]} ${className}`}
      disabled={disabled}
      type={type}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default Button;
