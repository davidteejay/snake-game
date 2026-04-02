import { Coordinate } from "../types/types";

export const checkEatsFood = (snakeHead: Coordinate, foodPosition: Coordinate, area: number): boolean => {
  const distanceX = Math.abs(snakeHead.x - foodPosition.x);
  const distanceY = Math.abs(snakeHead.y - foodPosition.y);

  return distanceX < area && distanceY < area; // Assuming snake and food are 10x10, this checks if they overlap
}
