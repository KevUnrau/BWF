function Form({ title, description, children, onSubmit, variant = "default" }) {
  const variants = {
    default: "max-w-md",
    matchday: "items-center border border-brand",
  };

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className={`flex flex-col gap-2 bg-surface rounded-md p-4 my-2 ${variants[variant]}`}
    >
      {(title || description) && (
        <div>
          <div className="text-xl font-bold">{title}</div>
          {description && <p>{description}</p>}
        </div>
      )}

      {children}
    </form>
  );
}

export default Form;
