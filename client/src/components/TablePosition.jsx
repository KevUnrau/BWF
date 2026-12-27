import { MoveUp, MoveDown, Minus } from "lucide-react";

function TablePosition({ position, positionChange }) {
  const positionChangeIcon =
    positionChange === 0 ? (
      <span className="text-gray-300">
        <Minus className="inline" />
      </span>
    ) : positionChange > 0 ? (
      <span className="text-green-600">
        <MoveUp className="inline" /> {positionChange}
      </span>
    ) : (
      <span className="text-red-600">
        <MoveDown className="inline" /> {Math.abs(positionChange)}
      </span>
    );

  return (
    <>
      {position} {positionChangeIcon}
    </>
  );
}

export default TablePosition;
