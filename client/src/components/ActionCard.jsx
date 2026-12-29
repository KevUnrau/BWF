function ActionCard({ title, description, children }) {
  return (
    <div className="max-w-md bg-surface rounded-md p-4 my-2">
      <div className="text-bold font-semibold">{title}</div>
      <div className="flex flex-row items-center gap-4">
        <span>{description}</span>
        {children}
      </div>
    </div>
  );
}

export default ActionCard;
