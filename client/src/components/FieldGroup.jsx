function FieldGroup({ id, title, description, children, variant = "default" }) {
  const variants = {
    default: "",
    independent: "bg-surface rounded-md py-4 px-2 my-2",
  };
  return (
    <div className={`flex flex-col gap-3 ${variants[variant]}`}>
      <div>
        <label htmlFor={id}>
          <div className="text-base font-semibold">{title}</div>
          {description && <span>{description}</span>}
        </label>
      </div>
      {children}
    </div>
  );
}

export default FieldGroup;
