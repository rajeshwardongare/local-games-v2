#!/usr/bin/env python3
"""
Space Invaders Clone - Space Invador Game
A single-file Python implementation using Pygame

Requirements:
  pygame >= 2.5.0

Installation Options:

1. Quick start (uses global packages):
   pip install pygame
   python space-invader-game.py

2. Isolated environment (recommended):
   - Linux/macOS: ./setup-venv.sh
   - Windows: setup-venv.bat
   Or manually:
     python3 -m venv venv
     source venv/bin/activate  # or .\\venv\\Scripts\\activate
     pip install -r requirements.txt
     python space-invader-game.py

Controls:
  <- -> Arrow keys to move left/right
  SPACE to shoot
  ESC to quit
"""

try:
    import pygame
except ImportError:
    print("Pygame is required to run this game.")
    print("")
    print("Installation options:")
    print("  1. Quick install (uses global packages):")
    print("     pip install pygame")
    print()
    print("  2. Isolated environment (recommended):")
    print("     - Linux/macOS: ./setup-venv.sh")
    print("     - Windows: setup-venv.bat")
    print()
    print("  Or manually create virtual environment:")
    print("     python3 -m venv venv")
    print("     source venv/bin/activate  # or .\\\\venv\\\\Scripts\\\\activate")
    print("     pip install -r requirements.txt")
    print("")
    input("Press Enter to exit...")
    exit(1)

import math
import random
from typing import List, Tuple


class Settings:
    """Game configuration and constants (speeds are in pixels/second)."""
    WIDTH = 800
    HEIGHT = 600
    FPS = 60

    PLAYER_WIDTH = 50
    PLAYER_HEIGHT = 40
    PLAYER_SPEED = 300

    ALIEN_ROWS = 5
    ALIEN_COLS = 11
    ALIEN_WIDTH = 40
    ALIEN_HEIGHT = 32
    ALIEN_PADDING = 15
    ALIEN_BASE_SPEED = 45
    ALIEN_DROP_Y = 22
    ALIEN_START_Y = 75

    BULLET_WIDTH = 4
    BULLET_HEIGHT = 12
    PLAYER_BULLET_SPEED = -450
    ALIEN_BULLET_SPEED = 200
    MAX_PLAYER_BULLETS = 3
    MAX_ALIEN_BULLETS = 5
    ALIEN_SHOOT_CHANCE = 0.45  # Expected shots per second from the whole formation

    EXPLOSION_LIFETIME = 0.5  # seconds
    PARTICLE_LIFETIME = 0.5


class Player:
    """Player spaceship."""

    def __init__(self):
        self.width = Settings.PLAYER_WIDTH
        self.height = Settings.PLAYER_HEIGHT
        self.x = Settings.WIDTH // 2 - self.width // 2
        self.y = Settings.HEIGHT - self.height - 12
        self.speed = Settings.PLAYER_SPEED
        self.alive = True
        self._dt = 0.0

    def handle_input(self, keys) -> None:
        """Handle player movement based on keyboard input."""
        if not self.alive:
            return

        if keys[pygame.K_LEFT]:
            self.x = max(0, self.x - self.speed * self._dt)
        if keys[pygame.K_RIGHT]:
            self.x = min(Settings.WIDTH - self.width, self.x + self.speed * self._dt)

    def set_dt(self, dt: float) -> None:
        self._dt = dt

    def get_rect(self) -> pygame.Rect:
        """Slightly inset hitbox so near misses feel fair."""
        return pygame.Rect(
            self.x + 8, self.y + 6,
            self.width - 16, self.height - 12
        )

    def draw(self, screen: pygame.Surface) -> None:
        """Draw the player ship using pixel-art style shapes."""
        points = [
            (self.x + self.width // 2, self.y),
            (self.x + self.width * 0.3, self.y + self.height * 0.4),
            (self.x + self.width * 0.15, self.y + self.height * 0.7),
            (self.x + self.width * 0.85, self.y + self.height * 0.7),
            (self.x + self.width * 0.7, self.y + self.height * 0.4),
        ]
        pygame.draw.polygon(screen, '#00ff00', points)

        # Flashing engine glow
        if pygame.time.get_ticks() % 200 < 100:
            pygame.draw.rect(
                screen, '#ffff00',
                (self.x + self.width * 0.2, self.y + self.height - 8, 10, 8)
            )
            pygame.draw.rect(
                screen, '#ffff00',
                (self.x + self.width * 0.68, self.y + self.height - 8, 10, 8)
            )


class Alien:
    """Alien invader."""

    def __init__(self, row: int, col: int, game_width: int, total_cols: int):
        self.row = row
        self.col = col
        self.width = Settings.ALIEN_WIDTH
        self.height = Settings.ALIEN_HEIGHT

        formation_width = total_cols * (self.width + Settings.ALIEN_PADDING) - Settings.ALIEN_PADDING
        start_x = (game_width - formation_width) // 2

        self.x = start_x + col * (self.width + Settings.ALIEN_PADDING)
        self.y = Settings.ALIEN_START_Y + row * (self.height + Settings.ALIEN_PADDING)
        self.alive = True

    def get_rect(self) -> pygame.Rect:
        return pygame.Rect(self.x, self.y, self.width, self.height)

    def draw(self, screen: pygame.Surface) -> None:
        """Draw the alien using pixel-art style shapes."""
        colors = ['#ffff00', '#ff8800']

        pygame.draw.rect(
            screen, colors[0],
            (self.x + 5, self.y + 5, self.width - 10, self.height - 10)
        )
        pygame.draw.line(
            screen, colors[1],
            (self.x + 8, self.y + 5), (self.x + 12, self.y - 3), 2
        )
        pygame.draw.line(
            screen, colors[1],
            (self.x + self.width - 12, self.y + 5),
            (self.x + self.width - 8, self.y - 3), 2
        )
        pygame.draw.rect(screen, '#000000', (self.x + 10, self.y + 12, 6, 4))
        pygame.draw.rect(screen, '#000000', (self.x + self.width - 16, self.y + 12, 6, 4))
        pygame.draw.polygon(screen, '#000000', [
            (self.x + 18, self.y + 22),
            (self.x + 22, self.y + 24),
            (self.x + 26, self.y + 22),
        ])
        for offset in (8, self.width // 2 - 3, self.width - 12):
            pygame.draw.rect(
                screen, colors[0],
                (self.x + offset, self.y + self.height - 5, 6, 5)
            )


class Bullet:
    """Projectile bullet."""

    def __init__(self, x: float, y: float, is_player: bool):
        self.width = Settings.BULLET_WIDTH
        self.height = Settings.BULLET_HEIGHT
        self.x = x
        self.y = y
        self.is_player = is_player
        self.speed = Settings.PLAYER_BULLET_SPEED if is_player else Settings.ALIEN_BULLET_SPEED
        self.dead = False

    def update(self, dt: float) -> None:
        self.y += self.speed * dt
        if self.y + self.height < 0 or self.y > Settings.HEIGHT:
            self.dead = True

    def get_rect(self) -> pygame.Rect:
        return pygame.Rect(self.x, self.y, self.width, self.height)

    def draw(self, screen: pygame.Surface) -> None:
        color = '#00ffff' if self.is_player else '#ff3333'
        pygame.draw.rect(screen, color, (self.x, self.y, self.width, self.height))


class Explosion:
    """Explosion effect with a short lifetime."""

    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y
        self.age = 0.0
        self.max_age = Settings.EXPLOSION_LIFETIME
        self.dead = False

    def update(self, dt: float) -> None:
        self.age += dt
        if self.age >= self.max_age:
            self.dead = True

    def draw(self, screen: pygame.Surface) -> None:
        progress = min(1.0, self.age / self.max_age)
        radius = int(6 + progress * 26)
        # Fade from bright yellow to red as the explosion expands.
        color = (
            255,
            max(0, int(220 - progress * 180)),
            max(0, int(60 - progress * 60)),
        )
        pygame.draw.circle(screen, color, (int(self.x), int(self.y)), radius, 2)
        if progress < 0.6:
            pygame.draw.circle(
                screen, (255, 255, 180),
                (int(self.x), int(self.y)), max(2, radius // 3)
            )


class Particle:
    """Small fading spark."""

    def __init__(self, x: float, y: float, vx: float, vy: float):
        self.x = x
        self.y = y
        self.vx = vx
        self.vy = vy
        self.age = 0.0
        self.max_age = Settings.PARTICLE_LIFETIME
        self.dead = False

    def update(self, dt: float) -> None:
        self.x += self.vx * dt
        self.y += self.vy * dt
        self.vx *= 0.96
        self.vy *= 0.96
        self.age += dt
        if self.age >= self.max_age:
            self.dead = True

    def draw(self, screen: pygame.Surface) -> None:
        progress = min(1.0, self.age / self.max_age)
        color = (255, max(0, int(200 - progress * 160)), 0)
        pygame.draw.circle(
            screen, color, (int(self.x), int(self.y)),
            max(1, int(4 * (1 - progress)))
        )


class Game:
    """Main game class."""

    def __init__(self):
        pygame.init()
        pygame.display.set_caption("Space Invaders - Space Invador Game")

        self.screen = pygame.display.set_mode((Settings.WIDTH, Settings.HEIGHT))
        self.clock = pygame.time.Clock()

        # Fonts must be created after the display is initialized.
        self.font = pygame.font.Font(None, 30)
        self.big_font = pygame.font.Font(None, 64)

    def init_game(self) -> None:
        """Initialize (or reset) all game state."""
        self.player = Player()
        self.aliens: List[Alien] = []
        self.bullets: List[Bullet] = []
        self.explosions: List[Explosion] = []
        self.particles: List[Particle] = []
        self.score = 0
        self.wave = 1
        self.alien_direction = 1  # 1 = right, -1 = left
        self.game_over = False
        self.win = False

    def setup_alien_grid(self) -> int:
        """Create the alien formation and return the number of aliens."""
        rows = Settings.ALIEN_ROWS
        cols = Settings.ALIEN_COLS
        self.aliens = [
            Alien(row, col, Settings.WIDTH, cols)
            for row in range(rows)
            for col in range(cols)
        ]
        self.alien_direction = 1
        return len(self.aliens)

    def shoot(self) -> None:
        """Fire a player bullet if the on-screen limit allows it."""
        if not self.player.alive or self.game_over or self.win:
            return

        player_bullets = sum(1 for b in self.bullets if b.is_player and not b.dead)
        if player_bullets >= Settings.MAX_PLAYER_BULLETS:
            return

        x = self.player.x + self.player.width / 2 - Settings.BULLET_WIDTH / 2
        y = self.player.y - Settings.BULLET_HEIGHT
        self.bullets.append(Bullet(x, y, True))

    def spawn_explosion(self, x: float, y: float) -> None:
        self.explosions.append(Explosion(x, y))
        for _ in range(8):
            angle = random.uniform(0, math.pi * 2)
            speed = random.uniform(60, 180)
            self.particles.append(Particle(
                x, y, math.cos(angle) * speed, math.sin(angle) * speed
            ))

    def move_aliens(self, dt: float) -> None:
        """Move the whole formation sideways and drop it at the edges."""
        alive = [a for a in self.aliens if a.alive]
        if not alive:
            return

        speed = Settings.ALIEN_BASE_SPEED * (1 + (self.wave - 1) * 0.2)
        step = speed * dt * self.alien_direction

        for alien in alive:
            alien.x += step

        hit_edge = any(
            alien.x <= 0 or alien.x + alien.width >= Settings.WIDTH
            for alien in alive
        )
        if hit_edge:
            self.alien_direction *= -1
            for alien in alive:
                alien.x = max(0, min(Settings.WIDTH - alien.width, alien.x))
                alien.y += Settings.ALIEN_DROP_Y

    def maybe_alien_shoot(self, dt: float) -> None:
        """Randomly fire a bullet from the bottom alien of a random column."""
        alien_bullets = sum(1 for b in self.bullets if not b.is_player and not b.dead)
        if alien_bullets >= Settings.MAX_ALIEN_BULLETS:
            return
        if random.random() >= Settings.ALIEN_SHOOT_CHANCE * dt:
            return

        alive = [a for a in self.aliens if a.alive]
        if not alive:
            return

        # Fire from the lowest alien in a randomly chosen column.
        column = random.randint(0, Settings.ALIEN_COLS - 1)
        candidates = [a for a in alive if a.col == column]
        shooter = max(candidates, key=lambda a: a.y) if candidates else random.choice(alive)

        x = shooter.x + shooter.width / 2 - Settings.BULLET_WIDTH / 2
        y = shooter.y + shooter.height
        self.bullets.append(Bullet(x, y, False))

    def update(self, dt: float) -> None:
        """Update game state."""
        if self.game_over or self.win:
            return

        self.player.set_dt(dt)
        self.player.handle_input(pygame.key.get_pressed())

        self.move_aliens(dt)
        self.maybe_alien_shoot(dt)

        for bullet in self.bullets:
            bullet.update(dt)
        self.bullets = [b for b in self.bullets if not b.dead]

        for explosion in self.explosions:
            explosion.update(dt)
        self.explosions = [e for e in self.explosions if not e.dead]

        for particle in self.particles:
            particle.update(dt)
        self.particles = [p for p in self.particles if not p.dead]

        player_rect = self.player.get_rect()

        # Player bullets hit aliens.
        for bullet in self.bullets:
            if bullet.dead or not bullet.is_player:
                continue
            bullet_rect = bullet.get_rect()
            for alien in self.aliens:
                if alien.alive and bullet_rect.colliderect(alien.get_rect()):
                    bullet.dead = True
                    alien.alive = False
                    self.score += 10 * self.wave
                    self.spawn_explosion(
                        alien.x + alien.width / 2,
                        alien.y + alien.height / 2
                    )
                    break

        # Alien bullets hit the player.
        for bullet in self.bullets:
            if bullet.dead or bullet.is_player or not self.player.alive:
                continue
            if bullet.get_rect().colliderect(player_rect):
                bullet.dead = True
                self.player.alive = False
                self.spawn_explosion(
                    self.player.x + self.player.width / 2,
                    self.player.y + self.player.height / 2
                )
                self.game_over = True
                break

        self.bullets = [b for b in self.bullets if not b.dead]

        # Aliens that reach the player or the bottom edge end the game.
        for alien in self.aliens:
            if alien.alive and alien.get_rect().colliderect(player_rect):
                self.game_over = True
            if alien.alive and alien.y + alien.height >= Settings.HEIGHT - 20:
                self.game_over = True

        if self.game_over:
            return

        # Wave cleared.
        if not any(a.alive for a in self.aliens):
            self.win = True

    def update_ui(self) -> None:
        """Draw the on-screen score and wave counters."""
        score_text = self.font.render(f"Score: {self.score}", True, '#ffff00')
        wave_text = self.font.render(f"Wave: {self.wave}", True, '#ff8800')
        self.screen.blit(score_text, (10, 8))
        self.screen.blit(wave_text, (Settings.WIDTH - wave_text.get_width() - 10, 8))

    def draw_overlay(self, title: str, color: Tuple[int, int, int], subtitle: str) -> None:
        """Draw a semi-transparent end-of-game screen."""
        overlay = pygame.Surface((Settings.WIDTH, Settings.HEIGHT), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, 190))
        self.screen.blit(overlay, (0, 0))

        title_text = self.big_font.render(title, True, color)
        title_rect = title_text.get_rect(
            center=(Settings.WIDTH // 2, Settings.HEIGHT // 2 - 40)
        )
        shadow_color = tuple(max(0, int(c * 0.3)) for c in color)
        shadow = self.big_font.render(title, True, shadow_color)
        self.screen.blit(shadow, title_rect.move(4, 4))
        self.screen.blit(title_text, title_rect)

        sub_text = self.font.render(subtitle, True, '#ffffff')
        sub_rect = sub_text.get_rect(
            center=(Settings.WIDTH // 2, Settings.HEIGHT // 2 + 40)
        )
        self.screen.blit(sub_text, sub_rect)

        score_text = self.font.render(f"Final Score: {self.score}", True, '#ffff00')
        score_rect = score_text.get_rect(
            center=(Settings.WIDTH // 2, Settings.HEIGHT // 2 + 80)
        )
        self.screen.blit(score_text, score_rect)

    def draw(self) -> None:
        """Render all game elements."""
        self.screen.fill('#000000')

        for explosion in self.explosions:
            explosion.draw(self.screen)
        for particle in self.particles:
            particle.draw(self.screen)

        if self.player.alive:
            self.player.draw(self.screen)

        for alien in self.aliens:
            if alien.alive:
                alien.draw(self.screen)

        for bullet in self.bullets:
            bullet.draw(self.screen)

        self.update_ui()

        if self.game_over:
            self.draw_overlay(
                "GAME OVER", (255, 60, 60),
                "Press any key to play again (ESC to quit)"
            )
        elif self.win:
            self.draw_overlay(
                "WAVE CLEARED!", (60, 255, 60),
                "Press any key for the next wave (ESC to quit)"
            )

        pygame.display.flip()

    def run(self) -> None:
        """Main game loop."""
        self.init_game()
        self.setup_alien_grid()

        running = True
        while running:
            dt = self.clock.tick(Settings.FPS) / 1000.0

            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                elif event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_ESCAPE:
                        running = False
                    elif self.game_over or self.win:
                        next_wave = self.wave + 1 if self.win else 1
                        self.init_game()
                        self.setup_alien_grid()
                        self.wave = next_wave
                    elif event.key == pygame.K_SPACE:
                        self.shoot()

            if not running:
                break

            self.update(dt)
            self.draw()

        pygame.quit()


def main():
    """Entry point for the game."""
    game = Game()
    game.run()


if __name__ == "__main__":
    main()
