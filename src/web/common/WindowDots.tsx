export function WindowDots() {
  return (
    <span aria-hidden style={{ display: "flex", gap: "0.5em" }}>
      {["#ff6c67", "#ffbf57", "#57cd85"].map((color) => (
        <i key={color} style={{ width: "0.74em", height: "0.74em", borderRadius: "50%", background: color }} />
      ))}
    </span>
  );
}
