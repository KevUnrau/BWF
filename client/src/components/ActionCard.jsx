function ActionCard({ title, description, children }) {
  return (
    <div className="max-w-md bg-surface rounded-md py-4 px-2 my-2">
      <div className="text-bold font-semibold">{title}</div>
      <div className="flex flex-row items-center gap-4">
        <p>{description}</p>
        {children}
      </div>
    </div>
  );
}

export default ActionCard;
