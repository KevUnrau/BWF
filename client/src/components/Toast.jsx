import Button from "./Button";
import { useEffect } from "react";

function Toast({ message, type, deleteHandler }) {
  useEffect(() => {
    const errorTimeout = 5000;
    const successTimeout = 3000;

    const timeout = setTimeout(
      () => {
        deleteHandler();
      },
      type === "error" ? errorTimeout : successTimeout,
    );

    return () => {
      clearTimeout(timeout);
    };
  }, [deleteHandler]);

  const styles = { success: "bg-green-600", error: "bg-red-600" };
  return (
    <div
      className={`${styles[type]} flex items-center gap-3 rounded p-4 text-white shadow-lg`}
    >
      <span>{message}</span>
      <Button variant="icon" type="button" onClick={deleteHandler}>
        x
      </Button>
    </div>
  );
}

export default Toast;
