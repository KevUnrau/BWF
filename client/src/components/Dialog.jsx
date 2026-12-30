import Button from "./Button";

function Dialog({ ref, title, description, onContinue, onCancel }) {
  return (
    <dialog
      ref={ref}
      className="bg-surface fixed inset-0 m-auto rounded-md p-4 text-text-primary backdrop:bg-app-bg/60"
    >
      <h3>{title}</h3>
      <p>{description}</p>

      <div className="flex justify-end gap-2 mt-2">
        <Button onClick={onContinue} variant="danger">
          Continue
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </dialog>
  );
}

export default Dialog;
