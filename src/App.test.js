import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";

// Square buttons come first on the page, before the move list.
function play(moves) {
  moves.forEach((i) => fireEvent.click(screen.getAllByRole("button")[i]));
}

function board() {
  return screen
    .getAllByRole("button")
    .slice(0, 9)
    .map((b) => b.textContent || "-")
    .join("");
}

test("going back to an earlier move works without an error", () => {
  const onError = jest.fn((event) => event.preventDefault());
  window.addEventListener("error", onError);
  render(<App />);
  play([0, 4, 8]);
  fireEvent.click(screen.getByText("Go to move #1"));
  window.removeEventListener("error", onError);

  expect(onError).not.toHaveBeenCalled();
  expect(board()).toBe("X--------");
  expect(screen.getByText("Next player: O")).toBeInTheDocument();
});

test("playing after going back drops the later moves", () => {
  render(<App />);
  play([0, 4, 8]);
  fireEvent.click(screen.getByText("Go to move #1"));
  play([1]);
  expect(board()).toBe("XO-------");
  expect(screen.queryByText("Go to move #3")).not.toBeInTheDocument();
});

test("a winner is shown and ends the game", () => {
  render(<App />);
  play([0, 3, 1, 4, 2, 5]);
  expect(screen.getByText("Winner: X")).toBeInTheDocument();
  expect(board()).toBe("XXXOO----");
});

test("a win on the last square is a win, not a draw", () => {
  render(<App />);
  play([0, 1, 2, 3, 4, 5, 7, 6, 8]);
  expect(screen.getByText("Winner: X")).toBeInTheDocument();
});

test("a full board with no winner is a draw", () => {
  render(<App />);
  play([0, 1, 2, 4, 3, 5, 7, 6, 8]);
  expect(screen.getByText("Draw")).toBeInTheDocument();
});
