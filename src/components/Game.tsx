import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View, LayoutChangeEvent, Text } from 'react-native';
import { Colors } from '../styles/colors';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Coordinate, Direction, GestureEventType } from '../types/types';
import { useState, useEffect, useMemo } from 'react';
import Snake from './Snake';
import { checkGameOver } from '../utils/checkGameOver';
import Food from './Food';
import { checkEatsFood } from '../utils/checkEatsFood';
import { randomFoodPosition } from '../utils/randomFoodPosition';
import Header from './Header';

const SNAKE_INITIAL_POSITION: Coordinate[] = [{ x: 1, y: 1 }];
const FOOD_INITIAL_POSITION: Coordinate = { x: 5, y: 20 };
const SCORE_INCREMENT = 10;

export default function Game() {
  const [direction, setDirection] = useState<Direction>(Direction.Right);
  const [snake, setSnake] = useState<Coordinate[]>(SNAKE_INITIAL_POSITION);
  const [food, setFood] = useState<Coordinate>(FOOD_INITIAL_POSITION);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  const [layout, setLayout] = useState<{ width: number; height: number } | undefined>(undefined);

  // Calculate move interval based on score to increase difficulty as the player progresses
  const MOVE_INTERVAL = Math.max(20, 100 - Math.floor(score / SCORE_INCREMENT) * 5);

  const GAME_BOUNDS = useMemo(() => {
    const xMin = 0;
    const yMin = 0;

    if (!layout) {
      return;
    }
    
    const { width, height } = layout // Use layout dimensions if available, otherwise fallback to window dimensions

    const xMax = Math.floor((width - 34) / 10); // 24 for the boundaries' total horizontal padding, plus additional margin of 12 on each side
    const yMax = Math.floor((height - 34) / 10); // 24 for the boundaries' total vertical padding, plus additional margin of 12 on each side

    return { xMin, xMax, yMin, yMax };
  }, [layout]);

  const moveSnake = () => {
    if (!GAME_BOUNDS) {
      return;
    }

    const snakeHead = snake[0];
    const newHead = { ...snakeHead }; // create a copy

    if (checkGameOver(newHead, GAME_BOUNDS, snake.slice(1))) {
      alert("Game Over!");
      setIsGameOver(prev => !prev);
      return;
    }
    
    switch (direction) {
      case Direction.Up:
        newHead.y -= 1;
        break;
      case Direction.Down:
        newHead.y += 1;
        break;
      case Direction.Left:
        newHead.x -= 1;
        break;
      case Direction.Right:
        newHead.x += 1;
        break;
      default:
        break;
    }

    if (checkEatsFood(newHead, food, 2)) {
      setFood(randomFoodPosition(GAME_BOUNDS.xMax, GAME_BOUNDS.yMax, snake)); // Pass the max bounds to ensure food spawns within the area
      setSnake((prev) => [newHead, ...prev]); // Add new head without removing tail to grow the snake
      setScore((prev) => prev + SCORE_INCREMENT);
      // Generate new food position
    } else {
      setSnake(prev => [newHead, ...prev.slice(0, -1)]);
    }
  }

  const handleGesture = (event: GestureEventType) => {
    const { translationX, translationY } = event;

    if (Math.abs(translationX) > Math.abs(translationY)) {
      if (translationX > 0 && direction !== Direction.Left) {
        setDirection(Direction.Right);
      } else if (translationX < 0 && direction !== Direction.Right) {
        setDirection(Direction.Left);
      }
    } else {
      if (translationY > 0 && direction !== Direction.Up) {
        setDirection(Direction.Down);
      } else if (translationY < 0 && direction !== Direction.Down) {
        setDirection(Direction.Up);
      }
    }
  }

  const handleLayoutChange = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    // Update GAME_BOUNDS based on the new layout dimensions
    // This is necessary to ensure that the snake and food stay within the visible area, especially when the device orientation changes or when the app is used on different screen sizes
    setLayout({ width, height });
  }

  const pauseGame = () => {
    setIsPaused(prev => !prev);
  }

  const reloadGame = () => {
    setSnake(SNAKE_INITIAL_POSITION);
    setFood(FOOD_INITIAL_POSITION);
    setDirection(Direction.Right);
    setIsGameOver(false);
    setScore(0);
    setIsPaused(false);
  }

  useEffect(() => {
    if (!isGameOver) {
      const intervalId = setInterval(() => {
        !isPaused && moveSnake();
      }, MOVE_INTERVAL);

      return () => clearInterval(intervalId);
    }
  }, [snake, isGameOver, isPaused, layout, score]);

  const panGesture = Gesture.Pan()
    .onUpdate(handleGesture)

  return (
    <GestureDetector gesture={panGesture}>
      <SafeAreaView style={styles.container}>
        <Header isPaused={isPaused} reloadGame={reloadGame} pauseGame={pauseGame}>
          <Text style={styles.score}>{score}</Text>
        </Header>
        <View style={styles.boundaries} onLayout={handleLayoutChange}>
          <Snake snake={snake} />
          <Food {...food} />
        </View>
      </SafeAreaView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primary,
    flex: 1,
  },
  boundaries: {
    flex: 1,
    borderColor: Colors.primary,
    borderWidth: 12,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    backgroundColor: Colors.background,
  },
  score: {
    fontSize: 22,
    color: Colors.primary,
    fontWeight: "bold",
  }
})
