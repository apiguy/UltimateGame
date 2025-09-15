# Pongsteroids - The Ultimate Game

A thrilling mashup of two arcade classics: Pong and Asteroids! Keep the ball in play while destroying asteroids for points.

## Play Online

Visit [https://apiguy.github.io/UltimateGame/](https://apiguy.github.io/UltimateGame/) to play!

## How to Play

### Controls
- **Left Paddle**: W (up) / S (down)
- **Right Paddle**: ↑ (up) / ↓ (down)

### Gameplay
- Keep the ball in play by hitting it with your paddles
- The ball destroys asteroids on contact
- Large asteroids split into smaller ones when hit
- Score points based on asteroid size:
  - Large asteroids: 20 points
  - Medium asteroids: 50 points
  - Small asteroids: 100 points
- You have 3 lives - lose a life when the ball goes past a paddle
- Game ends when all lives are lost

### Strategy Tips
- Aim the ball by hitting it with different parts of the paddle
- Hit the ball near the paddle edges for sharper angles
- The ball speeds up slightly with each paddle hit
- Work both paddles together to control the ball's trajectory
- Smaller asteroids are worth more points but are harder to hit

## Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/apiguy/UltimateGame.git
   cd UltimateGame
   ```

2. Open `index.html` in your browser or use a local server:
   ```bash
   python -m http.server 8000
   # or
   npx serve
   ```

3. Navigate to `http://localhost:8000`

## Technologies Used

- HTML5 Canvas for rendering
- Vanilla JavaScript for game logic
- CSS3 for styling and effects

## License

MIT License - feel free to use this code for your own projects!

## Credits

Created as a mashup of Pong (1972) and Asteroids (1979), two of the most influential arcade games of all time.