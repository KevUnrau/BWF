function Club({ name, shortName, iconSrc, iconPosition }) {
  return (
    <>
      {iconPosition === "left" && (
        <img className="club-icon" src={iconSrc} alt={name}></img>
      )}
      <span className="md:hidden">{shortName}</span>
      <span className="hidden md:inline">{name}</span>
      {iconPosition === "right" && (
        <img className="club-icon" src={iconSrc} alt={name}></img>
      )}
    </>
  );
}

export default Club;
