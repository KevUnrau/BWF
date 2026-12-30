function Form({ title, description, children, onSubmit, variant = "default" }) {
  const variants = {
    default: "max-w-md",
    matchday: "items-center border border-brand",
  };

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className={`flex flex-col gap-2 bg-surface rounded-md py-4 px-2 my-2 ${variants[variant]}`}
    >
      {(title || description) && (
        <div>
          <div className="text-xl font-bold">{title}</div>
          {description && <p className="font-semibold">{description}</p>}
        </div>
      )}

      {children}
    </form>
  );
}

export default Form;
