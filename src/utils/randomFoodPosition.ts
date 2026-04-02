import { Coordinate } from "../types/types";

export const randomFoodPosition = (maxX: number, maxY: number, snake: Coordinate[]): Coordinate => {
  let x: number;
  let y: number;
  let isOnSnake: boolean;

  do {
    x = Math.floor(Math.random() * maxX);
    y = Math.floor(Math.random() * maxY);
    isOnSnake = snake.some(segment => segment.x === x && segment.y === y);
  } while (isOnSnake);

  return { x, y };
}
